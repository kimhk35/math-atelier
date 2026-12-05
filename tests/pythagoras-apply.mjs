// 3차-② 응용 실험실: 계산과 질문 자료
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const { classify, hypotenuse, pointDistance, rootText } = await import('../pythagoras/apply-math.js');
const { APPLY } = await import('../pythagoras/apply-plan.js');

// 1. 직각인지 판별(정리의 역)
let r = classify(4, 3, 5);
assert.equal(r.ok, true);
assert.deepEqual([r.a, r.b, r.c], [3, 4, 5], '가장 긴 변을 c로');
assert.equal(r.kind, 'right');
assert.equal(r.degrees, 90, '직각이면 정확히 90');
assert.equal(r.sum, 25);
assert.equal(r.cSq, 25);
assert.equal(classify(10, 6, 8).kind, 'right');
assert.equal(classify(17, 8, 15).kind, 'right');
r = classify(5, 6, 8);
assert.equal(r.kind, 'obtuse');
assert.equal(r.sum, 61);
assert.equal(r.cSq, 64);
assert(r.degrees > 90 && r.degrees < 180);
r = classify(4, 5, 6);
assert.equal(r.kind, 'acute');
assert(r.degrees < 90);
// 코사인 법칙: 각이 맞는지
const law = (a, b, c) => (Math.acos((a * a + b * b - c * c) / (2 * a * b)) * 180) / Math.PI;
assert(Math.abs(classify(5, 6, 8).degrees - law(5, 6, 8)) < 1e-9);
// 0.5 단위: 1.5·2·2.5 는 직각(2.25 + 4 = 6.25)
assert.equal(classify(1.5, 2, 2.5).kind, 'right');
// 삼각형이 되지 않음: 같을 때(1+2=3)도 납작해서 안 됨
assert.equal(classify(1, 2, 3).ok, false);
assert.equal(classify(1, 2, 5).ok, false);
assert.equal(classify(5, 1, 2).c, 5, '안 될 때도 가장 긴 변을 c로');
assert.equal(classify(2, 2, 2).kind, 'acute');

// 2. 피타고라스 수
let h = hypotenuse(3, 4);
assert.equal(h.c, 5);
assert.equal(h.sq, 25);
assert.equal(h.whole, true);
assert.deepEqual(h.base, [3, 4, 5]);
assert.equal(h.times, 1);
h = hypotenuse(8, 6);
assert.equal(h.c, 10);
assert.deepEqual(h.base, [3, 4, 5], '6·8·10 은 3·4·5 의 2배');
assert.equal(h.times, 2);
assert.deepEqual(hypotenuse(12, 9).base, [3, 4, 5]);
assert.equal(hypotenuse(12, 9).times, 3);
assert.deepEqual(hypotenuse(5, 12).base, [5, 12, 13]);
assert.deepEqual(hypotenuse(15, 8).base, [8, 15, 17]);
h = hypotenuse(2, 3);
assert.equal(h.whole, false);
assert.equal(h.base, null);
assert.equal(h.sq, 13);
// 격자 1~15 에서 빗변이 정수인 짝(a ≤ b): 3·4, 5·12, 6·8, 8·15, 9·12
const found = [];
for (let a = 1; a <= 15; a++) for (let b = a; b <= 15; b++) if (hypotenuse(a, b).whole) found.push(a + '·' + b);
assert.deepEqual(found, ['3·4', '5·12', '6·8', '8·15', '9·12']);

// 3. 두 점 사이 거리
let d = pointDistance([1, 2], [4, 6]);
assert.deepEqual([d.dx, d.dy, d.sq, d.d, d.whole], [3, 4, 25, 5, true]);
assert.equal(d.text, '√(3² + 4²) = √25 = 5');
d = pointDistance([-2, 1], [3, 1]);
assert.deepEqual([d.dx, d.dy, d.d], [5, 0, 5]);
d = pointDistance([0, 0], [2, 3]);
assert.equal(d.whole, false);
assert.equal(d.text, '√(2² + 3²) = √13 ≈ 3.61');
d = pointDistance([4, 6], [1, 2]);
assert.deepEqual([d.dx, d.dy], [3, 4], '차는 크기로');
assert.equal(pointDistance([1, 1], [1, 1]).d, 0, '같은 점');
assert.equal(rootText(25), '5');
assert.equal(rootText(13), '√13 ≈ 3.61');
assert.equal(rootText(0), '0');

// 4. 질문 자료: 탭 3개 × 질문 2개, 정답이 계산과 맞음
assert.deepEqual(
  APPLY.map((t) => t.key),
  ['converse', 'triples', 'distance'],
);
assert.deepEqual(
  APPLY.map((t) => t.title),
  ['직각인지 판별', '피타고라스 수', '두 점 사이 거리'],
);
const all = APPLY.flatMap((t) => t.questions);
assert.equal(all.length, 6);
for (const { q } of all) {
  assert.equal(q.choices.length, 3);
  assert(q.choices.every((c, i) => (i === q.answer ? c.why === '' : c.why.length > 0)), q.ask);
}
const answer = (t, n) => APPLY[t].questions[n].q.choices[APPLY[t].questions[n].q.answer].text;
const kindWord = { right: '직각삼각형', acute: '예각삼각형', obtuse: '둔각삼각형' };
for (const n of [0, 1]) {
  const { set } = APPLY[0].questions[n];
  assert.equal(answer(0, n), kindWord[classify(...set).kind], '판별 질문 ' + n);
}
assert.deepEqual(APPLY[0].questions.map((x) => x.set), [[5, 6, 8], [8, 15, 17]]);
assert(answer(1, 0).includes('10'));
assert.equal(hypotenuse(...APPLY[1].questions[0].set).c, 10);
assert(answer(1, 1).includes('√13'));
assert.equal(hypotenuse(...APPLY[1].questions[1].set).whole, false);
for (const n of [0, 1]) {
  const [P, Q] = APPLY[2].questions[n].set;
  assert.equal(answer(2, n), String(pointDistance(P, Q).d), '거리 질문 ' + n);
}
const slots = all.map(({ q }) => q.answer);
for (const s of [0, 1, 2]) assert(slots.includes(s), '정답 자리 ' + s);
// 5. 화면 연결(소스 검사)
const src = (f) => readFileSync(new URL('../pythagoras/' + f, import.meta.url), 'utf8');
const lab = src('lab.js'),
  html = src('index.html'),
  room = src('apply.js');
assert(/'apply'/.test(lab.slice(lab.indexOf('function route'))) && lab.includes('applyRoom('), 'route 에 응용 실험실');
assert(html.includes('href="#apply"') && html.includes('href="/pythagoras/apply.css"'), '활동 카드와 스타일');
assert(room.includes("classMode.enter('apply'"), '수업 모드');
assert(room.includes('replaceViewHash('), '탭을 바꾸면 주소만 바꿈');
assert(room.includes('predictCard('), '공용 질문 카드');
assert(room.includes('dialog[open]') && room.includes('choiceKey('), '1·2·3 키');
assert(/removeEventListener\('keydown'/.test(room), '나갈 때 키 처리 해제');
assert(room.includes('setPointerCapture') && /Math\.max\(-6, Math\.min\(6/.test(room), '끌기는 −6~6 안에서');
// 기본값이 질문 답과 겹치지 않음(질문 화면에 답이 미리 보이지 않게)
const { DEFAULTS } = await import('../pythagoras/apply-plan.js');
const same = (x, y) => JSON.stringify(x) === JSON.stringify(y);
APPLY.forEach((t) => {
  assert(DEFAULTS[t.key], t.key + ' 기본값');
  for (const { set } of t.questions) assert(!same(DEFAULTS[t.key], set), t.key + ' 기본값이 질문과 다름');
});
assert(room.includes('DEFAULTS'), '화면이 기본값 사용');
// 처음 보이는 거리가 질문의 답(5)과 같으면 힌트가 된다
const startD = pointDistance(...DEFAULTS.distance).d;
for (const { set } of APPLY[2].questions) assert.notEqual(startD, pointDistance(...set).d, '처음 거리와 질문 답이 다름');
assert.notEqual(hypotenuse(...DEFAULTS.triples).c, hypotenuse(...APPLY[1].questions[0].set).c);
// 처음 판별 결과가 어느 질문의 답(둔각·직각)과도 같지 않음
for (const { set } of APPLY[0].questions) assert.notEqual(classify(...DEFAULTS.converse).kind, classify(...set).kind, '처음 판별과 질문 답이 다름');
// 질문을 열 때마다 처음 값으로(←·탭 재진입 때 앞 문제의 답이 남지 않게), 격자에서 지금 문제의 짝은 가림
assert(/function ask\([^)]*\) \{[\s\S]{0,200}setValues\(DEFAULTS\[key\(\)\]\)/.test(room), '질문마다 처음 값');
assert(room.includes('hiddenPair()'), '질문 중 격자 가림');
// 숫자 뒤에 받침 따라 바뀌는 조사를 바로 붙이지 않음('3를'·'2은' 같은 오류 방지)
assert(!/\+ '(은|는|이|가|을|를|로|으로|와|과) /.test(room), '숫자 뒤 조사');
console.log('Apply checked.');
