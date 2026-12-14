import { readDirection } from "../direction";
import { clean, firstSentence, keywords, paidPlacement, phrase } from "../text";
import type { AgentDef, Beat, Finding } from "../types";

function rank(findings: Finding[], prompt: string): Finding[] {
  const keys = keywords(prompt);
  return findings
    .map((finding, index) => {
      const claim = finding.claim.toLowerCase();
      const score = keys.reduce((sum, key) => sum + (claim.includes(key) ? 1 : 0), 0);
      return { finding, index, score };
    })
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .map((item) => item.finding);
}

function asQuestion(line: string, maxWords: number): string {
  const core = phrase(line, maxWords);
  if (/^(does|do|is|are|can|why|how|what|which)\b/i.test(core)) {
    return core.endsWith("?") ? core : `${core}?`;
  }
  return `${core}?`;
}

function onScreen(line: string, maxWords: number): string {
  return phrase(line, maxWords);
}

export const storywright: AgentDef = {
  id: "storywright",
  name: "Storywright",
  domain: "narrative",
  reads: ["brief", "research"],
  writes: ["story"],
  mustNot: [
    "Do not pick a template, time a scene, or write HTML.",
    "Do not invent a fact. A beat either cites a finding or it is the ask.",
    "Do not add a second call to action.",
  ],
  job: "Writes the logline, the hook, the sourced points, and one ask. The hook spends the opening seconds. The ask waits until the point has landed.",
  tools: [
    {
      name: "Beat sheet",
      phase: "now",
      purpose: "Builds a hook, up to three sourced points, and one ask from the dossier and the brief.",
      monetization: "The first line has to be the point. A greeting in the opening seconds is watch time you do not get paid for.",
    },
    {
      name: "Series shape",
      phase: "next",
      purpose: "When a series has a proven shape, keep that shape across episodes. This agent still only writes the story. A plate story takes its beats from the reviewed sections.",
      monetization: "A repeatable series is what turns one video into ad revenue and, later, a brand deal. Style lives in the template, not in a new gimmick each week.",
    },
  ],
  run({ spec, prompt }) {
    const history = spec.iterations.map((item) => item.prompt);
    const direction = readDirection(history, prompt);
    const fromPage =
      spec.content?.form === "illustrated-story"
        ? spec.content.sections.map((section) => ({
            id: section.id,
            claim: section.narration,
            support: section.sourceNote,
            confidence: "sourced" as const,
          }))
        : null;
    const pool = fromPage ?? spec.research?.findings ?? [];
    const ranked = spec.revision > 0 ? rank(pool, prompt) : pool;
    const hookFinding = ranked[0];
    const pointBudget = direction.tighter ? 2 : 3;
    const pointFindings = ranked.slice(1, 1 + pointBudget);
    const hookSource = hookFinding?.claim || firstSentence(spec.brief.goal) || spec.title;
    const hookLimit = direction.tighter ? 8 : 16;
    const hookLine = direction.question
      ? asQuestion(firstSentence(hookSource), hookLimit)
      : finish(phrase(firstSentence(hookSource), hookLimit));
    const hook: Beat = {
      id: "hook",
      role: "hook",
      line: hookLine,
      onScreen: onScreen(hookLine, direction.tighter ? 4 : 6),
      sourceIds: hookFinding ? [hookFinding.id] : [],
    };
    const pointBeats: Beat[] = pointFindings.map((finding, index) => {
      const line = finish(phrase(firstSentence(finding.claim), 18));
      return {
        id: `point-${index + 1}`,
        role: "point",
        line,
        onScreen: onScreen(line, 6),
        sourceIds: [finding.id],
      };
    });
    const cta = callToAction(spec.brief.monetization, direction.dropCta);
    const beats = [hook, ...pointBeats, cta];
    const logline = `${hook.line} ${pointBeats.length} sourced point${pointBeats.length === 1 ? "" : "s"}, then one ask.`;
    return {
      summary: `Story: hook plus ${pointBeats.length} point${pointBeats.length === 1 ? "" : "s"}.`,
      story: { logline: clean(logline), beats },
    };
  },
};

function finish(line: string): string {
  const value = line.replace(/[.?!]+$/g, "").trim();
  return value ? `${value}.` : "";
}

function callToAction(monetization: string, drop: boolean): Beat {
  if (drop) {
    return {
      id: "cta",
      role: "cta",
      line: "Stop on the point.",
      onScreen: "Stop on the point",
      sourceIds: [],
    };
  }
  const paid = paidPlacement(monetization);
  if (paid.affiliate) {
    return {
      id: "cta",
      role: "cta",
      line: "The link sits in the description. One link, after the point.",
      onScreen: "Link in the description",
      sourceIds: [],
    };
  }
  if (paid.sponsor) {
    return {
      id: "cta",
      role: "cta",
      line: "This cut is sponsored. The point had to stand without the ad.",
      onScreen: "Sponsored",
      sourceIds: [],
    };
  }
  return {
    id: "cta",
    role: "cta",
    line: "Cut the next one the same way. A series is what gets paid.",
    onScreen: "Same shape next",
    sourceIds: [],
  };
}
