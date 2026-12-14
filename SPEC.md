# The cut spec

A cut is one JSON document. The markdown download is the same document, rendered for reading. Revision numbers only increase. Iterations are append-only.

## What a project carries

- **Brief.** Goal, audience, platform, length, tone, how the video earns, and constraints. Constraints accumulate. They are not rewritten away.
- **Inputs.** Claims you are willing to say, in your own words.
- **References.** A title, a kind (`excerpt`, `url`, or `note`), a locator, and an excerpt. No excerpt means the reference is a gap.
- **Research.** Findings copied from inputs and excerpts, plus gaps and a do-not-claim list.
- **Story.** A logline and beats: one hook, sourced points, one ask. A beat cites finding ids or it is the ask.
- **Structure.** One template (`faceless-explainer` or `product-demo`) and timed scenes. Durations sum to the brief.
- **Video.** Width, height, palette, and the HyperFrames render command. The HTML is stored beside the spec, not inside the story.
- **Packaging.** Titles, description, chapters, thumbnail brief, hashtags, sponsor slot, disclosure.
- **Iterations.** For each revision: the prompt verbatim, which agents ran, which sections reopened, which locks were skipped.
- **Locks.** A section you lock is not rewritten. The prompt is still stored.

## Who may write

| Section | Agent |
| --- | --- |
| brief | Briefkeeper |
| research | Researcher |
| story | Storywright |
| structure | Assembler |
| video | Videomaker |
| packaging | Packager |
| iterations | Revisionist, by appending one record |

The pipeline drops any section an agent returns outside its write list.

## What a prompt does

Revisionist matches the prompt to a section, then reopens that section and every section after it, minus locks. A prompt that names nothing reopens the story and everything after it, and the iteration says so. Direction sticks until a later prompt cancels it: a question hook stays a question until you ask for a statement; a paper field stays until you ask for the darkroom.

Filing a new input or reference is a revision too. The material is on the spec, and the prompt that names it is in the log.
