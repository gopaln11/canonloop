import { NewCutForm } from "../../../components/new-cut-form";
import { SiteHeader } from "../../../components/site-header";

export default function NewCutPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-10">
        <p className="font-mono text-xs tracking-[0.16em] text-primary uppercase">New cut</p>
        <h1 className="mt-2 font-display text-4xl tracking-tight">File the brief.</h1>
        <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground">
          The bench writes the first revision as soon as you open the spec. Bring at least one input or a
          pasted excerpt. A link without an excerpt is kept, and it is not used as evidence.
        </p>
        <div className="mt-8">
          <NewCutForm />
        </div>
      </main>
    </>
  );
}
