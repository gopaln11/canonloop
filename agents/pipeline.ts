import { assembler } from "./assembly/assembler";
import { briefkeeper } from "./intake/briefkeeper";
import { storywright } from "./narrative/storywright";
import { packager } from "./packaging/packager";
import { contentprep, retellInTamil } from "./prep/contentprep";
import { videomaker } from "./production/videomaker";
import { compositionHtml } from "./production/hyperframes";
import { klingBrief } from "./production/kling";
import { researcher } from "./research/researcher";
import { revisionistMeta, sectionsForFeedback } from "./revision/revisionist";
import { isImageReference } from "./text";
import {
  SECTIONS,
  type AgentDef,
  type AgentResult,
  type ContentPage,
  type CreateInput,
  type DomainId,
  type InputItem,
  type MediaRef,
  type MediaStatus,
  type ReferenceItem,
  type Section,
  type Spec,
  type ToolRec,
} from "./types";

export class PrepError extends Error {}

const PREP_BENCH: AgentDef[] = [briefkeeper, contentprep];
const VIDEO_BENCH: AgentDef[] = [researcher, storywright, assembler, videomaker, packager];
const VIDEO_SECTIONS = new Set<Section>(["research", "story", "structure", "video", "packaging"]);

export type RosterEntry = {
  id: string;
  name: string;
  domain: DomainId;
  reads: readonly string[];
  writes: readonly string[];
  mustNot: readonly string[];
  job: string;
  tools: readonly ToolRec[];
};

export const bench: AgentDef[] = [...PREP_BENCH, ...VIDEO_BENCH];

export const roster: RosterEntry[] = [...bench, revisionistMeta];

const WRITERS: Record<Section, AgentDef> = {
  brief: briefkeeper,
  content: contentprep,
  research: researcher,
  story: storywright,
  structure: assembler,
  video: videomaker,
  packaging: packager,
};

export function packageBody(spec: Spec): string {
  if (spec.video?.engine === "kling") return klingBrief(spec);
  return compositionHtml(spec);
}

export function createCut(
  input: CreateInput,
  opts: { id: string; now: string; release?: boolean },
): { spec: Spec; html: string } {
  let spec = blank(input, opts.id, opts.now);
  const summaries: { agentId: string; summary: string }[] = [];
  const ran: string[] = [];
  for (const agent of PREP_BENCH) {
    const result = keepWrites(agent, agent.run({ spec, prompt: input.goal }));
    spec = apply(spec, result);
    summaries.push({ agentId: agent.id, summary: result.summary });
    ran.push(agent.id);
  }
  if (spec.brief.language === "ta" && spec.content?.sections.some((section) => section.id === "sec-riddle")) {
    spec = { ...spec, brief: { ...spec.brief, durationSec: 15 } };
  }
  if (opts.release && spec.content) {
    spec = {
      ...spec,
      stage: "video",
      content: acceptAll(spec.content),
    };
    for (const agent of VIDEO_BENCH) {
      const result = keepWrites(agent, agent.run({ spec, prompt: input.goal }));
      spec = apply(spec, result);
      summaries.push({ agentId: agent.id, summary: result.summary });
      ran.push(agent.id);
    }
  }
  spec = {
    ...spec,
    revision: 1,
    status: "in-review",
    updatedAt: opts.now,
    iterations: [
      {
        id: "r1",
        revision: 1,
        at: opts.now,
        kind: "create",
        prompt: input.goal,
        agentIds: ran,
        reopened: opts.release ? [...SECTIONS] : ["brief", "content"],
        skippedLocks: [],
        assumed: false,
        summaries,
      },
    ],
  };
  return { spec, html: packageBody(spec) };
}

export function revise(
  spec: Spec,
  prompt: string,
  now: string,
  kind: "feedback" | "material" = "feedback",
): { spec: Spec; html: string } {
  const decision = sectionsForFeedback(prompt);
  const skipped = decision.sections.filter((section) => spec.locks.includes(section));
  let open = decision.sections.filter((section) => !spec.locks.includes(section));
  let next = spec;
  const summaries: { agentId: string; summary: string }[] = [];
  const ran: string[] = [];
  let allowed = open;
  if (spec.stage !== "video") {
    allowed = open.filter((section) => !VIDEO_SECTIONS.has(section));
    if (allowed.length === 0 && !spec.locks.includes("content")) allowed = ["content"];
  } else if (open.includes("content")) {
    next = {
      ...next,
      stage: "review",
      story: null,
      structure: null,
      video: null,
      packaging: null,
      content: next.content ? { ...next.content, reviewed: false } : next.content,
    };
    allowed = open.filter((section) => section === "brief" || section === "content");
  }
  for (const section of SECTIONS) {
    if (!allowed.includes(section)) continue;
    const agent = WRITERS[section];
    const result = keepWrites(agent, agent.run({ spec: next, prompt }));
    next = apply(next, result);
    if (section === "content" && next.content && spec.content) {
      next = { ...next, content: mergeContent(spec.content, next.content) };
    }
    summaries.push({ agentId: agent.id, summary: result.summary });
    ran.push(agent.id);
  }
  open = allowed;
  const revision = spec.revision + 1;
  const locks = next.locks;
  next = {
    ...next,
    revision,
    status: SECTIONS.every((section) => locks.includes(section)) ? "locked" : "in-review",
    updatedAt: now,
    iterations: [
      ...spec.iterations,
      {
        id: `r${revision}`,
        revision,
        at: now,
        kind,
        prompt,
        agentIds: ran,
        reopened: open,
        skippedLocks: skipped,
        assumed: decision.assumed,
        summaries,
      },
    ],
  };
  return { spec: next, html: packageBody(next) };
}

export function decideMedia(spec: Spec, id: string, status: MediaStatus): Spec {
  const content = requireContent(spec);
  const item = content.media.find((entry) => entry.id === id);
  if (!item) throw new PrepError("That reference is not on the page.");
  if (status === "accepted" && item.kind === "picture" && !isImageReference(item.locator)) {
    throw new PrepError("That slot is not a picture file. Add an image link, or reject it.");
  }
  if (status === "accepted" && item.kind === "video" && !item.locator.startsWith("https://")) {
    throw new PrepError("That slot has no clip. Add a link you can use, or reject it.");
  }
  return {
    ...spec,
    content: {
      ...content,
      reviewed: false,
      media: content.media.map((item) => (item.id === id ? { ...item, status } : item)),
    },
  };
}

export function decideAudio(spec: Spec, track: "voice" | "music", status: MediaStatus): Spec {
  const content = requireContent(spec);
  return {
    ...spec,
    content: {
      ...content,
      reviewed: false,
      [track]: { ...content[track], status },
    },
  };
}

export function editSection(spec: Spec, id: string, narration: string): Spec {
  const content = requireContent(spec);
  const text = narration.replace(/\s+/g, " ").trim();
  if (!text) throw new PrepError("A section needs a line.");
  if (!content.sections.some((section) => section.id === id)) throw new PrepError("That section is not on the page.");
  const sections = content.sections.map((section) => (section.id === id ? { ...section, narration: text } : section));
  return {
    ...spec,
    content: {
      ...content,
      reviewed: false,
      sections,
      voice: { ...content.voice, status: "proposed", script: sections.map((section) => section.narration).join(" ") },
    },
  };
}

export function addMedia(
  spec: Spec,
  item: { title: string; locator: string; kind: "picture" | "video"; note: string },
): Spec {
  const content = requireContent(spec);
  if (content.media.length >= 12) throw new PrepError("Twelve references is the cap on a page.");
  let locator = item.locator.trim();
  if (locator) {
    let url: URL;
    try {
      url = new URL(locator);
    } catch {
      throw new PrepError("A picture or video reference needs an https link.");
    }
    if (url.protocol !== "https:") throw new PrepError("A picture or video reference needs an https link.");
    locator = url.toString();
  }
  const media: MediaRef = {
    id: `pic-added-${content.media.length + 1}`,
    kind: item.kind,
    use: item.kind === "video" ? "footage" : "animation-reference",
    title: item.title.trim() || (item.kind === "video" ? "Video reference" : "Picture reference"),
    origin: "input",
    locator,
    license: "Filed by you. Confirm you can use it.",
    note: item.note.trim(),
    status: "proposed",
  };
  return { ...spec, content: { ...content, reviewed: false, media: [...content.media, media] } };
}

export function releaseVideo(spec: Spec, now: string): { spec: Spec; html: string } {
  const content = requireContent(spec);
  if (spec.stage === "video" && content.reviewed) return { spec, html: packageBody(spec) };
  const waiting = [
    ...content.media.filter((item) => item.status === "proposed").map((item) => item.title),
    content.voice.status === "proposed" ? "the voice" : "",
    content.music.status === "proposed" ? "the music" : "",
  ].filter(Boolean);
  if (waiting.length) {
    throw new PrepError(`Accept or reject these before video generation: ${waiting.join(", ")}.`);
  }
  if (content.voice.status !== "accepted") {
    throw new PrepError("Accept the voice script before generating. Edit the lines if the draft is wrong.");
  }
  let next: Spec = {
    ...spec,
    stage: "video",
    content: { ...content, reviewed: true },
  };
  const summaries: { agentId: string; summary: string }[] = [];
  const ran: string[] = [];
  for (const agent of VIDEO_BENCH) {
    const result = keepWrites(agent, agent.run({ spec: next, prompt: "Reviewed content, pictures, voice, and music." }));
    next = apply(next, result);
    summaries.push({ agentId: agent.id, summary: result.summary });
    ran.push(agent.id);
  }
  const revision = spec.revision + 1;
  next = {
    ...next,
    revision,
    status: "in-review",
    updatedAt: now,
    iterations: [
      ...spec.iterations,
      {
        id: `r${revision}`,
        revision,
        at: now,
        kind: "feedback",
        prompt: "Reviewed the content page, the pictures, the voice, and the music. Generate from what was accepted.",
        agentIds: ran,
        reopened: ["research", "story", "structure", "video", "packaging"],
        skippedLocks: [],
        assumed: false,
        summaries,
      },
    ],
  };
  return { spec: next, html: packageBody(next) };
}

export function localizeTamil(spec: Spec, now: string): { spec: Spec; html: string } | null {
  const content = retellInTamil(spec);
  if (!content) return null;
  let next: Spec = {
    ...spec,
    brief: { ...spec.brief, language: "ta", durationSec: 15 },
    content,
  };
  const summaries: { agentId: string; summary: string }[] = [];
  const ran = ["contentprep"];
  summaries.push({
    agentId: "contentprep",
    summary: "Opened the three-suitor riddle in Tamil, fifteen seconds, with the Kuyil male voice.",
  });
  if (next.stage === "video") {
    for (const agent of VIDEO_BENCH) {
      const result = keepWrites(agent, agent.run({ spec: next, prompt: "Tell this in Tamil." }));
      next = apply(next, result);
      summaries.push({ agentId: agent.id, summary: result.summary });
      ran.push(agent.id);
    }
  }
  const revision = spec.revision + 1;
  next = {
    ...next,
    revision,
    updatedAt: now,
    iterations: [
      ...spec.iterations,
      {
        id: `r${revision}`,
        revision,
        at: now,
        kind: "feedback",
        prompt:
          "Rebuilt from the reference as a fifteen-second Tamil opening of the three-suitor riddle. The read is Kuyil, a native Tamil voice.",
        agentIds: ran,
        reopened: next.stage === "video" ? ["content", "story", "structure", "video", "packaging"] : ["content"],
        skippedLocks: [],
        assumed: false,
        summaries,
      },
    ],
  };
  return { spec: next, html: next.stage === "video" ? packageBody(next) : "" };
}

export function repackageIllustrated(spec: Spec): { spec: Spec; html: string } | null {
  if (spec.video?.engine !== "kling") return null;
  if (!spec.packaging?.thumbnailBrief.includes("Big type")) return null;
  const result = keepWrites(packager, packager.run({ spec, prompt: spec.brief.goal }));
  const next = apply(spec, result);
  return { spec: next, html: packageBody(next) };
}

export function reopenPrep(spec: Spec, now: string): { spec: Spec; html: string } {
  const cleared: Spec = {
    ...spec,
    stage: "review",
    story: null,
    structure: null,
    video: null,
    packaging: null,
    content: null,
  };
  const result = keepWrites(contentprep, contentprep.run({ spec: cleared, prompt: spec.brief.goal }));
  let next = apply(cleared, result);
  const revision = spec.revision + 1;
  next = {
    ...next,
    stage: "review",
    revision,
    status: "in-review",
    updatedAt: now,
    iterations: [
      ...spec.iterations,
      {
        id: `r${revision}`,
        revision,
        at: now,
        kind: "feedback",
        prompt:
          "Content prep. The book link is not the script. Video stays closed until the sections, pictures, voice, and music are reviewed.",
        agentIds: ["contentprep"],
        reopened: ["content"],
        skippedLocks: [],
        assumed: false,
        summaries: [{ agentId: "contentprep", summary: result.summary }],
      },
    ],
  };
  return { spec: next, html: "" };
}

export function fileInput(spec: Spec, input: { label: string; body: string }, now: string) {
  const item: InputItem = {
    id: `in-${spec.inputs.length + 1}`,
    label: input.label.trim(),
    body: input.body.trim(),
  };
  const next: Spec = { ...spec, inputs: [...spec.inputs, item] };
  return revise(next, `New input filed: ${item.label}. ${item.body}`, now, "material");
}

export function fileReference(
  spec: Spec,
  reference: { title: string; kind: ReferenceItem["kind"]; locator: string; excerpt: string },
  now: string,
) {
  const item: ReferenceItem = {
    id: `ref-${spec.references.length + 1}`,
    title: reference.title.trim(),
    kind: reference.kind,
    locator: reference.locator.trim(),
    excerpt: reference.excerpt.trim(),
  };
  const next: Spec = { ...spec, references: [...spec.references, item] };
  return revise(
    next,
    `New reference filed: ${item.title}. ${item.excerpt || item.locator}`,
    now,
    "material",
  );
}

export function clampPace(pace: number): number {
  if (!Number.isFinite(pace)) return 1;
  return Math.min(1.25, Math.max(0.8, Math.round(pace * 20) / 20));
}

export function setPace(spec: Spec, pace: number): Spec {
  return { ...spec, brief: { ...spec.brief, pace: clampPace(pace) } };
}

export function setLock(spec: Spec, section: Section, locked: boolean, now: string): Spec {
  const locks = locked
    ? spec.locks.includes(section)
      ? spec.locks
      : [...spec.locks, section]
    : spec.locks.filter((item) => item !== section);
  const status = SECTIONS.every((item) => locks.includes(item)) ? "locked" : "in-review";
  return { ...spec, locks, status, updatedAt: now };
}

export function keepWrites(agent: AgentDef, result: AgentResult): AgentResult {
  const kept: AgentResult = { summary: result.summary };
  for (const section of agent.writes) {
    if (result[section] !== undefined) {
      if (section === "brief" && result.brief) kept.brief = result.brief;
      if (section === "content" && result.content) kept.content = result.content;
      if (section === "research" && result.research) kept.research = result.research;
      if (section === "story" && result.story) kept.story = result.story;
      if (section === "structure" && result.structure) kept.structure = result.structure;
      if (section === "video" && result.video) kept.video = result.video;
      if (section === "packaging" && result.packaging) kept.packaging = result.packaging;
    }
  }
  return kept;
}

function apply(spec: Spec, result: AgentResult): Spec {
  return {
    ...spec,
    brief: result.brief ?? spec.brief,
    content: result.content ?? spec.content,
    research: result.research ?? spec.research,
    story: result.story ?? spec.story,
    structure: result.structure ?? spec.structure,
    video: result.video ?? spec.video,
    packaging: result.packaging ?? spec.packaging,
  };
}

function blank(input: CreateInput, id: string, now: string): Spec {
  return {
    id,
    title: input.title.trim(),
    revision: 0,
    status: "draft",
    createdAt: now,
    updatedAt: now,
    lineage: null,
    locks: [],
    stage: "review",
    brief: {
      goal: input.goal.trim(),
      audience: input.audience.trim(),
      platform: input.platform,
      durationSec: input.durationSec,
      tone: input.tone.trim() || "Direct.",
      monetization: input.monetization.trim(),
      language: input.language === "ta" ? "ta" : "en",
      pace: 1,
      constraints: [],
    },
    inputs: input.inputs
      .map((item, index) => ({
        id: `in-${index + 1}`,
        label: item.label.trim() || `Input ${index + 1}`,
        body: item.body.trim(),
      }))
      .filter((item) => item.body),
    references: input.references
      .map((item, index) => ({
        id: `ref-${index + 1}`,
        title: item.title.trim() || `Reference ${index + 1}`,
        kind: item.kind,
        locator: item.locator.trim(),
        excerpt: item.excerpt.trim(),
      }))
      .filter((item) => item.excerpt || item.locator),
    content: null,
    research: null,
    story: null,
    structure: null,
    video: null,
    packaging: null,
    iterations: [],
  };
}

function acceptAll(content: ContentPage): ContentPage {
  return {
    ...content,
    reviewed: true,
    media: content.media.map((item) => ({ ...item, status: "accepted" })),
    voice: { ...content.voice, status: "accepted" },
    music: { ...content.music, status: "accepted" },
  };
}

function mergeContent(prev: ContentPage, next: ContentPage): ContentPage {
  const sections = next.sections.map((section) => {
    const old = prev.sections.find((item) => item.id === section.id);
    return old ? { ...section, narration: old.narration } : section;
  });
  const media = next.media.map((item) => {
    const old = prev.media.find((entry) => entry.id === item.id);
    return old ? { ...item, status: old.status } : item;
  });
  const extras = prev.media.filter((item) => item.origin === "input" && !media.some((entry) => entry.id === item.id));
  return {
    ...next,
    sections,
    media: [...media, ...extras].slice(0, 12),
    voice: {
      ...next.voice,
      status: prev.voice.status,
      script: sections.map((section) => section.narration).join(" "),
    },
    music: { ...next.music, status: prev.music.status },
  };
}

function requireContent(spec: Spec): ContentPage {
  if (!spec.content) throw new PrepError("Content prep has not written a page yet.");
  return spec.content;
}
