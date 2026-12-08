// 응용 실험실: 직각인지 판별 · 피타고라스 수 · 두 점 사이 거리
import { classify, hypotenuse, pointDistance, rootText } from './apply-math.js';
import { APPLY, DEFAULTS } from './apply-plan.js';
import { squares, svgElement } from './diagram.js';
import { button, el, replaceViewHash } from './elements.js';
import { gridSquares } from './hero-views.js';
import { boardColors } from './palette.js';
import { predictCard } from './predict-card.js';
import { choiceKey } from './predict.js';

const KIND = { right: '직각삼각형', acute: '예각삼각형', obtuse: '둔각삼각형' };
const fmt = (x) => (Number.isInteger(x) ? String(x) : String(Number(x.toFixed(2))));
const clamp6 = (v) => Math.max(-6, Math.min(6, Math.round(v)));

// ctx = { classMode, dark() }
export function applyRoom(root, ctx, tabKey) {
  let tab = Math.max(
    0,
    APPLY.findIndex((t) => t.key === tabKey),
  );
  // 값: 탭마다 따로 기억(탭을 오가도 유지, 새로 고치면 처음부터)
  const values = {
    converse: [...DEFAULTS.converse],
    triples: [...DEFAULTS.triples],
    distance: DEFAULTS.distance.map((p) => [...p]),
  };
  const found = new Map(); // 기본형 → 찾은 짝들
  let qi = 0,
    guess = null;

  const top = el('div', 'room-heading');
  const title = el('h1', '', '응용 실험실');
  title.id = 'work-title';
  title.tabIndex = -1;
  const classButton = button('수업 모드', () => enterClass(), 'solid class-enter');
  top.append(title, classButton);
  const intro = el('p', 'work-intro');
  const tabs = el('nav', 'apply-tabs');
  tabs.setAttribute('aria-label', '응용 실험');
  const tabButtons = APPLY.map((t, i) => {
    const b = button(t.title, () => setTab(i), 'outline');
    tabs.append(b);
    return b;
  });
  const drawing = el('div', 'apply-drawing');
  const eq = el('p', 'apply-eq board-eq');
  const board = el('figure', 'board apply-board');
  board.append(drawing, eq);
  const controls = el('div', 'apply-controls');
  const result = el('p', 'apply-result');
  result.setAttribute('aria-live', 'polite');
  const extra = el('div', 'apply-extra');
  const card = el('section', 'predict-card apply-card');
  card.setAttribute('aria-label', '예측 문제');
  const panel = el('section', 'apply-panel');
  panel.append(controls, result, extra, card);
  const grid = el('div', 'apply-grid');
  grid.append(board, panel);
  root.replaceChildren(top, intro, tabs, grid);

  const key = () => APPLY[tab].key;
  const dark = () => ctx.dark();

  // ── 직각인지 판별 ──
  function converseControls() {
    const row = el('div', 'apply-inputs');
    values.converse.forEach((v, i) => {
      const label = el('label', '', '변 ' + (i + 1) + ' ');
      const input = el('input');
      Object.assign(input, { type: 'number', min: 0.5, max: 20, step: 0.5, value: v });
      input.addEventListener('input', () => {
        const n = Number(input.value);
        if (input.value !== '' && Number.isFinite(n) && n > 0) {
          values.converse[i] = Math.min(20, n);
          drawConverse();
        }
      });
      // 입력을 마치면 실제로 쓰인 값(20 넘음은 20, 0·음수·빈칸은 이전 값)을 칸에 다시 적는다
      input.addEventListener('change', () => {
        input.value = values.converse[i];
      });
      label.append(input);
      row.append(label);
    });
    const presets = el('div', 'apply-presets');
    for (const set of [
      [3, 4, 5],
      [4, 5, 6],
      [6, 8, 10],
      [1, 2, 5],
    ])
      presets.append(button(set.join(' · '), () => setValues(set), 'outline'));
    controls.replaceChildren(row, presets);
  }
  function drawConverse() {
    const r = classify(...values.converse);
    if (!r.ok) {
      drawing.replaceChildren(el('p', 'apply-big', '삼각형이 되지 않아요'));
      eq.textContent = fmt(r.a) + ' + ' + fmt(r.b) + ' = ' + fmt(r.a + r.b) + (r.a + r.b === r.c ? ' = ' : ' < ') + fmt(r.c);
      result.textContent =
        '짧은 두 변의 합이 가장 긴 변보다 길어야 삼각형이 됩니다. 지금은 두 변의 합(' +
        fmt(r.a) + ' + ' + fmt(r.b) + ')이 가장 긴 변(' + fmt(r.c) + ')보다 길지 않습니다.';
      return;
    }
    drawing.replaceChildren(squares(r.a, r.b, r.degrees, { dark: dark() }));
    const sign = r.kind === 'right' ? '=' : r.kind === 'acute' ? '>' : '<';
    eq.textContent =
      fmt(r.a) + '² + ' + fmt(r.b) + '² = ' + fmt(r.sum) + '  ' + sign + '  ' + fmt(r.cSq) + ' = ' + fmt(r.c) + '²';
    result.textContent =
      (r.kind === 'right' ? '두 값이 같아요. ' : r.kind === 'acute' ? 'a² + b² 쪽이 더 커요. ' : 'c² 쪽이 더 커요. ') +
      KIND[r.kind] +
      '입니다. 가장 긴 변 ' + fmt(r.c) + '의 맞은편 각은 ' +
      (r.kind === 'right' ? '90°' : '약 ' + r.degrees.toFixed(1) + '°') + '입니다.';
  }

  // ── 피타고라스 수 ──
  const cells = [];
  function triplesControls() {
    const table = el('div', 'apply-lattice');
    table.setAttribute('role', 'group');
    table.setAttribute('aria-label', '두 직각변 고르기: 가로가 a, 세로가 b');
    cells.length = 0;
    table.append(el('span', 'corner', 'b＼a'));
    for (let a = 1; a <= 15; a++) table.append(el('span', 'axis', String(a)));
    for (let b = 1; b <= 15; b++) {
      table.append(el('span', 'axis', String(b)));
      for (let a = 1; a <= 15; a++) {
        const c = button('', () => setValues([a, b]), 'cell');
        c.setAttribute('aria-label', 'a ' + a + ', b ' + b);
        c.dataset.a = a;
        c.dataset.b = b;
        cells.push(c);
        table.append(c);
      }
    }
    controls.replaceChildren(table);
  }
  function drawTriples() {
    const [a, b] = values.triples;
    const h = hypotenuse(a, b);
    if (h.whole) {
      const id = h.base.join('·');
      if (!found.has(id)) found.set(id, new Set());
      found.get(id).add(h.times);
    }
    const hide = hiddenPair();
    const isHidden = (x, y) => hide && ((x === hide[0] && y === hide[1]) || (x === hide[1] && y === hide[0]));
    for (const c of cells) {
      const ca = Number(c.dataset.a),
        cb = Number(c.dataset.b);
      const seen =
        !isHidden(ca, cb) &&
        [...found.entries()].some(([id, times]) => {
          const [p, q] = id.split('·').map(Number);
          return [...times].some((k) => (ca === p * k && cb === q * k) || (ca === q * k && cb === p * k));
        });
      c.classList.toggle('is-whole', seen);
      c.setAttribute('aria-pressed', String(ca === a && cb === b));
      c.textContent = seen ? String(hypotenuse(ca, cb).c) : '';
    }
    drawing.replaceChildren(gridSquares(a, b, { dark: dark() }));
    eq.textContent = a + '² + ' + b + '² = ' + (a * a) + ' + ' + (b * b) + ' = ' + h.sq + (h.whole ? ' = ' + h.c + '²' : '');
    result.textContent = h.whole
      ? '빗변은 정수 ' + h.c + '입니다. ' + (h.times > 1 ? h.base.join('·') + '의 ' + h.times + '배입니다.' : '새로운 기본형입니다.')
      : '빗변은 ' + rootText(h.sq) + '입니다. 정수가 아닙니다.';
    const list = el('ul', 'apply-found');
    for (const [id, times] of found) {
      const [p, q, r] = id.split('·').map(Number);
      const more = [...times]
        .filter((k) => k > 1 && !isHidden(p * k, q * k))
        .sort((x, y) => x - y)
        .map((k) => [p * k, q * k, r * k].join('·') + '(' + k + '배)');
      list.append(el('li', '', id + (more.length ? ' → ' + more.join(', ') : '')));
    }
    extra.replaceChildren(el('p', 'predict-label', '찾은 피타고라스 수 ' + found.size + '종'), list);
    if (!found.size) list.append(el('li', 'muted', '아직 없어요. 칸을 눌러 찾아보세요.'));
  }

  // ── 두 점 사이 거리 ──
  let plane = null,
    layer = null,
    handles = [];
  const S = 26,
    O = 6 * S + 34; // 한 칸 26, 원점 위치(가장자리 점 이름이 잘리지 않게 여백 34)
  const toSvg = ([x, y]) => [O + x * S, O - y * S];
  function distanceControls() {
    const row = el('div', 'apply-inputs');
    ['P', 'Q'].forEach((name, k) => {
      ['x', 'y'].forEach((axis, j) => {
        const label = el('label', '', name + ' ' + axis + ' ');
        const input = el('input');
        Object.assign(input, { type: 'number', min: -6, max: 6, step: 1, value: values.distance[k][j] });
        input.dataset.k = k;
        input.dataset.j = j;
        input.addEventListener('input', () => {
          const n = Number(input.value);
          if (input.value !== '' && Number.isFinite(n)) {
            values.distance[k][j] = clamp6(n);
            drawDistance(false);
          }
        });
        // 입력을 마치면 실제로 쓰인 값(−6~6 정수)을 칸에 다시 적는다
        input.addEventListener('change', () => {
          input.value = values.distance[k][j];
        });
        label.append(input);
        row.append(label);
      });
    });
    controls.replaceChildren(row, el('p', 'apply-hint', '그림에서 두 점을 끌어도 됩니다.'));
    plane = null;
  }
  function buildPlane() {
    const C = boardColors(dark());
    const size = O * 2;
    plane = svgElement('svg', { viewBox: '0 0 ' + size + ' ' + size, role: 'img', 'aria-label': '좌표평면 위의 두 점', class: 'apply-plane' });
    for (let i = -6; i <= 6; i++) {
      const [x0] = toSvg([i, 0]),
        [, y0] = toSvg([0, i]);
      const axis = i === 0;
      plane.append(
        svgElement('line', { x1: x0, y1: O - 6 * S, x2: x0, y2: O + 6 * S, stroke: C.ink.frame, 'stroke-opacity': axis ? 0.9 : 0.18, 'stroke-width': axis ? 1.6 : 1 }),
        svgElement('line', { x1: O - 6 * S, y1: y0, x2: O + 6 * S, y2: y0, stroke: C.ink.frame, 'stroke-opacity': axis ? 0.9 : 0.18, 'stroke-width': axis ? 1.6 : 1 }),
      );
      if (i && i % 2 === 0)
        plane.append(
          svgElement('text', { x: x0, y: O + 16, 'text-anchor': 'middle', 'font-size': 11, fill: C.ink.frame }, String(i)),
          svgElement('text', { x: O - 10, y: y0 + 4, 'text-anchor': 'end', 'font-size': 11, fill: C.ink.frame }, String(i)),
        );
    }
    layer = svgElement('g');
    plane.append(layer);
    handles = [0, 1].flatMap((k) => {
      // 보이는 점(반지름 11)과 손가락으로 잡기 쉬운 투명한 큰 원(반지름 26)
      const dot = svgElement('circle', { r: 11, fill: C.ink.label, stroke: C.ink.halo, 'stroke-width': 3, 'pointer-events': 'none' });
      const h = svgElement('circle', { r: 26, fill: 'transparent', class: 'apply-handle' });
      dot.dataset.k = k;
      h.dataset.k = k;
      h.addEventListener('pointerdown', (e) => {
        if (!e.isPrimary) return;
        e.preventDefault();
        h.setPointerCapture(e.pointerId);
        const move = (ev) => {
          const m = plane.getScreenCTM();
          if (!m) return;
          const pt = plane.createSVGPoint();
          pt.x = ev.clientX;
          pt.y = ev.clientY;
          const p = pt.matrixTransform(m.inverse());
          const next = [clamp6((p.x - O) / S), clamp6((O - p.y) / S)];
          if (next[0] === values.distance[k][0] && next[1] === values.distance[k][1]) return;
          values.distance[k] = next;
          drawDistance(true);
        };
        const up = () => {
          h.removeEventListener('pointermove', move);
          h.removeEventListener('pointerup', up);
          h.removeEventListener('pointercancel', up);
          h.removeEventListener('lostpointercapture', up);
        };
        h.addEventListener('pointermove', move);
        h.addEventListener('pointerup', up);
        h.addEventListener('pointercancel', up);
        h.addEventListener('lostpointercapture', up);
      });
      plane.append(dot, h);
      return [dot, h];
    });
    drawing.replaceChildren(plane);
  }
  function drawDistance(syncInputs = true) {
    if (!plane || !plane.isConnected) buildPlane();
    const C = boardColors(dark());
    const [P, Q] = values.distance;
    const R = [Q[0], P[1]]; // 직각이 생기는 점
    const [p, q, r] = [P, Q, R].map(toSvg);
    const d = pointDistance(P, Q);
    const parts = [];
    if (d.dx && d.dy) parts.push(svgElement('polygon', { points: [p, r, q].map((v) => v.join(' ')).join(' '), fill: C.tri, 'fill-opacity': 0.25 }));
    const seg = (from, to, color, text, at) => {
      parts.push(svgElement('line', { x1: from[0], y1: from[1], x2: to[0], y2: to[1], stroke: color, 'stroke-width': 4, 'stroke-linecap': 'round' }));
      if (text)
        parts.push(
          svgElement('text', { x: at[0], y: at[1], 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, fill: color, stroke: C.ink.halo, 'stroke-width': 4, 'paint-order': 'stroke' }, text),
        );
    };
    if (d.dx) seg(p, r, C.a.edge, '가로 ' + d.dx, [(p[0] + r[0]) / 2, p[1] + (Q[1] >= P[1] ? 20 : -10)]);
    if (d.dy) seg(r, q, C.b.edge, '세로 ' + d.dy, [r[0] + (Q[0] >= P[0] ? 34 : -34), (r[1] + q[1]) / 2]);
    if (d.sq) seg(p, q, C.c.edge, '', null);
    [
      ['P', P, p],
      ['Q', Q, q],
    ].forEach(([n, v, at]) =>
      parts.push(
        svgElement('text', { x: at[0], y: at[1] - 16, 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 700, fill: C.ink.label, stroke: C.ink.halo, 'stroke-width': 4, 'paint-order': 'stroke' }, n + '(' + v[0] + ', ' + v[1] + ')'),
      ),
    );
    layer.replaceChildren(...parts);
    handles.forEach((h) => {
      const [x, y] = toSvg(values.distance[h.dataset.k]);
      h.setAttribute('cx', x);
      h.setAttribute('cy', y);
    });
    eq.textContent = '거리 = ' + d.text;
    result.textContent = d.sq
      ? '가로 차(' + d.dx + ')와 세로 차(' + d.dy + ')를 두 직각변으로 하는 직각삼각형의 빗변이 두 점 사이의 거리입니다.'
      : '두 점이 같아요. 거리는 0입니다.';
    if (syncInputs)
      controls.querySelectorAll('input').forEach((input) => {
        input.value = values.distance[input.dataset.k][input.dataset.j];
      });
  }

  // ── 공통 ──
  const draw = () => (key() === 'converse' ? drawConverse() : key() === 'triples' ? drawTriples() : drawDistance());
  function setValues(set) {
    if (key() === 'distance') values.distance = set.map((p) => [...p]);
    else values[key()] = [...set];
    if (key() === 'converse') converseControls();
    if (key() === 'distance') distanceControls();
    draw();
  }
  function renderCard() {
    const t = APPLY[tab];
    const nav = el('p', 'apply-qnav', '예측 문제 ' + (qi + 1) + ' / ' + t.questions.length);
    const parts = predictCard(guess, { onPick: pick, onPlay: reveal, playLabel: '확인하기' });
    if (guess.phase === 'done') parts.push(button(nextLabel(), () => next(), 'outline apply-next'));
    card.replaceChildren(nav, ...parts);
  }
  const nextLabel = () =>
    qi < APPLY[tab].questions.length - 1 ? '다음 문제 →' : tab < APPLY.length - 1 ? '다음 실험: ' + APPLY[tab + 1].title + ' →' : '처음 문제로';
  // 질문을 열 때마다 그림을 처음 값으로 되돌린다(앞 문제·다른 탭에서 남은 값이 답을 미리 보여 주지 않게)
  function ask(n) {
    qi = n;
    guess = { phase: 'ask', pick: null, q: APPLY[tab].questions[qi].q };
    setValues(DEFAULTS[key()]);
    renderCard();
  }
  // 질문 중인 피타고라스 수 문제의 짝(격자·찾은 목록에서 가린다)
  const hiddenPair = () => (key() === 'triples' && guess?.phase === 'ask' ? APPLY[tab].questions[qi].set : null);
  function pick(i) {
    if (guess.phase !== 'ask') return;
    guess = { ...guess, pick: i };
    renderCard();
    card.querySelectorAll('.predict-choice')[i]?.focus({ preventScroll: true });
  }
  function reveal() {
    if (guess.phase !== 'ask') return;
    guess = { ...guess, phase: 'done' };
    setValues(APPLY[tab].questions[qi].set);
    renderCard();
    card.querySelector('#predict-result')?.scrollIntoView?.({ block: 'nearest' });
  }
  // → / 다음: 질문이면 확인, 확인 뒤에는 다음 문제 → 다음 탭
  function next() {
    if (guess.phase === 'ask') return reveal();
    if (qi < APPLY[tab].questions.length - 1) return ask(qi + 1);
    if (tab < APPLY.length - 1) return setTab(tab + 1);
    setTab(0);
  }
  function prev() {
    if (qi > 0) return ask(qi - 1);
    if (tab > 0) {
      setTab(tab - 1);
      ask(APPLY[tab].questions.length - 1);
    }
  }
  function setTab(i) {
    tab = i;
    const t = APPLY[tab];
    intro.textContent = t.intro;
    tabButtons.forEach((b, k) => b.setAttribute('aria-pressed', String(k === tab)));
    root.dataset.applyTab = t.key;
    extra.replaceChildren();
    if (t.key === 'triples') triplesControls();
    ask(0);
    replaceViewHash('#apply?tab=' + t.key);
  }
  function onKey(event) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.defaultPrevented) return;
    if (guess?.phase !== 'ask' || document.querySelector('dialog[open]')) return;
    const i = choiceKey(event.key, event.target);
    if (i === null) return;
    event.preventDefault();
    pick(i);
  }
  function enterClass() {
    ctx.classMode.enter('apply', {
      next,
      prev,
      theme: () => {
        plane = null;
        draw();
      },
      exit: () => {
        plane = null;
        if (root.isConnected) {
          draw();
          classButton.focus({ preventScroll: true });
        }
      },
    });
    plane = null;
    draw();
  }
  document.addEventListener('keydown', onKey);
  setTab(tab);
  return () => {
    document.removeEventListener('keydown', onKey);
  };
}
