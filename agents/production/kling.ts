import type { Spec } from "../types";

export function klingBrief(spec: Spec): string {
  const video = spec.video;
  const content = spec.content;
  if (!video || video.engine !== "kling" || !content) return "";
  const lines = [
    `Canonloop generation brief`,
    `Title: ${content.workTitle}`,
    `Filed as: ${spec.title}`,
    `Engine: Kling 4.0 image-to-video`,
    `Frame: ${video.width}×${video.height}, ${video.durationSec}s`,
    "",
    "HyperFrames is not the renderer for this cut. It sets type on a timeline. This story needs the accepted plates in motion, a recorded voice, and a licensed bed.",
    "",
    `Work: ${content.workTitle}`,
    content.chosenStory,
    "",
    "Voice",
    `Tool: ${content.voice.tool}`,
    `Language: ${content.voice.language}`,
    `Speaker: ${content.voice.speaker}`,
    content.voice.note,
    "",
    content.voice.script,
    "",
    "Music",
    `Tool: ${content.music.tool}`,
    `Mood: ${content.music.mood}`,
    content.music.cue,
    content.music.license,
    content.music.status === "rejected" ? "Music was rejected. Do not add a bed." : "Use the accepted bed. Do not monetize Kling’s generated music.",
    "",
    "Shots",
    "",
  ];
  for (const shot of video.shots) {
    lines.push(
      `${shot.id} · ${shot.seconds}s · ${shot.heading}`,
      shot.plateTitle ? `Plate: ${shot.plateTitle}` : "Plate: none accepted. Do not invent a character.",
      shot.plateUrl ? `Reference: ${shot.plateUrl}` : "Reference: none.",
      `Motion: ${shot.motion}`,
      `Narration: ${shot.narration}`,
      "",
    );
  }
  lines.push(video.renderCommand, "");
  return lines.join("\n");
}
