import { toolRecs } from "../catalog";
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
  job: "After review, writes the generation plan. The studio moves the accepted plate in depth and lays the Tamil read on it. Kling or Wan is the later tool when the figures themselves have to act. A type-led explainer still gets a HyperFrames file.",
  tools: toolRecs(["plate-depth", "kuyil", "kling-motion", "wan", "hyperframes"]),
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
