import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { euclid, altitude, garfield, gugu } from '../pythagoras/diagram.js';
import { idOf } from '../pythagoras/elements.js';
import { newRound, firstMismatch, challengeStore, validateRound } from '../pythagoras/challenge.js';
import { reasonQuestions } from '../pythagoras/reason-questions.js';
import { startPosition, stageAddress, scenePosition } from '../pythagoras/stage.js';
import { sceneShapes, sceneIllustration, sceneDrawing as stageDrawing, sceneFormula } from '../pythagoras/stage-geometry.js';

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
const points = (p, names) => Array.from(names, (n) => p[n]);
const lengthSquared = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) ** 2;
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

// ── 고도화 6단계: 색 약속과 '넓이 그대로', 도감에서 움직여 보기 ──
{
  const { STAGE_IDS, playScene } = await import('../pythagoras/stage-geometry.js');
  const { recordRoles } = await import('../pythagoras/roles.js');
  assert.equal(STAGE_IDS.length, 20);
  const byId = new Map(rows.map((r) => [idOf(r), r]));
  for (const id of STAGE_IDS) {
    const r = byId.get(id);
    const d = stageDrawing(r);
    for (let n = 0; n < 3; n++)
      for (const f of [0, 0.5, 1])
        for (const s of sceneShapes(id, d, n, f))
          for (const p of s.pts) assert(p.every(Number.isFinite), id + ' ' + n + ' ' + f);
    const last = sceneShapes(id, d, 2, 1);
    // 끝 장면에만 결론 표시: 넓이를 옮기는 증명은 '넓이 그대로', 르장드르(A1)는 두 조각의 합
    const want = { A1: 'AC + CB = AB', A82: 'a² = c² − b²', A66: 'AC² = BC² + AB²' }[id] || '넓이 그대로';
    assert(last.some((s) => s.note && s.text === want), id + ' ' + want);
    assert(!sceneShapes(id, d, 2, 0.5).some((s) => s.note), id + ' 중간에는 없음');
  }
  // G33 장면 3: 정사각형 AGFH 와 직사각형 AMLC 는 같은 변(AH)의 색, 역할 판정과 일치
  const g33 = byId.get('G33');
  const squares = recordRoles(g33)[0].squares;
  const keyOf = (names) => ['a', 'b', 'c'].find((k) => squares[k] && [...names].every((n) => squares[k].includes(n)));
  const roleAH = keyOf('AGFH');
  assert(roleAH === 'a' || roleAH === 'b');
  const faces = sceneShapes('G33', stageDrawing(g33), 2, 1).filter((s) => s.kind === 'polygon');
  assert.equal(faces[0].role, roleAH);
  assert.equal(faces[1].role, roleAH);
  assert.equal(faces[2].role, keyOf('HBDE'));
  assert.equal(faces[3].role, keyOf('HBDE'));
  // 그릴 때 그 역할 색으로 칠한다
  const fills = [];
  class Box {
    constructor() {
      this.nodes = [];
      this.style = { setProperty() {} };
    }
    append(...n) {
      this.nodes.push(...n);
    }
    replaceChildren(...n) {
      this.nodes = n;
    }
    setAttribute(k, v) {
      if (k === 'fill') fills.push(v);
    }
  }
  const container = new Box();
  const saved = globalThis.document;
  globalThis.document = { createElementNS: () => new Box() };
  const stop = playScene(container, g33, 2, { reduce: true });
  globalThis.document = saved;
  assert.equal(typeof stop, 'function');
  assert.equal(container.nodes.length, 1);
  const { ROLE_COLORS } = await import('../pythagoras/palette.js');
  assert(fills.includes(ROLE_COLORS.dark[roleAH].fill));
  stop();
  console.log('Stage colors checked.');
}

// ── 고도화 7단계: 새 대표 장면 4개(페리갈 G9, 두 번 밀기 G37, 레오나르도 G46, 접기 A18) ──
{
  const { perigal, shear, leonardo, similar } = await import('../pythagoras/stage-models.js');
  const { STAGE_IDS } = await import('../pythagoras/stage-geometry.js');
  const stageSource = readFileSync(new URL('../pythagoras/stage.js', import.meta.url), 'utf8');
  for (const id of ['G9', 'G37', 'G46', 'A18']) {
    assert(STAGE_IDS.includes(id), id);
    assert(stageSource.includes("['" + id + "'"), id + ' 상영관 목록');
  }
  const presetBlock = stageSource.slice(stageSource.indexOf('const presets = ['), stageSource.indexOf('];'));
  const presetCount = presetBlock.split("\n  ['").length - 1;
  assert.equal(presetCount, 20);
  const area2 = (v) => area(v);
  const rel = (x, y) => assert(Math.abs(x - y) <= 1e-9 * Math.max(1, Math.abs(y)), x + ' vs ' + y);
  const ids = { G9: perigal, G37: shear, G46: leonardo, A18: similar };
  for (const [id, model] of Object.entries(ids))
    for (const ratio of [0.14, 0.5, 0.86]) {
      const d = model(ratio);
      for (const v of Object.values(d.points)) assert(v.every(Number.isFinite), id + ' ' + ratio);
      for (let n = 0; n < 3; n++)
        for (const f of [0, 0.5, 1])
          for (const s of sceneShapes(id, d, n, f))
            for (const q of s.pts) assert(q.every(Number.isFinite), id + ' ' + ratio + ' ' + n + ' ' + f);
    }
  for (const ratio of [0.14, 0.36, 0.5, 0.64, 0.86]) {
    // 페리갈: 큰 정사각형의 네 조각 넓이 합 = 큰 정사각형, 옮긴 뒤 조각 + 작은 정사각형 = 빗변 정사각형
    const d = perigal(ratio),
      p = d.points;
    const c2 = lengthSquared(p.A, p.B),
      big = Math.max(lengthSquared(p.A, p.H), lengthSquared(p.H, p.B)),
      small = Math.min(lengthSquared(p.A, p.H), lengthSquared(p.H, p.B));
    const start = sceneShapes('G9', d, 1, 0).filter((s) => s.kind === 'polygon' && s.piece);
    const end = sceneShapes('G9', d, 2, 1).filter((s) => s.kind === 'polygon' && (s.piece || s.small));
    assert.equal(start.length, 4);
    rel(start.reduce((s, x) => s + area2(x.pts), 0), big);
    rel(end.reduce((s, x) => s + area2(x.pts), 0), c2);
    // 옮긴 조각과 작은 정사각형은 모두 빗변 정사각형 안에 있다
    const side = Math.sqrt(c2);
    for (const s of end) for (const [x, y] of s.pts) assert(x > -1e-9 && x < side + 1e-9 && y > -1e-9 && y < side + 1e-9, 'G9 inside');
    // 두 번 밀기: 모든 프레임에서 두 도형의 넓이가 각 직각변의 제곱 그대로
    const s = shear(ratio),
      q = s.points;
    for (let n = 1; n < 3; n++)
      for (const f of [0, 0.25, 0.5, 0.75, 1]) {
        const faces = sceneShapes('G37', s, n, f).filter((x) => x.kind === 'polygon');
        rel(area2(faces[0].pts), lengthSquared(q.A, q.H));
        rel(area2(faces[1].pts), lengthSquared(q.H, q.B));
      }
    // 끝에는 빗변 정사각형 안의 두 직사각형 AMLC, MBKL
    const last = sceneShapes('G37', s, 2, 1).filter((x) => x.kind === 'polygon');
    for (const v of last[0].pts) assert(points(q, 'AMLC').some((w) => distance(v, w) < 1e-9));
    for (const v of last[1].pts) assert(points(q, 'MBKL').some((w) => distance(v, w) < 1e-9));
    // 레오나르도: 두 육각형 넓이가 같고, 돌린 반쪽이 위 육각형의 반쪽에 꼭 겹친다
    const l = leonardo(ratio),
      r = l.points;
    rel(area2(points(r, 'AGFEDB')), area2(points(r, 'AHBKLC')));
    const turned = sceneShapes('G46', l, 1, 1).find((x) => x.moving);
    for (const v of turned.pts) assert(points(r, 'AGDB').some((w) => distance(v, w) < 1e-9), 'G46 turned');
    // 접기: 접은 삼각형이 ADC 에 겹치고 두 삼각형 넓이가 같다
    const m = similar(ratio),
      z = m.points;
    rel(area2(points(z, 'ABC')), area2(points(z, 'ADC')));
    const folded = sceneShapes('A18', m, 1, 1).find((x) => x.moving);
    for (const v of folded.pts) assert(points(z, 'ADC').some((w) => distance(v, w) < 1e-9), 'A18 folded');
  }
  console.log('Four new scenes checked.');
}
