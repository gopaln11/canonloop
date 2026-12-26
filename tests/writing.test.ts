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
  const accepted = await readFile(path.join(piece, "sources", "article-v8-cibc.md"), "utf8");
  assert.match(accepted, /Democratize data product creation through domain teams/);
  assert.doesNotMatch(accepted, /hub-and-spoke/);
  assert.match(article, /^# Democratize data product creation through domain teams/m);
  assert.match(article, /A strategy for enterprise teams to federated data product creation without giving up standards, support, or control\./);
  assert.match(article, /domain knowledge/i);
  assert.match(article, /source catalog/i);
  assert.match(article, /domain catalog/i);
  assert.match(article, /images\/marketplace-counter\.png/);
  assert.match(article, /bitemporal/i);
  assert.match(article, /images\/02-before-cibc\.png/);
  assert.match(article, /images\/02-after-cibc\.png/);
  assert.match(article, /images\/03-operating-model-loop\.png/);
  assert.match(article, /Retail Banking/);
  assert.match(article, /ten cohorts/i);
  assert.match(article, /Data Product Life Cycle/);
  for (const word of [
    "stewardship",
    "hub-and-spoke",
    "literacy",
    "flywheel",
    "reuse",
    "definitive",
    "monolith",
    "marketplace",
    "enablement",
    "bottleneck",
    "DataOps",
    "trustworthy",
    "sponsorship",
    "pilot",
    "trusted",
    "interoperability",
    "discoverable",
    "observability",
  ]) {
    assert.match(article, new RegExp(word, "i"), word);
  }
  assert.match(article, /mckinsey\.com/);
  assert.match(article, /deloitte\.com/);
  assert.match(article, /pwc\.de/);
  assert.match(article, /ey\.com/);
  assert.match(article, /kpmg\.com/);
  assert.doesNotMatch(article, /Published industry maps|internal unit names|Group 1|oil|refinery|refineries|crude|ferry|causeway/i);
  assert.doesNotMatch(article, /[—–]/);
  assert.doesNotMatch(article, /^\s*\d+\|/m);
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

test("the review stays in sources and out of the article", async () => {
  const exchange = await readFile(path.join(piece, "sources", "review-kelly.md"), "utf8");
  const tracker = await readFile(path.join(piece, "sources", "review-tracker.md"), "utf8");
  const article = await readFile(path.join(piece, "article.md"), "utf8");
  assert.match(exchange, /Who should resolve competing definitions of the same business metric\?/);
  assert.match(exchange, /Who should pay for products consumed across multiple domains\?/);
  assert.match(exchange, /What would happen if a domain cannot maintain its published products\?/);
  assert.match(exchange, /Who could validate if a product met the enterprise quality requirements\?/);
  assert.match(exchange, /How are products retired when they are no longer useful\?/);
  assert.match(exchange, /consumer catalogs/);
  assert.match(exchange, /has not been sent/);
  assert.match(tracker, /The current article is unchanged/);
  assert.doesNotMatch(article, /Kelly|kelly\.nunez@|[redacted]/i);
});

test("the publication PDF is filed and served", async () => {
  const filed = await readFile(path.join(process.cwd(), "publications", "democratizing-data-products", "democratize-data-product-creation.pdf"));
  const served = await readFile(path.join(process.cwd(), "public", "publications", "democratize-data-product-creation.pdf"));
  assert.equal(filed.subarray(0, 4).toString(), "%PDF");
  assert.ok(filed.equals(served));
});
