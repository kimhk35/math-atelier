import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { euclid, altitude, garfield, gugu } from '../pythagoras/diagram.js';
import { idOf } from '../pythagoras/elements.js';
import { newRound, firstMismatch, challengeStore, validateRound } from '../pythagoras/challenge.js';
import { reasonQuestions } from '../pythagoras/reason-questions.js';
import { startPosition, stageAddress, scenePosition } from '../pythagoras/stage.js';
import { sceneShapes, sceneIllustration, stageDrawing, sceneFormula } from '../pythagoras/stage-geometry.js';

class SvgNode {
  constructor() {
    this.nodes = [];
    this.style = { setProperty: (name, value) => this.setAttribute(name, value) };
  }
  append(...nodes) {
    this.nodes.push(...nodes);
  }
  replaceChildren(...nodes) {
    this.nodes = nodes;
  }
  setAttribute(name, value) {
    assert(!/NaN|Infinity|undefined/.test(String(value)), name + ' ' + value);
  }
}
globalThis.document = { createElementNS: () => new SvgNode() };
const folder = new URL('../pythagoras/data/', import.meta.url);
const rows = readdirSync(folder).flatMap((f) => JSON.parse(readFileSync(new URL(f, folder), 'utf8')));
let illustrated = 0,
  pieces = 0;
for (const record of rows) {
  const drawing = stageDrawing(record);
  if (drawing.pieces) pieces++;
  for (let n = 0; n < 3; n++) {
    const illustration = sceneIllustration(record, drawing, n);
    for (const t of [0, 0.25, 0.55, 0.88, 1]) illustration.update(t);
    assert(illustration.svg.nodes.length >= 2);
    assert.equal(typeof sceneFormula(record, n, drawing), 'string');
    illustrated++;
  }
}
assert.equal(illustrated, 1113);
assert.equal(pieces, 15);
const distance = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const near = (a, b) => assert(Math.abs(a - b) < 1e-8, a + ' compared with ' + b);
const pt = (a, b) => near(distance(a, b), 0);
const same = (shape, p, keys) => Array.from(keys).forEach((k, i) => pt(shape.pts[i], p[k]));
const area = (vertices) =>
  Math.abs(
    vertices.reduce((s, p, i) => {
      const q = vertices[(i + 1) % vertices.length];
      return s + p[0] * q[1] - p[1] * q[0];
    }, 0),
  ) / 2;
for (const ratio of [0.11, 0.25, 0.5, 0.64, 0.75, 0.89]) {
  let d = euclid(ratio),
    p = d.points;
  for (const fraction of [0, 0.2, 0.5, 0.8, 1]) {
    const shapes = sceneShapes('G33', d, 1, fraction);
    pt(shapes[0].pts[1], p.A);
    pt(shapes[1].pts[1], p.B);
    near(area(shapes[0].pts), area([p.H, p.A, p.C]));
    near(area(shapes[1].pts), area([p.H, p.B, p.K]));
    if (fraction === 1) {
      same(shapes[0], p, 'GAB');
      same(shapes[1], p, 'DBA');
    }
  }
  d = altitude(ratio);
  p = d.points;
  const z = sceneShapes('A1', d, 1, 1);
  same(z[0], p, 'ACH');
  same(z[1], p, 'HCB');
  d = garfield(ratio);
  p = d.points;
  same(sceneShapes('G231', d, 1, 1)[1], p, 'BDC');
  near(area([p.A, p.H, p.B]) + area([p.B, p.D, p.C]) + area([p.A, p.B, p.C]), area([p.C, p.D, p.H, p.A]));
  d = gugu(ratio);
  p = d.points;
  const a = p.P[0],
    b = p.S[1],
    s = a + b,
    x = [a, a];
  const originals = sceneShapes('G253', d, 0, 1);
  ['APS', 'BQP', 'CRQ', 'DSR'].forEach((k, i) => same(originals[i], p, k));
  const landing = sceneShapes('G253', d, 2, 1);
  near(area(landing[0].pts), a * a);
  near(area(landing[1].pts), b * b);
  const target = [
    [[0, a], x, p.D],
    [p.B, p.Q, p.P],
    [[a, s], p.D, x],
    [x, p.P, p.Q],
  ];
  for (const [i, tri] of target.entries()) {
    tri.forEach((v, j) => pt(v, landing[2 + i].pts[j]));
    near(area(landing[2 + i].pts), (a * b) / 2);
  }
  near(area([p.P, p.Q, p.R, p.S]), area(landing[0].pts) + area(landing[1].pts));
}
assert.deepEqual(scenePosition(3), { index: 2, fraction: 1 });
for (let k = 0; k <= 300; k++) {
  const n = k / 100;
  const params = new URLSearchParams(stageAddress('G33', n).split('?')[1]);
  near(startPosition(params), n);
}
assert.equal(startPosition(new URLSearchParams('scene=999&frame=500')), 3);
assert.equal(startPosition(new URLSearchParams('scene=bad&frame=bad')), 0);
assert.equal(firstMismatch([0, 1, 2]), -1);
assert.equal(firstMismatch([0, 2, 1]), 1);
const decks = new Set();
for (let i = 0; i < 5; i++) {
  const s = newRound(null, () => (i + 0.5) / 5);
  assert(validateRound(s));
  assert.notEqual(firstMismatch(s.deck), -1);
  decks.add(s.deck.join(''));
  assert.notDeepEqual(newRound(s, () => 0.2).deck, s.deck);
}
assert.equal(decks.size, 5);
assert(!validateRound({ ...newRound(), deck: [0, 0, 2] }));
assert(!validateRound({ ...newRound(), outcome: 'ordered', picks: [2, 1, 0] }));
const memory = new Map();
const fake = { getItem: (k) => memory.get(k) ?? null, setItem: (k, v) => memory.set(k, v) };
const a = challengeStore(fake),
  b = challengeStore(fake);
const scratch = newRound();
a.write('A1', { ...scratch, picks: [0, 1, 2], outcome: 'ordered', everOrdered: true });
assert(b.read('A1').everOrdered);
b.write('A1', { ...scratch, everReasoned: true });
assert(a.read('A1').everOrdered && a.read('A1').everReasoned);
const offline = challengeStore(null);
assert.equal(offline.write('G33', scratch), false);
assert.deepEqual(offline.read('G33'), scratch);
assert.equal(Object.keys(reasonQuestions).length, 12);
const answerCounts = [0, 0, 0];
for (const [id, q] of Object.entries(reasonQuestions)) {
  assert(rows.some((r) => idOf(r) === id));
  assert.equal(q.options.length, 3);
  assert.equal(new Set(q.options.map((o) => o.text)).size, 3);
  assert(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < 3);
  answerCounts[q.answer]++;
  for (const s of [q.prompt, ...q.options.flatMap((o) => [o.text, o.feedback])]) {
    assert(s.length > 9);
    assert(!/[,":·]/u.test(s));
  }
}
assert.deepEqual(answerCounts, [4, 4, 4]);
console.log(
  '371 items and 1113 scenes. Five custom scenes and 15 source dissections rendered. Rotation pivots and both similarity images and all four rearranged triangles match. Challenge state and 36 answer explanations checked.',
);
