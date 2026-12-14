# Canonloop

Canonloop is a spec-driven bench for videos you intend to monetize. A cut starts from a goal, a list of inputs, and reference excerpts. Seven agents, grouped by domain, each write one section of a living spec: brief, research, story, structure, a HyperFrames composition, and packaging. Feedback is not a side chat. The prompt is appended to the spec, locked sections stay put, and the open sections are written again.

The studio preview plays the scene list in the browser. The render artifact is `index.html`. [HyperFrames](https://github.com/heygen-com/hyperframes) turns that file into an MP4. Canonloop does not call the renderer and does not upload the video.

## Run it

Node.js 22 and npm. FFmpeg is only needed when you render.

```bash
npm install
npm test
npm run dev
```

Open the bench, play the house sample (“The first three seconds”), duplicate it, and prompt a revision. Or file a new cut. The first revision is written as soon as the spec opens.

The dev server uses a local Postgres-compatible database in `.pglite/`. A published bench uses its own Postgres database. No API keys are required for this pass. The runners are deterministic on purpose, so the loop is reviewable before any model is wired in.

## The loop

1. File a goal, inputs, and references. A URL without an excerpt is kept and is not treated as evidence.
2. Briefkeeper, Researcher, Storywright, Assembler, Videomaker, and Packager run in that order. Each may write only its own section.
3. Read the spec. Play the cut. Download `index.html` and `spec.md`.
4. Prompt the next revision, or lock a section first. Revisionist records the prompt, reopens the sections the prompt names (and everything after them), and skips locks.
5. Every prompt remains in the Iterations section of the spec. Older revisions stay addressable.

## Agents

| Domain | Agent | Writes |
| --- | --- | --- |
| Intake | Briefkeeper | brief |
| Research | Researcher | research |
| Narrative | Storywright | story |
| Assembly | Assembler | structure |
| Production | Videomaker | video |
| Packaging | Packager | packaging |
| Revision | Revisionist | the iteration log only |

Contracts live in `agents/<domain>/<name>/`. The in-app roster (`/agents`) lists the tool each agent uses now and the tool to add when that agent matures. Adding a tool must not widen what the agent is allowed to write.

## Render the video

Save `index.html` into an empty folder. From that folder, with Node 22 and FFmpeg:

```bash
npx hyperframes render
```

`npx hyperframes preview` opens the same file in the HyperFrames editor. The composition is plain HTML: a root with `data-composition-id`, timed clips, and a paused GSAP timeline registered on `window.__timelines`.

HyperFrames is Apache 2.0, with no per-render fee. That is the right master for a channel you plan to monetize, because you own the file and the same spec renders the same frames. License the voice and the music before you upload. The scene list ships with no music bed. Artlist and Epidemic Sound are the beds that clear YouTube Content ID. A HeyGen avatar or an ElevenLabs voice belongs on a commercial plan, and only after the spec is locked.

## Add an agent

See `agents/README.md`. New work belongs in a domain folder, with a single write section, and a line in the bench only if it has a place in the order.
