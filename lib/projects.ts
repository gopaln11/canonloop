import { specMarkdown } from "../agents/markdown";
import {
  addMedia,
  clampPace,
  createCut,
  decideAudio,
  decideMedia,
  editSection,
  fileInput,
  fileReference,
  packageBody,
  PrepError,
  releaseVideo,
  reopenPrep,
  setPace,
  localizeTamil,
  repackageIllustrated,
  revise,
  setLock,
} from "../agents/pipeline";
import { bookUrl } from "../agents/prep/contentprep";
import { buildHouseCut, HOUSE_AT, HOUSE_ID, HOUSE_OWNER } from "../agents/sample";
import type { CreateInput, MediaStatus, Section, Spec } from "../agents/types";
import { sql } from "./db";
import { readPublicPage } from "./retrieve";

export class BenchError extends Error {}

export type ProjectRow = {
  id: string;
  title: string;
  house: boolean;
  canWrite: boolean;
  historical: boolean;
  revisions: number[];
  spec: Spec;
  compositionHtml: string;
  updatedAt: string;
};

export type ProjectCard = {
  id: string;
  title: string;
  house: boolean;
  status: string;
  revision: number;
  platform: string;
  durationSec: number;
  updatedAt: string;
};

type Stored = {
  id: string;
  owner: string;
  title: string;
  spec: unknown;
  composition_html: string;
  updated_at: unknown;
};

export async function listProjects(owner: string): Promise<ProjectCard[]> {
  await ensureHouse();
  const rows = await sql<{
    id: string;
    owner: string;
    title: string;
    status: string;
    revision: number | string;
    platform: string;
    duration: number | string;
    updated_at: unknown;
  }>(
    `select id, owner, title,
      spec->>'status' as status,
      spec->>'revision' as revision,
      spec->'brief'->>'platform' as platform,
      spec->'brief'->>'durationSec' as duration,
      updated_at
    from projects
    where owner = $1 or owner = $2
    order by (owner = $2) desc, updated_at desc`,
    [owner, HOUSE_OWNER],
  );
  return rows.map((row) => ({
    id: row.id,
    title: row.title,
    house: row.owner === HOUSE_OWNER,
    status: row.status,
    revision: Number(row.revision),
    platform: row.platform,
    durationSec: Number(row.duration),
    updatedAt: iso(row.updated_at),
  }));
}

export async function readProject(
  owner: string,
  id: string,
  revision?: number,
): Promise<ProjectRow | null> {
  await ensureHouse();
  const rows = await sql<Stored>(
    `select id, owner, title, spec, composition_html, updated_at
     from projects
     where id = $1 and (owner = $2 or owner = $3)`,
    [id, owner, HOUSE_OWNER],
  );
  const row = rows[0];
  if (!row) return null;
  const revisions = await sql<{ revision: number | string }>(
    "select revision from project_revisions where project_id = $1 order by revision",
    [id],
  );
  let numbers = revisions.map((item) => Number(item.revision));
  let spec = asSpec(row.spec);
  let html = row.composition_html;
  let historical = false;
  const viewingCurrent = revision === undefined || revision === spec.revision;
  if (viewingCurrent && row.owner === owner && (skippedPrep(spec) || missedBookLink(spec))) {
    const opened = reopenPrep(spec, new Date().toISOString());
    const noted = await annotateRetrieval(opened.spec);
    await save(owner, noted, "", new Date().toISOString());
    spec = noted;
    html = "";
    if (!numbers.includes(spec.revision)) numbers = [...numbers, spec.revision];
  }
  const spoken = viewingCurrent && row.owner === owner ? localizeTamil(spec, new Date().toISOString()) : null;
  if (spoken) {
    await save(owner, spoken.spec, spoken.html, spoken.spec.updatedAt);
    spec = spoken.spec;
    html = spoken.html;
    if (!numbers.includes(spec.revision)) numbers = [...numbers, spec.revision];
  }
  const refreshed = viewingCurrent && row.owner === owner ? repackageIllustrated(spec) : null;
  if (refreshed) {
    const now = new Date().toISOString();
    await save(owner, refreshed.spec, refreshed.html, now);
    await sql(
      `update project_revisions set spec = $1::jsonb, composition_html = $2 where project_id = $3 and revision = $4`,
      [JSON.stringify(refreshed.spec), refreshed.html, spec.id, spec.revision],
    );
    spec = refreshed.spec;
    html = refreshed.html;
  }
  if (revision !== undefined && revision !== spec.revision) {
    const snap = await sql<{ spec: unknown; composition_html: string }>(
      "select spec, composition_html from project_revisions where project_id = $1 and revision = $2",
      [id, revision],
    );
    if (!snap[0]) return null;
    spec = asSpec(snap[0].spec);
    html = snap[0].composition_html;
    historical = true;
  }
  return {
    id: row.id,
    title: row.title,
    house: row.owner === HOUSE_OWNER,
    canWrite: row.owner === owner && !historical,
    historical,
    revisions: numbers,
    spec,
    compositionHtml: html,
    updatedAt: iso(row.updated_at),
  };
}

export async function createProject(owner: string, input: CreateInput, now: string): Promise<ProjectRow> {
  const count = await sql<{ count: string }>(
    "select count(*)::text as count from projects where owner = $1",
    [owner],
  );
  if (Number(count[0]?.count ?? 0) >= 40) {
    throw new BenchError("Forty cuts is the cap on this bench. Lock or delete one first.");
  }
  const id = `cut-${crypto.randomUUID()}`;
  const cut = createCut(input, { id, now });
  const spec = await annotateRetrieval(cut.spec);
  await insertProject(owner, spec, packageBody(spec), now);
  const project = await readProject(owner, id);
  if (!project) throw new BenchError("The cut was written and then could not be read.");
  return project;
}

export async function duplicateProject(owner: string, id: string, now: string): Promise<ProjectRow> {
  const source = await readProject(owner, id);
  if (!source) throw new BenchError("That cut is not on the bench.");
  const count = await sql<{ count: string }>(
    "select count(*)::text as count from projects where owner = $1",
    [owner],
  );
  if (Number(count[0]?.count ?? 0) >= 40) {
    throw new BenchError("Forty cuts is the cap on this bench. Lock or delete one first.");
  }
  const nextId = `cut-${crypto.randomUUID()}`;
  const spec: Spec = {
    ...source.spec,
    id: nextId,
    lineage: source.id,
    locks: [],
    status: "in-review",
    updatedAt: now,
  };
  await insertProject(owner, spec, source.compositionHtml, now);
  const project = await readProject(owner, nextId);
  if (!project) throw new BenchError("The duplicate was written and then could not be read.");
  return project;
}

export async function feedbackProject(owner: string, id: string, prompt: string, now: string) {
  const current = await owned(owner, id);
  const cut = revise(current, prompt, now, "feedback");
  await save(owner, cut.spec, cut.html, now);
  return readProject(owner, id);
}

export async function materialProject(
  owner: string,
  id: string,
  material:
    | { kind: "input"; label: string; body: string }
    | { kind: "reference"; title: string; referenceKind: "url" | "excerpt" | "note"; locator: string; excerpt: string },
  now: string,
) {
  const current = await owned(owner, id);
  if (material.kind === "input" && current.inputs.length >= 8) {
    throw new BenchError("Eight inputs is the cap on a cut.");
  }
  if (material.kind === "reference" && current.references.length >= 6) {
    throw new BenchError("Six references is the cap on a cut.");
  }
  const cut =
    material.kind === "input"
      ? fileInput(current, { label: material.label, body: material.body }, now)
      : fileReference(
          current,
          {
            title: material.title,
            kind: material.referenceKind,
            locator: material.locator,
            excerpt: material.excerpt,
          },
          now,
        );
  await save(owner, cut.spec, cut.html, now);
  return readProject(owner, id);
}

export async function lockProject(owner: string, id: string, section: Section, locked: boolean, now: string) {
  const current = await owned(owner, id);
  const spec = setLock(current, section, locked, now);
  const html = await currentHtml(id);
  await save(owner, spec, html, now);
  return readProject(owner, id);
}

export async function reviewProject(
  owner: string,
  id: string,
  action:
    | { action: "media"; id: string; status: MediaStatus }
    | { action: "audio"; track: "voice" | "music"; status: MediaStatus }
    | { action: "section"; id: string; narration: string }
    | { action: "add-media"; title: string; locator: string; kind: "picture" | "video"; note: string }
    | { action: "release" }
    | { action: "rebuild" }
    | { action: "pace"; pace: number },
  now: string,
) {
  const current = await owned(owner, id);
  try {
    if (action.action === "release") {
      const cut = releaseVideo(current, now);
      await save(owner, cut.spec, cut.html, now);
    } else if (action.action === "pace") {
      const spec = setPace(current, action.pace);
      await save(owner, { ...spec, updatedAt: now }, packageBody(spec), now);
    } else if (action.action === "rebuild") {
      const cut = reopenPrep(current, now);
      const noted = await annotateRetrieval(cut.spec);
      await save(owner, noted, "", now);
    } else {
      const spec =
        action.action === "media"
          ? decideMedia(current, action.id, action.status)
          : action.action === "audio"
            ? decideAudio(current, action.track, action.status)
            : action.action === "section"
              ? editSection(current, action.id, action.narration)
              : addMedia(current, action);
      await save(owner, { ...spec, updatedAt: now }, packageBody(spec), now);
    }
  } catch (error) {
    if (error instanceof PrepError) throw new BenchError(error.message);
    throw error;
  }
  return readProject(owner, id);
}

export async function deleteProject(owner: string, id: string): Promise<boolean> {
  if (id === HOUSE_ID) return false;
  const rows = await sql<{ id: string }>(
    "delete from projects where id = $1 and owner = $2 returning id",
    [id, owner],
  );
  return Boolean(rows[0]);
}

export async function projectDocument(owner: string, id: string, revision?: number): Promise<{ filename: string; body: string } | null> {
  const project = await readProject(owner, id, revision);
  if (!project) return null;
  return {
    filename: `${project.spec.title.replace(/[^\w]+/g, "-").replace(/^-|-$/g, "").toLowerCase() || "spec"}.md`,
    body: specMarkdown(project.spec),
  };
}

export async function projectComposition(owner: string, id: string, revision?: number): Promise<string | null> {
  const project = await readProject(owner, id, revision);
  if (!project) return null;
  return project.compositionHtml;
}

async function owned(owner: string, id: string): Promise<Spec> {
  const rows = await sql<Stored>(
    "select id, owner, title, spec, composition_html, updated_at from projects where id = $1 and owner = $2",
    [id, owner],
  );
  const row = rows[0];
  if (!row) throw new BenchError("That cut is not yours to revise.");
  return asSpec(row.spec);
}

async function currentHtml(id: string): Promise<string> {
  const rows = await sql<{ composition_html: string }>(
    "select composition_html from projects where id = $1",
    [id],
  );
  return rows[0]?.composition_html ?? "";
}

async function insertProject(owner: string, spec: Spec, html: string, now: string) {
  await sql(
    `insert into projects (id, owner, title, spec, composition_html, created_at, updated_at)
     values ($1, $2, $3, $4::jsonb, $5, $6::timestamptz, $6::timestamptz)`,
    [spec.id, owner, spec.title, JSON.stringify(spec), html, now],
  );
  await sql(
    `insert into project_revisions (project_id, revision, spec, composition_html)
     values ($1, $2, $3::jsonb, $4)
     on conflict (project_id, revision) do nothing`,
    [spec.id, spec.revision, JSON.stringify(spec), html],
  );
}

async function save(owner: string, spec: Spec, html: string, now: string) {
  const rows = await sql<{ id: string }>(
    `update projects
     set title = $1, spec = $2::jsonb, composition_html = $3, updated_at = $4::timestamptz
     where id = $5 and owner = $6
     returning id`,
    [spec.title, JSON.stringify(spec), html, now, spec.id, owner],
  );
  if (!rows[0]) throw new BenchError("That cut is not yours to revise.");
  await sql(
    `insert into project_revisions (project_id, revision, spec, composition_html)
     values ($1, $2, $3::jsonb, $4)
     on conflict (project_id, revision) do nothing`,
    [spec.id, spec.revision, JSON.stringify(spec), html],
  );
}

async function ensureHouse() {
  const cut = buildHouseCut();
  await sql(
    `insert into projects (id, owner, title, spec, composition_html, created_at, updated_at)
     values ($1, $2, $3, $4::jsonb, $5, $6::timestamptz, $6::timestamptz)
     on conflict (id) do update set
       title = excluded.title,
       spec = excluded.spec,
       composition_html = excluded.composition_html,
       updated_at = excluded.updated_at
     where projects.owner = excluded.owner`,
    [HOUSE_ID, HOUSE_OWNER, cut.spec.title, JSON.stringify(cut.spec), cut.html, HOUSE_AT],
  );
  await sql(
    `insert into project_revisions (project_id, revision, spec, composition_html)
     values ($1, $2, $3::jsonb, $4)
     on conflict (project_id, revision) do update set
       spec = excluded.spec,
       composition_html = excluded.composition_html`,
    [HOUSE_ID, cut.spec.revision, JSON.stringify(cut.spec), cut.html],
  );
}

function asSpec(value: unknown): Spec {
  const parsed = (typeof value === "string" ? JSON.parse(value) : value) as Spec;
  return {
    ...parsed,
    stage: parsed.stage ?? (parsed.video ? "video" : "review"),
    content: parsed.content ?? null,
    brief: {
      ...parsed.brief,
      language: parsed.brief?.language === "ta" || parsed.brief?.language === "en" ? parsed.brief.language : "",
      pace: clampPace(parsed.brief?.pace),
    },
  };
}

function skippedPrep(spec: Spec): boolean {
  if (spec.content) return false;
  return (spec.story?.beats ?? []).some((beat) => /^https?:\/\//i.test(beat.line.trim()));
}

function missedBookLink(spec: Spec): boolean {
  if (!spec.content || spec.stage === "video") return false;
  const url = bookUrl(spec);
  if (!url) return false;
  let host = "";
  try {
    host = new URL(url).hostname;
  } catch {
    return false;
  }
  const seen =
    spec.content.retrieval.includes(host) || spec.content.media.some((item) => item.locator.startsWith(url));
  return !seen;
}

async function annotateRetrieval(spec: Spec): Promise<Spec> {
  if (!spec.content) return spec;
  const link = bookUrl(spec);
  if (!link) return spec;
  const note = await readPublicPage(link);
  return { ...spec, content: { ...spec.content, retrieval: `${note} ${spec.content.retrieval}` } };
}

function iso(value: unknown): string {
  if (value instanceof Date) return value.toISOString();
  return String(value);
}
