import Link from "next/link";

export function SiteHeader() {
  return (
    <header className="border-b border-border">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
        <Link href="/" className="font-display text-xl tracking-tight text-foreground">
          Canonloop
        </Link>
        <nav className="flex flex-wrap items-center justify-end gap-x-5 gap-y-1 text-sm text-muted-foreground">
          <Link href="/" className="hover:text-foreground">
            Bench
          </Link>
          <Link href="/writing" className="hover:text-foreground">
            Writing
          </Link>
          <Link href="/publications" className="hover:text-foreground">
            Publications
          </Link>
          <Link href="/agents" className="hover:text-foreground">
            Agents
          </Link>
          <Link href="/projects/new" className="text-foreground hover:text-primary">
            New cut
          </Link>
        </nav>
      </div>
    </header>
  );
}
