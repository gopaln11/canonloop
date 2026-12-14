import type { ToolRec } from "./types";

export type ToolSlot = "writer" | "voice" | "motion" | "music" | "explainer";
export type ToolStanding = "default" | "later";

export type CatalogTool = {
  id: string;
  slot: ToolSlot;
  standing: ToolStanding;
  name: string;
  purpose: string;
  license: string;
};

export const CATALOG: readonly CatalogTool[] = [
  {
    id: "bench-writer",
    slot: "writer",
    standing: "default",
    name: "Bench draft",
    purpose:
      "Writes the opening in the brief’s language from the reference. A book link is not copied. The Tamil opening is the three-suitor riddle.",
    license: "No model key. The line is written for the read. It is not a page from the linked file.",
  },
  {
    id: "gemini",
    slot: "writer",
    standing: "later",
    name: "Gemini",
    purpose:
      "The next writer for longer Tamil. Prompt in Tamil and ask for spoken literary Tamil, not a translation of an English outline. Claude is the edit pass after that draft.",
    license: "Wire it when a key is present. A template cannot carry a series.",
  },
  {
    id: "kuyil",
    slot: "voice",
    standing: "default",
    name: "Kuyil Tamil, male",
    purpose: "Speaks the Tamil script. Native male speaker from the IIT Madras IndicTTS recordings. Literary read.",
    license: "CC BY 4.0. Credit Zhagaram Labs and IIT Madras IndicTTS. No patent royalty.",
  },
  {
    id: "espeak-en",
    slot: "voice",
    standing: "default",
    name: "eSpeak NG English",
    purpose: "English explainers only. The wrong voice for Tamil.",
    license: "GPL-3.0 formant engine. No patent royalty.",
  },
  {
    id: "indic-parler",
    slot: "voice",
    standing: "later",
    name: "Indic Parler-TTS",
    purpose: "A more expressive Tamil narration voice, including a narration emotion. Needs a GPU.",
    license: "Apache-2.0. IndicF5 and Meta MMS Tamil stay off a monetized video: their base weights are non-commercial.",
  },
  {
    id: "plate-depth",
    slot: "motion",
    standing: "default",
    name: "Plate depth",
    purpose:
      "Moves the accepted reference picture. A depth pass puts the figures in front of the ground, then the camera eases through that space. It does not invent a new face or a walk.",
    license: "Depth Anything V2 Small, Apache-2.0. The picture you animate must be one you can use.",
  },
  {
    id: "kling-motion",
    slot: "motion",
    standing: "later",
    name: "Kling, picture only",
    purpose:
      "Character motion from the same plate: a walk, a turn, the spirit shifting. Do not ask Kling to speak Tamil. Its speech list is Chinese, English, Japanese, Korean, and Spanish.",
    license: "Use it for plates you have the right to animate. Do not monetize its generated music.",
  },
  {
    id: "wan",
    slot: "motion",
    standing: "later",
    name: "Wan 2.2",
    purpose: "Open image-to-video for the same job as Kling, when you have a GPU. About five seconds a clip at 720p.",
    license: "Apache-2.0. The 5B model wants a 24GB card. This machine has no GPU, so it is not the default.",
  },
  {
    id: "music-bed",
    slot: "music",
    standing: "later",
    name: "Epidemic Sound or Artlist",
    purpose: "The bed under the voice when you extend past this listen. The fifteen-second opening has no music.",
    license: "A licensed bed clears a monetized upload. Kling’s generated stereo does not.",
  },
  {
    id: "hyperframes",
    slot: "explainer",
    standing: "later",
    name: "HyperFrames",
    purpose: "Type-led explainers only. One HTML file, type on a timeline. Not used when the picture is a plate.",
    license: "You own that master. It is the wrong tool once the plate has to move.",
  },
];

const SLOTS: ToolSlot[] = ["writer", "voice", "motion", "music", "explainer"];

export function catalogSlots(): { slot: ToolSlot; tools: CatalogTool[] }[] {
  return SLOTS.map((slot) => ({ slot, tools: CATALOG.filter((tool) => tool.slot === slot) }));
}

export function toolRecs(ids: readonly string[]): ToolRec[] {
  return ids.map((id) => {
    const tool = CATALOG.find((item) => item.id === id);
    if (!tool) throw new Error(`Unknown tool ${id}`);
    return {
      name: tool.name,
      phase: tool.standing === "default" ? "now" : "next",
      purpose: tool.purpose,
      monetization: tool.license,
    };
  });
}
