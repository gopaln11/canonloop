"use client";

import { useEffect, useState } from "react";

export function ScratchPlayer({
  src,
  pace,
  canWrite,
  onPace,
}: {
  src: string;
  pace: number;
  canWrite: boolean;
  onPace: (pace: number) => Promise<void>;
}) {
  const [seen, setSeen] = useState(pace);
  const [draft, setDraft] = useState(pace);
  const [url, setUrl] = useState("");
  const [error, setError] = useState("");
  const [readyKey, setReadyKey] = useState("");
  if (pace !== seen) {
    setSeen(pace);
    setDraft(pace);
  }

  function commit(next: number) {
    if (next !== pace) void onPace(next);
  }

  useEffect(() => {
    let cancel = false;
    let objectUrl = "";
    fetch(src)
      .then(async (response) => {
        if (!response.ok) {
          const body = (await response.json().catch(() => null)) as { error?: string } | null;
          throw new Error(body?.error || "The picture could not be built.");
        }
        const blob = await response.blob();
        objectUrl = URL.createObjectURL(blob);
        if (cancel) {
          URL.revokeObjectURL(objectUrl);
          return;
        }
        setUrl(objectUrl);
        setError("");
        setReadyKey(src);
      })
      .catch((caught: unknown) => {
        if (cancel) return;
        setUrl("");
        setError(caught instanceof Error ? caught.message : "The picture could not be built.");
        setReadyKey(src);
      });
    return () => {
      cancel = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [src]);

  return (
    <div className="space-y-2 border border-border p-3">
      <p className="font-display text-xl">Picture and read</p>
      <p className="text-sm text-muted-foreground">
        The accepted plate moves in depth, so the figures sit in front of the ground. The read is Kuyil. Pace
        changes the voice and the move together. A walk or a flight is a later tool. Kling is not asked to speak.
      </p>
      <label className="block text-sm">
        Pace {draft.toFixed(2)}
        <span className="mt-1 block text-muted-foreground">
          {draft < 0.95 ? "Slower" : draft > 1.05 ? "Faster" : "Natural"}
        </span>
        <input
          className="mt-2 w-full"
          type="range"
          min={0.8}
          max={1.25}
          step={0.05}
          value={draft}
          disabled={!canWrite}
          aria-label="Pace"
          onChange={(event) => setDraft(Number(event.currentTarget.value))}
          onPointerUp={(event) => commit(Number(event.currentTarget.value))}
          onKeyUp={(event) => commit(Number(event.currentTarget.value))}
          onBlur={(event) => commit(Number(event.currentTarget.value))}
        />
      </label>
      {readyKey !== src ? <p className="text-sm text-muted-foreground">Building the picture and the read…</p> : null}
      {url ? (
        <video controls playsInline preload="metadata" className="mt-2 aspect-[9/16] w-full bg-black" src={url} />
      ) : null}
      {error ? (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}
