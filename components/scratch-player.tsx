"use client";

import { useEffect, useState } from "react";

export function ScratchPlayer({ src }: { src: string }) {
  const [url, setUrl] = useState("");
  const [error, setError] = useState("");
  const [readyKey, setReadyKey] = useState("");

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
        Fifteen seconds. Press play to hear the Tamil read on the accepted plate. The voice is Kuyil, a native
        Tamil speaker, not a formant voice. The picture is still. Kling has not moved it, and the licensed music
        is not in this listen.
      </p>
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
