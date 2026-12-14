import { platformOf, type Spec } from "./types";

export function specMarkdown(spec: Spec): string {
  const platform = platformOf(spec.brief.platform);
  const lines: string[] = [
    "---",
    `id: ${spec.id}`,
    `revision: ${spec.revision}`,
    `status: ${spec.status}`,
    `stage: ${spec.stage ?? "review"}`,
    "---",
    "",
    `# ${spec.title}`,
    "",
    spec.lineage ? `Duplicated from \`${spec.lineage}\`.` : "",
    "",
    "## Brief",
    "",
    spec.brief.goal,
    "",
    `- Audience: ${spec.brief.audience || "Unnamed"}`,
    `- Platform: ${platform.label} (${platform.aspect})`,
    `- Length: ${spec.brief.durationSec}s`,
    `- Tone: ${spec.brief.tone}`,
    `- Monetization: ${spec.brief.monetization || "Not declared"}`,
    "",
    "### Constraints",
    "",
    ...(spec.brief.constraints.length
      ? spec.brief.constraints.map((item) => `- ${item}`)
      : ["- None yet."]),
    "",
    "## Inputs",
    "",
    ...(spec.inputs.length
      ? spec.inputs.flatMap((item) => [`### ${item.label}`, "", item.body, ""])
      : ["None filed.", ""]),
    "## References",
    "",
    ...(spec.references.length
      ? spec.references.flatMap((item) => [
          `### ${item.title}`,
          "",
          `${item.kind}${item.locator ? ` — ${item.locator}` : ""}`,
          "",
          item.excerpt || "_No excerpt. Not evidence._",
          "",
        ])
      : ["None filed.", ""]),
    "## Content",
    "",
    ...(spec.content
      ? [
          spec.content.workTitle,
          "",
          spec.content.retrieval,
          "",
          spec.content.chosenStory,
          "",
          spec.content.why,
          "",
          "### Sections",
          "",
          ...spec.content.sections.flatMap((section) => [
            `#### ${section.heading}`,
            "",
            section.narration,
            "",
            `Motion: ${section.motion}`,
            "",
            section.sourceNote,
            "",
          ]),
          "### Pictures and video",
          "",
          ...spec.content.media.flatMap((item) => [
            `- ${item.status} · ${item.kind} · ${item.origin} · ${item.title}`,
            item.locator ? `  - ${item.locator}` : "  - No link yet.",
            `  - ${item.license}`,
            `  - ${item.note}`,
            "",
          ]),
          "### Voice",
          "",
          `${spec.content.voice.status}. ${spec.content.voice.tool}. ${spec.content.voice.language}`,
          "",
          spec.content.voice.script,
          "",
          spec.content.voice.note,
          "",
          "### Music",
          "",
          `${spec.content.music.status}. ${spec.content.music.tool}. ${spec.content.music.mood}`,
          "",
          spec.content.music.cue,
          "",
          spec.content.music.license,
          "",
        ]
      : ["Not written.", ""]),
    "## Research",
    "",
  ];
  if (!spec.research) lines.push("Not written.", "");
  else {
    lines.push(spec.research.angle, "");
    for (const finding of spec.research.findings) {
      lines.push(`- ${finding.claim}`, `  - Support: ${finding.support}`, "");
    }
    if (spec.research.gaps.length) {
      lines.push("### Gaps", "");
      for (const gap of spec.research.gaps) lines.push(`- ${gap}`);
      lines.push("");
    }
    lines.push("### Do not claim", "");
    for (const rule of spec.research.doNotClaim) lines.push(`- ${rule}`);
    lines.push("");
  }
  lines.push("## Story", "");
  if (!spec.story) lines.push(spec.stage === "review" ? "Closed until the content page is accepted." : "Not written.", "");
  else {
    lines.push(spec.story.logline, "");
    for (const beat of spec.story.beats) {
      lines.push(`### ${beat.role}`, "", beat.line, "", `On screen: ${beat.onScreen}`, "");
    }
  }
  lines.push("## Structure", "");
  if (!spec.structure) lines.push("Not written.", "");
  else {
    lines.push(`${spec.structure.templateName}. ${spec.structure.totalSec}s.`, "");
    for (const scene of spec.structure.scenes) {
      lines.push(
        `### ${scene.start}s · ${scene.role} · ${scene.duration}s`,
        "",
        scene.onScreen,
        "",
        scene.voiceover,
        "",
        scene.visual,
        "",
        scene.audio,
        "",
      );
    }
  }
  lines.push("## Video", "");
  if (!spec.video) lines.push(spec.stage === "review" ? "Closed until the content page is accepted." : "Not written.", "");
  else if (spec.video.engine === "kling") {
    lines.push(
      `Kling 4.0. ${spec.video.width}×${spec.video.height}, ${spec.video.durationSec}s.`,
      "",
      spec.video.renderCommand,
      "",
    );
    for (const shot of spec.video.shots) {
      lines.push(
        `### ${shot.id} · ${shot.seconds}s · ${shot.heading}`,
        "",
        shot.narration,
        "",
        shot.plateTitle ? `Plate: ${shot.plateTitle}` : "Plate: none accepted.",
        shot.plateUrl ?? "No reference URL.",
        "",
        shot.motion,
        "",
      );
    }
  } else {
    lines.push(
      `${spec.video.width}×${spec.video.height}, ${spec.video.fps}fps, ${spec.video.durationSec}s, ${spec.video.palette}.`,
      "",
      "Render the downloaded `index.html` with HyperFrames:",
      "",
      "```",
      spec.video.renderCommand,
      "```",
      "",
    );
  }
  lines.push("## Packaging", "");
  if (!spec.packaging) lines.push("Not written.", "");
  else {
    lines.push("### Titles", "");
    for (const title of spec.packaging.titles) lines.push(`- ${title}`);
    lines.push("", "### Description", "", spec.packaging.description, "");
    lines.push(`Thumbnail: ${spec.packaging.thumbnailBrief}`, "");
    lines.push(`Disclosure: ${spec.packaging.disclosure}`, "");
    if (spec.packaging.sponsorSlot) lines.push(`Sponsor slot: ${spec.packaging.sponsorSlot}`, "");
    if (spec.packaging.hashtags.length) lines.push(spec.packaging.hashtags.join(" "), "");
  }
  lines.push("## Iterations", "");
  if (spec.iterations.length === 0) lines.push("None yet.", "");
  for (const iteration of spec.iterations) {
    lines.push(
      `### r${iteration.revision} · ${iteration.kind}`,
      "",
      iteration.prompt,
      "",
      iteration.assumed ? "No section was named, so the story and everything after it reopened." : "",
      iteration.reopened.length ? `Reopened: ${iteration.reopened.join(", ")}.` : "Nothing reopened.",
      iteration.skippedLocks.length ? `Locked, left alone: ${iteration.skippedLocks.join(", ")}.` : "",
      "",
    );
    for (const summary of iteration.summaries) {
      lines.push(`- ${summary.agentId}: ${summary.summary}`);
    }
    lines.push("");
  }
  return lines.filter((line) => line !== undefined).join("\n").replace(/\n{3,}/g, "\n\n");
}
