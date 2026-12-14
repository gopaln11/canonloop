"use client";

import { useState } from "react";
import { platformOf, type Section, type Spec } from "../agents/types";
import { stamp } from "../agents/text";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";

export function SpecView({
  spec,
  canWrite,
  onLock,
  onMaterial,
}: {
  spec: Spec;
  canWrite: boolean;
  onLock: (section: Section, locked: boolean) => Promise<void>;
  onMaterial: (body: Record<string, unknown>) => Promise<void>;
}) {
  const platform = platformOf(spec.brief.platform);
  return (
    <article className="paper min-w-0 overflow-hidden px-5 py-6 break-words sm:px-8 sm:py-8">
      <p className="font-mono text-[11px] tracking-[0.16em] text-[#8c3a2a] uppercase">
        r{spec.revision} · {spec.status === "locked" ? "Locked" : "In review"}
      </p>
      <h1 className="font-display mt-2 text-4xl leading-none tracking-tight">{spec.title}</h1>
      {spec.lineage ? (
        <p className="mt-3 text-sm text-[#5c5348]">
          {spec.lineage === "house-first-three-seconds"
            ? "Duplicated from the house sample."
            : "Duplicated from an earlier cut."}
        </p>
      ) : null}

      <SectionBlock
        id="brief"
        title="Brief"
        locked={spec.locks.includes("brief")}
        canWrite={canWrite}
        onLock={onLock}
      >
        <p className="text-lg leading-snug">{spec.brief.goal}</p>
        <dl className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
          <Item term="Audience" value={spec.brief.audience || "Unnamed"} />
          <Item term="Platform" value={`${platform.label} · ${platform.aspect}`} />
          <Item term="Length" value={`${spec.brief.durationSec}s`} />
          <Item term="Language" value={spec.brief.language === "ta" ? "Tamil" : "English"} />
          <Item term="Pace" value={spec.brief.pace === 1 ? "Natural" : spec.brief.pace.toFixed(2)} />
          <Item term="Tone" value={spec.brief.tone} />
        </dl>
        <p className="mt-4 text-sm">
          <span className="text-[#5c5348]">Earns by </span>
          {spec.brief.monetization || "Not declared"}
        </p>
        {spec.brief.constraints.length ? (
          <ul className="mt-4 space-y-1 text-sm text-[#3f382f]">
            {spec.brief.constraints.map((line) => (
              <li key={line}>· {line}</li>
            ))}
          </ul>
        ) : null}
        <h3 className="mt-6 font-display text-xl">Inputs</h3>
        <ul className="mt-2 space-y-3">
          {spec.inputs.map((input) => (
            <li key={input.id}>
              <p className="text-sm font-medium">{input.label}</p>
              <p className="text-sm leading-relaxed text-[#3f382f]">{input.body}</p>
            </li>
          ))}
        </ul>
        <h3 className="mt-6 font-display text-xl">References</h3>
        <ul className="mt-2 space-y-3">
          {spec.references.map((reference) => (
            <li key={reference.id}>
              <p className="text-sm font-medium">
                {reference.title}
                <span className="ml-2 font-normal text-[#5c5348]">
                  {reference.kind}
                  {reference.locator ? ` · ${reference.locator}` : ""}
                </span>
              </p>
              <p className="text-sm leading-relaxed text-[#3f382f]">
                {reference.excerpt || "No excerpt. Not evidence."}
              </p>
            </li>
          ))}
        </ul>
        {canWrite ? <MaterialForm onMaterial={onMaterial} /> : null}
      </SectionBlock>

      <SectionBlock
        id="research"
        title="Research"
        locked={spec.locks.includes("research")}
        canWrite={canWrite}
        onLock={onLock}
      >
        {spec.research ? (
          <>
            <p>{spec.research.angle}</p>
            <ul className="mt-4 space-y-3">
              {spec.research.findings.map((finding) => (
                <li key={finding.id}>
                  <p>{finding.claim}</p>
                  <p className="text-sm text-[#5c5348]">{finding.support}</p>
                </li>
              ))}
            </ul>
            {spec.research.gaps.length ? (
              <>
                <h3 className="mt-5 font-display text-xl">Gaps</h3>
                <ul className="mt-2 space-y-1 text-sm">
                  {spec.research.gaps.map((gap) => (
                    <li key={gap}>{gap}</li>
                  ))}
                </ul>
              </>
            ) : null}
          </>
        ) : (
          <p>Not written.</p>
        )}
      </SectionBlock>

      <SectionBlock id="story" title="Story" locked={spec.locks.includes("story")} canWrite={canWrite} onLock={onLock}>
        {spec.story ? (
          <>
            <p className="text-lg leading-snug">{spec.story.logline}</p>
            <ol className="mt-4 space-y-4">
              {spec.story.beats.map((beat) => (
                <li key={beat.id}>
                  <p className="font-mono text-[11px] tracking-[0.14em] text-[#8c3a2a] uppercase">{beat.role}</p>
                  <p className="font-display mt-1 text-2xl leading-tight">{beat.onScreen}</p>
                  <p className="mt-1 text-sm">{beat.line}</p>
                </li>
              ))}
            </ol>
          </>
        ) : (
          <p>{spec.stage === "review" ? "Closed until you accept the content page." : "Not written."}</p>
        )}
      </SectionBlock>

      <SectionBlock
        id="structure"
        title="Structure"
        locked={spec.locks.includes("structure")}
        canWrite={canWrite}
        onLock={onLock}
      >
        {spec.structure ? (
          <>
            <p className="text-sm text-[#5c5348]">
              {spec.structure.templateName} · {spec.structure.totalSec}s
            </p>
            <ol className="mt-4 space-y-4">
              {spec.structure.scenes.map((scene) => (
                <li key={scene.id} className="border-t border-[#e0d5c4] pt-3">
                  <p className="font-mono text-xs text-[#5c5348]">
                    {stamp(scene.start)} · {scene.duration}s · {scene.role}
                  </p>
                  <p className="mt-1 font-medium">{scene.onScreen}</p>
                  <p className="text-sm">{scene.voiceover}</p>
                  <p className="mt-1 text-sm text-[#5c5348]">{scene.audio}</p>
                </li>
              ))}
            </ol>
          </>
        ) : (
          <p>{spec.stage === "review" ? "Closed until you accept the content page." : "Not written."}</p>
        )}
      </SectionBlock>

      <SectionBlock id="video" title="Video" locked={spec.locks.includes("video")} canWrite={canWrite} onLock={onLock}>
        {spec.video?.engine === "kling" ? (
          <p>
            Kling 4.0, {spec.video.shots.length} shots, {spec.video.width}×{spec.video.height}, {spec.video.durationSec}s.
            The brief is the handoff. This bench does not call Kling.
          </p>
        ) : spec.video ? (
          <p>
            HyperFrames composition <span className="font-mono">{spec.video.compositionId}</span>,{" "}
            {spec.video.width}×{spec.video.height}, {spec.video.palette}, {spec.video.durationSec}s. Render command:{" "}
            <span className="font-mono">{spec.video.renderCommand}</span>
          </p>
        ) : (
          <p>{spec.stage === "review" ? "Closed until you accept the content page." : "Not written."}</p>
        )}
      </SectionBlock>

      <SectionBlock
        id="packaging"
        title="Packaging"
        locked={spec.locks.includes("packaging")}
        canWrite={canWrite}
        onLock={onLock}
      >
        {spec.packaging ? (
          <>
            <ul className="space-y-1">
              {spec.packaging.titles.map((title) => (
                <li key={title}>{title}</li>
              ))}
            </ul>
            <p className="mt-4 text-sm whitespace-pre-wrap">{spec.packaging.description}</p>
            <p className="mt-4 text-sm">{spec.packaging.thumbnailBrief}</p>
            {spec.packaging.sponsorSlot ? <p className="mt-2 text-sm">{spec.packaging.sponsorSlot}</p> : null}
            {spec.packaging.hashtags.length ? (
              <p className="mt-3 font-mono text-xs">{spec.packaging.hashtags.join(" ")}</p>
            ) : null}
          </>
        ) : (
          <p>{spec.stage === "review" ? "Closed until you accept the content page." : "Not written."}</p>
        )}
      </SectionBlock>

      <section id="iterations" className="mt-10 border-t border-[#e0d5c4] pt-6">
        <h2 className="font-display text-3xl">Iterations</h2>
        <p className="mt-1 text-sm text-[#5c5348]">Every prompt that changed this spec, newest last.</p>
        <ol className="mt-5 space-y-6">
          {spec.iterations.map((iteration) => (
            <li key={iteration.id} className="border-l-2 border-[#8c3a2a] pl-4">
              <p className="font-mono text-[11px] tracking-[0.14em] text-[#8c3a2a] uppercase">
                r{iteration.revision} · {iteration.kind}
              </p>
              <p className="font-display mt-1 text-xl leading-snug">{iteration.prompt}</p>
              <p className="mt-2 text-sm text-[#5c5348]">
                {iteration.assumed ? "No section was named, so the story and everything after it reopened. " : ""}
                {iteration.reopened.length ? `Reopened ${iteration.reopened.join(", ")}.` : "Nothing reopened."}
                {iteration.skippedLocks.length ? ` Left locked: ${iteration.skippedLocks.join(", ")}.` : ""}
              </p>
              <ul className="mt-2 space-y-1 text-sm">
                {iteration.summaries.map((summary) => (
                  <li key={summary.agentId}>
                    <span className="font-mono text-xs">{summary.agentId}</span> {summary.summary}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </section>
    </article>
  );
}

function SectionBlock({
  id,
  title,
  locked,
  canWrite,
  onLock,
  children,
}: {
  id: Section;
  title: string;
  locked: boolean;
  canWrite: boolean;
  onLock: (section: Section, locked: boolean) => Promise<void>;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="mt-8 border-t border-[#e0d5c4] pt-5">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="font-display text-3xl">{title}</h2>
        {canWrite ? (
          <button type="button" onClick={() => onLock(id, !locked)} className="font-mono text-xs text-[#8c3a2a]">
            {locked ? "Locked" : "Lock"}
          </button>
        ) : locked ? (
          <span className="font-mono text-xs text-[#8c3a2a]">Locked</span>
        ) : null}
      </div>
      <div className="mt-3">{children}</div>
    </section>
  );
}

function Item({ term, value }: { term: string; value: string }) {
  return (
    <div>
      <dt className="text-[#5c5348]">{term}</dt>
      <dd>{value}</dd>
    </div>
  );
}

function MaterialForm({ onMaterial }: { onMaterial: (body: Record<string, unknown>) => Promise<void> }) {
  const [label, setLabel] = useState("");
  const [body, setBody] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  return (
    <form
      className="mt-6 space-y-2 border border-[#e0d5c4] p-3"
      onSubmit={async (event) => {
        event.preventDefault();
        setBusy(true);
        setError("");
        try {
          await onMaterial({ kind: "input", label, body });
          setLabel("");
          setBody("");
        } catch (caught) {
          setError(caught instanceof Error ? caught.message : "The input could not be filed.");
        } finally {
          setBusy(false);
        }
      }}
    >
      <p className="font-display text-xl">File another input</p>
      <Label htmlFor="more-label" className="text-[#1c1915]">
        Label
      </Label>
      <Input id="more-label" value={label} onChange={(event) => setLabel(event.target.value)} className="h-10 border-[#cbbfa6] bg-transparent text-[#1c1915]" />
      <Label htmlFor="more-body" className="text-[#1c1915]">
        What you know
      </Label>
      <Textarea
        id="more-body"
        value={body}
        onChange={(event) => setBody(event.target.value)}
        rows={3}
        required
        className="border-[#cbbfa6] bg-transparent text-[#1c1915]"
      />
      {error ? (
        <p role="alert" className="text-sm text-[#8c3a2a]">
          {error}
        </p>
      ) : null}
      <button type="submit" disabled={busy} className="border border-[#1c1915] px-3 py-1.5 text-sm disabled:opacity-50">
        {busy ? "Filing…" : "File and revise"}
      </button>
    </form>
  );
}
