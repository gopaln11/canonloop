# Writing stream

This stream sits beside the video bench. It does not share the video spec, the review gate, or the Kling brief. The roles that write a piece are in `AGENTS.md` in this folder. The validator and the evaluator live in `agents/` here. Video agents stay in `agents/` at the repo root. `npm test` runs the picture checks and the Decker checks.

A piece starts from thoughts and reference materials. The Decker Grid is the spine: listener, point of view, action, benefit, three key points, and a sharp opening and close. The article is the blog built from that spine, in plain language, with pictures.

## Files for one piece

| File | What it holds |
| --- | --- |
| `brief.md` | Listener, objective, analogy, and what stayed out |
| `sources/` | Saved drafts, notes, the publisher style note, and review feedback |
| `grid.md` | The Decker Grid, in the required order |
| `article.md` | The blog |

Pictures the page shows live under `public/writing/<slug>/`.

The first piece is `pieces/democratizing-data-products`. Open `/writing/democratizing-data-products/read` on the studio to read the current article.
