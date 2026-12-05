// '오늘 수업' 진행 규칙: 화면과 무관한 순수 함수.
//   state = { scene, beat, phase, pick }
//   phase: ask(질문 중) → playing(증명 장면 재생 중) → done(확인) / 질문이 없는 단계는 show
import { LESSON } from './lesson-plan.js';

const last = LESSON.length - 1;
const at = (scene, beat) => {
  const b = LESSON[scene].beats[beat];
  return { scene, beat, phase: b.q ? 'ask' : 'show', pick: null };
};

export function lessonStart(n) {
  const scene = Math.max(0, Math.min(last, Number(n) | 0));
  return at(scene, 0);
}

// → 키 하나: 질문이면 확인(증명 장면은 재생), 재생 중이면 기다림, 확인 뒤에는 다음 단계·장면
export function lessonNext(s) {
  const beat = LESSON[s.scene].beats[s.beat];
  if (s.phase === 'ask')
    return beat.play
      ? { state: { ...s, phase: 'playing' }, action: 'play' }
      : { state: { ...s, phase: 'done' }, action: 'reveal' };
  if (s.phase === 'playing') return { state: s, action: 'wait' };
  if (s.beat < LESSON[s.scene].beats.length - 1) return { state: at(s.scene, s.beat + 1), action: 'beat' };
  if (s.scene < last) return { state: at(s.scene + 1, 0), action: 'scene' };
  return { state: s, action: 'end' };
}

// ← 키: 장면 안이면 그 장면 처음, 이미 처음이면 앞 장면 처음
export function lessonPrev(s) {
  if (s.beat > 0 || s.phase === 'done' || s.phase === 'playing') return at(s.scene, 0);
  return at(Math.max(0, s.scene - 1), 0);
}

export const lessonPick = (s, i) => (s.phase === 'ask' && [0, 1, 2].includes(i) ? { ...s, pick: i } : s);
export const lessonDone = (s) => (s.phase === 'playing' ? { ...s, phase: 'done' } : s);
