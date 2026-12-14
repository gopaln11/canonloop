import { readDirection } from "../direction";
import { isImageReference } from "../text";
import type { AgentDef, Beat, Scene, Spec } from "../types";

const TEMPLATES = {
  "faceless-explainer": {
    name: "Faceless explainer",
    visual: (role: Beat["role"]) =>
      `Full-bleed field. Kicker reads ${role.toUpperCase()}. No face, no stock footage, no screen recording you do not own.`,
  },
  "product-demo": {
    name: "Product demo",
    visual: (role: Beat["role"]) =>
      `A single product frame, centered. The ${role} line sits under it. No stock b-roll.`,
  },
} as const;

const AUDIO =
  "No music bed in this draft. License a track (Artlist or Epidemic Sound, or another library that clears YouTube Content ID) before a monetized upload.";

export const assembler: AgentDef = {
  id: "assembler",
  name: "Assembler",
  domain: "assembly",
  reads: ["brief", "story"],
  writes: ["structure"],
  mustNot: [
    "Do not change the spoken lines.",
    "Do not write HTML or pick fonts.",
    "Do not add a scene that has no beat.",
  ],
  job: "Lays the story onto one template and times the scenes so they add up to the brief.",
  tools: [
    {
      name: "Two templates",
      phase: "now",
      purpose: "Faceless explainer for talking-free shorts. Product demo for a 16:9 walkthrough. Add a template as a file beside this runner when a series earns a third shape.",
      monetization: "Captions and a stable layout are what keep watch time. A new visual language every video makes the channel look unfinished.",
    },
    {
      name: "HyperFrames, explainers only",
      phase: "next",
      purpose: "Swap the visual note for a catalog block (kinetic type, captions, charts) once the scene list is locked. Install with npx hyperframes add.",
      monetization: "On-screen captions lift completion rate, which is the number a short actually gets paid on.",
    },
  ],
  run({ spec, prompt }) {
    const beats = spec.story?.beats ?? [];
    const history = spec.iterations.map((item) => item.prompt);
    const direction = readDirection(history, prompt);
    const templateId =
      direction.product || spec.brief.platform === "product-demo"
        ? "product-demo"
        : "faceless-explainer";
    const template = TEMPLATES[templateId];
    const durations = allocate(spec.brief.durationSec, beats.length);
    let cursor = 0;
    const scenes: Scene[] = beats.map((beat, index) => {
      const duration = durations[index] ?? 2;
      const scene: Scene = {
        id: `scene-${index + 1}`,
        beatId: beat.id,
        role: beat.role,
        start: round1(cursor),
        duration,
        purpose: beat.role === "hook" ? "Open on the point." : beat.role === "cta" ? "One ask, then stop." : "Land one sourced point.",
        visual: visualFor(spec, template.visual(beat.role), index),
        onScreen: beat.onScreen,
        voiceover: beat.line,
        audio: audioFor(spec),
        referenceUrl: plateFor(spec, index),
      };
      cursor += duration;
      return scene;
    });
    return {
      summary: `${template.name}, ${scenes.length} scenes, ${spec.brief.durationSec}s.`,
      structure: {
        templateId,
        templateName: template.name,
        scenes,
        totalSec: spec.brief.durationSec,
      },
    };
  },
};

function allocate(totalSec: number, count: number): number[] {
  if (count <= 0) return [];
  const total = Math.round(totalSec * 10);
  if (count === 1) return [total / 10];
  let hook = Math.max(20, Math.round(total * 0.22));
  let cta = Math.max(20, Math.round(total * 0.18));
  const points = count - 2;
  let mid = total - hook - cta;
  const minPoint = 15;
  if (points > 0 && mid < points * minPoint) {
    const need = points * minPoint - mid;
    const spare = hook - 20 + (cta - 20);
    const take = Math.min(need, Math.max(0, spare));
    const fromHook = Math.min(hook - 20, take);
    hook -= fromHook;
    cta -= take - fromHook;
    mid = total - hook - cta;
  }
  if (points <= 0) {
    const body = total - cta;
    return [body / 10, cta / 10];
  }
  const base = Math.floor(mid / points);
  const durations = [hook, ...Array.from({ length: points }, () => base), cta];
  const used = durations.reduce((sum, value) => sum + value, 0);
  durations[durations.length - 1] += total - used;
  return durations.map((value) => value / 10);
}

function audioFor(spec: Spec): string {
  if (spec.content?.form !== "illustrated-story") return AUDIO;
  const music = spec.content.music;
  if (music.status === "rejected") return "Voice only. Music was rejected.";
  return `Voice: ${spec.content.voice.tool}. Music: ${music.tool}. ${music.cue}`;
}

function plateFor(spec: Spec, index: number): string | null {
  if (spec.content?.form !== "illustrated-story") return null;
  const plates = spec.content.media.filter(
    (item) => item.kind === "picture" && item.status === "accepted" && isImageReference(item.locator),
  );
  return plates[index % plates.length]?.locator ?? null;
}

function visualFor(spec: Spec, fallback: string, index: number): string {
  const url = plateFor(spec, index);
  if (!url) return fallback;
  const plate = spec.content?.media.find((item) => item.locator === url);
  return `Animate the accepted plate in Kling 4.0: ${plate?.title ?? "plate"}.`;
}

function round1(value: number): number {
  return Math.round(value * 10) / 10;
}
