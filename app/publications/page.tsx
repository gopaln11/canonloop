import { SiteHeader } from "../../components/site-header";

const publications = [
  {
    title: "Democratize data product creation through domain teams",
    summary: "A strategy for enterprise teams to federated data product creation without giving up standards, support, or control.",
    href: "/publications/democratize-data-product-creation.pdf",
    file: "democratize-data-product-creation.pdf",
  },
];

export default function PublicationsPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
        <p className="font-mono text-xs tracking-[0.16em] text-primary uppercase">Publications</p>
        <h1 className="mt-2 font-display text-4xl tracking-tight sm:text-5xl">Finished pieces, ready to download.</h1>
        <p className="mt-4 text-base leading-relaxed text-muted-foreground">
          Download a finished piece as a PDF.
        </p>
        <ul className="mt-8 space-y-3">
          {publications.map((item) => (
            <li key={item.href} className="border border-border px-4 py-4">
              <p className="font-display text-2xl tracking-tight">{item.title}</p>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.summary}</p>
              <p className="mt-3 text-sm">
                <a href={item.href} download={item.file} className="text-primary">
                  Download the PDF
                </a>
              </p>
            </li>
          ))}
        </ul>
      </main>
    </>
  );
}
