import type { DomainId } from "./types";

export const domains: { id: DomainId; label: string; line: string }[] = [
  {
    id: "intake",
    label: "Intake",
    line: "The goal, the audience, and the material you already trust.",
  },
  {
    id: "prep",
    label: "Content prep",
    line: "Sections, pictures, voice, and music. Nothing is generated until you review them.",
  },
  {
    id: "research",
    label: "Research",
    line: "Claims that can be traced to an input or a pasted excerpt.",
  },
  {
    id: "narrative",
    label: "Narrative",
    line: "The hook, the points, and one ask.",
  },
  {
    id: "assembly",
    label: "Assembly",
    line: "A template turns beats into timed scenes.",
  },
  {
    id: "production",
    label: "Production",
    line: "The accepted plate moves in depth. Character action is a later tool.",
  },
  {
    id: "packaging",
    label: "Packaging",
    line: "Titles, chapters, the thumbnail, and the disclosure.",
  },
  {
    id: "revision",
    label: "Revision",
    line: "A prompt reopens only the sections it names. The prompt stays on the spec.",
  },
];
