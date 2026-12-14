import { clean, firstSentence } from "../text";
import type { AgentDef, Finding } from "../types";

export const researcher: AgentDef = {
  id: "researcher",
  name: "Researcher",
  domain: "research",
  reads: ["brief", "inputs", "references"],
  writes: ["research"],
  mustNot: [
    "Do not write the story, the scenes, the composition, or the packaging.",
    "Do not fetch a URL. A locator without an excerpt is a gap, not a source.",
    "Do not add a claim that is not copied from an input or a reference excerpt.",
  ],
  job: "Turns the inputs and reference excerpts you already trust into a sourced dossier, and lists what is still missing.",
  tools: [
    {
      name: "Excerpt ledger",
      phase: "now",
      purpose: "Copies each input and each pasted excerpt into a finding with a support line. Nothing else enters the dossier.",
      monetization: "Original commentary has to point at material you have the right to use. A claim with no support is how a video becomes reused content.",
    },
    {
      name: "Exa or Tavily",
      phase: "next",
      purpose: "Search the open web for sources the owner names, and return a title, a URL, and a short excerpt the owner can accept into References.",
      monetization: "Use it to find primary sources you can cite. Do not scrape a competitor's video and recut it.",
    },
    {
      name: "YouTube Data API",
      phase: "next",
      purpose: "Read public titles, durations, and topic clusters for videos the owner lists. Record the pattern, not the script.",
      monetization: "Competing titles are market research. Lifting their footage or their voiceover will fail a reused-content review.",
    },
  ],
  run({ spec }) {
    const findings: Finding[] = [];
    for (const input of spec.inputs) {
      const claim = firstSentence(input.body);
      if (!claim) continue;
      findings.push({
        id: input.id,
        claim,
        support: `Input: ${input.label}`,
        confidence: "sourced",
      });
    }
    const gaps: string[] = [];
    for (const reference of spec.references) {
      const claim = firstSentence(reference.excerpt);
      if (!claim) {
        const where = reference.locator || reference.title;
        gaps.push(`${reference.title} (${where}) has no excerpt. It is not evidence yet.`);
        continue;
      }
      findings.push({
        id: reference.id,
        claim,
        support: `${reference.title}${reference.locator ? ` — ${reference.locator}` : ""}`,
        confidence: "sourced",
      });
    }
    if (findings.length === 0) {
      gaps.push("Nothing sourced. The story may only restate the goal, and every beat must stay unmarked.");
    }
    const angle = firstSentence(spec.brief.goal) || clean(spec.title);
    return {
      summary: `${findings.length} sourced finding${findings.length === 1 ? "" : "s"}, ${gaps.length} gap${gaps.length === 1 ? "" : "s"}.`,
      research: {
        angle,
        findings,
        gaps,
        doNotClaim: [
          "Do not state a number, name, or outcome that is not in Inputs or References.",
          "A URL without an excerpt is a pointer, not evidence.",
        ],
      },
    };
  },
};
