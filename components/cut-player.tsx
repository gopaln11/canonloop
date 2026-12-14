"use client";

import { useEffect, useState } from "react";
import type { Spec } from "../agents/types";
import { stamp } from "../agents/text";

const FIELDS = {
  darkroom: ["#1c1915", "#2c241c", "#243028", "#3a2a22"],
  paper: ["#f3ecdf", "#efe2cf", "#e7efe6", "#f7f1e6"],
} as const;

export function CutPlayer({ spec }: { spec: Spec }) {
  const scenes = spec.structure?.scenes ?? [];
  const total = spec.brief.durationSec;
  const palette = spec.video?.palette ?? "darkroom";
  const portrait = (spec.video?.height ?? 1920) > (spec.video?.width ?? 1080);
  const [time, setTime] = useState(0);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!playing) return;
    let frame = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const delta = (now - last) / 1000;
      last = now;
      setTime((current) => {
        const next = current + delta;
        if (next >= total) {
          setPlaying(false);
          return 0;
        }
        return next;
      });
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing, total]);

  if (scenes.length === 0) {
    return <p className="text-sm text-muted-foreground">This revision has no scenes yet.</p>;
  }

  const found = scenes.findIndex((scene, sceneIndex) => {
    const next = scenes[sceneIndex + 1]?.start ?? total + 0.001;
    return time >= scene.start && time < next;
  });
  const index = found === -1 ? scenes.length - 1 : found;
  const scene = scenes[index] ?? scenes[0];
  const fields = FIELDS[palette];
  const field = fields[index % fields.length];
  const ink = palette === "paper" ? "#1c1915" : "#f3ecdf";
  const mute = palette === "paper" ? "#5c5348" : "#cbbfa6";
  const accent = palette === "paper" ? "#8c3a2a" : "#e7c27a";

  return (
    <div>
      <div className={portrait ? "mx-auto w-[min(100%,280px)]" : "w-full"}>
        <div
          className="relative flex aspect-[9/16] flex-col justify-end overflow-hidden p-5"
          style={{
            background: field,
            color: ink,
            aspectRatio: portrait ? "9 / 16" : "16 / 9",
          }}
        >
          <p className="font-mono text-[10px] tracking-[0.16em] uppercase" style={{ color: accent }}>
            {scene.role}
          </p>
          <p className="font-display mt-2 text-balance text-3xl leading-[0.95] sm:text-4xl">{scene.onScreen}</p>
          <p className="mt-4 text-sm leading-snug" style={{ color: mute }}>
            {scene.voiceover}
          </p>
        </div>
      </div>
      <div className="mt-3 flex items-center gap-3">
        <button
          type="button"
          onClick={() => setPlaying((value) => !value)}
          className="border border-border px-3 py-1.5 text-sm"
        >
          {playing ? "Pause" : "Play"}
        </button>
        <span className="font-mono text-xs text-muted-foreground">
          {stamp(time)} / {stamp(total)}
        </span>
      </div>
      <label className="mt-2 block">
        <span className="sr-only">Playhead</span>
        <input
          type="range"
          min={0}
          max={total}
          step={0.1}
          value={Math.min(time, total)}
          onChange={(event) => {
            setPlaying(false);
            setTime(Number(event.target.value));
          }}
          className="w-full accent-primary"
        />
      </label>
      <p className="mt-2 text-xs text-muted-foreground">
        Studio preview of the scene list. Download index.html and render it with HyperFrames for the MP4.
      </p>
    </div>
  );
}
