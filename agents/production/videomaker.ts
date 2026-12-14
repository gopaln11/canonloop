import { readDirection } from "../direction";
import { platformOf, type AgentDef } from "../types";

export const videomaker: AgentDef = {
  id: "videomaker",
  name: "Videomaker",
  domain: "production",
  reads: ["brief", "structure"],
  writes: ["video"],
  mustNot: [
    "Do not rewrite the voiceover or the story.",
    "Do not shell out to a renderer from the studio server.",
    "Do not embed music or footage the spec does not already license.",
  ],
  job: "Writes a HyperFrames composition plan from the locked scene list. The HTML is the render artifact. The studio plays the same scenes while you review.",
  tools: [
    {
      name: "HyperFrames",
      phase: "now",
      purpose: "The composition is one HTML file: data-composition-id, data-duration, paused GSAP timelines on window.__timelines. Render locally with npx hyperframes render. Apache 2.0, no per-render fee.",
      monetization: "You own the master. Deterministic HTML means a series can be re-rendered without the picture drifting, which is what a monetized catalog needs.",
    },
    {
      name: "HyperFrames /media-use",
      phase: "next",
      purpose: "Add a licensed voiceover, a caption block, and, only when a face raises the click, a HeyGen avatar on a commercial plan.",
      monetization: "ElevenLabs or HeyGen voice on a commercial tier. Artlist or Epidemic Sound for the bed, so Content ID does not claim the video. Skip generative music until the license names your platform.",
    },
    {
      name: "HyperFrames catalog",
      phase: "next",
      purpose: "Install caption, kinetic-type, and chart blocks with npx hyperframes add instead of hand-drawing them.",
      monetization: "Burned-in captions keep the video watchable with the sound off, which is most short-form views.",
    },
  ],
  run({ spec, prompt }) {
    const platform = platformOf(spec.brief.platform);
    const history = spec.iterations.map((item) => item.prompt);
    const direction = readDirection(history, prompt);
    const [width, height] = platform.aspect === "9:16" ? [1080, 1920] : [1920, 1080];
    const palette = direction.paper ? "paper" : "darkroom";
    return {
      summary: `HyperFrames ${width}×${height}, ${palette}, ${spec.brief.durationSec}s.`,
      video: {
        compositionId: "cut",
        width,
        height,
        fps: 30,
        durationSec: spec.brief.durationSec,
        palette,
        renderCommand: "npx hyperframes render",
      },
    };
  },
};
