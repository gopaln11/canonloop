import { platformOf, type Spec } from "./types";

export function specMarkdown(spec: Spec): string {
  const platform = platformOf(spec.brief.platform);
  const lines: string[] = [
    "---",
    `id: ${spec.id}`,
    `revision: ${spec.revision}`,
    `status: ${spec.status}`,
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
  if (!spec.story) lines.push("Not written.", "");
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
  if (!spec.video) lines.push("Not written.", "");
  else {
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
