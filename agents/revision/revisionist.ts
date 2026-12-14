import { SECTIONS, type Section } from "../types";

const RULES: { pattern: RegExp; sections: Section[] }[] = [
  { pattern: /\b(audience|platform|duration|seconds|tone|monetiz|brief|goal)\b/i, sections: ["brief"] },
  { pattern: /\b(picture|pictures|plate|plates|voice|audio|section|sections|music)\b/i, sections: ["content"] },
  { pattern: /\b(research|source|sources|fact|facts|claim|evidence|reference|input)\b/i, sections: ["research"] },
  { pattern: /\b(hook|story|beat|script|cta|call to action|logline|narrat|question|tighter|sharper|shorter)\b/i, sections: ["story"] },
  { pattern: /\b(scene|template|pacing|structure|reorder)\b/i, sections: ["structure"] },
  { pattern: /\b(visual|caption|color|colour|typeface|music|render|font|darkroom|dark background|paper|daylight)\b/i, sections: ["video"] },
  { pattern: /\b(title|thumbnail|description|hashtag|chapter|sponsor|package|disclosure)\b/i, sections: ["packaging"] },
];

export function sectionsForFeedback(prompt: string): { sections: Section[]; assumed: boolean } {
  const hit = new Set<Section>();
  for (const rule of RULES) {
    if (rule.pattern.test(prompt)) {
      for (const section of rule.sections) hit.add(section);
    }
  }
  if (hit.size === 0) {
    return { sections: ["story", "structure", "video", "packaging"], assumed: true };
  }
  const start = Math.min(...[...hit].map((section) => SECTIONS.indexOf(section)));
  return { sections: SECTIONS.slice(start), assumed: false };
}

export const revisionistMeta = {
  id: "revisionist",
  name: "Revisionist",
  domain: "revision" as const,
  reads: ["iterations", "locks", "prompt"],
  writes: ["iterations"] as const,
  mustNot: [
    "Do not write story, research, or scenes itself. It only decides who runs again.",
    "Do not open a locked section. Record the prompt anyway.",
    "Do not delete an earlier iteration. The log only grows.",
  ],
  job: "Reads a feedback prompt, reopens the sections that prompt touches, and skips anything you locked. The prompt is stored on the spec verbatim.",
  tools: [
    {
      name: "Section router",
      phase: "now" as const,
      purpose: "Keyword routing from the prompt to a section, then every later section, minus locks.",
      monetization: "A revision that silently rewrites a locked disclosure is how a sponsored video ships the wrong line.",
    },
    {
      name: "Patch proposal",
      phase: "next" as const,
      purpose: "A model may propose a diff against the spec. A person accepts it. The accepted prompt still lands in Iterations.",
      monetization: "The spec stays the record a sponsor, a platform appeal, or a future episode can read.",
    },
  ],
};
