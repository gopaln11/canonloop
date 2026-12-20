import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { SiteHeader } from "../../../../components/site-header";
import { WritingBody } from "../../../../components/writing-body";
import { readPiece } from "../../../../lib/writing";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const piece = await readPiece(slug);
  return { title: piece ? piece.title : "Article" };
}

async function ArticleView({ slug }: { slug: string }) {
  const piece = await readPiece(slug);
  if (!piece) notFound();
  const article = piece.article.replaceAll("](images/", `](/writing/${piece.slug}/images/`);
  return (
    <article>
      <WritingBody markdown={article} />
    </article>
  );
}

async function ArticleRoute({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <ArticleView slug={slug} />;
}

export default function WritingReadPage({ params }: { params: Promise<{ slug: string }> }) {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
        <p className="mb-6 text-sm">
          <Link href="/writing" className="text-primary">
            All pieces
          </Link>
        </p>
        <Suspense fallback={<p className="text-sm text-muted-foreground">Opening the article…</p>}>
          <ArticleRoute params={params} />
        </Suspense>
      </main>
    </>
  );
}
