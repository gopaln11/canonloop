"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { PLATFORMS, type LanguageId, type PlatformId } from "../agents/types";
import { api } from "../lib/api";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";

type InputRow = { label: string; body: string };
type ReferenceRow = { title: string; kind: "url" | "excerpt" | "note"; locator: string; excerpt: string };

const DURATIONS = [15, 24, 30, 45, 60, 90];

export function NewCutForm() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [goal, setGoal] = useState("");
  const [audience, setAudience] = useState("");
  const [platform, setPlatform] = useState<PlatformId>("youtube-short");
  const [durationSec, setDurationSec] = useState(24);
  const [language, setLanguage] = useState<LanguageId>("en");
  const [tone, setTone] = useState("Direct. No hype words.");
  const [monetization, setMonetization] = useState("");
  const [inputs, setInputs] = useState<InputRow[]>([
    { label: "", body: "" },
    { label: "", body: "" },
  ]);
  const [references, setReferences] = useState<ReferenceRow[]>([
    { title: "", kind: "excerpt", locator: "", excerpt: "" },
  ]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const result = await api<{ project: { id: string } }>("/api/projects", {
        method: "POST",
        body: JSON.stringify({
          title,
          goal,
          audience,
          platform,
          durationSec,
          tone,
          language,
          monetization,
          inputs: inputs.filter((item) => item.body.trim()),
          references: references.filter((item) => item.excerpt.trim() || item.locator.trim()),
        }),
      });
      router.push(`/projects/${result.project.id}`);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "The cut could not be opened.");
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-8">
      <Field label="Title" htmlFor="title">
        <Input id="title" value={title} onChange={(event) => setTitle(event.target.value)} required maxLength={100} className="h-10" />
      </Field>
      <Field label="Goal" htmlFor="goal" hint="What the video has to leave the viewer with.">
        <Textarea id="goal" value={goal} onChange={(event) => setGoal(event.target.value)} required rows={4} maxLength={800} />
      </Field>
      <div className="grid gap-6 sm:grid-cols-2">
        <Field label="Audience" htmlFor="audience">
          <Input id="audience" value={audience} onChange={(event) => setAudience(event.target.value)} maxLength={160} className="h-10" />
        </Field>
        <Field label="Tone" htmlFor="tone">
          <Input id="tone" value={tone} onChange={(event) => setTone(event.target.value)} maxLength={160} className="h-10" />
        </Field>
      </div>
      <fieldset>
        <legend className="text-sm">Language</legend>
        <p className="mt-1 text-sm text-muted-foreground">
          Sections, the voice script, and the read are built in this language.
        </p>
        <div className="mt-2 flex flex-wrap gap-2">
          {(
            [
              ["en", "English"],
              ["ta", "Tamil"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              aria-pressed={language === id}
              onClick={() => setLanguage(id)}
              className={`border px-3 py-1.5 text-sm ${language === id ? "border-primary bg-primary text-primary-foreground" : "border-border text-foreground"}`}
            >
              {label}
            </button>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend className="text-sm">Platform</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {PLATFORMS.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={platform === item.id}
              onClick={() => setPlatform(item.id)}
              className={`border px-3 py-1.5 text-sm ${platform === item.id ? "border-primary bg-primary text-primary-foreground" : "border-border text-foreground"}`}
            >
              {item.label}
              <span className="ml-2 font-mono text-xs opacity-70">{item.aspect}</span>
            </button>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend className="text-sm">Length</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {DURATIONS.map((seconds) => (
            <button
              key={seconds}
              type="button"
              aria-pressed={durationSec === seconds}
              onClick={() => setDurationSec(seconds)}
              className={`border px-3 py-1.5 font-mono text-sm ${durationSec === seconds ? "border-primary bg-primary text-primary-foreground" : "border-border"}`}
            >
              {seconds}s
            </button>
          ))}
        </div>
        <p className="mt-2 text-xs text-muted-foreground">Shorts, TikTok, and Reels are capped at 60 seconds on this bench.</p>
      </fieldset>
      <Field label="How this cut earns" htmlFor="money" hint="Ads, an affiliate link, a sponsor, or a product you sell. Say it here so the disclosure is written into the spec.">
        <Textarea id="money" value={monetization} onChange={(event) => setMonetization(event.target.value)} rows={3} maxLength={400} />
      </Field>
      <div className="space-y-3">
        <div className="flex items-baseline justify-between">
          <h2 className="font-display text-2xl">Inputs</h2>
          <button
            type="button"
            className="text-sm text-primary"
            onClick={() => setInputs((rows) => (rows.length >= 8 ? rows : [...rows, { label: "", body: "" }]))}
          >
            Add an input
          </button>
        </div>
        {inputs.map((row, index) => (
          <div key={index} className="grid gap-2 border border-border p-3">
            <Label htmlFor={`input-label-${index}`}>Label</Label>
            <Input
              id={`input-label-${index}`}
              value={row.label}
              onChange={(event) => updateInput(index, { label: event.target.value })}
              maxLength={80}
              className="h-10"
            />
            <Label htmlFor={`input-body-${index}`}>What you know</Label>
            <Textarea
              id={`input-body-${index}`}
              value={row.body}
              onChange={(event) => updateInput(index, { body: event.target.value })}
              rows={3}
              maxLength={1500}
              placeholder="A claim the video is allowed to say."
            />
          </div>
        ))}
      </div>
      <div className="space-y-3">
        <div className="flex items-baseline justify-between">
          <h2 className="font-display text-2xl">References</h2>
          <button
            type="button"
            className="text-sm text-primary"
            onClick={() =>
              setReferences((rows) =>
                rows.length >= 6 ? rows : [...rows, { title: "", kind: "excerpt", locator: "", excerpt: "" }],
              )
            }
          >
            Add a reference
          </button>
        </div>
        <p className="text-sm text-muted-foreground">
          A book URL is enough to start. Content prep writes the sections, picture references, voice, and music. Paste
          a passage if you have one. A link is not the script.
        </p>
        {references.map((row, index) => (
          <div key={index} className="grid gap-2 border border-border p-3">
            <Label htmlFor={`ref-title-${index}`}>Title</Label>
            <Input
              id={`ref-title-${index}`}
              value={row.title}
              onChange={(event) => updateReference(index, { title: event.target.value })}
              maxLength={120}
              className="h-10"
            />
            <div className="grid gap-2 sm:grid-cols-2">
              <div>
                <Label htmlFor={`ref-kind-${index}`}>Kind</Label>
                <select
                  id={`ref-kind-${index}`}
                  value={row.kind}
                  onChange={(event) =>
                    updateReference(index, { kind: event.target.value as ReferenceRow["kind"] })
                  }
                  className="mt-1 h-10 w-full border border-input bg-transparent px-2 text-sm"
                >
                  <option value="excerpt">Excerpt</option>
                  <option value="url">URL</option>
                  <option value="note">Note</option>
                </select>
              </div>
              <div>
                <Label htmlFor={`ref-locator-${index}`}>Locator</Label>
                <Input
                  id={`ref-locator-${index}`}
                  value={row.locator}
                  onChange={(event) => updateReference(index, { locator: event.target.value })}
                  maxLength={800}
                  className="mt-1 h-10"
                  placeholder="YouTube Help, or a URL"
                />
              </div>
            </div>
            <Label htmlFor={`ref-excerpt-${index}`}>Excerpt</Label>
            <Textarea
              id={`ref-excerpt-${index}`}
              value={row.excerpt}
              onChange={(event) => updateReference(index, { excerpt: event.target.value })}
              rows={3}
              maxLength={2000}
            />
          </div>
        ))}
      </div>
      {error ? (
        <p role="alert" className="border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm">
          {error}
        </p>
      ) : null}
      <Button type="submit" disabled={busy} size="lg">
        {busy ? "Writing the page…" : "Build the content page"}
      </Button>
    </form>
  );

  function updateInput(index: number, patch: Partial<InputRow>) {
    setInputs((rows) => rows.map((row, i) => (i === index ? { ...row, ...patch } : row)));
  }

  function updateReference(index: number, patch: Partial<ReferenceRow>) {
    setReferences((rows) => rows.map((row, i) => (i === index ? { ...row, ...patch } : row)));
  }
}

function Field({
  label,
  htmlFor,
  hint,
  children,
}: {
  label: string;
  htmlFor: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={htmlFor}>{label}</Label>
      {children}
      {hint ? <p className="text-xs text-muted-foreground">{hint}</p> : null}
    </div>
  );
}
