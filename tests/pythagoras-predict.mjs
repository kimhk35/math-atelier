// 예측하고 확인하기: 질문 자료 30개와 상태 규칙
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
const { STAGE_IDS, sceneShapes, stageDrawing, sceneCaption } = await import('../pythagoras/stage-geometry.js');
const { PREDICT } = await import('../pythagoras/predict-questions.js');
const folder = new URL('../pythagoras/data/', import.meta.url);
const rows = readdirSync(folder).flatMap((f) => JSON.parse(readFileSync(new URL(f, folder), 'utf8')));
const byId = (id) => rows.find((r) => r.group + r.number === id);

// 1. 자료 모양
assert.deepEqual(Object.keys(PREDICT).sort(), [...STAGE_IDS].sort());
const slots = [0, 0, 0];
for (const id of STAGE_IDS) {
  assert.equal(PREDICT[id].length, 3, id);
  PREDICT[id].forEach((q, n) => {
    const where = id + ' ' + (n + 1) + '단계';
    assert(q.ask.trim().endsWith('?'), where + ' 질문은 ?로 끝남');
    assert.equal(q.choices.length, 3, where);
    assert(q.choices.every((c) => c.text.trim()), where + ' 빈 선택지');
    assert.equal(new Set(q.choices.map((c) => c.text)).size, 3, where + ' 같은 선택지');
    assert([0, 1, 2].includes(q.answer), where);
    q.choices.forEach((c, i) => i !== q.answer && assert(c.why.trim(), where + ' 오답 해설 없음'));
    assert(q.because.trim(), where + ' 정답 해설 없음');
    assert(!q.ask.includes(q.choices[q.answer].text), where + ' 질문에 정답이 그대로 들어 있음');
    slots[q.answer]++;
  });
}
assert(slots.every((k) => k >= 6), '정답 위치 쏠림 ' + slots);

// 2. G46 장면 설명: 나머지 반쪽도 합동
const g46 = byId('G46');
assert(/반쪽/.test(sceneCaption(g46, 1)) && /합동/.test(sceneCaption(g46, 1)));

// 3. 정답이 장면 끝 모습과 맞는지(겹침 질문): 장면 끝 다각형 꼭짓점 = 정답 도형 꼭짓점
const sameSet = (P, Q) =>
  P.length === Q.length && P.every((p) => Q.some((q) => Math.hypot(p[0] - q[0], p[1] - q[1]) < 1e-6));
const overlapChecks = [
  // [증명, 단계, 장면 끝에서 고를 도형, 정답 도형의 점 이름, 정답 선택지에 들어갈 말]
  ['G33', 1, (s) => s[0], 'GAB', 'GAB'],
  ['G46', 1, (s) => s.find((x) => x.moving), 'AGDB', 'AGDB'],
  ['A18', 1, (s) => s.find((x) => x.moving), 'ADC', '점 D'],
  ['G37', 2, (s) => s[0], 'AMLC', 'AMLC'],
];
for (const [id, n, pick, names, word] of overlapChecks) {
  const d = stageDrawing(byId(id));
  const shape = pick(sceneShapes(id, d, n, 1));
  assert(shape, id + ' 도형 없음');
  assert(sameSet(shape.pts, Array.from(names, (k) => d.points[k])), id + ' ' + (n + 1) + '단계 끝 모습 ≠ ' + names);
  const q = PREDICT[id][n];
  assert(q.choices[q.answer].text.includes(word), id + ' 정답 선택지에 ' + word + ' 없음');
}
// 페리갈: 네 조각 도착 자리가 빗변 정사각형 네 모서리, 작은 정사각형이 가운데
{
  const d = stageDrawing(byId('G9'));
  const end = sceneShapes('G9', d, 2, 1);
  const corners = ['A', 'B', 'K', 'C'].map((k) => d.points[k]);
  const pieces = end.filter((s) => s.piece);
  assert.equal(pieces.length, 4);
  for (const c of corners) assert(pieces.some((s) => s.pts.some((v) => Math.hypot(v[0] - c[0], v[1] - c[1]) < 1e-6)));
  assert(end.some((s) => s.small));
}
console.log('Predict questions checked.');
