import { PLATFORMS, type CreateInput, type PlatformId, type ReferenceItem, type Section } from "./types";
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
    inputs.value.some((item) => item.body) || references.value.some((item) => item.excerpt);
  if (!sourced) return { ok: false, error: "File at least one input or a reference excerpt." };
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
      locator: stringField(record.locator, 300),
      excerpt: stringField(record.excerpt, 2000),
    });
  }
  return { ok: true, value: references.filter((item) => item.excerpt || item.locator) };
}

function stringField(value: unknown, max: number): string {
  if (typeof value !== "string") return "";
  return value.replace(/\s+/g, " ").trim().slice(0, max);
}
