import assert from "node:assert/strict";
import test from "node:test";
import { articleFindings, deckerFindings, pictureFindings, validatePiece } from "../writing/validate";
import { readFile } from "node:fs/promises";
import path from "node:path";

const piece = path.join(process.cwd(), "writing", "pieces", "democratizing-data-products");

test("the current piece passes the writing validator and the evaluator", async () => {
  const findings = await validatePiece("democratizing-data-products");
  assert.deepEqual(findings, []);
});

test("Decker format rejects a long action step and a missing sub-point", () => {
  const grid = [
    "**Opening SHARP**",
    "A line.",
    "**Point of View**",
    "A sentence.",
    "**General Action Step**",
    "Take one line through sponsorship and the path.",
    "**Benefit**",
    "Products from the domain.",
    "**Key Point 1**",
    "People first.",
    "- Leadership and sponsors take ownership",
    "- Governance brings them along",
    "**Key Point 2**",
    "Path first.",
    "- Curriculum and certification",
    "- Platform picks stay shared",
    "- Frameworks run the same way",
    "**Key Point 3**",
    "Ownership stays.",
    "- Standard layer and curation layer",
    "- Source-aligned and domain-aligned catalogs",
    "- The line owns the product",
    "**Point of View**",
    "A sentence.",
    "**Specific Action Step**",
    "Certify next cohort this quarter.",
    "**Benefit**",
    "More certified domain creators.",
    "**Closing SHARP**",
    "A close.",
  ].join("\n");
  const findings = deckerFindings(grid);
  assert.ok(findings.some((finding) => finding.rule === "decker-length"));
  assert.ok(findings.some((finding) => finding.rule === "decker-points"));
});

test("the article check catches a stacked publisher paragraph and a central team", () => {
  const findings = articleFindings("The publishers who followed her make the same point. A central team waited.");
  assert.ok(findings.some((finding) => finding.detail.includes("stacked")));
  assert.ok(findings.some((finding) => finding.detail.includes("central team")));
});

test("every current picture is a matching PNG in both folders", async () => {
  const findings = await pictureFindings("democratizing-data-products");
  assert.deepEqual(findings, []);
  const article = await readFile(path.join(piece, "article.md"), "utf8");
  assert.match(article, /images\/catalogs\.png/);
});
