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
| Validator | a finding list | Rewrite the article, invent a quote, or fetch a link |
| Evaluator | pass or fail | Loosen a rule, or join the video bench |

## Order

1. Save the current `article.md` under `sources/` before a rewrite.
2. Update the brief with what stayed out.
3. Keep the grid short.
4. Write the article from the grid, the brief, and the sources.
5. Put every picture the article names in both image folders.

## Guardrails

- Save the current article before a rewrite.
- Call the central function the Enterprise data office. Use org or organization for the wider firm.
- Name the early specialists: data engineers, platform engineers, data product managers, data architects, and data analysts. The first work out was analytics and ML solutions. Do not add a sentence that the early work was machine learning models built by data science teams.
- Industry quotes must speak to data products, domain ownership, or the bottleneck. Do not quote a firm only to prove it has lines of business.
- Do not stack publisher or company names in one paragraph. Use the idea to frame the statement. A name may appear at most four times before Sources.
- The leadership section carries no company names.
- Enterprise engineers enable the domain, then transition ownership to it.
- The standard layer covers integrating, ingestion, and standardisation, and removes redundant pipelines and process. Curation is the rest.
- Call the shared catalog views the source catalog and the domain catalog. A domain builds a new product in its application catalog from the source catalog and from other domain catalogs, then promotes it to the domain catalog. The application catalog and the research catalog are for local use and are not shared. A research catalog is for prototyping and carries an expiry date.
- The marketplace holds technical, business, and operational metadata. It is where a consumer discovers a product, requests access, monitors health and quality, and submits an intake request. DPLC is the streamlined process. The marketplace is the place to consume the product.
- Run the validator and the evaluator before calling a draft done. Picture checks and Decker checks are in `writing/validate.ts`.

## This piece

`pieces/democratizing-data-products` stays anonymous. No company name, and no internal product names. Industry quotes stay attributed. Publisher survey figures stay with the publisher.
