import Link from "next/link";
import { catalogSlots } from "../../agents/catalog";
import { domains } from "../../agents/domains";
import { roster } from "../../agents/pipeline";
import { VOICE_PROFILES } from "../../agents/voices";
import { SiteHeader } from "../../components/site-header";

export default function AgentsPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
        <p className="font-mono text-xs tracking-[0.16em] text-primary uppercase">Domains</p>
        <h1 className="mt-2 font-display text-4xl tracking-tight sm:text-5xl">Seven agents, one section each.</h1>
        <p className="mt-4 text-base leading-relaxed text-muted-foreground">
          Canonloop starts with a small bench. Each agent reads the spec and may write only the sections
          named on its card. Adding a tool later does not widen that write list. The runner today is
          deterministic, so a cut can be revised with no model key. A cut uses the default in each slot.
          A later tool is a place to extend that slot. It does not write a second section.
        </p>
        <section id="defaults" className="mt-10">
          <h2 className="font-display text-3xl">Defaults</h2>
          <div className="mt-4 space-y-6">
            {catalogSlots().map(({ slot, tools }) => (
              <div key={slot}>
                <h3 className="font-mono text-[11px] tracking-[0.14em] text-primary uppercase">{slot}</h3>
                <ul className="mt-2 space-y-3">
                  {tools.map((tool) => (
                    <li key={tool.id} className="border border-border px-3 py-3 text-sm">
                      <p className="font-medium">
                        {tool.standing === "default" ? "Default · " : "Later · "}
                        {tool.name}
                      </p>
                      <p className="mt-1 text-muted-foreground">{tool.purpose}</p>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
        <div className="mt-6 flex flex-wrap gap-3 text-sm">
          {domains.map((domain) => (
            <Link key={domain.id} href={`#${domain.id}`} className="text-primary">
              {domain.label}
            </Link>
          ))}
        </div>
        <div className="mt-10 space-y-12">
          {domains.map((domain) => (
            <section key={domain.id} id={domain.id}>
              <h2 className="font-display text-3xl">{domain.label}</h2>
              <p className="mt-1 text-sm text-muted-foreground">{domain.line}</p>
              <div className="mt-4 space-y-6">
                {roster
                  .filter((agent) => agent.domain === domain.id)
                  .map((agent) => (
                    <article key={agent.id} id={agent.id} className="border border-border bg-card px-4 py-4">
                      <h3 className="font-display text-2xl">{agent.name}</h3>
                      <p className="mt-2 text-sm leading-relaxed">{agent.job}</p>
                      <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-3">
                        <div>
                          <dt className="font-mono text-[11px] tracking-[0.14em] text-primary uppercase">Reads</dt>
                          <dd className="mt-1">{agent.reads.join(", ")}</dd>
                        </div>
                        <div>
                          <dt className="font-mono text-[11px] tracking-[0.14em] text-primary uppercase">Writes</dt>
                          <dd className="mt-1">{agent.writes.join(", ")}</dd>
                        </div>
                        <div>
                          <dt className="font-mono text-[11px] tracking-[0.14em] text-primary uppercase">Must not</dt>
                          <dd className="mt-1">{agent.mustNot[0]}</dd>
                        </div>
                      </dl>
                      <ul className="mt-4 space-y-3">
                        {agent.tools.map((tool) => (
                          <li key={tool.name} className="border-t border-border pt-3 text-sm">
                            <p>
                              <span className="font-mono text-[11px] tracking-[0.14em] text-primary uppercase">
                                {tool.phase}
                              </span>{" "}
                              <span className="font-medium">{tool.name}</span>
                            </p>
                            <p className="mt-1 text-muted-foreground">{tool.purpose}</p>
                            <p className="mt-1">{tool.monetization}</p>
                          </li>
                        ))}
                      </ul>
                    </article>
                  ))}
              </div>
            </section>
          ))}
        </div>
        <section id="voices" className="mt-12">
          <h2 className="font-display text-3xl">Voice profiles</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            The read on a cut is one of these. Each is a formant voice with no patent royalty.
          </p>
          <ul className="mt-4 space-y-4">
            {VOICE_PROFILES.map((profile) => (
              <li key={profile.id} className="border border-border bg-card px-4 py-4 text-sm">
                <p className="font-display text-2xl">{profile.name}</p>
                <p className="mt-2">
                  {profile.languageLabel}. Voice name {profile.espeak}. {profile.speaker}
                </p>
                <p className="mt-2 text-muted-foreground">{profile.license}</p>
              </li>
            ))}
          </ul>
        </section>
        <section id="writing" className="mt-12">
          <h2 className="font-display text-3xl">Writing stream</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Writing is a separate stream. It does not use these video agents, the review gate, or the Kling brief.
            A piece is a brief, a grid, an article, and saved sources. The roles are in the writing notes, and the
            current article is on the writing page.
          </p>
          <p className="mt-3 text-sm">
            <Link href="/writing" className="text-primary">
              Open the writing stream
            </Link>
          </p>
        </section>
        <p className="mt-12 text-sm text-muted-foreground">
          An illustrated story leaves as a Kling shot list. A type-led explainer leaves as HyperFrames HTML.{" "}
          <a className="text-primary" href="https://github.com/heygen-com/hyperframes">
            heygen-com/hyperframes
          </a>{" "}
          renders that HTML to MP4. The studio does not call the renderer.
        </p>
      </main>
    </>
  );
}
