import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  altitude,
  bhaskara,
  euclid,
  garfield,
  geometry,
  gugu,
  segmentChoices,
  squares,
} from '../pythagoras/diagram.js';

const root = path.dirname(fileURLToPath(new URL('../package.json', import.meta.url)));
const dataDir = path.join(root, 'pythagoras/data');
const entries = fs
  .readdirSync(dataDir)
  .flatMap((f) => JSON.parse(fs.readFileSync(path.join(dataDir, f), 'utf8')));
const byId = new Map(entries.map((r) => [r.group + r.number, r]));
assert.equal(entries.length, 371);
assert.equal(byId.size, entries.length);
for (const [group, count] of Object.entries({ A: 109, G: 256, Q: 4, D: 2 })) {
  for (let i = 1; i <= count; i++) assert(byId.has(group + i));
}
assert.equal(byId.get('G210').status, 'lemma');
assert.equal(byId.get('G247').status, 'circular');
assert.equal(byId.get('G256').status, 'extension');
assert.equal(byId.get('G130').sourceUrl, byId.get('G131').sourceUrl);
assert.match(byId.get('G130').sourceUrl, /#page=214$/);

class SvgNode {
  constructor(name) {
    this.name = name;
    this.nodes = [];
  }
  setAttribute(name, value) {
    assert(!/NaN|Infinity|undefined/.test(value), this.name + ' ' + name + ' ' + value);
  }
  append(...nodes) {
    this.nodes.push(...nodes);
  }
}
globalThis.document = {
  createElementNS(namespace, tag) {
    return new SvgNode(tag);
  },
};
const names = (x) => (Array.isArray(x) ? x : Array.from(x));
for (const [id, r] of byId) {
  assert.equal(r.steps.length, 3, id);
  assert(r.title && r.visual && r.steps.every((s) => s.length > 12), id);
  assert(Number.isInteger(r.page) && r.page >= 1 && r.page <= 310, id + ' page');
  for (const panel of r.drawing.panels || [r.drawing]) {
    assert(Object.keys(panel.points).length >= 3, id);
    for (const v of Object.values(panel.points)) assert(v.length === 2 && v.every(Number.isFinite), id);
    for (const item of [
      ...(panel.lines || []),
      ...(panel.dashed || []),
      ...(panel.circles || []),
      ...(panel.regions || []),
      ...(panel.polygons || []),
    ]) {
      for (const n of names(item)) assert(Object.hasOwn(panel.points, n), id + ' missing vertex ' + n);
    }
  }
  const edges = segmentChoices(r.drawing);
  for (const s of r.steps)
    assert(geometry(r.drawing, r.title, { sentence: s, focusEdge: edges[0] }).nodes.length > 1, id);
}
function area(points, keys) {
  const p = Array.from(keys, (n) => points[n]);
  return (
    Math.abs(
      p.reduce((sum, [x, y], i) => {
        const [u, v] = p[(i + 1) % p.length];
        return sum + x * v - y * u;
      }, 0),
    ) / 2
  );
}
const near = (a, b) =>
  assert(Math.abs(a - b) < 1e-8 * Math.max(1, Math.abs(a), Math.abs(b)), a + ' ≠ ' + b);
// Some source plates are rounded to three decimal places when digitized.
for (const [id, left, right] of [
  ['G59', ['ANOLBP'], ['ANC', 'BKL', 'ACOKBP']],
  ['G59', ['ACOKBP'], ['PACO', 'PBKO']],
  ['G63', ['ONMQ'], ['HEML', 'GAEN', 'OPAG', 'PARQ', 'ARLH']],
  ['G63', ['PARQ', 'ARLH'], ['ABKC', 'PAC', 'AHB', 'BLK', 'CQK']],
  ['G99', ['CKL'], ['EHBN', 'BMF']],
  ['G99', ['KML'], ['END']],
  ['G138', ['MLK'], ['RDSP']],
  ['G160', ['NRK'], ['AQG']],
  ['G168', ['KNM'], ['CLG']],
  ['G195', ['MLN'], ['BSD']],
  ['G198', ['CMN'], ['DEU']],
]) {
  const pts = byId.get(id).drawing.points;
  const total = (regions) => regions.reduce((sum, keys) => sum + area(pts, keys), 0);
  const a = total(left);
  const b = total(right);
  assert(Math.abs(a - b) < 0.002 * Math.max(a, b), id + ' ' + a + ' ≠ ' + b);
}
for (const t of [0.14, 0.22, 0.5, 0.62, 0.8, 0.86]) {
  let p = altitude(t).points;
  near((p.A[0] - p.H[0]) ** 2 + (p.A[1] - p.H[1]) ** 2, (p.B[0] - p.A[0]) * (p.C[0] - p.A[0]));
  p = euclid(t).points;
  near(area(p, 'AGFH'), area(p, 'AMLC'));
  near(area(p, 'HBDE'), area(p, 'MBKL'));
  p = garfield(t).points;
  near(area(p, 'AHB'), area(p, 'BCD'));
  near(area(p, 'CDHA'), area(p, 'AHB') + area(p, 'ABC') + area(p, 'BCD'));
  p = bhaskara(t).points;
  near(area(p, 'PQRS') - 4 * area(p, 'ABP'), area(p, 'ABCD'));
  near(area(p, 'HGEF') + 4 * area(p, 'ABH'), area(p, 'ABCD'));
  p = gugu(t).points;
  near(area(p, 'ABCD'), area(p, 'PQRS') + 4 * area(p, 'APS'));
}
for (const a of [1, 3, 8.5, 9]) for (const b of [1, 4, 8.5, 9]) assert(squares(a, b).nodes.length > 5);
console.log(
  '371 records and 1113 step illustrations checked. All five variable constructions passed the geometric invariants.',
);

const { pieceAt } = await import('../pythagoras/diagram.js');
for (const row of byId.values()) {
  for (const piece of row.drawing.pieces || []) {
    const end = pieceAt(piece, 1);
    for (const [i, p] of end.entries())
      assert(Math.hypot(p[0] - piece.to[i][0], p[1] - piece.to[i][1]) < 0.045);
    const lengths = (q) =>
      q.map((p, i) => Math.hypot(p[0] - q[(i + 1) % q.length][0], p[1] - q[(i + 1) % q.length][1]));
    const original = lengths(piece.from);
    for (const fraction of [0.25, 0.5, 0.75]) {
      const projected = lengths(pieceAt(piece, fraction));
      for (const [i, edge] of projected.entries()) {
        const next = (i + 1) % projected.length;
        const deltaZ = piece.flip ? (piece.from[i][1] - piece.from[next][1]) * Math.sin(Math.PI * fraction) : 0;
        near(Math.hypot(edge, deltaZ), original[i]);
      }
    }
  }
}
assert.equal(byId.get('G16').drawing.pieces.length, 5);
assert.equal(byId.get('G19').drawing.pieces.length, 8);
assert.equal(byId.get('G62').drawing.pieces.length, 7);
