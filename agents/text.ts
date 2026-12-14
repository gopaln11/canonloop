export function clean(text: string): string {
  return text.replace(/\s+/g, " ").trim();
}

export function clip(text: string, max: number): string {
  const value = clean(text);
  if (value.length <= max) return value;
  return `${value.slice(0, Math.max(1, max - 1)).trimEnd()}…`;
}

export function words(text: string, count: number): string {
  return clean(text).split(" ").filter(Boolean).slice(0, count).join(" ");
}

const WEAK = new Set([
  "a",
  "an",
  "and",
  "before",
  "for",
  "in",
  "of",
  "on",
  "or",
  "the",
  "to",
  "with",
]);

export function phrase(text: string, maxWords: number): string {
  const cleaned = clean(text).replace(/[.?!]+$/g, "");
  let parts = cleaned.split(" ").filter(Boolean);
  const orAt = parts.findIndex((part) => part.toLowerCase() === "or");
  if (orAt > 1 && parts.length > maxWords) parts = parts.slice(0, orAt);
  else parts = parts.slice(0, maxWords);
  while (parts.length > 2 && WEAK.has(parts[parts.length - 1].toLowerCase().replace(/[^a-z]/g, ""))) {
    parts.pop();
  }
  if (parts.length) parts[parts.length - 1] = parts[parts.length - 1].replace(/[,:;]+$/g, "");
  return parts.join(" ");
}

export function wordCount(text: string): number {
  const value = clean(text);
  return value ? value.split(" ").length : 0;
}

export function firstSentence(text: string): string {
  const value = clean(text);
  const match = value.match(/^[\s\S]*?[.!?](?=\s|$)/);
  return (match ? match[0] : value).trim();
}

export function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

const STOP = new Set([
  "about",
  "after",
  "again",
  "could",
  "should",
  "enough",
  "people",
  "starting",
  "there",
  "their",
  "whether",
  "which",
  "while",
  "would",
  "where",
]);

export function keywords(prompt: string): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const word of prompt.toLowerCase().split(/[^a-z0-9]+/)) {
    if (word.length < 5 || STOP.has(word) || seen.has(word)) continue;
    seen.add(word);
    out.push(word);
  }
  return out;
}

export function paidPlacement(text: string): { affiliate: boolean; sponsor: boolean } {
  const stripped = text
    .replace(/\bno\s+affiliates?\b/gi, "")
    .replace(/\bwithout\s+(?:an?\s+)?affiliates?\b/gi, "")
    .replace(/\bno\s+sponsors?\b/gi, "")
    .replace(/\bnot\s+sponsored\b/gi, "");
  return {
    affiliate: /\baffiliates?\b/i.test(stripped),
    sponsor: /\bsponsors?\b|\bsponsored\b/i.test(stripped),
  };
}

export function isImageReference(locator: string): boolean {
  if (!locator.startsWith("https://")) return false;
  try {
    const url = new URL(locator);
    if (url.hostname === "commons.wikimedia.org" || url.hostname.endsWith(".wikimedia.org")) return true;
    return /\.(png|jpe?g|gif|webp)$/i.test(url.pathname);
  } catch {
    return false;
  }
}

export function stamp(seconds: number): string {
  const whole = Math.max(0, Math.floor(seconds));
  const minutes = Math.floor(whole / 60);
  const rest = whole % 60;
  return `${minutes}:${rest.toString().padStart(2, "0")}`;
}
