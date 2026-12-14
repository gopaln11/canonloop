import assert from "node:assert/strict";
import test from "node:test";
import { keepWrites, revise } from "../agents/pipeline";
import { researcher } from "../agents/research/researcher";
import { buildHouseCut, HOUSE_AT, houseInput } from "../agents/sample";
import { createCut } from "../agents/pipeline";
import { sectionsForFeedback } from "../agents/revision/revisionist";
import { wordCount } from "../agents/text";
import { setLock } from "../agents/pipeline";

test("the house cut only claims what was filed", () => {
  const { spec, html } = buildHouseCut();
  const corpus = [
    ...houseInput.inputs.map((item) => item.body),
    ...houseInput.references.map((item) => item.excerpt),
    houseInput.goal,
  ].join("\n");
  for (const finding of spec.research?.findings ?? []) {
    assert.ok(corpus.includes(finding.claim), finding.claim);
  }
  assert.equal(spec.revision, 1);
  assert.equal(spec.iterations[0]?.prompt, houseInput.goal);
  assert.ok(html.includes('data-composition-id="cut"'));
  assert.ok(html.includes("window.__timelines"));
  const sum = (spec.structure?.scenes ?? []).reduce((total, scene) => total + scene.duration, 0);
  assert.equal(Math.round(sum * 10), spec.brief.durationSec * 10);
});

test("a url without an excerpt is a gap, not a finding", () => {
  const { spec } = createCut(
    {
      ...houseInput,
      references: [{ title: "Bare link", kind: "url", locator: "https://example.com/watch", excerpt: "" }],
    },
    { id: "bare-link", now: HOUSE_AT },
  );
  const claims = (spec.research?.findings ?? []).map((finding) => finding.claim).join("\n");
  assert.equal(claims.includes("example.com"), false);
  assert.ok((spec.research?.gaps ?? []).some((gap) => gap.includes("Bare link")));
});

test("user text is escaped in the composition", () => {
  const { html } = createCut(
    {
      ...houseInput,
      inputs: [{ label: "Hostile", body: "Before <script>alert(1)</script> the line ends." }],
      references: [],
    },
    { id: "hostile", now: HOUSE_AT },
  );
  assert.equal(html.includes("<script>alert"), false);
  assert.ok(html.includes("&lt;script&gt;"));
});

test("feedback is kept, and a question hook stays a question", () => {
  const first = buildHouseCut();
  const second = revise(first.spec, "Make the hook a question, and tighter.", "2026-12-13T21:00:00.000Z");
  const hook = second.spec.story?.beats[0];
  assert.ok(hook);
  assert.match(hook.line, /\?$/);
  assert.ok(wordCount(hook.line) <= 8);
  assert.doesNotMatch(hook.onScreen, /\b(or|and|the|before)$/i);
  const iteration = second.spec.iterations.at(-1);
  assert.equal(iteration?.prompt, "Make the hook a question, and tighter.");
  assert.equal(iteration?.revision, 2);
  assert.equal(second.spec.iterations[0]?.prompt, houseInput.goal);
});

test("a locked story is not rewritten", () => {
  const first = buildHouseCut();
  const hook = first.spec.story?.beats[0]?.line;
  const locked = setLock(first.spec, "story", true, HOUSE_AT);
  const second = revise(locked, "Make the hook a question, and tighter.", "2026-12-13T21:00:00.000Z");
  assert.equal(second.spec.story?.beats[0]?.line, hook);
  assert.ok(second.spec.iterations.at(-1)?.skippedLocks.includes("story"));
});

test("naming a source promotes it into the hook", () => {
  const first = buildHouseCut();
  const second = revise(first.spec, "Say the reused content rule out loud.", "2026-12-13T22:00:00.000Z");
  assert.match(second.spec.story?.beats[0]?.line ?? "", /Reused content/i);
});

test("an unnamed prompt still reopens the story", () => {
  const decision = sectionsForFeedback("I want this to feel less hurried.");
  assert.equal(decision.assumed, true);
  assert.deepEqual(decision.sections, ["story", "structure", "video", "packaging"]);
});

test("saying no affiliate does not write an affiliate disclosure", () => {
  const house = buildHouseCut();
  assert.match(house.spec.packaging?.disclosure ?? "", /Affiliate link/);
  assert.equal(house.spec.packaging?.sponsorSlot, null);
  const lamp = createCut(
    {
      ...houseInput,
      title: "Desk lamp",
      monetization: "Sell the lamp. No affiliate. No sponsor.",
      platform: "product-demo",
    },
    { id: "lamp", now: HOUSE_AT },
  );
  assert.match(lamp.spec.packaging?.disclosure ?? "", /No paid placement/);
  assert.equal(lamp.spec.packaging?.sponsorSlot, null);
  assert.doesNotMatch(lamp.spec.story?.beats.at(-1)?.line ?? "", /link sits/i);
});

test("a writer cannot keep a section it does not own", () => {
  const kept = keepWrites(researcher, {
    summary: "no",
    story: { logline: "Invented.", beats: [] },
  });
  assert.equal(kept.story, undefined);
  assert.equal(kept.summary, "no");
});
