# Writing agents

The writing stream is separate from the video bench. It does not read the video spec, the review gate, or the Kling brief. Contracts for a cut stay in `agents/`.

A piece is files, not a runner. Each role below writes one file. A later model may draft that file. It still may not write a file it does not own.

| Role | Writes | Must not |
| --- | --- | --- |
| Brief | `brief.md` | Invent a domain name, a company name, or a figure the owner did not clear |
| Grid | `grid.md` | Expand the grid into the blog. The grid stays short and in Decker order |
| Article | `article.md` | Copy a publisher page, invent a quote, or bring back a dropped analogy |
| Sources | `sources/` | Overwrite a saved draft. A new pass copies the current article first |
| Pictures | `images/` and `public/writing/<slug>/images/` | Leave a picture the article names missing from the public folder |

## Order

1. Save the current `article.md` under `sources/` before a rewrite.
2. Update the brief with what stayed out.
3. Keep the grid short.
4. Write the article from the grid, the brief, and the sources.
5. Put every picture the article names in both image folders.

## This piece

`pieces/democratizing-data-products` stays anonymous. No company name, and no internal product names. Industry quotes stay attributed. Publisher survey figures stay with the publisher.
