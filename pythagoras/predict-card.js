// 예측 질문 카드: 증명 도감과 '오늘 수업' 화면이 같이 쓴다.
//   guess = { phase: 'ask'|'playing'|'done', pick, q }  (predict.js 의 상태)
//   onPick(i): 선택지를 눌렀을 때, onPlay(): 재생/확인 단추를 눌렀을 때
//   playLabel: 재생 단추 글자(질문만 확인하는 곳은 '확인하기')
import { button, el } from './elements.js';
import { verdict } from './predict.js';

export function predictCard(guess, { onPick, onPlay, playLabel = '재생해서 확인 ▶' }) {
  const q = guess.q;
  const head = el('p', 'predict-label', guess.phase === 'done' ? '확인' : '예측해 보세요');
  const ask = el('p', 'predict-ask', q.ask);
  const choices = el('div', 'predict-choices');
  choices.setAttribute('role', 'group');
  choices.setAttribute('aria-label', '선택지');
  q.choices.forEach((c, i) => {
    const b = button(['①', '②', '③'][i] + ' ' + c.text, () => onPick(i), 'outline predict-choice');
    b.setAttribute('aria-pressed', String(guess.pick === i));
    b.disabled = guess.phase !== 'ask';
    if (guess.phase === 'done' && i === q.answer) {
      b.classList.add('is-answer');
      b.append(el('span', 'answer-mark', '✓ 정답'));
    }
    choices.append(b);
  });
  const parts = [head, ask, choices];
  if (guess.phase !== 'done') {
    const play = button(guess.phase === 'playing' ? '움직이는 중…' : playLabel, onPlay, 'solid');
    play.id = 'predict-play';
    play.disabled = guess.phase === 'playing';
    parts.push(play);
  } else {
    const v = verdict(guess);
    const result = el('div', 'predict-result ' + v);
    result.id = 'predict-result';
    if (v === 'right') result.append(el('p', 'verdict', '맞아요!'));
    if (v === 'wrong') result.append(el('p', 'verdict', '아니에요. ' + q.choices[guess.pick].why));
    result.append(el('p', '', '정답: ' + q.because));
    parts.push(result);
  }
  return parts;
}
