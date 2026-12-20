# Canonloop

Canonloop is a spec-driven bench for videos you intend to monetize. A cut starts from a goal and a reference. A book URL is enough. Content prep writes the first page: sections, picture and video references, a voice script, and a music cue. You review that page. Video generation stays closed until every item is accepted or rejected.

An illustrated story, such as a tale from a book, is handed to Kling as a silent picture of the accepted plate. Kling is not asked to speak Tamil. The Tamil read is Kuyil, a native male voice trained on the IIT Madras IndicTTS recordings (CC BY 4.0; credit Zhagaram Labs and IIT Madras). English explainers still use eSpeak NG. The first Tamil listen is fifteen seconds. The music bed, when you add one, comes from Epidemic Sound or Artlist.

The studio preview plays the scene list in the browser. The render artifact is `index.html`. [HyperFrames](https://github.com/heygen-com/hyperframes) turns that file into an MP4. Canonloop does not call the renderer and does not upload the video.

## Run it

Node.js 22 and npm. FFmpeg is only needed when you render.

```bash
npm install
npm test
npm run dev
```

Open the bench, play the house sample (“The first three seconds”), duplicate it, and prompt a revision. Or file a new cut. A new cut stops on the content page. The house sample is a type-led explainer that has already been released, so its player still uses HyperFrames.

The dev server uses a local Postgres-compatible database in `.pglite/`. A published bench uses its own Postgres database. No API keys are required for this pass. The runners are deterministic on purpose, so the loop is reviewable before any model is wired in.

## The loop

1. File a goal and a reference. A book URL starts content prep. A pasted passage is used. The link itself is not the script.
2. Content prep writes sections, plates, a voice script, and a music cue. Each stays proposed.
3. Accept or reject every picture, video, the voice, and the music. Edit a section if the line is wrong.
4. Send the accepted page on. An illustrated story downloads as a Kling brief. A type-led explainer downloads as HyperFrames `index.html`.
5. Prompt a later revision, or lock a section first. The prompt stays in Iterations. A content change pulls a finished video back to review.

## Agents

| Domain | Agent | Writes |
| --- | --- | --- |
| Intake | Briefkeeper | brief |
| Content prep | Content prep | content |
| Research | Researcher | research |
| Narrative | Storywright | story |
| Assembly | Assembler | structure |
| Production | Videomaker | video |
| Packaging | Packager | packaging |
| Revision | Revisionist | the iteration log only |

Contracts live in `agents/<domain>/<name>/`. The in-app roster (`/agents`) lists the tool each agent uses now and the tool to add when that agent matures. Adding a tool must not widen what the agent is allowed to write. Those agents write a cut. They do not write a piece.

## Render the video

For a story built from plates, the video stage plays a fifteen-second scratch picture: one accepted plate and the Tamil read. That file is not the finished master. Download `kling-brief.txt` for the motion pass. Do not ask Kling to speak the line. Mix a licensed bed afterwards if you extend it.

The Tamil voice is installed with `scripts/install-tamil-voice.sh`. It downloads Kuyil 20M into `.voices/`, which is not committed. Plate motion uses Depth Anything V2 Small. `scripts/install-motion.sh` puts that model in `.motion/`, which is not committed. Pace, from 0.8 to 1.25, stretches the read and the move together. Kling and Wan 2.2 are later motion tools. They are not called from the studio.

For a type-led explainer, save `index.html` into an empty folder. From that folder, with Node 22 and FFmpeg:

```bash
npx hyperframes render
```

`npx hyperframes preview` opens the same file in the HyperFrames editor. The composition is plain HTML: a root with `data-composition-id`, timed clips, and a paused GSAP timeline registered on `window.__timelines`.

HyperFrames is Apache 2.0, with no per-render fee. That is the right master for a channel you plan to monetize, because you own the file and the same spec renders the same frames. License the voice and the music before you upload. The scene list ships with no music bed. Artlist and Epidemic Sound are the beds that clear YouTube Content ID. A HeyGen avatar or an ElevenLabs voice belongs on a commercial plan, and only after the spec is locked.

## Writing

Writing is a second stream in this repo. It does not use the video spec or the review gate. Roles for a piece are in `writing/AGENTS.md`. A piece lives in `writing/pieces/<slug>/`: a brief, the source notes, a Decker Grid, and the article. Pictures the page shows are in `public/writing/<slug>/`. Open `/writing/democratizing-data-products/read` to read the current article. The studio page at `/writing/democratizing-data-products` keeps the grid and the saved drafts. The PDF is in `publications/democratizing-data-products/` and can be downloaded from `/publications`.

The Decker training files are guidelines for that grid. They are not stored in the repository.

## Add an agent

See `agents/README.md`. New work belongs in a domain folder, with a single write section, and a line in the bench only if it has a place in the order.
