export const SECTIONS = [
  "brief",
  "research",
  "story",
  "structure",
  "video",
  "packaging",
] as const;

export type Section = (typeof SECTIONS)[number];

export const PLATFORMS = [
  { id: "youtube-short", label: "YouTube Short", aspect: "9:16", maxSec: 60 },
  { id: "tiktok", label: "TikTok", aspect: "9:16", maxSec: 60 },
  { id: "instagram-reel", label: "Instagram Reel", aspect: "9:16", maxSec: 60 },
  { id: "youtube-long", label: "YouTube", aspect: "16:9", maxSec: 180 },
  { id: "product-demo", label: "Product demo", aspect: "16:9", maxSec: 90 },
] as const;

export type PlatformId = (typeof PLATFORMS)[number]["id"];
export type Aspect = (typeof PLATFORMS)[number]["aspect"];

export type InputItem = {
  id: string;
  label: string;
  body: string;
};

export type ReferenceItem = {
  id: string;
  title: string;
  kind: "url" | "excerpt" | "note";
  locator: string;
  excerpt: string;
};

export type Brief = {
  goal: string;
  audience: string;
  platform: PlatformId;
  durationSec: number;
  tone: string;
  monetization: string;
  constraints: string[];
};

export type Finding = {
  id: string;
  claim: string;
  support: string;
  confidence: "sourced";
};

export type Research = {
  angle: string;
  findings: Finding[];
  gaps: string[];
  doNotClaim: string[];
};

export type Beat = {
  id: string;
  role: "hook" | "point" | "cta";
  line: string;
  onScreen: string;
  sourceIds: string[];
};

export type Story = {
  logline: string;
  beats: Beat[];
};

export type Scene = {
  id: string;
  beatId: string;
  role: Beat["role"];
  start: number;
  duration: number;
  purpose: string;
  visual: string;
  onScreen: string;
  voiceover: string;
  audio: string;
};

export type Structure = {
  templateId: "faceless-explainer" | "product-demo";
  templateName: string;
  scenes: Scene[];
  totalSec: number;
};

export type VideoPlan = {
  compositionId: string;
  width: number;
  height: number;
  fps: 30;
  durationSec: number;
  palette: "darkroom" | "paper";
  renderCommand: string;
};

export type Chapter = {
  at: string;
  seconds: number;
  label: string;
};

export type Packaging = {
  titles: string[];
  description: string;
  chapters: Chapter[];
  thumbnailBrief: string;
  hashtags: string[];
  sponsorSlot: string | null;
  disclosure: string;
};

export type Iteration = {
  id: string;
  revision: number;
  at: string;
  kind: "create" | "feedback" | "material";
  prompt: string;
  agentIds: string[];
  reopened: Section[];
  skippedLocks: Section[];
  assumed: boolean;
  summaries: { agentId: string; summary: string }[];
};

export type SpecStatus = "draft" | "in-review" | "locked";

export type Spec = {
  id: string;
  title: string;
  revision: number;
  status: SpecStatus;
  createdAt: string;
  updatedAt: string;
  lineage: string | null;
  locks: Section[];
  brief: Brief;
  inputs: InputItem[];
  references: ReferenceItem[];
  research: Research | null;
  story: Story | null;
  structure: Structure | null;
  video: VideoPlan | null;
  packaging: Packaging | null;
  iterations: Iteration[];
};

export type CreateInput = {
  title: string;
  goal: string;
  audience: string;
  platform: PlatformId;
  durationSec: number;
  tone: string;
  monetization: string;
  inputs: { label: string; body: string }[];
  references: {
    title: string;
    kind: ReferenceItem["kind"];
    locator: string;
    excerpt: string;
  }[];
};

export type AgentResult = {
  summary: string;
  brief?: Brief;
  research?: Research;
  story?: Story;
  structure?: Structure;
  video?: VideoPlan;
  packaging?: Packaging;
};

export type ToolRec = {
  name: string;
  phase: "now" | "next";
  purpose: string;
  monetization: string;
};

export type DomainId =
  | "intake"
  | "research"
  | "narrative"
  | "assembly"
  | "production"
  | "packaging"
  | "revision";

export type AgentDef = {
  id: string;
  name: string;
  domain: DomainId;
  reads: readonly string[];
  writes: readonly Section[];
  mustNot: readonly string[];
  job: string;
  tools: readonly ToolRec[];
  run: (ctx: { spec: Spec; prompt: string }) => AgentResult;
};

export function platformOf(id: PlatformId) {
  const found = PLATFORMS.find((item) => item.id === id);
  if (!found) throw new Error(`Unknown platform ${id}`);
  return found;
}
