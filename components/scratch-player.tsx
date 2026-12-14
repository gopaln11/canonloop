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
        This cut is already on the video stage. Press play to see the accepted plates and hear the script in the
        voice selected on this page, with a quiet bed under it. It is a scratch picture: not the Kling motion, and
        not the licensed music.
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
