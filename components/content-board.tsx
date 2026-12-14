"use client";

import { useState } from "react";
import type { ContentPage, MediaRef, Spec } from "../agents/types";
import { isImageReference } from "../agents/text";
import { VOICE_PROFILES } from "../agents/voices";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Textarea } from "./ui/textarea";

export function ContentBoard({
  spec,
  canWrite,
  onReview,
}: {
  spec: Spec;
  canWrite: boolean;
  onReview: (body: Record<string, unknown>) => Promise<void>;
}) {
  const page = spec.content;
  if (!page) return null;
  const open = spec.stage !== "video";
  const editable = canWrite && open;
  const waiting = waitingOn(page);

  return (
    <article className="paper min-w-0 overflow-hidden px-5 py-6 sm:px-8 sm:py-8">
      <p className="font-mono text-[11px] tracking-[0.16em] text-[#8c3a2a] uppercase">
        {open ? "Content prep · review" : "Content page · accepted"}
      </p>
      <ol className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm">
        <li>1. Content prep</li>
        <li className={open ? "font-medium" : ""}>2. Review pictures, voice, and music</li>
        <li className={open ? "text-[#8a8175]" : "font-medium"}>{open ? "3. Video stays closed" : "3. Video package"}</li>
      </ol>
      <h1 className="font-display mt-4 text-3xl leading-tight break-words sm:text-4xl">{page.workTitle}</h1>
      <p className="mt-3 text-sm leading-relaxed text-[#3f382f]">{page.retrieval}</p>
      <p className="mt-3 text-lg leading-snug">{page.chosenStory}</p>
      <p className="mt-2 text-sm text-[#5c5348]">{page.why}</p>

      <h2 className="font-display mt-8 text-3xl">Sections</h2>
      <ol className="mt-4 space-y-6">
        {page.sections.map((section, index) => (
          <SectionEditor
            key={`${section.id}:${section.narration}`}
            index={index + 1}
            id={section.id}
            heading={section.heading}
            narration={section.narration}
            motion={section.motion}
            sourceNote={section.sourceNote}
            editable={editable}
            onReview={onReview}
          />
        ))}
      </ol>

      <h2 className="font-display mt-8 text-3xl">Pictures and video</h2>
      <p className="mt-2 text-sm text-[#5c5348]">
        Plates from the open web are animation references. A page from the book stays empty until you add it. Kling 4.0
        only receives what you accept.
      </p>
      <ul className="mt-4 grid min-w-0 gap-4 sm:grid-cols-2">
        {page.media.map((item) => (
          <MediaCard key={item.id} item={item} editable={editable} onReview={onReview} />
        ))}
      </ul>
      {editable ? <AddMedia onReview={onReview} /> : null}

      <h2 className="font-display mt-8 text-3xl">Voice</h2>
      <AudioCard
        status={page.voice.status}
        title={page.voice.tool}
        lines={[page.voice.language, page.voice.speaker, page.voice.note, page.voice.script]}
        editable={editable}
        onAccept={() => onReview({ action: "audio", track: "voice", status: "accepted" })}
        onReject={() => onReview({ action: "audio", track: "voice", status: "rejected" })}
      />
      <ul className="mt-4 space-y-3">
        {VOICE_PROFILES.map((profile) => {
          const selected = profile.id === page.voice.profileId;
          return (
            <li key={profile.id} className="border border-border px-3 py-3 text-sm">
              <p className="font-medium">
                {selected ? "In use · " : "Available · "}
                {profile.name}
              </p>
              <p className="mt-1 text-muted-foreground">
                {profile.languageLabel}. {profile.license}
              </p>
            </li>
          );
        })}
      </ul>

      <h2 className="font-display mt-8 text-3xl">Music</h2>
      <AudioCard
        status={page.music.status}
        title={page.music.tool}
        lines={[page.music.mood, page.music.cue, page.music.license, page.music.note]}
        editable={editable}
        onAccept={() => onReview({ action: "audio", track: "music", status: "accepted" })}
        onReject={() => onReview({ action: "audio", track: "music", status: "rejected" })}
      />

      {open && page.openQuestions.length ? (
        <>
          <h2 className="font-display mt-8 text-3xl">Still open</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {page.openQuestions.map((question) => (
              <li key={question}>{question}</li>
            ))}
          </ul>
        </>
      ) : null}

      {editable ? (
        <p className="mt-8 text-sm text-[#5c5348]">
          {waiting.length
            ? `Still to review: ${waiting.join(", ")}.`
            : "Everything on this page has a decision. Send it on when the sections are the ones you want spoken."}
        </p>
      ) : null}
      {editable ? (
        <button
          type="button"
          className="mt-4 text-sm text-[#8c3a2a]"
          onClick={() => onReview({ action: "rebuild" })}
        >
          Rebuild the page from the reference
        </button>
      ) : null}
    </article>
  );
}

function waitingOn(page: ContentPage): string[] {
  return [
    ...page.media.filter((item) => item.status === "proposed").map((item) => item.title),
    page.voice.status === "proposed" ? "the voice" : "",
    page.music.status === "proposed" ? "the music" : "",
  ].filter(Boolean);
}

function SectionEditor({
  index,
  id,
  heading,
  narration,
  motion,
  sourceNote,
  editable,
  onReview,
}: {
  index: number;
  id: string;
  heading: string;
  narration: string;
  motion: string;
  sourceNote: string;
  editable: boolean;
  onReview: (body: Record<string, unknown>) => Promise<void>;
}) {
  const [text, setText] = useState(narration);
  const [busy, setBusy] = useState(false);
  const dirty = text.trim() !== narration;
  return (
    <li>
      <p
        className={`font-mono text-[11px] text-[#8c3a2a] ${/[\u0B80-\u0BFF]/.test(heading) ? "" : "tracking-[0.14em] uppercase"}`}
      >
        {index}. {heading}
      </p>
      {editable ? (
        <Textarea
          value={text}
          onChange={(event) => setText(event.target.value)}
          rows={3}
          maxLength={2000}
          className="mt-2 border-[#cbbfa6] bg-transparent text-[#1c1915]"
        />
      ) : (
        <p className="mt-2 leading-relaxed">{narration}</p>
      )}
      <p className="mt-2 text-sm text-[#5c5348]">Motion: {motion}</p>
      <p className="text-sm text-[#5c5348]">{sourceNote}</p>
      {editable && dirty ? (
        <button
          type="button"
          disabled={busy}
          className="mt-2 border border-[#1c1915] px-3 py-1 text-sm disabled:opacity-50"
          onClick={async () => {
            setBusy(true);
            try {
              await onReview({ action: "section", id, narration: text });
            } finally {
              setBusy(false);
            }
          }}
        >
          {busy ? "Saving…" : "Save this section"}
        </button>
      ) : null}
    </li>
  );
}

function MediaCard({
  item,
  editable,
  onReview,
}: {
  item: MediaRef;
  editable: boolean;
  onReview: (body: Record<string, unknown>) => Promise<void>;
}) {
  const show = isImageReference(item.locator);
  return (
    <li className="min-w-0 border border-[#e0d5c4] p-3">
      <p className="font-mono text-[11px] tracking-[0.14em] text-[#8c3a2a] uppercase">
        {item.status} · {item.origin} · {item.kind}
      </p>
      <p className="font-display mt-1 text-2xl leading-tight">{item.title}</p>
      {show ? (
        // Remote plates are chosen at review time, so the host is not known ahead of time.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={item.locator} alt={item.title} className="mt-3 max-h-64 w-full max-w-full object-contain" />
      ) : null}
      {item.locator ? (
        <a href={item.locator} className="mt-2 block text-sm break-all text-[#8c3a2a]" target="_blank" rel="noreferrer">
          {item.locator}
        </a>
      ) : (
        <p className="mt-2 text-sm text-[#5c5348]">No link yet.</p>
      )}
      <p className="mt-2 text-sm">{item.note}</p>
      <p className="mt-1 text-sm text-[#5c5348]">{item.license}</p>
      {editable ? (
        <div className="mt-3 flex flex-wrap gap-2">
          {canAccept(item) ? (
            <button
              type="button"
              className="border border-[#1c1915] px-3 py-1 text-sm"
              onClick={() => onReview({ action: "media", id: item.id, status: "accepted" })}
            >
              Accept
            </button>
          ) : (
            <p className="text-sm text-[#5c5348]">
              {item.kind === "video"
                ? "No clip yet. Add a link you can use, or reject this slot."
                : "Not a picture file. Add an image link, or reject this slot."}
            </p>
          )}
          <button
            type="button"
            className="border border-[#e0d5c4] px-3 py-1 text-sm"
            onClick={() => onReview({ action: "media", id: item.id, status: "rejected" })}
          >
            Reject
          </button>
        </div>
      ) : null}
    </li>
  );
}

function canAccept(item: MediaRef): boolean {
  if (item.kind === "picture") return isImageReference(item.locator);
  return item.locator.startsWith("https://");
}

function AudioCard({
  status,
  title,
  lines,
  editable,
  onAccept,
  onReject,
}: {
  status: string;
  title: string;
  lines: string[];
  editable: boolean;
  onAccept: () => Promise<void>;
  onReject: () => Promise<void>;
}) {
  return (
    <div className="mt-3 border border-[#e0d5c4] p-3">
      <p className="font-mono text-[11px] tracking-[0.14em] text-[#8c3a2a] uppercase">{status}</p>
      <p className="font-display mt-1 text-2xl leading-tight">{title}</p>
      {lines.map((line) => (
        <p key={line} className="mt-2 text-sm leading-relaxed">
          {line}
        </p>
      ))}
      {editable ? (
        <div className="mt-3 flex gap-2">
          <button type="button" className="border border-[#1c1915] px-3 py-1 text-sm" onClick={onAccept}>
            Accept
          </button>
          <button type="button" className="border border-[#e0d5c4] px-3 py-1 text-sm" onClick={onReject}>
            Reject
          </button>
        </div>
      ) : null}
    </div>
  );
}

function AddMedia({ onReview }: { onReview: (body: Record<string, unknown>) => Promise<void> }) {
  const [title, setTitle] = useState("");
  const [locator, setLocator] = useState("");
  const [kind, setKind] = useState<"picture" | "video">("picture");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <form
      className="mt-4 space-y-2 border border-[#e0d5c4] p-3"
      onSubmit={async (event) => {
        event.preventDefault();
        setBusy(true);
        try {
          await onReview({ action: "add-media", title, locator, kind, note });
          setTitle("");
          setLocator("");
          setNote("");
        } finally {
          setBusy(false);
        }
      }}
    >
      <p className="font-display text-xl">Add a picture or a video reference</p>
      <Input
        value={title}
        onChange={(event) => setTitle(event.target.value)}
        placeholder="What it shows"
        maxLength={120}
        className="h-10 border-[#cbbfa6] bg-transparent text-[#1c1915]"
      />
      <Input
        value={locator}
        onChange={(event) => setLocator(event.target.value)}
        placeholder="https://"
        required
        maxLength={800}
        className="h-10 border-[#cbbfa6] bg-transparent text-[#1c1915]"
      />
      <div className="flex gap-2 text-sm">
        <button type="button" className={kind === "picture" ? "underline" : ""} onClick={() => setKind("picture")}>
          Picture
        </button>
        <button type="button" className={kind === "video" ? "underline" : ""} onClick={() => setKind("video")}>
          Video
        </button>
      </div>
      <Textarea
        value={note}
        onChange={(event) => setNote(event.target.value)}
        rows={2}
        maxLength={400}
        placeholder="Where it came from, and whether you can use it."
        className="border-[#cbbfa6] bg-transparent text-[#1c1915]"
      />
      <Button type="submit" disabled={busy} className="bg-[#1c1915] text-[#f3ecdf]">
        {busy ? "Adding…" : "Add to the board"}
      </Button>
    </form>
  );
}
