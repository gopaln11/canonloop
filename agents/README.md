# Agents

Agents are grouped by domain. A domain can hold more than one agent later. This bench starts with one agent per domain, each with a single write on the spec.

This folder is the video bench only. The writing stream has its own roles in `writing/AGENTS.md`. A writing role does not join this pipeline, and a video agent does not write a piece.

```
agents/
  intake/briefkeeper/       goal, audience, length, monetization
  prep/contentprep/         sections, plates, voice, music — review before video
  research/researcher/      sourced findings only
  narrative/storywright/    hook, points, one ask
  assembly/assembler/       template and timed scenes
  production/videomaker/    plate depth now, Kling or Wan later
  packaging/packager/       titles, chapters, disclosure
  revision/revisionist/     which sections reopen
```

`agents/pipeline.ts` is the order. It is not an agent and it does not invent copy. `agents/production/hyperframes.ts` turns the scene list into HTML.

## Add one

1. Pick a domain, or add a domain in `agents/domains.ts` if the work is actually new.
2. Add `agents/<domain>/<name>/AGENT.md` with reads, writes, and must-not.
3. Add a runner that returns only those writes. Keep side effects out of the runner. No fetches the visitor can aim, no shell, no renderer.
4. Register it on `bench` in `agents/pipeline.ts` if it writes a spec section, in pipeline order.
5. Add a tool in `agents/catalog.ts` as `later` if it is not the default. Point the agent at it with `toolRecs`. A new tool does not get its own agent.
6. Add a test that a poisoned return cannot keep a section it does not own.

Do not let a new tool write a second section. If the work needs a new section, add the section to `SECTIONS` and to the spec markdown, and say so in `SPEC.md`.

## Mature one

The runners are deterministic so the loop can be reviewed with no model key. When an agent is ready, replace the inside of `run` with a tool call. Keep the input and the return type. Researcher may accept an excerpt a person pastes from search. It still may not treat a bare URL as a finding. Videomaker may point at a licensed voice file. It still may not shell out from the request path.
