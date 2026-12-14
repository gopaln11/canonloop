import { assembler } from "./assembly/assembler";
import { briefkeeper } from "./intake/briefkeeper";
import { storywright } from "./narrative/storywright";
import { packager } from "./packaging/packager";
import { videomaker } from "./production/videomaker";
import { compositionHtml } from "./production/hyperframes";
import { researcher } from "./research/researcher";
import { revisionistMeta, sectionsForFeedback } from "./revision/revisionist";
import {
  SECTIONS,
  type AgentDef,
  type AgentResult,
  type CreateInput,
  type DomainId,
  type InputItem,
  type ReferenceItem,
  type Section,
  type Spec,
  type ToolRec,
} from "./types";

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

export const bench: AgentDef[] = [
  briefkeeper,
  researcher,
  storywright,
  assembler,
  videomaker,
  packager,
];

export const roster: RosterEntry[] = [...bench, revisionistMeta];

const WRITERS: Record<Section, AgentDef> = {
  brief: briefkeeper,
  research: researcher,
  story: storywright,
  structure: assembler,
  video: videomaker,
  packaging: packager,
};

export function createCut(input: CreateInput, opts: { id: string; now: string }): { spec: Spec; html: string } {
  let spec = blank(input, opts.id, opts.now);
  const summaries: { agentId: string; summary: string }[] = [];
  for (const agent of bench) {
    const result = keepWrites(agent, agent.run({ spec, prompt: input.goal }));
    spec = apply(spec, result);
    summaries.push({ agentId: agent.id, summary: result.summary });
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
        agentIds: bench.map((agent) => agent.id),
        reopened: [...SECTIONS],
        skippedLocks: [],
        assumed: false,
        summaries,
      },
    ],
  };
  return { spec, html: compositionHtml(spec) };
}

export function revise(
  spec: Spec,
  prompt: string,
  now: string,
  kind: "feedback" | "material" = "feedback",
): { spec: Spec; html: string } {
  const decision = sectionsForFeedback(prompt);
  const skipped = decision.sections.filter((section) => spec.locks.includes(section));
  const open = decision.sections.filter((section) => !spec.locks.includes(section));
  let next = spec;
  const summaries: { agentId: string; summary: string }[] = [];
  const ran: string[] = [];
  for (const section of SECTIONS) {
    if (!open.includes(section)) continue;
    const agent = WRITERS[section];
    const result = keepWrites(agent, agent.run({ spec: next, prompt }));
    next = apply(next, result);
    summaries.push({ agentId: agent.id, summary: result.summary });
    ran.push(agent.id);
  }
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
  return { spec: next, html: compositionHtml(next) };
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
    brief: {
      goal: input.goal.trim(),
      audience: input.audience.trim(),
      platform: input.platform,
      durationSec: input.durationSec,
      tone: input.tone.trim() || "Direct.",
      monetization: input.monetization.trim(),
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
    research: null,
    story: null,
    structure: null,
    video: null,
    packaging: null,
    iterations: [],
  };
}
