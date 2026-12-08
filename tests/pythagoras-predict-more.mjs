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

// ── 2단계: 새 움직이는 장면 4개(G56·A82·G82·A66) ──
{
  const { sceneShapes, sceneDrawing: stageDrawing, sceneCaption, sceneFormula } = await import('../pythagoras/stage-geometry.js');
  const NEW = ['G56', 'A82', 'G82', 'A66'];
  for (const id of NEW) {
    assert(STAGE_IDS.includes(id), id + ' 장면 목록');
    assert.equal(PREDICT[id]?.length, 3, id + ' 질문 3개');
    for (let n = 0; n < 3; n++) {
      assert(sceneCaption(byId(id), n).trim(), id + ' 장면 설명 ' + n);
      assert(sceneFormula(byId(id), n, stageDrawing(byId(id))).trim(), id + ' 식 ' + n);
    }
  }
  const same = (P, Q) => P.length === Q.length && P.every((p) => Q.some((q) => Math.hypot(p[0] - q[0], p[1] - q[1]) < 1e-6));
  const at = (d, names) => Array.from(names, (k) => d.points[k]);
  const moving = (id, n, t) => sceneShapes(id, stageDrawing(byId(id)), n, t).filter((s) => s.moving);
  // G56: 세 삼각형이 넓이 그대로 ABP·HFO·HEO 자리로 간다
  {
    const d = stageDrawing(byId('G56'));
    const ends = moving('G56', 1, 1);
    assert.equal(ends.length, 3);
    for (const names of [['A', 'B', 'P'], ['H', 'F', 'O'], ['H', 'E', 'O']])
      assert(ends.some((s) => same(s.pts, at(d, names))), 'G56 도착 ' + names.join(''));
    for (const s of moving('G56', 1, 0.5)) assert(Math.abs(area(s.pts) - 150) < 1e-6, 'G56 옮기는 중 넓이');
    assert.equal(answer('G56', 2), 'c² = a² + b²');
  }
  // A82: 삼각형 BHC를 뒤집고 늘이면 BDH, BC = c − b, BD = c + b
  {
    const d = stageDrawing(byId('A82'));
    const P = d.points;
    assert(same(moving('A82', 1, 1)[0].pts, at(d, 'BDH')), 'A82 닮음 끝 모습');
    assert(near(Math.hypot(P.B[0] - P.C[0], P.B[1] - P.C[1]), 5 - 4) && near(Math.hypot(P.B[0] - P.D[0], P.B[1] - P.D[1]), 5 + 4));
    assert.equal(answer('A82', 1), '삼각형 BDH');
    assert.equal(answer('A82', 2), 'a² = c² − b²');
  }
  // G82: 두 정사각형을 밀면 AHLC·HBKL(넓이 그대로), 삼각형 CLK를 내리면 ABH 자리
  {
    const d = stageDrawing(byId('G82'));
    const ends = moving('G82', 2, 1);
    assert(ends.some((s) => same(s.pts, at(d, 'AHLC'))) && ends.some((s) => same(s.pts, at(d, 'HBKL'))), 'G82 평행사변형');
    const sq = (u, v) => (d.points[u][0] - d.points[v][0]) ** 2 + (d.points[u][1] - d.points[v][1]) ** 2;
    for (const t of [0.25, 0.75]) {
      const areas = moving('G82', 2, t).map((s) => area(s.pts));
      assert(areas.some((x) => Math.abs(x / sq('A', 'H') - 1) < 1e-3) && areas.some((x) => Math.abs(x / sq('B', 'H') - 1) < 1e-3), 'G82 미는 중 넓이 ' + t);
    }
    assert(same(moving('G82', 1, 1)[0].pts, at(d, 'AHB')), 'G82 삼각형 CLK → ABH');
    assert(Math.abs(Math.sqrt(sq('H', 'L')) - Math.sqrt(sq('A', 'B'))) < 0.1, 'HL = AB');
    assert(answer('G82', 0).includes('AB'));
    assert(answer('G82', 1).includes('ABKC'));
    assert(answer('G82', 2).includes('같습니다'));
  }
  // A66: 처음엔 직사각형이 아니고, 끝에 꼭짓점이 직사각형 ABCD에 닿는다
  {
    const d = stageDrawing(byId('A66'));
    const quad = (n, t) => sceneShapes('A66', d, n, t).find((s) => s.quad).pts;
    assert(!same(quad(0, 1), at(d, 'ABCD')) && !same(quad(1, 1), at(d, 'ABCD')) && !same(quad(2, 0), at(d, 'ABCD')), 'A66 결론 장면 전에는 직사각형 아님');
    assert(same(quad(2, 1), at(d, 'ABCD')), 'A66 끝은 직사각형');
    const O = d.points.O;
    for (const v of [...quad(0, 1), ...quad(2, 0.3)]) assert(near(Math.hypot(v[0] - O[0], v[1] - O[1]), 2.5), 'A66 꼭짓점은 원 위');
    assert.equal(answer('A66', 1), '마주 보는 변');
    assert(PREDICT.A66[2].because.includes('지름'));
    assert.equal(answer('A66', 2), 'AC² = BC² + AB²');
  }
  {
    const { moreBase } = await import('../pythagoras/stage-more.js');
    assert.equal(moreBase('A82', stageDrawing(byId('A82')), 1).sentence, '', 'A82 질문 화면 문장 강조 끔');
    for (let n = 0; n < 3; n++) assert.equal(moreBase('A66', stageDrawing(byId('A66')), n).sentence, '', 'A66 문장 강조 끔');
    assert(!sceneShapes('A82', stageDrawing(byId('A82')), 1, 0).some((s) => s.dashed), 'A82 질문 화면에 BDH 점선 없음');
  }
  for (const id of NEW)
    for (const q of PREDICT[id]) {
      const text = [q.ask, q.because, ...q.choices.map((c) => c.text + ' ' + c.why)].join(' ');
      assert(!/[0-9](은|는|이|가|을|를|와|과|로|으로)(?![가-힣])/.test(text), id + ' 숫자 뒤 조사');
    }
  console.log('New scenes checked.');
}

// ── 최종 검토에서 고친 것 ──
{
  const G = await import('../pythagoras/stage-geometry.js');
  const { moreBase } = await import('../pythagoras/stage-more.js');
  const same = (P, Q) => P.length === Q.length && P.every((p) => Q.some((q) => Math.hypot(p[0] - q[0], p[1] - q[1]) < 1e-6));
  // 1) G56 2단계 질문 화면: 직각변 정사각형 선과 도착 점선이 없다
  const g56 = G.stageDrawing(byId('G56'));
  const names = (s) => (Array.isArray(s) ? s.join('') : s);
  const lines1 = moreBase('G56', g56, 1).lines.map(names);
  for (const bad of ['AG', 'GF', 'FH', 'HE', 'ED', 'DB']) assert(!lines1.includes(bad), 'G56 질문 화면에 ' + bad);
  assert(!G.sceneShapes('G56', g56, 1, 0).some((s) => s.dashed), 'G56 질문 화면 점선');
  // 2) A66 논증 도전 그림은 원래 두 칸 그림, 상영관만 직사각형 모델
  assert.equal(G.stageDrawing(byId('A66')), byId('A66').drawing, 'A66 논증 도전 그림');
  assert(G.sceneDrawing(byId('A66')).points.O, 'A66 상영관 모델');
  // 3) 그림 말풍선·화면 읽기 이름에 원전 문장(답)을 넣지 않는다
  for (const id of STAGE_IDS)
    for (let n = 0; n < 3; n++) assert(!G.sceneTitle(byId(id), n).includes(byId(id).steps[n]), id + ' 그림 이름에 원전 문장');
  // 4) 문장 고침
  const why = (id, n, text) => PREDICT[id][n].choices.find((c) => c.text === text).why;
  assert(!why('G7', 0, '8').includes('곱'), 'G7 오답 8 해설');
  assert.equal(answer('G19', 0), '400');
  {
    const s = byId('G19').drawing.pieces.filter((p) => ['1', '2', '3', '4'].includes(p.label)).reduce((t, p) => t + area(p.from), 0);
    assert(near(s, 400), 'G19 긴 변 쪽 네 조각');
  }
  assert(!PREDICT.G24[1].ask.includes('돌리기만'), 'G24 질문이 답을 알려 줌');
  assert(!why('A82', 0, '원과 두 점에서 만납니다').includes('반지름과 수직일 수 없습니다'), 'A82 오답 해설');
  // 5) G82 2장면 끝: 평행사변형 칠이 사라지고 빗변 정사각형이 칠해진다
  {
    const d = G.stageDrawing(byId('G82'));
    const end = G.sceneShapes('G82', d, 1, 1).filter((s) => s.kind === 'polygon' && !s.moving);
    assert(end.some((s) => s.opacity > 0 && same(s.pts, ['A', 'B', 'K', 'C'].map((k) => d.points[k]))), 'G82 끝에 빗변 정사각형');
    assert(end.filter((s) => s.pts.length === 4 && !same(s.pts, ['A', 'B', 'K', 'C'].map((k) => d.points[k]))).every((s) => s.opacity === 0), 'G82 평행사변형 칠 사라짐');
  }
  console.log('Review fixes checked.');
}
