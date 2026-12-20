import type { ReactNode } from "react";

function inline(text: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  const pattern = /(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/g;
  let last = 0;
  let match: RegExpExecArray | null;
  let key = 0;
  while ((match = pattern.exec(text))) {
    if (match.index > last) nodes.push(text.slice(last, match.index));
    const token = match[0];
    if (token.startsWith("**")) {
      nodes.push(<strong key={key++}>{token.slice(2, -2)}</strong>);
    } else {
      const link = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(token);
      if (link) {
        nodes.push(
          <a key={key++} href={link[2]} className="break-all text-primary underline-offset-2 hover:underline">
            {link[1]}
          </a>,
        );
      }
    }
    last = match.index + token.length;
  }
  if (last < text.length) nodes.push(text.slice(last));
  return nodes;
}

export function WritingBody({ markdown }: { markdown: string }) {
  const blocks = markdown
    .replace(/\r\n/g, "\n")
    .replace(/<!--[\s\S]*?-->/g, "")
    .trim()
    .split(/\n{2,}/);
  return (
    <div className="space-y-4 text-base leading-relaxed break-words">
      {blocks.map((block, index) => {
        const lines = block.split("\n");
        const image = /^!\[([^\]]*)\]\(([^)]+)\)$/.exec(lines[0] ?? "");
        if (image && lines.length === 1) {
          return (
            <figure key={index} className="overflow-hidden border border-border bg-card">
              <a href={image[2]} target="_blank" rel="noreferrer" className="block">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={image[2]} alt={image[1]} className="h-auto w-full" />
              </a>
              {image[1] ? (
                <figcaption className="border-t border-border px-3 py-2 text-sm leading-snug text-muted-foreground">
                  {image[1]}
                </figcaption>
              ) : null}
            </figure>
          );
        }
        if (lines[0]?.startsWith("# ")) {
          return (
            <h1 key={index} className="font-display text-4xl leading-tight tracking-tight sm:text-5xl">
              {lines[0].slice(2)}
            </h1>
          );
        }
        if (lines[0]?.startsWith("## ")) {
          return (
            <h2 key={index} className="pt-4 font-display text-2xl tracking-tight">
              {lines[0].slice(3)}
            </h2>
          );
        }
        if (lines.every((line) => line.startsWith("- "))) {
          return (
            <ul key={index} className="list-disc space-y-1 pl-5">
              {lines.map((line) => (
                <li key={line}>{inline(line.slice(2))}</li>
              ))}
            </ul>
          );
        }
        if (lines.every((line) => /^\d+\.\s/.test(line))) {
          return (
            <ol key={index} className="list-decimal space-y-2 pl-5">
              {lines.map((line) => (
                <li key={line}>{inline(line.replace(/^\d+\.\s/, ""))}</li>
              ))}
            </ol>
          );
        }
        const text = lines.join(" ");
        if (text.startsWith("*") && text.endsWith("*") && !text.startsWith("**")) {
          return (
            <p key={index} className="text-muted-foreground">
              {text.slice(1, -1)}
            </p>
          );
        }
        return <p key={index}>{inline(text)}</p>;
      })}
    </div>
  );
}
