import { lookup } from "node:dns/promises";
import { isIP } from "node:net";

export async function readPublicPage(raw: string): Promise<string> {
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return "The book link is not a URL this bench can open.";
  }
  if (url.protocol !== "https:") return "Only an https link is opened.";
  if (await isPrivateHost(url.hostname)) return "That host is not a public page.";
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 6000);
  try {
    const response = await fetch(url, {
      redirect: "manual",
      signal: controller.signal,
      headers: { "user-agent": "Canonloop/content-prep" },
    });
    if (response.status >= 300 && response.status < 400) {
      return `${url.hostname} redirected instead of showing the book. The file was not read.`;
    }
    if (!response.ok) return `${url.hostname} returned ${response.status}. The file was not read.`;
    const type = response.headers.get("content-type") ?? "";
    if (!/text|html|json/i.test(type)) {
      return `${url.hostname} did not return a readable page. The file was not read.`;
    }
    const bytes = new Uint8Array(await response.arrayBuffer()).slice(0, 80_000);
    const text = new TextDecoder()
      .decode(bytes)
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<[^>]+>/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    if (/sign in|log in|subscribe to read/i.test(text)) {
      return `${url.hostname} showed a sign-in wall, not the book. Paste the tale, or accept the public-domain outline on this page.`;
    }
    if (text.length < 80) return `${url.hostname} returned almost no text. The book was not read.`;
    return `${url.hostname} returned a public page. The book was not copied into the script. Paste the passage you want spoken.`;
  } catch {
    return "The book link could not be opened from this bench. Paste the tale, or review the outline already on the page.";
  } finally {
    clearTimeout(timer);
  }
}

export async function readPublicBytes(raw: string, maxBytes: number): Promise<Uint8Array> {
  let current = raw;
  for (let hop = 0; hop < 4; hop += 1) {
    let url: URL;
    try {
      url = new URL(current);
    } catch {
      throw new Error("That picture link could not be opened.");
    }
    if (url.protocol !== "https:") throw new Error("That picture link could not be opened.");
    if (await isPrivateHost(url.hostname)) throw new Error("That picture link could not be opened.");
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 12000);
    try {
      const response = await fetch(url, {
        redirect: "manual",
        signal: controller.signal,
        headers: { "user-agent": "Canonloop/preview" },
      });
      if (response.status >= 300 && response.status < 400) {
        const next = response.headers.get("location");
        if (!next) throw new Error("That picture link could not be opened.");
        current = new URL(next, url).toString();
        continue;
      }
      if (!response.ok) throw new Error("That picture link could not be opened.");
      const bytes = new Uint8Array(await response.arrayBuffer());
      if (bytes.byteLength === 0 || bytes.byteLength > maxBytes) {
        throw new Error("That picture is too large to preview.");
      }
      return bytes;
    } catch (error) {
      if (error instanceof Error && error.message.startsWith("That picture")) throw error;
      throw new Error("That picture link could not be opened.");
    } finally {
      clearTimeout(timer);
    }
  }
  throw new Error("That picture link could not be opened.");
}

async function isPrivateHost(hostname: string): Promise<boolean> {
  const blockedName = /^(localhost|.*\.local|metadata\.google\.internal)$/i.test(hostname);
  if (blockedName) return true;
  const addresses = isIP(hostname) ? [hostname] : await resolve(hostname);
  if (addresses.length === 0) return true;
  return addresses.some(isPrivateAddress);
}

async function resolve(hostname: string): Promise<string[]> {
  try {
    const records = await lookup(hostname, { all: true, verbatim: true });
    return records.map((record) => record.address);
  } catch {
    return [];
  }
}

function isPrivateAddress(address: string): boolean {
  const family = isIP(address);
  if (family === 4) {
    const [a, b] = address.split(".").map(Number);
    if (a === 10 || a === 127 || a === 0) return true;
    if (a === 169 && b === 254) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a === 100 && b >= 64 && b <= 127) return true;
    return false;
  }
  if (family === 6) {
    const lower = address.toLowerCase();
    return lower === "::1" || lower.startsWith("fc") || lower.startsWith("fd") || lower.startsWith("fe80");
  }
  return true;
}
