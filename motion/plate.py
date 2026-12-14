"""Move a reference plate through its depth. Figures stay drawings. They are not redrawn."""

import argparse
import subprocess
from pathlib import Path

import numpy as np
import onnxruntime as ort
import torch
import torch.nn.functional as F

FPS = 12
MEAN = torch.tensor([0.485, 0.456, 0.406]).view(1, 3, 1, 1)
STD = torch.tensor([0.229, 0.224, 0.225]).view(1, 3, 1, 1)


def decode(path: Path) -> torch.Tensor:
    probe = subprocess.run(
        ["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height", "-of", "csv=p=0", str(path)],
        check=True,
        capture_output=True,
        text=True,
    )
    width, height = (int(part) for part in probe.stdout.strip().split(","))
    raw = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", str(path), "-f", "rawvideo", "-pix_fmt", "rgb24", "-"],
        check=True,
        capture_output=True,
    )
    image = np.frombuffer(raw.stdout, dtype=np.uint8).reshape(height, width, 3)
    return torch.from_numpy(image.copy()).permute(2, 0, 1)[None].float() / 255


def depth_of(image: torch.Tensor, model: Path, cache: Path) -> torch.Tensor:
    if cache.exists():
        saved = np.load(cache)
        if saved.shape == (image.shape[2], image.shape[3]):
            return torch.from_numpy(saved)
    _, _, height, width = image.shape
    scale = 518 / max(height, width)
    nh = max(14, int(round(height * scale / 14) * 14))
    nw = max(14, int(round(width * scale / 14) * 14))
    resized = F.interpolate(image, size=(nh, nw), mode="bilinear", align_corners=False)
    pixels = ((resized - MEAN) / STD).numpy().astype(np.float32)
    opts = ort.SessionOptions()
    opts.intra_op_num_threads = 1
    session = ort.InferenceSession(str(model), opts, providers=["CPUExecutionProvider"])
    name = session.get_inputs()[0].name
    predicted = session.run(None, {name: pixels})[0]
    field = torch.from_numpy(np.asarray(predicted, dtype=np.float32)).squeeze()
    if field.ndim == 3:
        field = field[0]
    field = F.interpolate(field[None, None], size=(height, width), mode="bilinear", align_corners=False)[0, 0]
    field = (field - field.min()) / (field.max() - field.min() + 1e-6)
    cache.parent.mkdir(parents=True, exist_ok=True)
    np.save(cache, field.numpy())
    return field


def frame_at(image: torch.Tensor, depth: torch.Tensor, t: float) -> torch.Tensor:
    ease = t * t * (3 - 2 * t)
    shift_x = (-0.03 + 0.07 * ease) * (depth - 0.45) * 2
    shift_y = (0.012 - 0.022 * ease) * (depth - 0.45) * 2
    zoom = 1 + (0.055 * ease) * (0.35 + depth)
    height, width = depth.shape
    yy, xx = torch.meshgrid(torch.linspace(-1, 1, height), torch.linspace(-1, 1, width), indexing="ij")
    grid = torch.stack(((xx / zoom) + shift_x, (yy / zoom) + shift_y), dim=-1)[None]
    return F.grid_sample(image, grid, mode="bilinear", padding_mode="border", align_corners=True)


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--image", required=True)
    parser.add_argument("--out", required=True)
    parser.add_argument("--seconds", required=True, type=float)
    parser.add_argument("--model", required=True)
    parser.add_argument("--cache", required=True)
    args = parser.parse_args()
    torch.set_num_threads(1)
    image = decode(Path(args.image))
    height, width = image.shape[2], image.shape[3]
    long_side = max(height, width)
    if long_side > 960:
        scale = 960 / long_side
        image = F.interpolate(image, size=(int(height * scale), int(width * scale)), mode="bilinear", align_corners=False)
        height, width = image.shape[2], image.shape[3]
    depth = depth_of(image, Path(args.model), Path(args.cache))
    count = max(FPS, int(round(args.seconds * FPS)))
    even_w = width - width % 2
    even_h = height - height % 2
    encode = subprocess.Popen(
        [
            "ffmpeg",
            "-y",
            "-v",
            "error",
            "-f",
            "rawvideo",
            "-pix_fmt",
            "rgb24",
            "-s",
            f"{even_w}x{even_h}",
            "-r",
            str(FPS),
            "-i",
            "-",
            "-an",
            "-c:v",
            "libx264",
            "-preset",
            "veryfast",
            "-pix_fmt",
            "yuv420p",
            "-movflags",
            "+faststart",
            args.out,
        ],
        stdin=subprocess.PIPE,
    )
    assert encode.stdin is not None
    try:
        for index in range(count):
            t = index / max(1, count - 1)
            rgb = frame_at(image, depth, t)[0, :, :even_h, :even_w]
            frame = (rgb.permute(1, 2, 0).clamp(0, 1).numpy() * 255).astype(np.uint8)
            encode.stdin.write(frame.tobytes())
    finally:
        encode.stdin.close()
    code = encode.wait()
    if code != 0:
        raise SystemExit(code)


if __name__ == "__main__":
    main()
