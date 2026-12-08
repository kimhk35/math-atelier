// 예측하고 확인하기: 화면과 무관한 상태 규칙
//   ask(질문 중) → playing(장면 재생 중) → done(확인), 질문이 없거나 꺼져 있으면 off
import { PREDICT } from './predict-questions.js';

export const PREDICT_KEY = 'atelier-pythagoras-predict';

export function predictEnabled(storage) {
  try {
    return storage?.getItem(PREDICT_KEY) !== 'off';
  } catch {
    return true;
  }
}
export function setPredictEnabled(storage, on) {
  try {
    storage?.setItem(PREDICT_KEY, on ? 'on' : 'off');
  } catch {}
}

export function stepEnter(id, n, enabled) {
  const q = PREDICT[id]?.[n];
  return enabled && q ? { phase: 'ask', pick: null, q } : { phase: 'off' };
}
export const choose = (s, i) => (s.phase === 'ask' && [0, 1, 2].includes(i) ? { ...s, pick: i } : s);
export const startPlay = (s) => (s.phase === 'ask' ? { ...s, phase: 'playing' } : s);
export const finish = (s) => (s.phase === 'playing' ? { ...s, phase: 'done' } : s);

export function verdict(s) {
  if (s.phase !== 'done' || s.pick === null) return 'none';
  return s.pick === s.q.answer ? 'right' : 'wrong';
}
// 수업 모드의 → 키: 질문이면 재생, 재생 중이면 기다림, 그 밖에는 다음 단계
export function classNext(s) {
  if (s.phase === 'ask') return 'play';
  if (s.phase === 'playing') return 'wait';
  return 'step';
}
export function choiceKey(key, target = null) {
  if (target && (/^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName || '') || target.isContentEditable)) return null;
  const i = ['1', '2', '3'].indexOf(key);
  return i < 0 ? null : i;
}
