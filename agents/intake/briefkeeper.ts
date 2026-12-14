import { readDirection } from "../direction";
import { clip, clean, paidPlacement } from "../text";
import { platformOf, type AgentDef } from "../types";

export const briefkeeper: AgentDef = {
  id: "briefkeeper",
  name: "Briefkeeper",
  domain: "intake",
  reads: ["brief", "inputs", "references"],
  writes: ["brief"],
  mustNot: [
    "Do not invent research, a story, scenes, or a render.",
    "Do not fetch links. A locator is a citation until someone pastes an excerpt.",
    "Do not drop a constraint once it is on the brief. Add to the list.",
  ],
  job: "Holds the goal, the audience, the platform, the length, and the way the video is meant to earn. Files inputs and references as given.",
  tools: [
    {
      name: "Spec brief",
      phase: "now",
      purpose: "The brief is a section of the living spec. This runner only normalizes length, platform caps, and constraints.",
      monetization: "A video without a declared earning path gets researched like a hobby. Naming ads, affiliate, or sponsor up front keeps later agents from burying the disclosure.",
    },
    {
      name: "YouTube monetization policies",
      phase: "next",
      purpose: "Quote the reused-content and advertiser-friendly policies from YouTube Help when the platform is YouTube. Do not paraphrase them from memory.",
      monetization: "Reused footage and uncleared music are the two fastest ways a channel loses monetization. The brief should name them before anyone writes a scene.",
    },
  ],
  run({ spec, prompt }) {
    const platform = platformOf(spec.brief.platform);
    const history = spec.iterations.map((item) => item.prompt);
    const direction = readDirection(history, prompt);
    let duration = spec.brief.durationSec;
    const asked = prompt.match(/\b(\d{1,3})\s*-?\s*seconds?\b/i);
    if (asked && spec.revision > 0) duration = Number(asked[1]);
    else if (direction.tighter && spec.revision > 0) {
      duration = Math.min(duration, Math.max(12, duration - 4));
    }
    duration = Math.min(platform.maxSec, Math.max(8, duration));

    const audienceMatch = prompt.match(/\baudience\s+is\s+([^.]{3,80})/i);
    const audience = audienceMatch ? clean(audienceMatch[1]) : spec.brief.audience;

    const constraints = [...spec.brief.constraints];
    const add = (line: string) => {
      if (!constraints.includes(line)) constraints.push(line);
    };
    if (!audience) add("Audience is unnamed. Address the goal, and do not invent a persona.");
    const sourced =
      spec.inputs.some((item) => item.body.trim()) ||
      spec.references.some((item) => item.excerpt.trim());
    if (!sourced) add("No sourced material yet. Later agents must not invent evidence.");
    const paid = paidPlacement(spec.brief.monetization);
    if (paid.affiliate || paid.sponsor) {
      add("Paid placement is declared. The last scene carries it, and Packager writes the disclosure.");
    }
    if (spec.revision > 0 && prompt.trim()) {
      add(`Direction r${spec.revision + 1}: ${clip(prompt, 160)}`);
    }

    const tone = spec.brief.tone.trim() || "Direct.";
    return {
      summary: `Brief held at ${duration}s, ${platform.label}, ${platform.aspect}.`,
      brief: {
        ...spec.brief,
        audience,
        durationSec: duration,
        tone,
        constraints: constraints.slice(-12),
      },
    };
  },
};
