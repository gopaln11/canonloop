import Link from "next/link";
import { Suspense } from "react";
import { SiteHeader } from "../../components/site-header";
import { listPieces } from "../../lib/writing";

async function PieceList() {
  const pieces = await listPieces();
  if (pieces.length === 0) {
    return <p className="text-sm text-muted-foreground">No piece is filed yet.</p>;
  }
  return (
    <ul className="space-y-3">
      {pieces.map((piece) => (
        <li key={piece.slug} className="border border-border px-4 py-4">
          <Link href={`/writing/${piece.slug}/read`} className="font-display text-2xl tracking-tight hover:text-primary">
            {piece.title}
          </Link>
          <p className="mt-1 text-sm text-muted-foreground">
            <Link href={`/writing/${piece.slug}/read`} className="text-primary">
              Read the article
            </Link>
            {" · "}
            <Link href={`/writing/${piece.slug}`} className="text-primary">
              Grid and saved versions
            </Link>
          </p>
        </li>
      ))}
    </ul>
  );
}

export default function WritingPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
        <p className="font-mono text-xs tracking-[0.16em] text-primary uppercase">Writing</p>
        <h1 className="mt-2 font-display text-4xl tracking-tight sm:text-5xl">Thoughts in. An article out.</h1>
        <p className="mt-4 text-base leading-relaxed text-muted-foreground">
          This stream sits beside the video bench. A piece starts from notes and references. The Decker
          Grid sets the order. The article is the blog written from that grid, in plain language.
        </p>
        <div className="mt-8">
          <Suspense fallback={<p className="text-sm text-muted-foreground">Opening the pieces…</p>}>
            <PieceList />
          </Suspense>
        </div>
      </main>
    </>
  );
}
