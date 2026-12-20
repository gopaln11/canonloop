import { Suspense } from "react";
import { Bench } from "../components/bench";
import { SiteHeader } from "../components/site-header";
import Link from "next/link";

const steps = [
  "File a goal and a reference. A book URL is enough to start.",
  "Content prep writes sections, picture and video references, a voice script, and a music cue.",
  "Review every one of those. Nothing is generated while a decision is still open.",
  "An illustrated story leaves as a Kling 4.0 brief. A type-led explainer can still render with HyperFrames.",
];

export default function HomePage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto grid max-w-6xl gap-10 px-4 py-8 sm:px-6 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] lg:py-12">
        <section>
          <p className="font-mono text-xs tracking-[0.16em] text-primary uppercase">Spec-driven video</p>
          <h1 className="mt-3 font-display text-4xl leading-[1.05] tracking-tight sm:text-5xl">
            The spec is the cut.
          </h1>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-muted-foreground">
            Canonloop is a bench for videos you intend to monetize. A book link becomes a content page
            first: sections, plates, a voice, and a music cue. You review that page. Only then does an
            illustrated story go to Kling 4.0. The prompt and every decision stay on the spec.
          </p>
          <ol className="mt-8 space-y-3">
            {steps.map((step, index) => (
              <li key={step} className="grid grid-cols-[2rem_minmax(0,1fr)] gap-2 text-sm">
                <span className="font-mono text-primary">0{index + 1}</span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
          <p className="mt-8 text-sm">
            <Link href="/agents" className="text-primary">
              See the agents and the tools they should grow into
            </Link>
          </p>
          <p className="mt-3 text-sm">
            <Link href="/writing" className="text-primary">
              Writing is a second stream: notes and references become a Decker Grid and an article
            </Link>
          </p>
        </section>
        <section>
          <div className="mb-3 flex items-baseline justify-between">
            <h2 className="font-display text-2xl">On the bench</h2>
            <Link href="/projects/new" className="text-sm text-primary">
              New cut
            </Link>
          </div>
          <Suspense fallback={<p className="text-sm text-muted-foreground">Opening the bench…</p>}>
            <Bench />
          </Suspense>
        </section>
      </main>
    </>
  );
}
