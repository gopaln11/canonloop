import { readFile } from "node:fs/promises";
import path from "node:path";

export type Finding = { rule: string; detail: string };

const NAMES = ["McKinsey", "Deloitte", "PwC", "EY", "KPMG", "JPMorgan", "CIBC", "ANZ", "Capital One"];

const DECKER_ORDER = [
  "Opening SHARP",
  "Point of View",
  "General Action Step",
  "Benefit",
  "Key Point 1",
  "Key Point 2",
  "Key Point 3",
  "Point of View",
  "Specific Action Step",
  "Benefit",
  "Closing SHARP",
];

function words(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

function section(markdown: string, heading: string): string {
  const start = markdown.indexOf(`## ${heading}`);
  if (start < 0) return "";
  const rest = markdown.slice(start + heading.length + 3);
  const next = rest.search(/\n## /);
  return next < 0 ? rest : rest.slice(0, next);
}

function pngSize(bytes: Buffer): { width: number; height: number } | null {
  if (bytes.length < 24 || bytes.subarray(0, 8).toString("hex") !== "89504e470d0a1a0a") return null;
  return { width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20) };
}

export function deckerFindings(grid: string): Finding[] {
  const findings: Finding[] = [];
  let cursor = 0;
  for (const label of DECKER_ORDER) {
    const at = grid.indexOf(`**${label}**`, cursor);
    if (at < 0) findings.push({ rule: "decker-order", detail: `Missing ${label}` });
    else cursor = at + label.length;
  }
  const blocks = grid.split(/\n(?=\*\*)/);
  const take = (label: string) => {
    const block = blocks.find((row) => row.startsWith(`**${label}**`));
    return block ? block.replace(`**${label}**`, "").trim() : "";
  };
  for (const label of ["General Action Step", "Specific Action Step", "Benefit"]) {
    const matches = blocks.filter((row) => row.startsWith(`**${label}**`));
    for (const block of matches) {
      const text = block.replace(`**${label}**`, "").trim();
      const count = words(text);
      if (count < 3 || count > 5) findings.push({ rule: "decker-length", detail: `${label} has ${count} words` });
    }
  }
  const specific = take("Specific Action Step");
  if (specific && !/\b(quarter|month|week|year|20\d\d)\b/i.test(specific)) {
    findings.push({ rule: "decker-deadline", detail: "Specific action step needs a date or a quarter" });
  }
  if (/\bdeadline\b/i.test(grid)) findings.push({ rule: "decker-deadline", detail: "The word deadline is written" });
  for (const label of ["Key Point 1", "Key Point 2", "Key Point 3"]) {
    const block = blocks.find((row) => row.startsWith(`**${label}**`)) ?? "";
    const points = block.split("\n").filter((line) => line.startsWith("- ")).map((line) => line.slice(2).trim());
    if (points.length !== 3) findings.push({ rule: "decker-points", detail: `${label} needs three sub-points` });
    for (const point of points) {
      const count = words(point);
      if (count < 3 || count > 5) findings.push({ rule: "decker-length", detail: `${point} has ${count} words` });
    }
  }
  return findings;
}

export function articleFindings(article: string): Finding[] {
  const findings: Finding[] = [];
  const body = article.split("## Sources")[0] ?? article;
  const need = [
    "Democratize data product creation through domain teams",
    "Enterprise data office",
    "data engineers",
    "platform engineers",
    "data product managers",
    "data architects",
    "data analysts",
    "analytics and ML",
    "Enterprise engineers",
    "transitioned ownership",
    "standardisation",
    "marketplace",
    "application catalog",
    "research catalog",
    "expiry date",
    "source catalog",
    "domain catalog",
    "promotes it",
    "request access",
    "intake request",
    "ten cohorts",
    "Data Product Life Cycle",
  ];
  for (const phrase of need) {
    if (!article.toLowerCase().includes(phrase.toLowerCase())) {
      findings.push({ rule: "article-content", detail: `Missing ${phrase}` });
    }
  }
  if (/central team/i.test(article)) findings.push({ rule: "article-office", detail: "central team is still in the article" });
  if (/analytics and AI solutions/i.test(article)) {
    findings.push({ rule: "article-ml", detail: "The early work still says analytics and AI solutions" });
  }
  if (/machine learning models built by data science/i.test(article)) {
    findings.push({ rule: "article-ml", detail: "The removed machine-learning sentence is back" });
  }
  const standard = section(article, "Standards, catalogs, and ownership");
  const standardPara = standard.split("\n\n").find((para) => para.startsWith("The standard layer")) ?? "";
  if (/curation/i.test(standardPara)) {
    findings.push({ rule: "article-layers", detail: "The standard layer still includes curation" });
  }
  if (!/integrat/i.test(standardPara) || !/ingestion/i.test(standardPara)) {
    findings.push({ rule: "article-layers", detail: "The standard layer must cover integrating and ingestion" });
  }
  if (!/must always consume/i.test(article)) {
    findings.push({ rule: "article-catalog", detail: "Consumption rule is missing" });
  }
  const leadership = section(article, "Aligning leadership and sponsorship");
  for (const name of NAMES) {
    if (leadership.includes(name)) findings.push({ rule: "article-quotes", detail: `${name} is named in the leadership section` });
  }
  if (/publishers who followed her/i.test(article)) {
    findings.push({ rule: "article-quotes", detail: "Publisher names are stacked in one paragraph" });
  }
  for (const name of NAMES) {
    const count = body.split(name).length - 1;
    if (count > 4) findings.push({ rule: "article-names", detail: `${name} appears ${count} times before Sources` });
  }
  if (/refinery|causeway|ferry|\boil\b/i.test(article)) findings.push({ rule: "article-dropped", detail: "A dropped analogy is back" });
  if (/[—–]/.test(article)) findings.push({ rule: "article-dash", detail: "An em dash or en dash is in the article" });
  if (/^\s*\d+\|/m.test(article)) findings.push({ rule: "article-markup", detail: "A line-number prefix is in the article" });
  if (!/defining data products, which are curated by people who understand the data/.test(article)) {
    findings.push({ rule: "article-quotes", detail: "The JPMorgan data-product quote is missing" });
  }
  if (!/people who are closest to the business function/.test(article)) {
    findings.push({ rule: "article-quotes", detail: "The CIBC ownership quote is missing" });
  }
  if (!/ANZ put the ownership point plainly/.test(article)) {
    findings.push({ rule: "article-quotes", detail: "The ANZ ownership line is missing" });
  }
  return findings;
}

export async function pictureFindings(slug: string): Promise<Finding[]> {
  const findings: Finding[] = [];
  const piece = path.join(process.cwd(), "writing", "pieces", slug);
  const article = await readFile(path.join(piece, "article.md"), "utf8");
  const refs = [...article.matchAll(/!\[[^\]]*\]\((images\/[^)]+)\)/g)].map((match) => match[1]);
  if (refs.length < 6) findings.push({ rule: "picture-count", detail: `Only ${refs.length} pictures are named` });
  for (const ref of refs) {
    const name = ref.slice("images/".length);
    const local = path.join(piece, "images", name);
    const published = path.join(process.cwd(), "public", "writing", slug, "images", name);
    let localBytes: Buffer;
    let publishedBytes: Buffer;
    try {
      localBytes = await readFile(local);
      publishedBytes = await readFile(published);
    } catch {
      findings.push({ rule: "picture-file", detail: `${name} is missing from the piece or the public folder` });
      continue;
    }
    if (!localBytes.equals(publishedBytes)) findings.push({ rule: "picture-copy", detail: `${name} differs between the piece and the public folder` });
    const size = pngSize(localBytes);
    if (!size) findings.push({ rule: "picture-png", detail: `${name} is not a PNG` });
    else if (size.width < 1600 || size.height < 900) {
      findings.push({ rule: "picture-size", detail: `${name} is ${size.width} by ${size.height}` });
    }
  }
  const catalog = await readFile(path.join(piece, "sources", "diagrams", "catalogs.html"), "utf8");
  for (const phrase of ["Application catalog", "Research catalog", "expiry date", "Source catalog", "Domain catalog", "Promote"]) {
    if (!catalog.includes(phrase)) findings.push({ rule: "picture-catalog", detail: `Catalog diagram is missing ${phrase}` });
  }
  if (/Source-aligned|Domain-aligned/.test(catalog)) {
    findings.push({ rule: "picture-catalog", detail: "The catalog diagram still uses the old view names" });
  }
  const counter = await readFile(path.join(piece, "sources", "diagrams", "marketplace-counter.html"), "utf8");
  for (const phrase of ["Discover", "Request access", "health and quality", "intake request"]) {
    if (!counter.includes(phrase)) findings.push({ rule: "picture-marketplace", detail: `Marketplace picture is missing ${phrase}` });
  }
  const before = await readFile(path.join(piece, "sources", "diagrams", "02-before-cibc.html"), "utf8");
  if (!before.includes("Enterprise data office") || /Central team/.test(before)) {
    findings.push({ rule: "picture-office", detail: "The before picture still says central team" });
  }
  const after = await readFile(path.join(piece, "sources", "diagrams", "02-after-cibc.html"), "utf8");
  if (!after.includes("Enterprise data office") || !after.includes("Marketplace")) {
    findings.push({ rule: "picture-office", detail: "The after picture is missing the Enterprise data office or the marketplace" });
  }
  const paved = await readFile(path.join(piece, "sources", "diagrams", "04-paved-path.html"), "utf8");
  if (!paved.includes("Standard layer") || !paved.includes("Curation frameworks")) {
    findings.push({ rule: "picture-layers", detail: "The paved path picture does not separate the standard layer from curation" });
  }
  const roles = await readFile(path.join(piece, "sources", "diagrams", "03-operating-model-loop.html"), "utf8");
  if (!roles.includes("marketplace")) {
    findings.push({ rule: "picture-marketplace", detail: "The operating model picture still sends consumers to the catalog" });
  }
  return findings;
}

export async function validatePiece(slug: string): Promise<Finding[]> {
  const piece = path.join(process.cwd(), "writing", "pieces", slug);
  const [article, grid] = await Promise.all([
    readFile(path.join(piece, "article.md"), "utf8"),
    readFile(path.join(piece, "grid.md"), "utf8"),
  ]);
  return [...articleFindings(article), ...deckerFindings(grid), ...(await pictureFindings(slug))];
}
