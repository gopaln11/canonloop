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
    "Do not call Kling, ElevenLabs, or a music library from the studio server.",
    "Do not embed a picture, a voice, or a bed the review did not accept.",
  ],
  job: "After review, writes the generation plan. An illustrated story goes to Kling 4.0 with the accepted plates, the selected voice profile, and a licensed bed. A type-led explainer still gets a HyperFrames file.",
  tools: [
    {
      name: "Kling 4.0",
      phase: "now",
      purpose: "Image-to-video for an accepted plate: up to 30 seconds, reference images, and a voice reference. The studio writes the shot list. You run it in Kling.",
      monetization: "Use it for motion of plates you have the right to animate. Do not monetize its generated music. Lay a licensed bed under the voice.",
    },
    {
      name: "eSpeak NG",
      phase: "now",
      purpose:
        "Speaks the accepted script with a patent-free formant voice. Tamil uses voice ta. English uses en-us. The studio plays that read in the scratch picture.",
      monetization:
        "GPL-3.0 engine, no patent royalty and no per-minute fee. The spoken file can sit in a video you monetize. It is not a cloned speaker.",
    },
    {
      name: "ElevenLabs",
      phase: "next",
      purpose: "A commercial neural take, if you later replace the formant read. It is not the profile on a cut that asked for a patent-free voice.",
      monetization: "Only a commercial plan is cleared for a monetized channel, and it is not patent-free.",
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
        summary: `Kling 4.0 brief, ${shots.length} shots, voice and music from the review.`,
        video: {
          engine: "kling",
          compositionId: "cut",
          width,
          height,
          fps: 30,
          durationSec: spec.brief.durationSec,
          palette,
          renderCommand:
            "In Kling 4.0, animate each accepted plate. Use the selected voice profile as the read. Mix the licensed bed under the voice. Do not render this brief with HyperFrames.",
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
