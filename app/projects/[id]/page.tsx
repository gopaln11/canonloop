import { Suspense } from "react";
import { SiteHeader } from "../../../components/site-header";
import { Workspace } from "../../../components/workspace";

export default function ProjectPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
        <Suspense fallback={<p className="text-sm text-muted-foreground">Opening the cut…</p>}>
          <ProjectLoader params={params} />
        </Suspense>
      </main>
    </>
  );
}

async function ProjectLoader({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <Workspace id={id} />;
}
