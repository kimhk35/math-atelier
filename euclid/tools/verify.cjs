/* Verify all 13 books, both editions, the Korean translation, figures and cited proposition IDs. */
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const assert = require("node:assert/strict");
const dist = path.resolve(__dirname, "../dist");
const ctx = vm.createContext({});
const load = (name) =>
  vm.runInContext(fs.readFileSync(path.join(dist, name), "utf8"), ctx, {
    filename: name,
  });
for (const file of [
  "edition.js",
  "catalog.js",
  "foundations.js",
  "figures/data.js",
  "figures/render.js",
])
  load(file);
const ids = new Set(ctx.ATLAS_CATALOG.map((x) => x.id));
const aux = new Set();
let passages = 0,
  greek = 0,
  highlighted = 0;
assert.equal(ids.size, 465);
for (let b = 1; b <= 13; b++) {
  const n = String(b).padStart(2, "0");
  load("texts/book-" + n + ".js");
  load("ko/book-" + n + ".js");
  const src = ctx.EUCLID_TEXTS[b],
    ko = ctx.EUCLID_KO[b];
  assert.equal(src.length, ctx.EDITION.books[b - 1][3]);
  for (let i = 0; i < src.length; i++) {
    const en = src[i],
      id = b + "." + (i + 1);
    assert.equal(en.id, id);
    assert.equal(ko[id].steps.length, en.en.length);
    assert.ok(ko[id].steps.every((t) => /[가-힣]/.test(t)));
    assert.ok(en.gr.every((t) => /[Α-Ωα-ω]/.test(t)));
    assert.ok(en.enLines?.[0] > 0 && en.grLines?.[0] > 0);
    assert.equal(en.refs.length, en.en.length);
    for (const ref of en.refs.flat())
      assert.ok(ids.has(ref), id + " has unknown reference " + ref);
    greek += en.gr.length;
    let linked = 0;
    for (let step = 0; step < en.en.length; step++) {
      const target = ctx.EuclidFigures.atStep(b, i + 1, en.en, step);
      if (typeof target === "string") aux.add(b + "." + target);
      const info = ctx.EuclidFigures.analyze(b, target, en.en[step]);
      if (info.highlighted) {
        linked++;
        highlighted++;
      }
      passages++;
    }
    assert.ok(linked, id + " has no diagram-linked step");
    const svg = ctx.EuclidFigures.svg(b, i + 1, "");
    assert.ok(svg.includes("<svg") && !/\b(?:NaN|Infinity)\b/.test(svg));
  }
}
for (const name of [
  "connections",
  "labs/kit",
  "labs/plane",
  "labs/ratios",
  "labs/number",
  "labs/space",
  "labs/widget",
])
  load(name + ".js");
const position = new Map([...ids].map((id, i) => [id, i]));
const graph = ctx.EUCLID_CONNECTIONS;
assert.equal(Object.keys(graph).length, ids.size);
let edges = 0;
let citedStages = 0;
for (const [id, targets] of Object.entries(graph)) {
  assert.ok(ids.has(id));
  const [b, n] = id.split(".").map(Number);
  const paragraphs = ctx.EUCLID_TEXTS[b][n - 1].en.length;
  for (const [target, steps] of Object.entries(targets)) {
    assert.ok(position.get(target) < position.get(id), id + " -> " + target);
    assert.ok(
      steps.length > 0 &&
        steps.every((k) => Number.isInteger(k) && k >= 0 && k < paragraphs),
    );
    assert.equal(steps.length, new Set(steps).size);
    edges++;
    citedStages += steps.length;
  }
}
assert.equal(edges, 1678);
assert.equal(citedStages, 2119);
assert.equal(edges, ctx.EUCLID_CONNECTION_INFO.earlierEdges);
const labIds = Object.keys(ctx.EUCLID_LABS);
assert.equal(labIds.length, 13);
assert.equal(new Set(labIds.map((id) => id.split(".")[0])).size, 13);
for (const id of labIds) {
  assert.ok(ids.has(id));
  const spec = ctx.EUCLID_LABS[id];
  const base = ctx.EuclidLabWidget.defaults(spec);
  for (const control of spec.controls) {
    const limits =
      control.type === "select"
        ? control.options.map((o) => o.value)
        : [control.min, control.max, control.value];
    for (const value of limits) {
      const model = spec.model({ ...base, [control.key]: value });
      assert.ok(
        model.svg.includes("<svg") &&
          !/\b(?:undefined|NaN|Infinity)\b/.test(model.svg),
        id,
      );
      assert.ok(
        model.facts.length &&
          model.facts.every((f) => Boolean(f.label) && String(f.value).length),
      );
      assert.ok(
        model.description.length &&
          spec.explanation.length &&
          spec.challenge.length &&
          spec.answer.length,
      );
    }
  }
}
load("classroom/sequence.js");
load("classroom/questions.js");
let sequences = 0;
let reasoningQuestions = 0;
const bank = ctx.EUCLID_CLASS_QUESTIONS;
// 추론 문제: 탐구 명제 13개를 모두 포함하고, 권마다 세 명제(모두 39개)
for (const id of labIds) assert.ok(bank[id], "추론 문제 없는 탐구 명제 " + id);
assert.equal(Object.keys(bank).length, 39);
for (let b = 1; b <= 13; b++) assert.equal(Object.keys(bank).filter((id) => +id.split(".")[0] === b).length, 3, "제" + b + "권 추론 문제 명제 수");
for (const id of ids) {
  const [book, n] = id.split(".").map(Number);
  const record = ctx.EUCLID_TEXTS[book][n - 1],
    tr = ctx.EUCLID_KO[book][id];
  const questions = ctx.EuclidLessonSequence.build(id, record.en, tr.steps);
  assert.ok(questions.length >= 1 && questions.length <= 3, id);
  assert.equal(new Set(questions.map((q) => q.step)).size, questions.length);
  for (const q of questions) {
    assert.equal(q.step, q.prev + 1);
    assert.equal(q.choices[q.correct], q.step);
    assert.ok(
      q.choices.length >= 2 &&
        q.choices.length <= 3 &&
        !q.choices.includes(q.prev),
    );
    for (const i of q.choices) assert.ok(i > 0 && i < record.en.length);
    for (const lang of [record.en, tr.steps])
      assert.equal(
        new Set(q.choices.map((i) => lang[i])).size,
        q.choices.length,
      );
  }
  sequences += questions.length;
  if (!bank[id]) continue;
  assert.equal(bank[id].length, 3);
  for (const q of bank[id]) {
    assert.ok(q.step > 0 && q.step < record.en.length);
    assert.equal(new Set(q.choices).size, 3);
    assert.equal(new Set(q.feedback).size, 3);
    assert.ok(Number.isInteger(q.correct) && q.correct >= 0 && q.correct < 3);
    assert.ok(q.prompt && q.feedback.every((s) => /[가-힣]/.test(s)));
    reasoningQuestions++;
  }
}
assert.equal(sequences, 1383);
assert.equal(reasoningQuestions, 117);
assert.equal(aux.size, 12);
assert.equal(ctx.EUCLID_FOUNDATIONS.length, 146);
assert.ok(
  ctx.EUCLID_FOUNDATIONS.every(
    (f) => f.gr.length && f.en.length && /[가-힣]/.test(f.ko),
  ),
);
console.log({
  books: 13,
  propositions: ids.size,
  englishAndKorean: passages,
  greek,
  highlighted,
  lemmaFigures: aux.size,
  investigations: labIds.length,
  printedOrderQuestions: sequences,
  reasoningQuestions,
  citationPairs: edges,
  citationStages: citedStages,
  foundations: ctx.EUCLID_FOUNDATIONS.length,
});
