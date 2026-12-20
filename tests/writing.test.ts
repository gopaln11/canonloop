import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";

const piece = path.join(process.cwd(), "writing", "pieces", "democratizing-data-products");

test("the article starts from the first version and drops the refinery", async () => {
  const article = await readFile(path.join(piece, "article.md"), "utf8");
  const grid = await readFile(path.join(piece, "grid.md"), "utf8");
  const first = await readFile(path.join(piece, "sources", "article-v1.md"), "utf8");
  assert.match(first, /refinery/i);
  const saved = await readFile(path.join(piece, "sources", "article-v3-causeway.md"), "utf8");
  assert.match(saved, /causeway/i);
  const technical = await readFile(path.join(piece, "sources", "article-v4-technical.md"), "utf8");
  assert.match(technical, /Domain teams can build/);
  assert.match(article, /^# Democratize data product creation through domain teams/m);
  assert.match(article, /A strategy for enterprise teams to federated data product creation without giving up standards, support, or control\./);
  assert.match(article, /domain knowledge/i);
  assert.match(article, /source-aligned/i);
  assert.match(article, /bitemporal/i);
  assert.match(article, /images\/02-before-cibc\.png/);
  assert.match(article, /images\/02-after-cibc\.png/);
  assert.match(article, /images\/03-operating-model-loop\.png/);
  assert.match(article, /Retail Banking/);
  assert.match(article, /ten cohorts/i);
  assert.match(article, /Data Product Life Cycle/);
  assert.doesNotMatch(article, /Published industry maps|internal unit names|Group 1|oil|refinery|refineries|crude|ferry|causeway/i);
  assert.doesNotMatch(article, /[—–]/);
  const order = [
    "Opening SHARP",
    "Point of View",
    "General Action Step",
    "Benefit",
    "Key Point 1",
    "Key Point 2",
    "Key Point 3",
    "Point of View",
    "Specific Action Step",
    "Benefit",
    "Closing SHARP",
  ];
  let cursor = 0;
  for (const label of order) {
    const at = grid.indexOf(`**${label}**`, cursor);
    assert.ok(at >= 0, label);
    cursor = at + label.length;
  }
});
