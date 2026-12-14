import {
  PLATFORMS,
  type CreateInput,
  type MediaStatus,
  type PlatformId,
  type ReferenceItem,
  type Section,
} from "./types";
import { SECTIONS } from "./types";

const PLATFORM_IDS = new Set<string>(PLATFORMS.map((item) => item.id));
const KINDS = new Set(["url", "excerpt", "note"]);

export function parseCreate(body: unknown): { ok: true; value: CreateInput } | { ok: false; error: string } {
  if (!body || typeof body !== "object") return { ok: false, error: "The brief was empty." };
  const record = body as Record<string, unknown>;
  const title = stringField(record.title, 100);
  const goal = stringField(record.goal, 800);
  const audience = stringField(record.audience, 160);
  const tone = stringField(record.tone, 160);
  const monetization = stringField(record.monetization, 400);
  if (!title) return { ok: false, error: "Give the cut a title." };
  if (!goal) return { ok: false, error: "Write the goal in a sentence or two." };
  if (typeof record.platform !== "string" || !PLATFORM_IDS.has(record.platform)) {
    return { ok: false, error: "Pick a platform." };
  }
  const duration = typeof record.durationSec === "number" ? record.durationSec : Number(record.durationSec);
  if (!Number.isFinite(duration)) return { ok: false, error: "Set a length in seconds." };
  const inputs = parseInputs(record.inputs);
  if (!inputs.ok) return inputs;
  const references = parseReferences(record.references);
  if (!references.ok) return references;
  const sourced =
    inputs.value.some((item) => item.body) ||
    references.value.some((item) => item.excerpt || item.locator);
  if (!sourced) return { ok: false, error: "File a book URL, a pasted passage, or an input." };
  return {
    ok: true,
    value: {
      title,
      goal,
      audience,
      platform: record.platform as PlatformId,
      durationSec: duration,
      tone,
      monetization,
      language: record.language === "ta" ? "ta" : "en",
      inputs: inputs.value,
      references: references.value,
    },
  };
}

export function parsePrompt(body: unknown): { ok: true; prompt: string } | { ok: false; error: string } {
  if (!body || typeof body !== "object") return { ok: false, error: "Write a prompt first." };
  const prompt = stringField((body as Record<string, unknown>).prompt, 1000);
  if (!prompt) return { ok: false, error: "Write a prompt first." };
  return { ok: true, prompt };
}

export function parseLock(
  body: unknown,
): { ok: true; section: Section; locked: boolean } | { ok: false; error: string } {
  if (!body || typeof body !== "object") return { ok: false, error: "Name a section to lock." };
  const record = body as Record<string, unknown>;
  if (typeof record.section !== "string" || !SECTIONS.includes(record.section as Section)) {
    return { ok: false, error: "That section is not on the spec." };
  }
  if (typeof record.locked !== "boolean") return { ok: false, error: "Say whether the section locks." };
  return { ok: true, section: record.section as Section, locked: record.locked };
}

export function parseMaterial(
  body: unknown,
):
  | { ok: true; kind: "input"; label: string; body: string }
  | {
      ok: true;
      kind: "reference";
      title: string;
      referenceKind: ReferenceItem["kind"];
      locator: string;
      excerpt: string;
    }
  | { ok: false; error: string } {
  if (!body || typeof body !== "object") return { ok: false, error: "Nothing to file." };
  const record = body as Record<string, unknown>;
  if (record.kind === "input") {
    const label = stringField(record.label, 80) || "Note";
    const text = stringField(record.body, 1500);
    if (!text) return { ok: false, error: "Write the input." };
    return { ok: true, kind: "input", label, body: text };
  }
  if (record.kind === "reference") {
    const title = stringField(record.title, 120);
    const excerpt = stringField(record.excerpt, 2000);
    const locator = stringField(record.locator, 300);
    const referenceKind = record.referenceKind;
    if (!title) return { ok: false, error: "Name the reference." };
    if (!excerpt && !locator) return { ok: false, error: "Add an excerpt or a locator." };
    if (typeof referenceKind !== "string" || !KINDS.has(referenceKind)) {
      return { ok: false, error: "Pick what kind of reference this is." };
    }
    return {
      ok: true,
      kind: "reference",
      title,
      referenceKind: referenceKind as ReferenceItem["kind"],
      locator,
      excerpt,
    };
  }
  return { ok: false, error: "File an input or a reference." };
}

function parseInputs(
  value: unknown,
): { ok: true; value: { label: string; body: string }[] } | { ok: false; error: string } {
  if (value === undefined) return { ok: true, value: [] };
  if (!Array.isArray(value)) return { ok: false, error: "Inputs should be a list." };
  if (value.length > 8) return { ok: false, error: "Eight inputs is the cap on a cut." };
  const inputs: { label: string; body: string }[] = [];
  for (const item of value) {
    if (!item || typeof item !== "object") return { ok: false, error: "One of the inputs was blank." };
    const record = item as Record<string, unknown>;
    inputs.push({
      label: stringField(record.label, 80),
      body: stringField(record.body, 1500),
    });
  }
  return { ok: true, value: inputs.filter((item) => item.body) };
}

function parseReferences(value: unknown):
  | {
      ok: true;
      value: { title: string; kind: ReferenceItem["kind"]; locator: string; excerpt: string }[];
    }
  | { ok: false; error: string } {
  if (value === undefined) return { ok: true, value: [] };
  if (!Array.isArray(value)) return { ok: false, error: "References should be a list." };
  if (value.length > 6) return { ok: false, error: "Six references is the cap on a cut." };
  const references: {
    title: string;
    kind: ReferenceItem["kind"];
    locator: string;
    excerpt: string;
  }[] = [];
  for (const item of value) {
    if (!item || typeof item !== "object") return { ok: false, error: "One of the references was blank." };
    const record = item as Record<string, unknown>;
    const kind = typeof record.kind === "string" && KINDS.has(record.kind) ? record.kind : "note";
    references.push({
      title: stringField(record.title, 120),
      kind: kind as ReferenceItem["kind"],
      locator: stringField(record.locator, 800),
      excerpt: stringField(record.excerpt, 2000),
    });
  }
  return { ok: true, value: references.filter((item) => item.excerpt || item.locator) };
}

const STATUSES = new Set<MediaStatus>(["proposed", "accepted", "rejected"]);

export function parseReview(
  body: unknown,
):
  | { ok: true; action: "media"; id: string; status: MediaStatus }
  | { ok: true; action: "audio"; track: "voice" | "music"; status: MediaStatus }
  | { ok: true; action: "section"; id: string; narration: string }
  | { ok: true; action: "add-media"; title: string; locator: string; kind: "picture" | "video"; note: string }
  | { ok: true; action: "release" }
  | { ok: true; action: "rebuild" }
  | { ok: true; action: "pace"; pace: number }
  | { ok: false; error: string } {
  if (!body || typeof body !== "object") return { ok: false, error: "Nothing to review." };
  const record = body as Record<string, unknown>;
  if (record.action === "pace") {
    const pace = typeof record.pace === "number" ? record.pace : Number(record.pace);
    if (!Number.isFinite(pace)) return { ok: false, error: "Set a pace between 0.8 and 1.25." };
    return { ok: true, action: "pace", pace };
  }
  if (record.action === "release") return { ok: true, action: "release" };
  if (record.action === "rebuild") return { ok: true, action: "rebuild" };
  if (record.action === "media" || record.action === "audio") {
    if (typeof record.status !== "string" || !STATUSES.has(record.status as MediaStatus)) {
      return { ok: false, error: "Accept or reject it." };
    }
    const status = record.status as MediaStatus;
    if (record.action === "audio") {
      if (record.track !== "voice" && record.track !== "music") return { ok: false, error: "Name the voice or the music." };
      return { ok: true, action: "audio", track: record.track, status };
    }
    const id = stringField(record.id, 80);
    if (!id) return { ok: false, error: "Name the reference." };
    return { ok: true, action: "media", id, status };
  }
  if (record.action === "section") {
    const id = stringField(record.id, 80);
    const narration = stringField(record.narration, 2000);
    if (!id || !narration) return { ok: false, error: "A section needs a line." };
    return { ok: true, action: "section", id, narration };
  }
  if (record.action === "add-media") {
    const kind = record.kind === "video" ? "video" : record.kind === "picture" ? "picture" : "";
    if (!kind) return { ok: false, error: "Say whether this is a picture or a video." };
    return {
      ok: true,
      action: "add-media",
      title: stringField(record.title, 120),
      locator: stringField(record.locator, 800),
      kind,
      note: stringField(record.note, 400),
    };
  }
  return { ok: false, error: "That review action is not on the page." };
}

function stringField(value: unknown, max: number): string {
  if (typeof value !== "string") return "";
  return value.replace(/\s+/g, " ").trim().slice(0, max);
}
