import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { SiteHeader } from "../../../components/site-header";
import { WritingBody } from "../../../components/writing-body";
import { readPiece } from "../../../lib/writing";

async function PieceView({ slug }: { slug: string }) {
  const piece = await readPiece(slug);
  if (!piece) notFound();
  const article = piece.article.replaceAll("](images/", `](/writing/${piece.slug}/images/`);
  const accepted = piece.acceptedVersion.replaceAll("](images/", `](/writing/${piece.slug}/images/`);
  const first = piece.firstVersion.replaceAll("](images/", `](/writing/${piece.slug}/v1/`);
  return (
    <article className="space-y-12">
      <p className="text-sm">
        <Link href={`/writing/${piece.slug}/read`} className="text-primary">
          Read the article
        </Link>
      </p>
      <section>
        <p className="font-mono text-xs tracking-[0.16em] text-primary uppercase">Brief</p>
        <div className="mt-4">
          <WritingBody markdown={piece.brief} />
        </div>
      </section>
      {piece.reviewTracker ? (
        <section>
          <p className="font-mono text-xs tracking-[0.16em] text-primary uppercase">Review tracker</p>
          <p className="mt-2 text-sm text-muted-foreground">
            Filed for a later pass. The article is unchanged, and the finalized reply has not been sent.
          </p>
          <div className="mt-4">
            <WritingBody markdown={piece.reviewTracker} />
          </div>
        </section>
      ) : null}
      {piece.reviewExchange ? (
        <section>
          <p className="font-mono text-xs tracking-[0.16em] text-primary uppercase">Review exchange</p>
          <p className="mt-2 text-sm text-muted-foreground">
            Kept as filed. This is the review and the finalized reply.
          </p>
          <div className="mt-4">
            <WritingBody markdown={piece.reviewExchange} />
          </div>
        </section>
      ) : null}
      <section>
        <p className="font-mono text-xs tracking-[0.16em] text-primary uppercase">Decker Grid</p>
        <div className="mt-4">
          <WritingBody markdown={piece.grid} />
        </div>
      </section>
      <section>
        <p className="font-mono text-xs tracking-[0.16em] text-primary uppercase">Article</p>
        <div className="mt-4">
          <WritingBody markdown={article} />
        </div>
      </section>
      <section>
        <p className="font-mono text-xs tracking-[0.16em] text-primary uppercase">Saved CIBC version</p>
        <p className="mt-2 text-sm text-muted-foreground">
          Kept as filed. This is the accepted article before the publisher pass.
        </p>
        <div className="mt-4">
          <WritingBody markdown={accepted} />
        </div>
      </section>
      <section>
        <p className="font-mono text-xs tracking-[0.16em] text-primary uppercase">Saved technical version</p>
        <p className="mt-2 text-sm text-muted-foreground">
          Kept as filed. This draft set the technical sections, before the strategy rewrite.
        </p>
        <div className="mt-4">
          <WritingBody markdown={piece.technicalVersion} />
        </div>
      </section>
      <section>
        <p className="font-mono text-xs tracking-[0.16em] text-primary uppercase">Saved causeway version</p>
        <p className="mt-2 text-sm text-muted-foreground">
          Kept as filed. This draft carries the causeway through the whole article.
        </p>
        <div className="mt-4">
          <WritingBody markdown={piece.savedVersion} />
        </div>
      </section>
      <section>
        <p className="font-mono text-xs tracking-[0.16em] text-primary uppercase">First version</p>
        <p className="mt-2 text-sm text-muted-foreground">
          Stored as filed. This draft still uses the refinery.
        </p>
        <div className="mt-4">
          <WritingBody markdown={first} />
        </div>
      </section>
    </article>
  );
}

async function PieceRoute({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <PieceView slug={slug} />;
}

export default function WritingPiecePage({ params }: { params: Promise<{ slug: string }> }) {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
        <p className="mb-6 text-sm">
          <Link href="/writing" className="text-primary">
            All pieces
          </Link>
        </p>
        <Suspense fallback={<p className="text-sm text-muted-foreground">Opening the piece…</p>}>
          <PieceRoute params={params} />
        </Suspense>
      </main>
    </>
  );
}
