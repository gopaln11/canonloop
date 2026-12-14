import { clip, keywords, paidPlacement, stamp } from "../text";
import { platformOf, type AgentDef, type Packaging, type Spec } from "../types";

export const packager: AgentDef = {
  id: "packager",
  name: "Packager",
  domain: "packaging",
  reads: ["brief", "story", "structure", "video", "content"],
  writes: ["packaging"],
  mustNot: [
    "Do not change the story or the scenes.",
    "Do not promise income, view counts, or a ranking.",
    "Do not hide a paid placement. If the brief names one, the disclosure is mandatory.",
  ],
  job: "Writes the titles, the description, the chapters, the thumbnail brief, and the disclosure. This is the part a platform and a sponsor both read.",
  tools: [
    {
      name: "Package sheet",
      phase: "now",
      purpose: "Titles from the hook, chapters from the scene starts, a thumbnail brief, and a disclosure line taken from the monetization field.",
      monetization: "Chapters and one clear ask make a long video easier to finish. A missing affiliate or sponsor disclosure is a policy problem, not a style choice.",
    },
    {
      name: "YouTube Data API",
      phase: "next",
      purpose: "Upload the rendered MP4, the description, and the chapters once the spec status is locked. Resumable upload, the owner's channel only.",
      monetization: "Publish from the locked spec so the title, the spoken disclosure, and the description cannot drift apart.",
    },
  ],
  run({ spec }) {
    if (spec.content?.form === "illustrated-story" && spec.video?.engine === "kling") {
      return illustratedPackage(spec);
    }
    const platform = platformOf(spec.brief.platform);
    const hook = spec.story?.beats.find((beat) => beat.role === "hook");
    const point = spec.story?.beats.find((beat) => beat.role === "point");
    const titles = unique([
      clip(hook?.onScreen || spec.title, 70),
      clip(point?.onScreen || spec.brief.goal, 70),
      clip(thirdTitle(spec.brief.monetization, spec.brief.audience), 70),
    ]);
    const chapters = (spec.structure?.scenes ?? []).map((scene) => ({
      at: stamp(scene.start),
      seconds: scene.start,
      label: scene.onScreen,
    }));
    const disclosure = disclosureLine(spec.brief.monetization);
    const sponsor = paidPlacement(spec.brief.monetization).sponsor
      ? "After the last point, before the end card. About three seconds. Speak the disclosure. No extra joke on top of it."
      : null;
    const description = [
      spec.story?.logline || spec.brief.goal,
      "",
      chapters.map((chapter) => `${chapter.at} ${chapter.label}`).join("\n"),
      "",
      disclosure,
    ]
      .filter((line) => line !== undefined)
      .join("\n");
    const hashtags = keywords(spec.brief.goal).slice(0, 3).map((word) => `#${word}`);
    const packaging: Packaging = {
      titles,
      description,
      chapters,
      thumbnailBrief: `One frame, no face. Big type: “${hook?.onScreen || spec.title}”. ${spec.video?.palette === "paper" ? "Paper field." : "Dark field."} Four words or fewer. ${platform.label}.`,
      hashtags,
      sponsorSlot: sponsor,
      disclosure,
    };
    return {
      summary: `${titles.length} titles, ${chapters.length} chapters, disclosure set.`,
      packaging,
    };
  },
};

function illustratedPackage(spec: Spec): { summary: string; packaging: Packaging } {
  const content = spec.content;
  const platform = platformOf(spec.brief.platform);
  const work = content?.workTitle || spec.title;
  const first = content?.sections[0];
  const titles = unique([
    clip(work, 70),
    clip(first ? `${work}: ${first.heading}` : spec.title, 70),
    clip(spec.brief.audience ? `${work}, for ${spec.brief.audience}` : work, 70),
  ]);
  const chapters = (content?.sections ?? []).map((section, index) => {
    const seconds = spec.structure?.scenes[index]?.start ?? 0;
    return { at: stamp(seconds), seconds, label: section.heading };
  });
  const disclosure = disclosureLine(spec.brief.monetization);
  const music =
    content?.music.status === "rejected"
      ? "No music bed."
      : `Music: ${content?.music.tool ?? "a licensed library"}.`;
  const description = [
    content?.chosenStory || spec.brief.goal,
    "",
    chapters.map((chapter) => `${chapter.at} ${chapter.label}`).join("\n"),
    "",
    `Voice: ${content?.voice.tool ?? "the accepted read"}. ${music}`,
    "",
    disclosure,
  ].join("\n");
  const hashtags = keywords(work).slice(0, 3).map((word) => `#${word}`);
  return {
    summary: `${titles.length} titles for ${work}.`,
    packaging: {
      titles,
      description,
      chapters,
      thumbnailBrief: `The accepted plate, with the title “${work}”. No extra type card. ${platform.label}.`,
      hashtags,
      sponsorSlot: paidPlacement(spec.brief.monetization).sponsor
        ? "After the last section, before the end. Speak the disclosure."
        : null,
      disclosure,
    },
  };
}

function thirdTitle(monetization: string, audience: string): string {
  const paid = paidPlacement(monetization);
  if (paid.affiliate) return "The link comes after the point";
  if (paid.sponsor) return "Sponsored, and the point stands alone";
  if (audience) return `For ${audience}`;
  return "Original cut, one ask";
}

function disclosureLine(monetization: string): string {
  const lines: string[] = [];
  const paid = paidPlacement(monetization);
  if (paid.affiliate) {
    lines.push("Affiliate link. I earn a commission if you buy, at no extra cost to you.");
  }
  if (paid.sponsor) lines.push("Includes a paid promotion.");
  if (lines.length === 0) lines.push("No paid placement in this brief.");
  return lines.join(" ");
}

function unique(values: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const value of values) {
    const key = value.toLowerCase();
    if (!value || seen.has(key)) continue;
    seen.add(key);
    out.push(value);
  }
  return out;
}
