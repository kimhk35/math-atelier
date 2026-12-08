// 3차-① 한 차시 수업 흐름: 자료와 진행 규칙
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

const { LESSON } = await import('../pythagoras/lesson-plan.js');
const { lessonStart, lessonNext, lessonPrev, lessonPick, lessonDone } = await import('../pythagoras/lesson-flow.js');
const { PREDICT } = await import('../pythagoras/predict-questions.js');

// 1. 장면 8개, 45분
assert.equal(LESSON.length, 8, '장면 8개');
assert.equal(
  LESSON.reduce((t, s) => t + s.minutes, 0),
  45,
  '모두 45분',
);
assert.deepEqual(
  LESSON.map((s) => s.title),
  ['문제 제기', '넓이로 보기', '직각이 아니면?', '증명 1: 구고도', '증명 2: 유클리드', '두 증명 비교', '마무리 퀴즈', '한 문장 정리'],
);
const kinds = ['figure', 'proof', 'compare', 'quiz', 'write'];
for (const s of LESSON) {
  assert(kinds.includes(s.kind), s.title + ' 종류');
  assert(s.beats.length > 0, s.title + ' 단계');
  for (const b of s.beats) {
    if (!b.q) continue;
    assert.equal(b.q.choices.length, 3, s.title + ' 선택지 3개');
    assert(b.q.choices.every((c, i) => (i === b.q.answer ? c.why === '' : c.why.length > 0)), s.title + ' 오답마다 까닭');
    assert(b.q.because.length > 0);
  }
}
// 증명 장면은 2차 예측 질문을 그대로 쓰고 장면을 재생한다
const g253 = LESSON[3],
  g33 = LESSON[4];
assert.equal(g253.id, 'G253');
assert.equal(g33.id, 'G33');
for (const s of [g253, g33]) {
  assert.equal(s.beats.length, 3);
  s.beats.forEach((b, n) => {
    assert.equal(b.q, PREDICT[s.id][n], '같은 질문');
    assert.equal(b.step, n);
    assert.equal(b.play, true);
  });
}
// 질문 중 그림이 답을 보여 주지 않음: 문제 제기는 칸 세기(25칸)를 확인 뒤에만
assert.equal(LESSON[0].beats[0].figure.view, 'area');
assert.equal(LESSON[0].beats[0].after.view, 'grid');
// 직각이 아니면? 질문 중에는 90° 그림, 확인 뒤 120°
assert.equal(LESSON[2].beats[0].figure.degrees, 90);
assert.equal(LESSON[2].beats[0].after.degrees, 120);
// 2. 수학: 정답 글자와 계산
const answer = (b) => b.q.choices[b.q.answer].text;
assert.equal(answer(LESSON[0].beats[0]), '5');
assert.equal(3 ** 2 + 4 ** 2, 5 ** 2);
const quiz = LESSON[6].beats;
assert.equal(quiz.length, 3);
assert.equal(answer(quiz[0]), '13');
assert.equal(5 ** 2 + 12 ** 2, 13 ** 2);
assert(answer(quiz[1]).startsWith('예'));
assert.equal(6 ** 2 + 8 ** 2, 10 ** 2);
assert.equal(answer(quiz[2]), '8');
assert.equal(10 ** 2 - 6 ** 2, 8 ** 2);
// 120°: c² = 9 + 16 − 2·3·4·cos120° = 37, 60°: 13
assert(LESSON[2].beats[0].q.because.includes('37'));
assert(LESSON[2].beats[1].say.includes('13'));
// 정답 자리가 한쪽에 몰리지 않음(수업 화면 질문 7개 + 증명 질문 6개 제외)
const own = LESSON.filter((s) => s.kind !== 'proof').flatMap((s) => s.beats.filter((b) => b.q).map((b) => b.q.answer));
assert.equal(own.length, 6);
for (const slot of [0, 1, 2]) assert(own.filter((a) => a === slot).length >= 1, '정답 자리 ' + slot);

// 3. 진행 규칙
let s = lessonStart(0);
assert.deepEqual(s, { scene: 0, beat: 0, phase: 'ask', pick: null });
assert.equal(lessonStart(99).scene, 7, '범위 밖은 끝 장면');
assert.equal(lessonStart(-3).scene, 0);
s = lessonPick(s, 2);
assert.equal(s.pick, 2);
let r = lessonNext(s);
assert.equal(r.action, 'reveal', '그림 질문은 바로 확인');
assert.equal(r.state.phase, 'done');
assert.equal(lessonPick(r.state, 0).pick, 2, '확인 뒤에는 못 바꿈');
r = lessonNext(r.state);
assert.equal(r.action, 'scene');
assert.deepEqual(r.state, { scene: 1, beat: 0, phase: 'show', pick: null });
// 증명 장면: 질문 → play → (재생 중 → 는 wait) → 끝나면 done
s = lessonStart(3);
r = lessonNext(s);
assert.equal(r.action, 'play');
assert.equal(r.state.phase, 'playing');
const w = lessonNext(r.state);
assert.equal(w.action, 'wait');
assert.equal(w.state, r.state, '재생 중에는 그대로');
s = lessonDone(r.state);
assert.equal(s.phase, 'done');
assert.equal(lessonDone(lessonStart(0)).phase, 'ask', '질문 중에는 끝내기 무시');
r = lessonNext(s);
assert.equal(r.action, 'beat');
assert.deepEqual(r.state, { scene: 3, beat: 1, phase: 'ask', pick: null });
// 처음부터 끝까지 → 만 눌러(재생은 끝났다고 치고) 'end' 에 이른다
s = lessonStart(0);
const seen = [];
for (let i = 0; i < 200; i++) {
  r = lessonNext(s);
  if (r.action === 'end') break;
  if (r.action === 'play') r = { ...r, state: lessonDone(r.state) };
  if (r.action === 'scene') seen.push(r.state.scene);
  s = r.state;
}
assert.equal(r.action, 'end', '끝에 이름');
assert.deepEqual(seen, [1, 2, 3, 4, 5, 6, 7], '장면을 건너뛰지 않음');
assert.equal(r.state, s, '끝에서 → 는 그대로');
// ← : 장면 안에서는 그 장면 처음, 처음이면 앞 장면 처음
assert.deepEqual(lessonPrev({ scene: 6, beat: 2, phase: 'done', pick: 1 }), lessonStart(6));
assert.deepEqual(lessonPrev(lessonStart(6)), lessonStart(5));
assert.deepEqual(lessonPrev(lessonStart(0)), lessonStart(0));
// 4. 수업 화면 연결(소스 검사: 화면 파일은 실제 문서 없이 불러올 수 없음)
const src = (f) => readFileSync(new URL('../pythagoras/' + f, import.meta.url), 'utf8');
const lab = src('lab.js'),
  html = src('index.html'),
  room = src('lesson.js');
assert(/kind === 'lesson'/.test(lab), 'route 에 수업 갈래');
assert(lab.indexOf('leaveRoom();') < lab.indexOf('classMode.exit();', lab.indexOf('function route')), '화면을 떠날 때 수업 화면을 먼저 정리');
assert((html.match(/class="[^"]*lesson-start/g) || []).length >= 2, '오늘 수업 단추 두 곳');
assert(html.includes('id="lesson"') && html.includes('href="/pythagoras/lesson.css"'), '수업 화면 자리와 스타일');
assert(room.includes("classMode.enter('lesson'"), '수업 모드로 시작');
assert(room.includes('replaceViewHash('), '장면을 넘기면 주소만 바꿈');
assert(/stop\(\)/.test(room), '돌던 장면 멈춤');
assert(room.includes('predictCard('), '공용 질문 카드');
assert(room.includes('dialog[open]') && room.includes('choiceKey('), '1·2·3 키');
assert(/removeEventListener\('keydown'/.test(room), '나갈 때 키 처리 해제');
assert(room.includes('location.hash.startsWith') , '스스로 나갈 때만 첫 화면으로');
// 최종 검토 반영: 두 증명 비교 질문 중에는 '넓이 그대로' 표시를 지운다(확인 뒤에만)
const compareBody = room.slice(room.indexOf("s.kind === 'compare'"), room.indexOf("s.kind === 'quiz'"));
assert(/state\.phase !== 'done'/.test(compareBody) && compareBody.includes('.scene-note'), '비교 질문 중 답 표시 지우기');
// 진행 점을 누른 뒤에는 제목으로 초점을 옮긴다(점에 남으면 Space 가 그 점을 다시 눌러 장면이 처음으로)
assert(/go\(lessonStart\(i\), true\)/.test(room), '점 누르면 제목에 초점');
// 5. 오프라인 저장 목록이 폴더의 화면 파일을 모두 담는다(손으로 적은 목록은 새 파일을 빠뜨림)
// (배포용 스크립트는 저장소에만 있다. 전체 코드 zip 에는 없으므로 있을 때만 본다)
const integrateFile = new URL('../integrate-pythagoras.cjs', import.meta.url);
const integrate = existsSync(integrateFile) ? readFileSync(integrateFile, 'utf8') : null;
if (integrate) assert(/readdirSync\(folder\)/.test(integrate) && /\\\.\(js\|css\|svg\)\$/.test(integrate), '오프라인 목록 자동');
console.log('Lesson checked.');
