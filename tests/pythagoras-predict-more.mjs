// 4차 예측 질문 확장: 새 증명 10개 × 3단계, 질문 속 수치가 자료와 맞는지
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';

class Node {
  constructor() {
    this.nodes = [];
    this.style = { setProperty: () => {} };
  }
  setAttribute() {}
  append(...n) {
    this.nodes.push(...n);
  }
  replaceChildren(...n) {
    this.nodes = n;
  }
}
globalThis.document = { createElementNS: () => new Node() };
const { STAGE_IDS } = await import('../pythagoras/stage-geometry.js');
const { PREDICT } = await import('../pythagoras/predict-questions.js');
const { makePuzzle } = await import('../pythagoras/puzzle-math.js');
const folder = new URL('../pythagoras/data/', import.meta.url);
const rows = readdirSync(folder).flatMap((f) => JSON.parse(readFileSync(new URL(f, folder), 'utf8')));
const byId = (id) => rows.find((r) => r.group + r.number === id);

export const PUZZLE_NEW = ['G7', 'G12', 'G25', 'G19', 'G24', 'G27'];
for (const id of PUZZLE_NEW) {
  assert(STAGE_IDS.includes(id), id + ' 장면 목록');
  assert.equal(PREDICT[id]?.length, 3, id + ' 질문 3개');
}
const answer = (id, n) => PREDICT[id][n].choices[PREDICT[id][n].answer].text;
const area = (p) => Math.abs(p.reduce((s, v, i) => s + v[0] * p[(i + 1) % p.length][1] - p[(i + 1) % p.length][0] * v[1], 0)) / 2;
const pieceArea = (id, labels) =>
  byId(id)
    .drawing.pieces.filter((p) => labels.includes(p.label))
    .reduce((s, p) => s + area(p.from), 0);
const near = (x, y) => Math.abs(x - y) < 1e-6;
const sq = (P, u, v) => (P[u][0] - P[v][0]) ** 2 + (P[u][1] - P[v][1]) ** 2;

// G7: 두 직각변 정사각형 넓이 2, 빗변 정사각형 4
{
  const P = byId('G7').drawing.points;
  assert(near(sq(P, 'A', 'H'), 2) && near(sq(P, 'B', 'H'), 2) && near(sq(P, 'A', 'B'), 4));
  assert.equal(answer('G7', 0), '4');
  assert(answer('G7', 2).includes('같은'), 'G7 특수한 경우');
}
// G12·G25: 긴 직각변 정사각형(400)을 채우는 조각
assert(near(pieceArea('G12', ['2', '3', '5']), 400));
assert(answer('G12', 2).includes('긴 직각변'));
// G12: 2번·4번만 돌리고(밀기만으로는 안 맞음), 뒤집는 조각은 없다
{
  const m = makePuzzle(byId('G12').drawing.pieces);
  const ways = (l) => m.solutions.get(l).get(l);
  for (const l of ['2', '4']) assert(ways(l).every((v) => !v.flip && Math.abs(Math.abs(v.angle) - Math.PI / 2) < 1e-9), 'G12 ' + l);
  for (const l of ['1', '3']) assert(ways(l).some((v) => !v.flip && Math.abs(v.angle) < 1e-9), 'G12 ' + l);
  for (const p of m.parts) assert(ways(p.label).some((v) => !v.flip), 'G12 뒤집기 없음 ' + p.label);
  assert(answer('G12', 1).includes('90°'));
}
assert(near(pieceArea('G25', ['3', '4', '5']), 400));
assert.equal(answer('G25', 0), '400');
// G25: 모든 조각이 돌리지도 뒤집지도 않고 맞는다
{
  const m = makePuzzle(byId('G25').drawing.pieces);
  for (const p of m.parts) assert(m.solutions.get(p.label).get(p.label).some((v) => !v.flip && Math.abs(v.angle) < 1e-9), 'G25 ' + p.label);
  assert(answer('G25', 1).includes('밀기만'));
}
// G24: 뒤집어야만 맞는 조각이 있다, 짧은 변 쪽 5~8번 넓이 합 225
{
  const m = makePuzzle(byId('G24').drawing.pieces);
  assert(m.parts.some((p) => m.solutions.get(p.label).get(p.label).every((v) => v.flip)), 'G24 뒤집기');
  assert(answer('G24', 1).includes('뒤집'));
  assert(near(pieceArea('G24', ['5', '6', '7', '8']), 225));
  assert.equal(answer('G24', 2), '225');
}
// G19: 여덟 조각의 넓이가 모두 같지는 않다
{
  const areas = byId('G19').drawing.pieces.map((p) => area(p.from).toFixed(3));
  assert.equal(areas.length, 8);
  assert(new Set(areas).size > 1);
}
// G27: 두 작은 정사각형의 변 = 빗변을 4 : 3 으로 나눈 길이
{
  const pieces = byId('G27').drawing.pieces;
  const big = pieces.filter((p) => p.from.length === 4).map((p) => Math.sqrt(area(p.from)));
  assert(near(big[0], (25 * 4) / 7) || near(big[0], (25 * 3) / 7));
  assert(answer('G27', 0).includes('14.3') && answer('G27', 0).includes('10.7'));
}
// 숫자 바로 뒤에 받침 따라 바뀌는 조사 금지(새 질문)
for (const id of PUZZLE_NEW)
  for (const q of PREDICT[id]) {
    const text = [q.ask, q.because, ...q.choices.map((c) => c.text + ' ' + c.why)].join(' ');
    assert(!/[0-9](은|는|이|가|을|를|와|과|로|으로)(?![가-힣])/.test(text), id + ' 숫자 뒤 조사: ' + text.match(/[0-9](은|는|이|가|을|를|와|과|로|으로)/)?.[0]);
  }
console.log('Predict more checked.');
