import { createHash } from "node:crypto";
import { spawn } from "node:child_process";
import { access, mkdir, rename, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { isImageReference } from "../agents/text";
import type { Spec } from "../agents/types";
import { voiceById, type VoiceProfile } from "../agents/voices";
import { readPublicBytes } from "./retrieve";

const ROOT = path.join(process.cwd(), ".previews");
const FONT = "/usr/share/fonts/truetype/noto/NotoSans-Regular.ttf";
const TAMIL_FONT = "/usr/share/fonts/truetype/noto/NotoSansTamil-Regular.ttf";
const inflight = new Map<string, Promise<string>>();

export function scratchShots(spec: Spec): { heading: string; narration: string; plateUrl: string }[] {
  if (spec.video?.engine !== "kling") return [];
  return (spec.video.shots ?? []).flatMap((shot) => {
    if (!shot.plateUrl || !isImageReference(shot.plateUrl) || !shot.narration.trim()) return [];
    return [{ heading: shot.heading, narration: shot.narration.trim(), plateUrl: shot.plateUrl }];
  });
}

export function scratchVideo(spec: Spec): Promise<string> {
  const shots = scratchShots(spec);
  if (shots.length === 0) {
    return Promise.reject(new Error("Accept a picture plate before a picture can be played."));
  }
  const profile = voiceById(spec.content?.voice.profileId);
  const hash = createHash("sha256")
    .update(shots.map((shot) => shot.narration).join("\n"))
    .digest("hex")
    .slice(0, 12);
  const key = `${spec.id}-r${spec.revision}-${profile.id}-${hash}`;
  const running = inflight.get(key);
  if (running) return running;
  const hold = shots.length === 1 && spec.brief.durationSec === 15 ? 15 : 0;
  const job = build(shots, key, profile, hold).finally(() => inflight.delete(key));
  inflight.set(key, job);
  return job;
}

async function build(
  shots: { heading: string; narration: string; plateUrl: string }[],
  key: string,
  profile: VoiceProfile,
  hold: number,
): Promise<string> {
  await mkdir(ROOT, { recursive: true });
  const target = path.join(ROOT, `${key}.mp4`);
  try {
    await access(target);
    return target;
  } catch {
    // Build it.
  }
  const work = path.join(ROOT, `work-${key}`);
  await rm(work, { recursive: true, force: true });
  await mkdir(work, { recursive: true });
  try {
    const plates = new Map<string, string>();
    let plateIndex = 0;
    for (const shot of shots) {
      if (plates.has(shot.plateUrl)) continue;
      const bytes = await readPublicBytes(shot.plateUrl, 8_000_000);
      const file = path.join(work, `plate-${plateIndex}.img`);
      plateIndex += 1;
      await writeFile(file, bytes);
      plates.set(shot.plateUrl, file);
    }
    const clips: string[] = [];
    for (let index = 0; index < shots.length; index += 1) {
      const shot = shots[index];
      const plate = plates.get(shot.plateUrl);
      if (!plate) continue;
      const voice = path.join(work, `voice-${index}.wav`);
      const clip = path.join(work, `clip-${index}.mp4`);
      const spoken = path.join(work, `line-${index}.txt`);
      const title = path.join(work, `title-${index}.txt`);
      await writeFile(spoken, shot.narration);
      await writeFile(title, shot.heading.replace(/\s+/g, " ").trim());
      await speakLine(profile, spoken, voice);
      const audioFilter = hold > 0 ? `apad=whole_dur=${hold}` : "apad=pad_dur=0.45";
      const length = hold > 0 ? ["-t", String(hold)] : ["-shortest"];
      await run("ffmpeg", [
        "-y",
        "-loop",
        "1",
        "-framerate",
        "30",
        "-i",
        plate,
        "-i",
        voice,
        "-vf",
        frameFilter(title, shot.heading),
        "-af",
        audioFilter,
        "-c:v",
        "libx264",
        "-preset",
        "veryfast",
        "-tune",
        "stillimage",
        "-pix_fmt",
        "yuv420p",
        "-c:a",
        "aac",
        ...length,
        "-movflags",
        "+faststart",
        clip,
      ]);
      clips.push(clip);
    }
    if (clips.length === 0) throw new Error("Accept a picture plate before a picture can be played.");
    const list = path.join(work, "list.txt");
    await writeFile(list, clips.map((clip) => `file '${clip.replaceAll("'", "'\\''")}'`).join("\n"));
    const joined = path.join(work, "joined.mp4");
    await run("ffmpeg", ["-y", "-f", "concat", "-safe", "0", "-i", list, "-c", "copy", joined]);
    if (profile.engine === "kuyil") {
      await rename(joined, target);
      return target;
    }
    const duration = await probeDuration(joined);
    const withBed = path.join(work, "with-bed.mp4");
    await run("ffmpeg", [
      "-y",
      "-i",
      joined,
      "-f",
      "lavfi",
      "-i",
      `sine=frequency=98:sample_rate=44100:duration=${duration}`,
      "-f",
      "lavfi",
      "-i",
      `sine=frequency=147:sample_rate=44100:duration=${duration}`,
      "-filter_complex",
      "[1:a]volume=0.045[low];[2:a]volume=0.028[high];[low][high]amix=inputs=2:duration=longest[bed];[0:a][bed]amix=inputs=2:duration=first:dropout_transition=0:normalize=0:weights=6 1[aout]",
      "-map",
      "0:v",
      "-map",
      "[aout]",
      "-c:v",
      "copy",
      "-c:a",
      "aac",
      "-movflags",
      "+faststart",
      withBed,
    ]);
    await rename(withBed, target);
    return target;
  } finally {
    await rm(work, { recursive: true, force: true });
  }
}

function frameFilter(titleFile: string, heading: string): string {
  const font = /[\u0B80-\u0BFF]/.test(heading) ? TAMIL_FONT : FONT;
  const caption = `drawtext=fontfile=${font}:textfile=${titleFile}:fontsize=42:fontcolor=0xF3ECDF:x=(w-text_w)/2:y=72:box=1:boxcolor=0x141210CC:boxborderw=18`;
  return `scale=1080:1920:force_original_aspect_ratio=decrease,pad=1080:1920:(ow-iw)/2:(oh-ih)/2:color=0x141210,format=yuv420p,${caption}`;
}

async function probeDuration(file: string): Promise<string> {
  const text = await runCapture("ffprobe", [
    "-v",
    "error",
    "-show_entries",
    "format=duration",
    "-of",
    "csv=p=0",
    file,
  ]);
  const seconds = Number(text.trim());
  if (!Number.isFinite(seconds) || seconds <= 0) return "30";
  return seconds.toFixed(2);
}

function speakLine(profile: VoiceProfile, spoken: string, voice: string): Promise<void> {
  if (profile.engine !== "kuyil") {
    return run("espeak-ng", ["-v", profile.espeak ?? "en-us", "-s", profile.speed ?? "148", "-f", spoken, "-w", voice]);
  }
  const root = process.cwd();
  const python = path.join(root, ".voices/venv/bin/python");
  return run(
    python,
    [
      "speak.py",
      "--model",
      path.join(root, ".voices/kuyil-20m"),
      "--text-file",
      spoken,
      "--voice",
      profile.kuyilVoice ?? "male",
      "--out",
      voice,
    ],
    path.join(root, "voices/kuyil"),
  );
}

function run(command: string, args: string[], cwd?: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, { cwd, stdio: ["ignore", "ignore", "pipe"] });
    let err = "";
    child.stderr.on("data", (chunk: Buffer) => {
      err = `${err}${chunk.toString()}`.slice(-1500);
    });
    child.on("error", () => reject(new Error("The picture could not be built on this machine.")));
    child.on("close", (code) => {
      if (code === 0) resolve();
      else {
        console.error(command, err);
        reject(new Error("The picture could not be built on this machine."));
      }
    });
  });
}

function runCapture(command: string, args: string[]): Promise<string> {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, { stdio: ["ignore", "pipe", "pipe"] });
    let out = "";
    child.stdout.on("data", (chunk: Buffer) => {
      out += chunk.toString();
    });
    child.on("error", () => reject(new Error("The picture could not be built on this machine.")));
    child.on("close", (code) => {
      if (code === 0) resolve(out);
      else reject(new Error("The picture could not be built on this machine."));
    });
  });
}
