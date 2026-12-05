// '오늘 수업' 화면: 장면 8개를 한 화면 안에서 → 키로 진행한다(화면을 옮기지 않아 수업 모드가 끊기지 않음).
import { squares } from './diagram.js';
import { button, el, replaceViewHash } from './elements.js';
import { gridSquares } from './hero-views.js';
import { LESSON } from './lesson-plan.js';
import { lessonDone, lessonNext, lessonPick, lessonPrev, lessonStart } from './lesson-flow.js';
import { predictCard } from './predict-card.js';
import { choiceKey } from './predict.js';
import { sceneCaption, sceneController } from './stage-geometry.js';

const PHASE = { ask: 'ask', playing: 'playing', done: 'done' };

// ctx = { byId, classMode, dark(), reduce() }
export function lessonRoom(root, ctx, n) {
  let state = lessonStart(n);
  let scenes = []; // 지금 그림 자리에서 돌고 있는 장면들
  let closed = false;

  const count = el('p', 'lesson-count');
  const title = el('h1', 'lesson-title');
  title.id = 'lesson-title';
  title.tabIndex = -1;
  const dots = el('ol', 'lesson-dots');
  dots.setAttribute('aria-label', '수업 장면');
  const dotButtons = LESSON.map((s, i) => {
    const b = button(String(i + 1), () => go(lessonStart(i), true), 'lesson-dot');
    b.setAttribute('aria-label', i + 1 + '. ' + s.title);
    const li = el('li');
    li.append(b);
    dots.append(li);
    return b;
  });
  const top = el('header', 'lesson-top');
  const heading = el('div', 'lesson-heading');
  heading.append(count, title);
  top.append(heading, dots);
  const drawing = el('div', 'lesson-drawing');
  const board = el('figure', 'board lesson-board');
  const boardSay = el('p', 'lesson-say board-eq');
  board.append(drawing, boardSay);
  const card = el('section', 'lesson-card');
  card.setAttribute('aria-live', 'polite');
  const grid = el('div', 'lesson-grid');
  grid.append(board, card);
  root.replaceChildren(top, grid);

  const scene = () => LESSON[state.scene];
  const beat = () => scene().beats[state.beat];

  function stopScenes() {
    for (const s of scenes) s.stop();
    scenes = [];
  }
  function figureSvg(f) {
    const dark = ctx.dark();
    if (f.view === 'grid') return gridSquares(f.a, f.b, { dark });
    return squares(f.a, f.b, f.view === 'angle' ? f.degrees : 90, { dark });
  }
  // 그림 자리: 질문 중에는 답이 보이지 않는 그림, 확인 뒤에는 after 그림
  function drawBoard() {
    stopScenes();
    const s = scene(),
      b = beat();
    board.classList.toggle('lesson-pair', s.kind === 'compare');
    if (s.kind === 'proof') {
      const record = ctx.byId.get(s.id);
      const done = state.phase === 'done';
      const c = sceneController(drawing, record, b.step, {
        reduce: ctx.reduce() || done,
        dark: ctx.dark(),
        onDone: () => {
          if (state.phase !== 'playing') return;
          state = lessonDone(state);
          renderCard();
        },
      });
      scenes.push(c);
      if (done) c.play();
      return;
    }
    if (s.kind === 'compare') {
      // 두 증명의 마지막 모습을 나란히
      const parts = s.ids.map((id) => {
        const half = el('div', 'lesson-half');
        const record = ctx.byId.get(id);
        const c = sceneController(half, record, 2, { reduce: true, dark: ctx.dark() });
        c.play();
        scenes.push(c);
        // 질문 중에는 '넓이 그대로' 표시가 답을 알려 주므로 지우고, 확인 뒤에만 보인다
        if (state.phase !== 'done') half.querySelectorAll('.scene-note').forEach((n) => n.remove());
        const wrap = el('figure', 'lesson-pair-item');
        wrap.append(half, el('figcaption', '', id === 'G253' ? '구고도' : '유클리드'));
        return wrap;
      });
      drawing.replaceChildren(...parts);
      return;
    }
    if (s.kind === 'quiz') {
      drawing.replaceChildren(el('p', 'lesson-big', '퀴즈 ' + (state.beat + 1) + ' / ' + s.beats.length));
      return;
    }
    const f = state.phase === 'done' && b.after ? b.after : b.figure;
    drawing.replaceChildren(f ? figureSvg(f) : el('p', 'lesson-big', s.title));
  }
  function renderCard() {
    const s = scene(),
      b = beat();
    const parts = [];
    if (b.q) {
      const guess = { phase: PHASE[state.phase], pick: state.pick, q: b.q };
      parts.push(
        ...predictCard(guess, {
          onPick: pick,
          onPlay: next,
          playLabel: b.play ? '재생해서 확인 ▶' : '확인하기',
        }),
      );
      if (s.kind === 'proof' && state.phase === 'done')
        parts.push(el('p', 'lesson-caption', sceneCaption(ctx.byId.get(s.id), b.step)));
    }
    if (b.say && !b.q) parts.push(el('p', 'lesson-text', b.say));
    if (b.example) {
      const ex = el('div', 'lesson-example');
      ex.append(el('p', 'predict-label', '예시 문장'), el('p', '', b.example));
      parts.push(ex);
    }
    card.replaceChildren(...parts);
    // 넓이로 보기처럼 숫자가 있는 단계는 그림 아래에도 크게
    boardSay.textContent = s.kind === 'figure' && b.say ? b.say.split('. ')[0] : '';
    boardSay.hidden = !boardSay.textContent;
    if (state.phase === 'done') card.querySelector('#predict-result')?.scrollIntoView?.({ block: 'nearest' });
  }
  function renderTop() {
    const s = scene();
    count.textContent = state.scene + 1 + ' / ' + LESSON.length + ' · 약 ' + s.minutes + '분';
    title.textContent = s.title;
    dotButtons.forEach((b, i) => {
      b.setAttribute('aria-current', i === state.scene ? 'step' : 'false');
      b.classList.toggle('is-past', i < state.scene);
    });
    document.title = '오늘 수업: ' + s.title + ' | 피타고라스 정리 탐구실';
    replaceViewHash('#lesson?s=' + (state.scene + 1));
  }
  // focus: 진행 점을 눌렀을 때처럼 초점을 제목으로 옮겨야 할 때(점에 남으면 Space 가 그 점을 다시 누름)
  function go(next, focus = false) {
    const moved = next.scene !== state.scene;
    state = next;
    renderTop();
    drawBoard();
    renderCard();
    if (moved || focus) title.focus({ preventScroll: true });
  }
  function next() {
    const r = lessonNext(state);
    if (r.action === 'wait' || r.action === 'end') return;
    if (r.action === 'play') {
      state = r.state;
      renderCard();
      scenes[0]?.play();
      return;
    }
    if (r.action === 'reveal') {
      state = r.state;
      drawBoard();
      renderCard();
      return;
    }
    go(r.state);
  }
  function pick(i) {
    state = lessonPick(state, i);
    renderCard();
    card.querySelectorAll('.predict-choice')[i]?.focus({ preventScroll: true });
  }
  // 1·2·3: 질문 중에만, 대화상자가 열려 있으면 무시
  function onKey(event) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.defaultPrevented) return;
    if (state.phase !== 'ask' || document.querySelector('dialog[open]')) return;
    const i = choiceKey(event.key, event.target);
    if (i === null) return;
    event.preventDefault();
    pick(i);
  }
  function close() {
    if (closed) return;
    closed = true;
    stopScenes();
    document.removeEventListener('keydown', onKey);
  }
  document.addEventListener('keydown', onKey);
  ctx.classMode.enter('lesson', {
    next,
    prev: () => go(lessonPrev(state)),
    // 배경을 바꾸면 그림을 새 색으로. 재생 중이었으면 그 질문을 처음부터
    theme: () => {
      if (state.phase === 'playing') state = { ...state, phase: 'ask', pick: null };
      drawBoard();
      renderCard();
    },
    // Esc·나가기로 스스로 나갈 때만 첫 화면으로(다른 화면으로 옮겨 가는 중이면 그대로)
    exit: () => {
      const self = !closed;
      close();
      if (self && location.hash.startsWith('#lesson')) location.hash = 'lab';
    },
  });
  go(state);
  return () => {
    close();
    ctx.classMode.exit();
  };
}
