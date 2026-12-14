"""Speak one Tamil line with a released Kuyil folder. The line is read from a file."""

import argparse
import json
from pathlib import Path

import numpy as np
import onnxruntime as ort
import soundfile as sf
import torch
from safetensors.torch import load_file

from frontend import phonemize
from model import Config, Kuyil
from resynth import vocode


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--model", required=True)
    parser.add_argument("--text-file", required=True)
    parser.add_argument("--voice", default="male")
    parser.add_argument("--out", required=True)
    args = parser.parse_args()
    torch.set_num_threads(1)
    root = Path(args.model)
    card = json.loads((root / "config.json").read_text(encoding="utf-8"))
    model = Kuyil(Config(**card["config"]))
    model.load_state_dict(load_file(root / "model.safetensors"))
    model.eval()
    opts = ort.SessionOptions()
    opts.intra_op_num_threads = 1
    pivo = root / "pivo" / "onnx"
    cond_net = ort.InferenceSession(str(pivo / "conditioning.onnx"), opts, providers=["CPUExecutionProvider"])
    step = ort.InferenceSession(str(pivo / "vocoder_step.onnx"), opts, providers=["CPUExecutionProvider"])
    text = Path(args.text_file).read_text(encoding="utf-8").strip()
    phones = ["<bos>", *phonemize(text), "<eos>"]
    ids = torch.tensor([card["symbols"].index(phone) for phone in phones])
    with torch.inference_mode():
        features = model.synthesize(ids, card["voices"].index(args.voice)).numpy()
    audio = np.clip(vocode(features, cond_net, step), -1, 1)
    out = Path(args.out)
    out.parent.mkdir(parents=True, exist_ok=True)
    sf.write(out, audio, 16000, subtype="PCM_16")
    print(f"{len(audio) / 16000:.2f}")


if __name__ == "__main__":
    main()
