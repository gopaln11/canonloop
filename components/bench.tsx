"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { PLATFORMS } from "../agents/types";
import { api, ApiError } from "../lib/api";

type Card = {
  id: string;
  title: string;
  house: boolean;
  status: string;
  revision: number;
  platform: string;
  durationSec: number;
  updatedAt: string;
};

type Viewer = { name: string; kind: "person" | "key"; simulated: boolean };

export function Bench() {
  const [projects, setProjects] = useState<Card[] | null>(null);
  const [viewer, setViewer] = useState<Viewer | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancel = false;
    Promise.all([api<{ projects: Card[] }>("/api/projects"), api<Viewer>("/api/me")])
      .then(([bench, me]) => {
        if (cancel) return;
        setProjects(bench.projects);
        setViewer(me);
      })
      .catch((caught: unknown) => {
        if (cancel) return;
        if (caught instanceof ApiError && caught.status === 401) {
          setError("The bench is closed until a viewer is signed in.");
          return;
        }
        setError(caught instanceof Error ? caught.message : "The bench could not be opened.");
      });
    return () => {
      cancel = true;
    };
  }, []);

  if (error) {
    return (
      <p role="alert" className="border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm">
        {error}
      </p>
    );
  }
  if (!projects) return <p className="text-sm text-muted-foreground">Opening the bench…</p>;

  return (
    <div className="space-y-4">
      {viewer?.simulated ? (
        <p className="text-sm text-muted-foreground">
          This preview uses a simulated viewer{viewer.name ? `, ${viewer.name}` : ""}. It is not a signed-in account.
        </p>
      ) : null}
      {viewer && !viewer.simulated && viewer.kind === "key" ? (
        <p className="text-sm text-muted-foreground">Calling as the key {viewer.name || "unnamed"}.</p>
      ) : null}
      {projects.length === 0 ? (
        <div className="border border-dashed border-border px-4 py-8">
          <p className="font-display text-2xl">The bench is empty.</p>
          <p className="mt-2 text-sm text-muted-foreground">
            Start a cut from a goal, a few inputs, and the references you already trust.
          </p>
          <Link href="/projects/new" className="mt-4 inline-block text-sm text-primary">
            New cut
          </Link>
        </div>
      ) : (
        <ul className="space-y-3">
          {projects.map((project) => {
            const platform = PLATFORMS.find((item) => item.id === project.platform);
            return (
              <li key={project.id}>
                <Link
                  href={`/projects/${project.id}`}
                  className="block border border-border bg-card px-4 py-4 transition-colors hover:border-primary/60"
                >
                  <div className="flex items-baseline justify-between gap-3">
                    <h2 className="font-display text-2xl leading-none tracking-tight">{project.title}</h2>
                    <span className="font-mono text-xs text-primary">r{project.revision}</span>
                  </div>
                  <p className="mt-2 text-sm text-muted-foreground">
                    {platform?.label ?? project.platform} · {project.durationSec}s ·{" "}
                    {project.status === "locked" ? "Locked" : "In review"}
                    {project.house ? " · House sample" : ""}
                  </p>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
