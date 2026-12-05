// 자료실 100주제 학습자료. 주제 id → 네 묶음.
// {
//   concept: {story: '2~4문장 이야기', terms: [['용어', '쉬운 풀이'], …(2~4개)], person: '인물·연도 한 줄', status: '지금 상태 한 줄'},
//   student: {predict: [예측 질문 2~3], experiment: [실험 단계 3~4], summary: [정리 질문 2~3], extend: [생각 넓히기 1~2]},
//   teacher: {answers: [예상 답 3~5], misconceptions: [['오개념', '바로잡는 방법'], …(2~3)], questions: [발문 3]},
//   flow: {m15: ['(n분) 활동', …(3~4)], m45: ['(n분) 활동', …(5~6)]}
// }
// 문장은 중3 눈높이, 평서문(-ㅂ니다). 글자만 쓴다(HTML 태그 없이).
import c1 from './c1.mjs';
import c2 from './c2.mjs';
import c3 from './c3.mjs';
import c4 from './c4.mjs';
import c5 from './c5.mjs';
import p1 from './p1.mjs';
import p2 from './p2.mjs';
import p3 from './p3.mjs';
import p4 from './p4.mjs';
import p5 from './p5.mjs';

export const conjMaterials = Object.assign({}, c1, c2, c3, c4, c5);
export const paraMaterials = Object.assign({}, p1, p2, p3, p4, p5);

// 형식 검사: 문제 목록(빈 배열이면 통과)
export function checkMaterial(id, m) {
  const bad = [], str = (x, min = 2) => typeof x === 'string' && x.trim().length >= min, list = (a, lo, hi) => Array.isArray(a) && a.length >= lo && a.length <= hi && a.every(x => str(x));
  const pairs = (a, lo, hi) => Array.isArray(a) && a.length >= lo && a.length <= hi && a.every(p => Array.isArray(p) && p.length === 2 && str(p[0], 1) && str(p[1]));
  if (!m) return [id + ': 자료 없음'];
  const {concept: c, student: s, teacher: t, flow: f} = m;
  if (!c || !str(c.story, 40) || !pairs(c.terms, 2, 4) || !str(c.person) || !str(c.status)) bad.push(id + ': 개념');
  if (!s || !list(s.predict, 2, 3) || !list(s.experiment, 3, 4) || !list(s.summary, 2, 3) || !list(s.extend, 1, 2)) bad.push(id + ': 학생용');
  if (!t || !list(t.answers, 3, 5) || !pairs(t.misconceptions, 2, 3) || !list(t.questions, 3, 3)) bad.push(id + ': 교사용');
  if (!f || !list(f.m15, 3, 4) || !list(f.m45, 5, 6)) bad.push(id + ': 수업 흐름');
  const all = JSON.stringify(m);
  if (/<[a-z/]/i.test(all)) bad.push(id + ': HTML 태그가 들어 있음');
  const mins = a => (a || []).reduce((s, x) => s + Number((x.match(/^\((\d+)분\)/) || [0, NaN])[1]), 0);
  if (f && mins(f.m15) !== 15) bad.push(id + ': 15분 흐름 합 ' + mins(f.m15));
  if (f && mins(f.m45) !== 45) bad.push(id + ': 45분 흐름 합 ' + mins(f.m45));
  return bad;
}
