import { createCut } from "./pipeline";
import type { CreateInput } from "./types";

export const HOUSE_ID = "house-first-three-seconds";
export const HOUSE_OWNER = "canonloop-house";
export const HOUSE_AT = "2026-12-13T20:00:00.000Z";

export const houseInput: CreateInput = {
  title: "The first three seconds",
  goal: "Show a new faceless channel why the opening line decides whether a short can earn, and how to keep the video original enough to monetize.",
  audience: "People starting a faceless YouTube channel",
  platform: "youtube-short",
  durationSec: 24,
  tone: "Dry and specific. No hype words.",
  monetization: "YouTube Shorts ads, plus an affiliate link to a licensed music library. No sponsor in this cut.",
  inputs: [
    {
      label: "Opening",
      body: "A short earns or dies before the second sentence. The first line has to be the point, not a greeting.",
    },
    {
      label: "Ownership",
      body: "Monetized channels get reviewed for reused content. Original voiceover and original graphics are the difference.",
    },
    {
      label: "Ask",
      body: "One call to action, after the point lands. A second ask in the hook throws the watch away.",
    },
  ],
  references: [
    {
      title: "YouTube reused content",
      kind: "excerpt",
      locator: "YouTube Help",
      excerpt:
        "Reused content is content that doesn't add significant original commentary, or educational or entertainment value.",
    },
    {
      title: "HyperFrames",
      kind: "url",
      locator: "https://github.com/heygen-com/hyperframes",
      excerpt:
        "HyperFrames turns HTML into a deterministic MP4. The same spec renders the same frames, which is what a series needs.",
    },
  ],
};

export function buildHouseCut() {
  return createCut(houseInput, { id: HOUSE_ID, now: HOUSE_AT, release: true });
}
