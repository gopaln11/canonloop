"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import type { Section, Spec } from "../agents/types";
import { api, ApiError } from "../lib/api";
import { ContentBoard } from "./content-board";
import { ScratchPlayer } from "./scratch-player";
import { CutPlayer } from "./cut-player";
import { SpecView } from "./spec-view";
import { Button } from "./ui/button";
import { Textarea } from "./ui/textarea";

type Project = {
  id: string;
  title: string;
  house: boolean;
  canWrite: boolean;
  historical: boolean;
  revisions: number[];
  spec: Spec;
  updatedAt: string;
};

const PROMPTS = [
  "Make the hook a question, and tighter.",
  "Say the reused content rule out loud.",
  "Put it on a paper background.",
  "Drop the call to action.",
];

export function Workspace({ id }: { id: string }) {
  const router = useRouter();
  const search = useSearchParams();
  const rev = search.get("rev");
  const requestKey = `${id}:${rev ?? ""}`;
  const [project, setProject] = useState<Project | null>(null);
  const [loadError, setLoadError] = useState("");
  const [loadedKey, setLoadedKey] = useState("");
  const [actionError, setActionError] = useState("");
  const [prompt, setPrompt] = useState("");
  const [busy, setBusy] = useState(false);
  const [confirmRemove, setConfirmRemove] = useState(false);

  useEffect(() => {
    let cancel = false;
    const query = rev ? `?rev=${encodeURIComponent(rev)}` : "";
    api<Project>(`/api/projects/${id}${query}`)
      .then((next) => {
        if (cancel) return;
        setProject(next);
        setLoadError("");
        setLoadedKey(requestKey);
      })
      .catch((caught: unknown) => {
        if (cancel) return;
        setProject(null);
        if (caught instanceof ApiError && caught.status === 401) {
          setLoadError("The bench is closed until a viewer is signed in.");
        } else {
          setLoadError(caught instanceof Error ? caught.message : "The cut could not be opened.");
        }
        setLoadedKey(requestKey);
      });
    return () => {
      cancel = true;
    };
  }, [id, requestKey, rev]);

  if (loadedKey !== requestKey) return <p className="text-sm text-muted-foreground">Opening the cut…</p>;
  if (loadError) {
    return (
      <p role="alert" className="border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm">
        {loadError}
      </p>
    );
  }
  if (!project) return <p className="text-sm text-muted-foreground">Opening the cut…</p>;

  const query = project.historical ? `?rev=${project.spec.revision}` : "";
  const page = project.spec.content;
  const inReview = project.spec.stage !== "video";
  const kling = project.spec.video?.engine === "kling";
  const showBoard = Boolean(page) && (inReview || page?.form === "illustrated-story");
  const waiting = page
    ? [
        ...page.media.filter((item) => item.status === "proposed").map((item) => item.title),
        page.voice.status === "proposed" ? "the voice" : "",
        page.music.status === "proposed" ? "the music" : "",
      ].filter(Boolean)
    : [];

  async function revise(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setActionError("");
    try {
      const next = await api<Project>(`/api/projects/${id}/feedback`, {
        method: "POST",
        body: JSON.stringify({ prompt }),
      });
      setPrompt("");
      setProject(next);
      if (rev) router.replace(`/projects/${id}`);
    } catch (caught) {
      setActionError(caught instanceof Error ? caught.message : "The revision could not be written.");
    } finally {
      setBusy(false);
    }
  }

  async function onLock(section: Section, locked: boolean) {
    const next = await api<Project>(`/api/projects/${id}/lock`, {
      method: "POST",
      body: JSON.stringify({ section, locked }),
    });
    setProject(next);
  }

  async function onReview(body: Record<string, unknown>) {
    setBusy(true);
    setActionError("");
    try {
      const next = await api<Project>(`/api/projects/${id}/review`, {
        method: "POST",
        body: JSON.stringify(body),
      });
      setProject(next);
      if (rev) router.replace(`/projects/${id}`);
    } catch (caught) {
      setActionError(caught instanceof Error ? caught.message : "The review could not be saved.");
    } finally {
      setBusy(false);
    }
  }

  async function onMaterial(body: Record<string, unknown>) {
    const next = await api<Project>(`/api/projects/${id}/material`, {
      method: "POST",
      body: JSON.stringify(body),
    });
    setProject(next);
    if (rev) router.replace(`/projects/${id}`);
  }

  async function duplicate() {
    setBusy(true);
    setActionError("");
    try {
      const next = await api<{ id: string }>(`/api/projects/${id}/duplicate`, { method: "POST" });
      router.push(`/projects/${next.id}`);
    } catch (caught) {
      setActionError(caught instanceof Error ? caught.message : "The cut could not be duplicated.");
      setBusy(false);
    }
  }

  async function remove() {
    setBusy(true);
    try {
      await api(`/api/projects/${id}`, { method: "DELETE" });
      router.push("/");
    } catch (caught) {
      setActionError(caught instanceof Error ? caught.message : "The cut could not be removed.");
      setBusy(false);
    }
  }

  return (
    <div className="grid min-w-0 gap-8 lg:grid-cols-[minmax(0,1fr)_22rem]">
      <div className="order-2 min-w-0 space-y-4 lg:order-1">
        <div className="flex flex-wrap items-center gap-3 text-sm">
          {project.revisions.map((revision) => (
            <Link
              key={revision}
              href={revision === project.revisions.at(-1) ? `/projects/${id}` : `/projects/${id}?rev=${revision}`}
              className={revision === project.spec.revision ? "text-foreground" : "text-muted-foreground"}
            >
              r{revision}
            </Link>
          ))}
        </div>
        {project.historical ? (
          <p className="border border-border px-3 py-2 text-sm">
            You are reading r{project.spec.revision}.{" "}
            <Link href={`/projects/${id}`} className="text-primary">
              Back to the current cut
            </Link>
            .
          </p>
        ) : null}
        {project.house ? (
          <p className="text-sm text-muted-foreground">
            House sample. Duplicate it if you want to revise the spec.
          </p>
        ) : null}
        {showBoard ? (
          <ContentBoard spec={project.spec} canWrite={project.canWrite && !project.historical} onReview={onReview} />
        ) : null}
        <SpecView spec={project.spec} canWrite={project.canWrite} onLock={onLock} onMaterial={onMaterial} />
      </div>
      <aside className="order-1 min-w-0 space-y-5 lg:sticky lg:top-6 lg:order-2 lg:self-start">
        {!project.canWrite ? (
          <Button type="button" onClick={duplicate} disabled={busy}>
            {busy ? "Duplicating…" : "Duplicate this cut"}
          </Button>
        ) : null}
        {inReview ? (
          <div className="space-y-3 border border-border p-3">
            <p className="font-display text-xl">Video is closed</p>
            <p className="text-sm text-muted-foreground">
              Review the sections, every picture and video, the voice, and the music. The plate then moves in
              depth. Kling is the later tool for a walk or a flight, and it is not asked to speak.
            </p>
            {project.canWrite ? (
              <Button
                type="button"
                disabled={busy || waiting.length > 0}
                onClick={() => onReview({ action: "release" })}
              >
                {busy ? "Sending…" : "Send accepted page to video"}
              </Button>
            ) : null}
            {waiting.length ? (
              <p className="text-xs text-muted-foreground">Still open: {waiting.join(", ")}.</p>
            ) : null}
          </div>
        ) : kling ? (
          <ScratchPlayer
            src={`/api/projects/${id}/preview${query ? `${query}&` : "?"}pace=${project.spec.brief.pace || 1}`}
            pace={project.spec.brief.pace || 1}
            canWrite={project.canWrite && !project.historical}
            onPace={(pace) => onReview({ action: "pace", pace })}
          />
        ) : (
          <CutPlayer key={`${project.spec.id}-${project.spec.revision}`} spec={project.spec} />
        )}
        <div className="flex flex-wrap gap-3 text-sm">
          {project.spec.video ? (
            <a className="text-primary" href={`/api/projects/${id}/composition${query}`}>
              {kling ? "Download the Kling brief" : "Download index.html"}
            </a>
          ) : null}
          {kling ? (
            <a className="text-primary" href={`/api/projects/${id}/preview${query}${query ? "&" : "?"}download=1`}>
              Download the scratch mp4
            </a>
          ) : null}
          <a className="text-primary" href={`/api/projects/${id}/spec${query}`}>
            Download spec.md
          </a>
        </div>
        {project.spec.video?.engine === "hyperframes" ? (
          <p className="font-mono text-xs text-muted-foreground">npx hyperframes render</p>
        ) : null}
        {project.canWrite ? (
          <form onSubmit={revise} className="space-y-3 border border-border p-3">
            <label htmlFor="prompt" className="font-display text-xl">
              {inReview ? "A note on this page" : "Prompt the next revision"}
            </label>
            <Textarea
              id="prompt"
              value={prompt}
              onChange={(event) => setPrompt(event.target.value)}
              rows={4}
              maxLength={1000}
              placeholder="What should change, and which part of the spec."
            />
            {inReview ? null : (
            <div className="flex flex-wrap gap-2">
              {PROMPTS.map((sample) => (
                <button
                  key={sample}
                  type="button"
                  onClick={() => setPrompt(sample)}
                  className="border border-border px-2 py-1 text-left text-xs text-muted-foreground hover:text-foreground"
                >
                  {sample}
                </button>
              ))}
            </div>
            )}
            <Button type="submit" disabled={busy || !prompt.trim()}>
              {busy ? "Saving…" : inReview ? "Save the note" : "Revise the spec"}
            </Button>
            <p className="text-xs text-muted-foreground">
              {inReview
                ? "The note is stored on the spec. It does not generate a video."
                : "The prompt is stored on the spec. Locked sections are left as they are."}
            </p>
          </form>
        ) : null}
        {project.canWrite ? (
          confirmRemove ? (
            <div className="flex gap-3 text-sm">
              <button type="button" onClick={remove} className="text-destructive">
                Confirm remove
              </button>
              <button type="button" onClick={() => setConfirmRemove(false)} className="text-muted-foreground">
                Keep it
              </button>
            </div>
          ) : (
            <button type="button" onClick={() => setConfirmRemove(true)} className="text-sm text-muted-foreground">
              Remove this cut
            </button>
          )
        ) : null}
        {actionError ? (
          <p role="alert" className="text-sm text-destructive">
            {actionError}
          </p>
        ) : null}
      </aside>
    </div>
  );
}
