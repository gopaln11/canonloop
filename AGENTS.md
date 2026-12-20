<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Canonloop

The living spec is the product. Agents under `agents/<domain>/` each write one section. `agents/pipeline.ts` is the order, not an eighth writer. Content prep may record whether a public https book link opened. It does not copy the book into the script. The brief’s language is `en` or `ta`. A Tamil illustrated story opens as a fifteen-second read of one public-domain riddle. The scratch speaks it with Kuyil (`voices/kuyil`, weights in `.voices/`, not committed). Do not shell out to Kling or HyperFrames from a route. An illustrated story downloads a text brief. A type-led explainer still downloads `index.html`.

## Writing

Writing is a second stream. It does not use the video spec, the review gate, or the agents under `agents/`. Roles, files, and must-nots are in `writing/AGENTS.md`. A piece lives in `writing/pieces/<slug>/`. Save the current article under `sources/` before a rewrite. Do not copy a publisher page into the article. Do not stack outside names in one paragraph. A name may appear at most four times before Sources. Do not commit the Decker training files. Run `writing/validate.ts` through the writing tests before calling a draft done.

