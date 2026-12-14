export type Direction = {
  question: boolean;
  tighter: boolean;
  dropCta: boolean;
  paper: boolean;
  product: boolean;
};

function latestCancels(latest: string, pattern: RegExp): boolean {
  return pattern.test(latest);
}

export function readDirection(history: string[], latest: string): Direction {
  const corpus = [...history, latest].join("\n");
  return {
    question:
      /\bquestion\b/i.test(corpus) &&
      !latestCancels(latest, /\b(not a question|as a statement)\b/i),
    tighter:
      /\b(tighter|sharper|shorter)\b/i.test(corpus) &&
      !latestCancels(latest, /\b(longer|let it breathe)\b/i),
    dropCta:
      /\b(no cta|drop the call to action|without a call to action)\b/i.test(corpus) &&
      !latestCancels(latest, /\b(add a call to action|bring back the ask)\b/i),
    paper:
      /\b(paper background|daylight|on paper)\b/i.test(corpus) &&
      !latestCancels(latest, /\b(darkroom|dark background)\b/i),
    product: /\bproduct demo\b/i.test(corpus),
  };
}
