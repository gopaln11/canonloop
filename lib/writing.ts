import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

const ROOT = path.join(process.cwd(), "writing", "pieces");

export type Piece = {
  slug: string;
  title: string;
  brief: string;
  grid: string;
  article: string;
  savedVersion: string;
  technicalVersion: string;
  firstVersion: string;
  acceptedVersion: string;
  reviewTracker: string;
  reviewExchange: string;
};

async function readOptional(file: string): Promise<string> {
  try {
    return await readFile(file, "utf8");
  } catch {
    return "";
  }
}

function safeSlug(slug: string): boolean {
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug);
}

function titleOf(article: string, slug: string): string {
  const line = article.split("\n").find((row) => row.startsWith("# "));
  return line ? line.slice(2).trim() : slug;
}

export async function listPieces(): Promise<{ slug: string; title: string }[]> {
  const entries = await readdir(ROOT, { withFileTypes: true });
  const pieces = [];
  for (const entry of entries) {
    if (!entry.isDirectory() || !safeSlug(entry.name)) continue;
    const article = await readFile(path.join(ROOT, entry.name, "article.md"), "utf8");
    pieces.push({ slug: entry.name, title: titleOf(article, entry.name) });
  }
  return pieces.sort((a, b) => a.title.localeCompare(b.title));
}

export async function readPiece(slug: string): Promise<Piece | null> {
  if (!safeSlug(slug)) return null;
  const dir = path.join(ROOT, slug);
  try {
    const [brief, grid, article, technicalVersion, savedVersion, firstVersion, acceptedVersion] = await Promise.all([
      readFile(path.join(dir, "brief.md"), "utf8"),
      readFile(path.join(dir, "grid.md"), "utf8"),
      readFile(path.join(dir, "article.md"), "utf8"),
      readFile(path.join(dir, "sources", "article-v4-technical.md"), "utf8"),
      readFile(path.join(dir, "sources", "article-v3-causeway.md"), "utf8"),
      readFile(path.join(dir, "sources", "article-v1.md"), "utf8"),
      readFile(path.join(dir, "sources", "article-v8-cibc.md"), "utf8"),
    ]);
    const [reviewTracker, reviewExchange] = await Promise.all([
      readOptional(path.join(dir, "sources", "review-tracker.md")),
      readOptional(path.join(dir, "sources", "review-kelly.md")),
    ]);
    return {
      slug,
      title: titleOf(article, slug),
      brief,
      grid,
      article,
      technicalVersion,
      savedVersion,
      firstVersion,
      acceptedVersion,
      reviewTracker,
      reviewExchange,
    };
  } catch {
    return null;
  }
}
