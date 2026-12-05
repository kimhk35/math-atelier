import { activityHeader, activityLinks, sceneLabels } from './activity.js';
import { geometry } from './diagram.js';
import { button, el, groupText, idOf, link } from './elements.js';
import { reasonQuestions } from './reason-questions.js';
import { stageDrawing } from './stage-geometry.js';

const prefix = 'atelier-pythagoras-challenge-v1:';
const banks = [
  [0, 2, 1],
  [1, 0, 2],
  [1, 2, 0],
  [2, 0, 1],
  [2, 1, 0],
];
const letters = ['가', '나', '다'];
const presets = [
  ['G33', '유클리드'],
  ['G231', '가필드'],
  ['G16', '다섯 조각'],
  ['G247', '순환논증'],
  ['G210', '보조정리'],
  ['G256', '곡률의 극한'],
];

export function newRound(previous = null, random = Math.random) {
  const choices = banks.filter((v) => !previous || v.join('') !== previous.deck.join(''));
  return {
    deck: [...choices[Math.floor(random() * choices.length)]],
    picks: [],
    outcome: 'open',
    checks: 0,
    choice: null,
    hints: 0,
    everOrdered: Boolean(previous?.everOrdered),
    everReasoned: Boolean(previous?.everReasoned),
  };
}
const validPicks = (v) =>
  Array.isArray(v) &&
  v.length <= 3 &&
  v.every((n) => Number.isInteger(n) && n >= 0 && n < 3) &&
  new Set(v).size === v.length;
export function validateRound(s) {
  return (
    s &&
    validPicks(s.deck) &&
    s.deck.length === 3 &&
    validPicks(s.picks) &&
    ['open', 'ordered', 'shown'].includes(s.outcome) &&
    (s.outcome === 'open' || (s.picks.length === 3 && s.picks.every((val, i) => val === i))) &&
    Number.isInteger(s.checks) &&
    s.checks >= 0 &&
    (s.choice === null || (Number.isInteger(s.choice) && s.choice >= 0 && s.choice < 3)) &&
    (s.hints === undefined || (Number.isInteger(s.hints) && s.hints >= 0)) &&
    typeof s.everOrdered === 'boolean' &&
    typeof s.everReasoned === 'boolean'
  );
}
export function firstMismatch(picks) {
  for (let i = 0; i < 3; i++) if (picks[i] !== i) return i;
  return -1;
}
// 힌트로 대신 놓기: 맞게 놓인 앞부분은 두고 뒤는 걷어낸 뒤, 그다음 자리에 맞는 문장을 놓는다
export function hintStep(picks) {
  const right = firstMismatch(picks);
  if (right < 0) return [0, 1, 2];
  return [...picks.slice(0, right), right];
}
export function challengeStore(storage) {
  const unsaved = new Map();
  function read(id) {
    if (unsaved.has(id)) return unsaved.get(id);
    try {
      const s = JSON.parse(storage.getItem(prefix + id));
      return validateRound(s) ? s : null;
    } catch {
      return null;
    }
  }
  function write(id, s) {
    const last = read(id);
    const value = {
      ...s,
      everOrdered: Boolean(last?.everOrdered || s.everOrdered),
      everReasoned: Boolean(last?.everReasoned || s.everReasoned),
    };
    try {
      storage.setItem(prefix + id, JSON.stringify(value));
      unsaved.delete(id);
      return true;
    } catch {
      unsaved.set(id, value);
      return false;
    }
  }
  return { read, write };
}
let storage;
try {
  storage = globalThis.localStorage;
} catch {}
const progress = challengeStore(storage);

export function challengeRoom(root, ctx, record, params) {
  const id = idOf(record);
  const labels = sceneLabels(record);
  const question = reasonQuestions[id];
  let state = progress.read(id) || newRound();
  let wrong = null;
  let transient = '';
  let tipAt = -1, // 실마리를 보여 준 자리(같은 자리에서 한 번 더 누르면 문장을 놓아 준다)
    classOn = false, // 수업 모드: 선생님 공개는 저장하지 않는다
    reasonOpen = false,
    studentState = null, // 수업 모드에 들어가기 전 학생 화면
    alive = true;
  // 자리마다 실마리(틀렸을 때와 힌트에서 같이 쓴다)
  const tips = [
    '어떤 도형이나 조건에서 출발하는지 찾아보세요.',
    record.status === 'circular'
      ? '결론을 미리 받아들인 부분을 찾아보세요.'
      : '첫 문장에 나온 도형 사이의 관계를 찾아보세요.',
    '앞에서 찾은 관계가 어느 결론으로 이어지는지 살펴보세요.',
  ];
  const header = activityHeader('challenge', record, ctx.records, ctx.statuses, presets);
  const grid = el('div', 'challenge-grid');
  const reference = el('aside', 'challenge-reference');
  const plate = el('figure', 'scene-board challenge-board');
  const caption = el('figcaption', 'scene-board-heading');
  caption.append(el('span', '', groupText(record)), el('h2', '', record.title));
  const image = el('div', 'challenge-art');
  image.append(geometry(stageDrawing(record), record.title));
  plate.append(caption, image);
  const stats = el('p', 'challenge-progress');
  const resume = el('p', 'challenge-save', '풀이 기록은 이 브라우저에 저장됩니다.');
  const extra = el('details', 'reason-list');
  extra.append(el('summary', '', '이유를 묻는 문항 ' + Object.keys(reasonQuestions).length + '개'));
  const index = el('nav');
  index.setAttribute('aria-label', '이유 문항 전체');
  for (const key of Object.keys(reasonQuestions)) {
    const other = ctx.byId.get(key);
    const item = link('#challenge/' + key + '?part=reason', groupText(other) + ' / ' + other.title);
    if (key === id) item.setAttribute('aria-current', 'true');
    index.append(item);
  }
  extra.append(index);
  reference.append(plate, stats, resume, extra);
  const activity = el('div', 'challenge-activities');
  const order = el('section', 'order-card');
  const heading = el('h2', '', '해설 순서 복원');
  order.append(
    heading,
    el(
      'p',
      'challenge-instruction',
      '세 문장을 골라 도감 해설의 흐름대로 놓으세요. 놓은 문장을 한 번 더 누르면 되돌릴 수 있습니다.',
    ),
  );
  const bankLabel = el('h3', '', '남은 문장');
  const bank = el('div', 'sentence-bank');
  const placedLabel = el('h3');
  const placed = el('ol', 'sentence-order');
  const feedback = el('p', 'order-feedback');
  feedback.setAttribute('role', 'status');
  const controls = el('div', 'challenge-actions');
  const check = button(
    '순서 확인',
    () => {
      if (state.picks.length !== 3) return;
      state.checks++;
      const mismatch = firstMismatch(state.picks);
      if (mismatch < 0) {
        state.outcome = 'ordered';
        state.everOrdered = true;
        wrong = null;
        transient = '';
      } else {
        wrong = mismatch;
        transient = mismatch + 1 + '번째 문장부터 도감의 순서와 다릅니다. ' + tips[mismatch];
      }
      save();
      renderOrder();
      updateStats();
      if (wrong !== null) correctFrom.focus();
      else retry.focus();
    },
    'solid',
  );
  const correctFrom = button(
    '그 위치부터 다시 놓기',
    () => {
      if (wrong === null) return;
      state.picks = state.picks.slice(0, wrong);
      changed();
    },
    'outline',
  );
  const reveal = button(
    '해설 순서 보기',
    () => {
      state.picks = [0, 1, 2];
      state.outcome = 'shown';
      wrong = null;
      transient = '';
      save();
      renderOrder();
      retry.focus();
    },
    'outline',
  );
  const retry = button(
    '다시 섞어 풀기',
    () => {
      state = newRound(state);
      wrong = null;
      tipAt = -1;
      transient = '문장을 다시 섞었습니다.';
      save();
      renderOrder();
      renderReason();
      bank.querySelector('button')?.focus();
    },
    'outline',
  );
  const reasonJump = button('이유 문항 풀기', () => reasonTitle.focus(), 'outline');
  const hintButton = button('힌트: 실마리 보기', () => giveHint(), 'outline challenge-hint');
  function giveHint() {
    if (state.outcome !== 'open') return;
    const pos = firstMismatch(state.picks);
    if (pos < 0) {
      transient = '세 문장을 모두 놓았어요. 순서 확인을 눌러 보세요.';
      renderOrder();
      return;
    }
    state.hints = (state.hints || 0) + 1;
    wrong = null;
    if (tipAt !== pos) {
      tipAt = pos;
      transient = pos + 1 + '번째 문장 실마리: ' + tips[pos];
    } else {
      state.picks = hintStep(state.picks);
      tipAt = -1;
      transient = pos + 1 + '번째 문장을 놓아 주었습니다.';
    }
    save();
    renderOrder();
    hintButton.focus({ preventScroll: true });
  }
  controls.append(check, hintButton, correctFrom, reveal, retry, reasonJump);
  order.append(bankLabel, bank, placedLabel, placed, feedback, controls);
  activity.append(order);
  const reason = el('section', 'reason-card');
  const reasonTitle = el('h2', '', '이 단계는 왜 성립할까?');
  reasonTitle.tabIndex = -1;
  const answers = el('div', 'reason-answers');
  const reasonFeedback = el('p', 'reason-feedback');
  reasonFeedback.setAttribute('role', 'status');
  if (question) {
    reason.append(reasonTitle, el('p', 'reason-prompt', question.prompt), answers, reasonFeedback);
    activity.append(reason);
  }
  grid.append(reference, activity);
  const classButton = ctx.classMode ? button('수업 모드', () => enterClass(), 'solid class-enter') : null;
  if (classButton) header.querySelector('.activity-bar').append(classButton);
  // 수업 모드: → 문장 1·2·3 차례로 공개 → 이유 문항으로 → 이유 정답 공개, ← 하나 되돌리기
  function classNext() {
    if (state.picks.length < 3 || state.outcome === 'open') {
      state.picks = hintStep(state.picks);
      if (state.picks.length === 3) state.outcome = 'shown';
      wrong = null;
      transient = '';
      renderOrder();
      return;
    }
    if (!question) return;
    if (!reasonOpen) {
      reasonOpen = true;
      reason.scrollIntoView({ block: 'start' });
      return;
    }
    if (state.choice !== question.answer) {
      state.choice = question.answer;
      renderReason();
      reasonFeedback.scrollIntoView({ block: 'nearest' });
    }
  }
  function classPrev() {
    if (state.choice !== null) {
      state.choice = null;
      renderReason();
      return;
    }
    if (reasonOpen) {
      reasonOpen = false;
      order.scrollIntoView({ block: 'start' });
      return;
    }
    if (!state.picks.length) return;
    state.outcome = 'open';
    state.picks = state.picks.slice(0, -1);
    renderOrder();
  }
  function enterClass() {
    ctx.classMode.enter('challenge', {
      next: classNext,
      prev: classPrev,
      exit: () => {
        classOn = false;
        if (!alive) return;
        // 학생 기록으로 되돌린다
        state = progress.read(id) || studentState || newRound();
        studentState = null;
        wrong = null;
        transient = '';
        tipAt = -1;
        renderOrder();
        renderReason();
        updateStats();
        classButton.focus({ preventScroll: true });
      },
    });
    studentState = { ...state, picks: [...state.picks] };
    classOn = true;
    reasonOpen = false;
    // 같은 문장 묶음으로 처음부터(학생 기록은 그대로 둔다)
    state = { ...state, picks: [], outcome: 'open', choice: null };
    wrong = null;
    transient = '';
    tipAt = -1;
    renderOrder();
    renderReason();
  }
  root.replaceChildren(header, grid, activityLinks(record, 'challenge'));

  function save() {
    if (classOn) return;
    const canSave = progress.write(id, state);
    resume.textContent = canSave
      ? '풀이 기록은 이 브라우저에 저장됩니다.'
      : '현재 탭을 열어 둔 동안 풀이가 유지됩니다.';
  }
  function updateStats() {
    let completed = 0,
      reasons = 0;
    for (const r of ctx.records) {
      const s = progress.read(idOf(r));
      if (s?.everOrdered) completed++;
      if (s?.everReasoned && reasonQuestions[idOf(r)]) reasons++;
    }
    stats.textContent =
      '순서 완성 ' +
      completed +
      ' / ' +
      ctx.records.length +
      '　이유 정답 ' +
      reasons +
      ' / ' +
      Object.keys(reasonQuestions).length;
  }
  function changed() {
    wrong = null;
    tipAt = -1;
    transient = '';
    save();
    renderOrder();
    const target = bank.querySelector('button') || check;
    target.focus({ preventScroll: true });
  }
  function renderOrder() {
    const done = state.outcome !== 'open';
    bank.replaceChildren();
    for (const [pos, n] of state.deck.entries()) {
      if (done || state.picks.includes(n)) continue;
      const b = button(
        '',
        () => {
          state.picks.push(n);
          changed();
        },
        'sentence-choice',
      );
      b.append(el('span', 'sentence-letter', letters[pos]), el('span', '', record.steps[n]));
      bank.append(b);
    }
    bank.hidden = !bank.childElementCount;
    bankLabel.hidden = bank.hidden;
    placedLabel.textContent = done ? '도감의 해설 순서' : '놓은 순서 ' + state.picks.length + ' / 3';
    placed.replaceChildren();
    if (!state.picks.length) {
      const empty = el('li', 'empty-order', '첫 문장을 고르면 여기에 놓입니다.');
      placed.append(empty);
    }
    state.picks.forEach((n, i) => {
      const li = el('li');
      const copy = done
        ? el('div', 'settled-sentence')
        : button(
            '',
            () => {
              state.picks.splice(i, 1);
              changed();
            },
            'placed-sentence',
          );
      if (!done) copy.setAttribute('aria-label', i + 1 + '번째 문장 되돌리기 / ' + record.steps[n]);
      if (i === wrong) li.classList.add('order-mismatch');
      const number = el('span', 'sentence-letter', String(i + 1));
      const content = el('span', 'placed-copy');
      if (done) content.append(el('b', '', labels[i]));
      content.append(el('span', '', record.steps[n]));
      copy.append(number, content);
      li.append(copy);
      placed.append(li);
    });
    feedback.textContent =
      state.outcome === 'ordered'
        ? '세 문장이 도감의 순서와 일치합니다.' + (state.hints ? ' 힌트를 ' + state.hints + '번 쓰고 완성했습니다.' : '')
        : state.outcome === 'shown'
          ? classOn
            ? '함께 맞춘 해설 순서입니다.'
            : '해설을 열었습니다. 문장을 다시 섞어 풀 수 있습니다.'
          : transient;
    feedback.hidden = !feedback.textContent;
    feedback.classList.toggle('success', state.outcome === 'ordered');
    check.hidden = done;
    hintButton.hidden = done;
    hintButton.textContent = tipAt >= 0 && tipAt === firstMismatch(state.picks) ? '힌트: 문장 놓아 주기' : '힌트: 실마리 보기';
    check.disabled = state.picks.length !== 3;
    reveal.hidden = done;
    retry.hidden = !done;
    correctFrom.hidden = done || wrong === null;
    reasonJump.hidden = !done || !question;
  }
  function renderReason() {
    if (!question) return;
    answers.replaceChildren();
    question.options.forEach((opt, i) => {
      const b = button(
        '',
        () => {
          state.choice = i;
          if (i === question.answer) state.everReasoned = true;
          save();
          renderReason();
          updateStats();
          answers.children[i].focus({ preventScroll: true });
        },
        'reason-option',
      );
      b.setAttribute('aria-pressed', String(state.choice === i));
      b.append(el('span', 'sentence-letter', letters[i]), el('span', '', opt.text));
      answers.append(b);
    });
    const choice = state.choice;
    reasonFeedback.hidden = choice === null;
    if (choice !== null) {
      const correct = choice === question.answer;
      reasonFeedback.classList.toggle('success', correct);
      reasonFeedback.textContent =
        (correct ? '맞습니다. ' : '다시 생각해 보세요. ') + question.options[choice].feedback;
    }
  }
  function receive(event) {
    if (classOn) return;
    if (event.key !== prefix + id && event.key !== null) {
      if (event.key.startsWith(prefix)) updateStats();
      return;
    }
    state = progress.read(id) || newRound();
    wrong = null;
    transient = '';
    renderOrder();
    renderReason();
    updateStats();
  }
  window.addEventListener('storage', receive);
  renderOrder();
  renderReason();
  updateStats();
  let reasonFrame;
  if (params.get('part') === 'reason' && question) {
    reasonFrame = requestAnimationFrame(() => {
      reasonTitle.focus({ preventScroll: true });
      reason.scrollIntoView({ block: 'start' });
    });
  }
  return () => {
    alive = false;
    cancelAnimationFrame(reasonFrame);
    window.removeEventListener('storage', receive);
  };
}
