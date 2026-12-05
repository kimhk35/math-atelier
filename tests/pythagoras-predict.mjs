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
// 4. 상태 규칙(predict.js)
const P = await import('../pythagoras/predict.js');
assert.equal(P.PREDICT_KEY, 'atelier-pythagoras-predict');
const mem = (init = {}) => {
  const m = { ...init };
  return { getItem: (k) => (k in m ? m[k] : null), setItem: (k, v) => (m[k] = String(v)) };
};
assert.equal(P.predictEnabled(mem()), true);
assert.equal(P.predictEnabled(mem({ 'atelier-pythagoras-predict': 'off' })), false);
assert.equal(P.predictEnabled({ getItem: () => { throw new Error('x'); } }), true);
assert.equal(P.predictEnabled(null), true);
{
  const s = mem();
  P.setPredictEnabled(s, false);
  assert.equal(P.predictEnabled(s), false);
  P.setPredictEnabled(s, true);
  assert.equal(P.predictEnabled(s), true);
}
assert.deepEqual(P.stepEnter('G33', 1, false), { phase: 'off' });
assert.deepEqual(P.stepEnter('G1', 0, true), { phase: 'off' });
let s = P.stepEnter('G33', 1, true);
assert.equal(s.phase, 'ask');
assert.equal(s.pick, null);
assert.equal(s.q, PREDICT.G33[1]);
assert.equal(P.classNext(s), 'play');
s = P.choose(s, 2);
assert.equal(s.pick, 2);
s = P.choose(s, 0);
assert.equal(s.pick, 0);
s = P.startPlay(s);
assert.equal(s.phase, 'playing');
assert.equal(P.classNext(s), 'wait');
assert.equal(P.choose(s, 1).pick, 0, '재생 중에는 답을 바꾸지 않음');
s = P.finish(s);
assert.equal(s.phase, 'done');
assert.equal(P.classNext(s), 'step');
assert.equal(P.verdict(s), PREDICT.G33[1].answer === 0 ? 'right' : 'wrong');
assert.equal(P.choose(s, 1).pick, 0, '확인 뒤에는 답을 바꾸지 않음');
assert.equal(P.verdict(P.finish(P.startPlay(P.stepEnter('G33', 1, true)))), 'none');
const right = PREDICT.G9[0].answer;
assert.equal(P.verdict(P.finish(P.startPlay(P.choose(P.stepEnter('G9', 0, true), right)))), 'right');
assert.equal(P.verdict(P.finish(P.startPlay(P.choose(P.stepEnter('G9', 0, true), (right + 1) % 3)))), 'wrong');
assert.equal(P.classNext({ phase: 'off' }), 'step');
assert.equal(P.finish(P.stepEnter('G9', 0, true)).phase, 'ask', '재생 전 finish 는 무시');
assert.equal(P.choiceKey('2', { tagName: 'INPUT' }), null);
assert.equal(P.choiceKey('1', { tagName: 'DIV', isContentEditable: true }), null);
assert.equal(P.choiceKey('3', { tagName: 'BUTTON' }), 2);
assert.equal(P.choiceKey('1'), 0);
assert.equal(P.choiceKey('4'), null);

// 5. 멈춰 시작하는 장면(sceneController)
const { sceneController } = await import('../pythagoras/stage-geometry.js');
const g33 = byId('G33');
{
  let done = 0;
  const box = new Node();
  const c = sceneController(box, g33, 2, { reduce: true, onDone: () => done++ });
  assert.equal(box.nodes.length, 1, '처음부터 그림이 있음');
  assert.equal(done, 0, '만들기만 하면 끝나지 않음');
  c.play();
  assert.equal(done, 1, '움직임 줄이기면 바로 끝');
}
{
  let done = 0;
  const saved = globalThis.requestAnimationFrame;
  delete globalThis.requestAnimationFrame;
  const c = sceneController(new Node(), g33, 1, { onDone: () => done++ });
  c.play();
  assert.equal(done, 1, 'requestAnimationFrame 이 없으면 바로 끝');
  if (saved) globalThis.requestAnimationFrame = saved;
}
{
  let done = 0;
  const c = sceneController(new Node(), g33, 1, { reduce: true, onDone: () => done++ });
  c.stop();
  c.play();
  assert.equal(done, 0, '멈춘 뒤에는 끝 알림 없음');
}
{
  // 프레임 흉내: 2.4초 뒤 한 번만 끝 알림
  const queue = [];
  globalThis.requestAnimationFrame = (f) => (queue.push(f), queue.length);
  globalThis.cancelAnimationFrame = () => {};
  let done = 0;
  const c = sceneController(new Node(), g33, 1, { onDone: () => done++ });
  c.play();
  for (const now of [1, 1200, 2500, 2600]) {
    const f = queue.shift();
    if (f) f(now);
  }
  assert.equal(done, 1);
  delete globalThis.requestAnimationFrame;
  delete globalThis.cancelAnimationFrame;
}
// 6. 도감 연결(소스 검사: lab.js 는 실제 화면 없이 불러올 수 없음)
const src = (f) => readFileSync(new URL('../pythagoras/' + f, import.meta.url), 'utf8');
const lab = src('lab.js'),
  html = src('index.html'),
  ccss = src('classroom.css');
const playStepBody = lab.slice(lab.indexOf('function playStep'), lab.indexOf('function setMoving'));
assert(playStepBody.includes('stepEnter('), '단계마다 질문 상태를 새로 만듦');
assert(playStepBody.includes('sceneController('), '멈춰 시작하는 장면 사용');
for (const id of ['predict-card', 'scene-caption', 'source-label']) assert(html.includes('id="' + id + '"'), id);
assert(lab.includes("'predict-toggle'"), '예측 먼저 단추');
assert(/classNext\(/.test(lab), '수업 모드 다음 키가 classNext 를 따름');
assert(/choiceKey\(/.test(lab), '1·2·3 키');
// 해설 가리기(H)는 질문 카드를 가리지 않고 결과만 가림
const hideRule = ccss.slice(ccss.indexOf('html.class-notes-hidden'), ccss.indexOf('}', ccss.indexOf('html.class-notes-hidden')));
assert(/predict-card/.test(hideRule) && /:not\(/.test(hideRule), '해설 가리기 규칙이 질문 카드를 빼고 가림');
assert(ccss.includes('html.class-notes-hidden #predict-result'), '해설 가리기가 확인 결과는 가림');
console.log('Predict questions checked.');
