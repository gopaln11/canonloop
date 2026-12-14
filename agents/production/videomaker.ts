import { readDirection } from "../direction";
import { isImageReference } from "../text";
import { platformOf, type AgentDef, type Shot, type Spec } from "../types";

export const videomaker: AgentDef = {
  id: "videomaker",
  name: "Videomaker",
  domain: "production",
  reads: ["brief", "structure", "content"],
  writes: ["video"],
  mustNot: [
    "Do not rewrite the voiceover or the story.",
    "Do not call Kling, a music library, or a speech model other than the selected voice profile.",
    "Do not embed a picture, a voice, or a bed the review did not accept.",
  ],
  job: "After review, writes the generation plan. An illustrated story goes to Kling as silent picture of the accepted plate. The Tamil read is Kuyil, laid on afterwards. A type-led explainer still gets a HyperFrames file.",
  tools: [
    {
      name: "Kling, picture only",
      phase: "now",
      purpose:
        "Image-to-video of the accepted plate. Do not ask Kling to speak Tamil. Its own speech list is Chinese, English, Japanese, Korean, and Spanish. A 2026 listen found its Tamil voice changes between shots, and Seedance garbled Tamil words.",
      monetization: "Use it for motion of plates you have the right to animate. Do not monetize its generated music.",
    },
    {
      name: "Kuyil",
      phase: "now",
      purpose:
        "Speaks the Tamil script with the male IndicTTS voice. The studio plays that read on the scratch picture. English explainers still use eSpeak.",
      monetization:
        "CC BY 4.0. Credit Zhagaram Labs and IIT Madras IndicTTS. No patent royalty. Indic Parler-TTS is the next Tamil voice when a GPU is free. It is Apache-2.0 and can do a narration emotion. IndicF5 and Meta MMS Tamil are not for a monetized video: their base weights are non-commercial.",
    },
    {
      name: "HyperFrames",
      phase: "now",
      purpose: "Type-led explainers only. One HTML file, paused GSAP timeline, rendered locally with npx hyperframes render. Not used for a story built from plates.",
      monetization: "You own that master. It is the wrong tool once the picture has to move.",
    },
  ],
  run({ spec, prompt }) {
    const platform = platformOf(spec.brief.platform);
    const history = spec.iterations.map((item) => item.prompt);
    const direction = readDirection(history, prompt);
    const [width, height] = platform.aspect === "9:16" ? [1080, 1920] : [1920, 1080];
    const palette = direction.paper ? "paper" : "darkroom";
    if (spec.content?.form === "illustrated-story") {
      const shots = klingShots(spec);
      return {
        summary: `Kling picture brief, ${shots.length} shots. The read is the selected voice, not Kling’s.`,
        video: {
          engine: "kling",
          compositionId: "cut",
          width,
          height,
          fps: 30,
          durationSec: spec.brief.durationSec,
          palette,
          renderCommand:
            "Animate the accepted plate in Kling. Do not ask Kling to speak. Lay the selected voice on the picture, then a licensed bed. Do not render this brief with HyperFrames.",
          shots,
        },
      };
    }
    return {
      summary: `HyperFrames ${width}×${height}, ${palette}, ${spec.brief.durationSec}s.`,
      video: {
        engine: "hyperframes",
        compositionId: "cut",
        width,
        height,
        fps: 30,
        durationSec: spec.brief.durationSec,
        palette,
        renderCommand: "npx hyperframes render",
        shots: [],
      },
    };
  },
};

function klingShots(spec: Spec): Shot[] {
  const sections = spec.content?.sections ?? [];
  const plates = (spec.content?.media ?? []).filter(
    (item) => item.kind === "picture" && item.status === "accepted" && isImageReference(item.locator),
  );
  const count = Math.max(sections.length, 1);
  const each = Math.max(2, Math.round((spec.brief.durationSec / count) * 10) / 10);
  return sections.map((section, index) => {
    const plate = plates.length > 0 ? plates[index % plates.length] : undefined;
    return {
      id: `shot-${index + 1}`,
      heading: section.heading,
      seconds: each,
      narration: section.narration,
      motion: section.motion,
      plateTitle: plate ? plate.title : null,
      plateUrl: plate ? plate.locator : null,
    };
  });
}
