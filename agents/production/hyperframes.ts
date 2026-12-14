import { escapeHtml } from "../text";
import type { Scene, Spec } from "../types";

const PALETTES = {
  darkroom: {
    page: "#0e0d0b",
    ink: "#f3ecdf",
    mute: "#cbbfa6",
    accent: "#e7c27a",
    fields: ["#1c1915", "#2c241c", "#243028", "#3a2a22"],
  },
  paper: {
    page: "#e7dfd2",
    ink: "#1c1915",
    mute: "#5c5348",
    accent: "#8c3a2a",
    fields: ["#f3ecdf", "#efe2cf", "#e7efe6", "#f7f1e6"],
  },
} as const;

export function compositionHtml(spec: Spec): string {
  const video = spec.video;
  const scenes = spec.structure?.scenes ?? [];
  if (!video || scenes.length === 0) return "";
  const palette = PALETTES[video.palette];
  const portrait = video.height > video.width;
  const lineSize = portrait ? 78 : 64;
  const clips = scenes
    .map((scene, index) => {
      const field = palette.fields[index % palette.fields.length];
      return `    <section
      id="${scene.id}"
      class="clip"
      data-start="${scene.start}"
      data-duration="${scene.duration}"
      data-track-index="0"
      style="background:${field}"
    >
      <p class="kicker">${escapeHtml(scene.role)}</p>
      <h1 class="line">${escapeHtml(scene.onScreen)}</h1>
      <p class="vo">${escapeHtml(scene.voiceover)}</p>
    </section>`;
    })
    .join("\n");
  const motions = scenes
    .map((scene, index) => tween(scene, index === scenes.length - 1))
    .join("\n");
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <title>${escapeHtml(spec.title)}</title>
    <script src="https://cdn.jsdelivr.net/npm/gsap@3/dist/gsap.min.js"></script>
    <style>
      html, body { margin: 0; background: ${palette.page}; }
      #root {
        position: relative;
        overflow: hidden;
        width: ${video.width}px;
        height: ${video.height}px;
        color: ${palette.ink};
        font-family: Georgia, "Iowan Old Style", "Palatino Linotype", serif;
      }
      .clip {
        position: absolute;
        inset: 0;
        box-sizing: border-box;
        display: flex;
        flex-direction: column;
        justify-content: flex-end;
        padding: ${portrait ? "10% 8% 12%" : "8% 8% 10%"};
      }
      .kicker {
        margin: 0 0 18px;
        font-family: ui-monospace, "Cascadia Code", monospace;
        font-size: ${portrait ? 22 : 18}px;
        letter-spacing: 0.16em;
        text-transform: uppercase;
        color: ${palette.accent};
      }
      .line {
        margin: 0;
        max-width: ${portrait ? "12ch" : "16ch"};
        font-size: ${lineSize}px;
        line-height: 0.92;
        font-weight: 560;
      }
      .vo {
        margin: 28px 0 0;
        max-width: 28ch;
        font-family: ui-sans-serif, system-ui, sans-serif;
        font-size: ${portrait ? 32 : 26}px;
        line-height: 1.25;
        color: ${palette.mute};
      }
    </style>
  </head>
  <body>
    <div
      id="root"
      data-composition-id="${video.compositionId}"
      data-start="0"
      data-duration="${video.durationSec}"
      data-width="${video.width}"
      data-height="${video.height}"
    >
${clips}
    </div>
    <script>
      const timeline = gsap.timeline({ paused: true });
${motions}
      window.__timelines = window.__timelines || {};
      window.__timelines[${JSON.stringify(video.compositionId)}] = timeline;
    </script>
  </body>
</html>
`;
}

function tween(scene: Scene, last: boolean): string {
  const fade = Math.min(0.35, scene.duration / 4);
  const enter = scene.start.toFixed(2);
  const leaveAt = Math.max(scene.start, scene.start + scene.duration - fade).toFixed(2);
  const enterLine = `      timeline.fromTo("#${scene.id}", { opacity: 0, y: 36 }, { opacity: 1, y: 0, duration: ${fade.toFixed(2)}, ease: "power3.out" }, ${enter});`;
  if (last) return enterLine;
  return `${enterLine}\n      timeline.to("#${scene.id}", { opacity: 0, duration: ${fade.toFixed(2)} }, ${leaveAt});`;
}
