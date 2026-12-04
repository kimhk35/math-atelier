import { button, el, groupText, link, address } from './elements.js';
import {
  PUZZLES,
  puzzleId,
  TURN_STEP,
  alignmentHint,
  boardLayout,
  inside,
  makePuzzle,
  middle,
  pose,
  validPlacements,
  verdict,
} from './puzzle-math.js';
export { puzzleId };
const colors = [
  '#f0ba75',
  '#74c9b7',
  '#a4b8ec',
  '#e19ab1',
  '#d0cf83',
  '#bba3db',
  '#64bed9',
  '#ecab94',
  '#abd192',
  '#e6ce83',
];
const svgNS = 'http://www.w3.org/2000/svg';
function svgEl(name, attrs = {}, text) {
  const v = document.createElementNS(svgNS, name);
  for (const [k, val] of Object.entries(attrs)) v.setAttribute(k, val);
  if (text !== undefined) v.textContent = text;
  return v;
}
const coords = (points) => points.map((p) => p.join(',')).join(' ');
const route = (id, mode) => '#puzzle/' + id + (mode === 'turn' ? '?mode=turn' : '');
function readProgress(key) {
  try {
    return JSON.parse(localStorage.getItem(key) || '[]');
  } catch {
    return [];
  }
}
function writeProgress(key, placed) {
  try {
    localStorage.setItem(key, JSON.stringify([...placed]));
    return true;
  } catch {
    return false;
  }
}
function selectControl(title) {
  const wrap = el('label', 'field', title);
  const select = el('select');
  wrap.append(select);
  return { wrap, select };
}
function option(select, value, text) {
  const op = el('option', '', text);
  op.value = value;
  select.append(op);
}
export function puzzleThumbnail(pieces) {
  const svg = svgEl('svg', { viewBox: '0 0 104 76', 'aria-hidden': 'true' });
  const model = makePuzzle(pieces);
  const points = model.slots.flatMap((s) => s.points);
  const minX = Math.min(...points.map((p) => p[0])),
    maxX = Math.max(...points.map((p) => p[0]));
  const minY = Math.min(...points.map((p) => p[1])),
    maxY = Math.max(...points.map((p) => p[1]));
  const scale = 58 / Math.max(maxX - minX, maxY - minY);
  model.slots.forEach((s, i) => {
    const p = s.points.map(([x, y]) => [20 + (x - minX) * scale, 9 + (y - minY) * scale]);
    svg.append(
      svgEl('polygon', {
        points: coords(p),
        fill: colors[i % colors.length],
        stroke: '#173b43',
        'stroke-width': 1.5,
      }),
    );
  });
  return svg;
}
export function puzzleRoom(root, byId, id, mode) {
  const record = byId.get(id);
  const model = makePuzzle(record.drawing.pieces);
  const key = 'atelier-pythagoras-puzzle-v1:' + id + ':' + mode;
  let placed = validPlacements(model, readProgress(key));
  let selected = '',
    hint = false,
    drag = null,
    layout;
  const positions = new Map(),
    angles = new Map(),
    undo = [];
  const state = (label) => angles.get(label) || { angle: 0, flip: false };
  const title = el('h1', '', '조각 퍼즐');
  title.id = 'work-title';
  title.tabIndex = -1;
  const top = el('div', 'room-heading');
  top.append(title, link(address(id), '이 증명 읽기', 'text-link'));
  const intro = el(
    'p',
    'work-intro',
    '두 직각변의 정사각형에서 조각을 골라 빗변 정사각형을 채워 보세요. 조각을 끌거나 조각과 빈 자리를 차례로 누를 수 있습니다.',
  );
  const choices = el('div', 'puzzle-choices');
  const activity = selectControl('원전 분할 선택');
  for (const k of PUZZLES) {
    const r = byId.get(k);
    const source = k === 'G7' ? '기하 6번과 7번' : groupText(r);
    option(activity.select, k, source + ' / ' + r.drawing.pieces.length + '조각 / ' + r.title);
  }
  activity.select.value = id;
  activity.select.onchange = () => {
    location.hash = route(activity.select.value, mode);
  };
  const modes = el('div', 'mode-links');
  modes.setAttribute('aria-label', '퍼즐 난이도');
  modes.setAttribute('role', 'group');
  for (const [value, text] of [
    ['place', '자리 찾기'],
    ['turn', '돌리고 뒤집기'],
  ]) {
    const a = link(route(id, value), text);
    if (value === mode) a.setAttribute('aria-current', 'true');
    modes.append(a);
  }
  choices.append(activity.wrap, modes);
  const board = el('figure', 'board puzzle-board');
  const cap = el('figcaption');
  cap.append(el('b', '', record.title), el('span', '', groupText(record)));
  const svg = svgEl('svg', {
    class: 'puzzle-svg',
    role: 'img',
    'aria-label':
      '두 직각변 위의 정사각형 조각과 빗변 위의 정사각형. 아래 선택 상자나 터치로 조각을 놓을 수 있습니다.',
  });
  board.append(cap, svg);
  const panel = el('aside', 'puzzle-tools');
  const count = el('b', 'piece-count'),
    filled = el('output', 'area-value');
  const meter = el('progress');
  meter.max = 100;
  meter.setAttribute('aria-label', '채운 넓이');
  const stat = el('div', 'area-stats');
  stat.append(count, filled, meter);
  const help = el(
    'p',
    'puzzle-help',
    mode === 'turn'
      ? '조각의 방향도 맞춰 보세요. 회전 버튼을 누르면 한 번에 15°씩 돌아갑니다.'
      : '조각의 모양과 크기로 자리를 찾으세요. 알맞은 자리에 놓으면 방향이 맞춰집니다.',
  );
  const partPick = selectControl('옮길 조각'),
    slotPick = selectControl('빈 자리');
  const fields = el('div', 'puzzle-fields');
  fields.append(partPick.wrap, slotPick.wrap);
  const turns = el('div', 'turn-tools');
  const turnButtons = [
    button('왼쪽 15°', () => turn(-1), 'outline'),
    button('오른쪽 15°', () => turn(1), 'outline'),
    button(
      '뒤집기',
      () => {
        if (selected) {
          const s = state(selected);
          angles.set(selected, { angle: s.angle, flip: !s.flip });
          announce('조각을 뒤집었습니다.');
          draw();
        }
      },
      'outline',
    ),
  ];
  turns.append(...turnButtons);
  turns.hidden = mode !== 'turn';
  const place = button('이 자리에 놓기', () => attempt(slotPick.select.value), 'solid');
  const hintBtn = button(
    '단서 보기',
    () => {
      if (!selected) choose(model.parts.find((p) => !placed.has(p.label))?.label || '');
      hint = !hint;
      hintBtn.setAttribute('aria-pressed', String(hint));
      if (hint && selected) {
        const choices = freeSlots().filter((s) => model.solutions.get(selected).get(s.key).length);
        announce(
          '모양과 크기가 맞는 자리 ' +
            choices.map((s) => s.name).join(' 또는 ') +
            '에 테두리를 표시했습니다.',
        );
      } else announce('단서를 닫았습니다.');
      draw();
    },
    'outline',
  );
  hintBtn.setAttribute('aria-pressed', 'false');
  const undoBtn = button(
    '되돌리기',
    () => {
      if (!undo.length) return;
      placed = new Map(undo.pop());
      positions.clear();
      angles.clear();
      selected = '';
      hint = false;
      save();
      announce('이전 배치로 돌아갔습니다.');
      refresh();
    },
    'outline',
  );
  const reset = button(
    '처음부터',
    () => {
      if (placed.size) undo.push([...placed]);
      placed.clear();
      positions.clear();
      angles.clear();
      selected = '';
      hint = false;
      save();
      announce('조각을 원래 두 정사각형으로 돌려놓았습니다.');
      refresh();
    },
    'outline',
  );
  const more = el('div', 'puzzle-secondary');
  more.append(hintBtn, undoBtn, reset);
  const msg = el('p', 'puzzle-message');
  msg.setAttribute('role', 'status');
  const scope = el('p', 'puzzle-scope');
  if (id === 'G7')
    scope.textContent =
      '두 직각변의 길이가 같은 특수 사례입니다. 원전 기하 6번과 7번은 같은 네 조각을 사용합니다.';
  else if (id === 'G27')
    scope.textContent =
      '원전의 작도 길이를 보완한 열 조각입니다. 보완 근거는 이 증명의 원전 설명에서 확인할 수 있습니다.';
  else scope.hidden = true;
  panel.append(stat, help, fields, turns, place, more, msg, scope);
  const layoutNode = el('div', 'puzzle-layout');
  layoutNode.append(board, panel);
  root.replaceChildren(top, intro, choices, layoutNode);

  function freeSlots() {
    const used = new Set(placed.values());
    return model.slots.filter((s) => !used.has(s.key));
  }
  function save() {
    return writeProgress(key, placed);
  }
  function announce(text) {
    msg.textContent = text;
  }
  function choose(label) {
    selected = label;
    hint = false;
    hintBtn.setAttribute('aria-pressed', 'false');
    partPick.select.value = label;
    updateButtons();
    draw();
  }
  function turn(direction) {
    if (!selected) return;
    const s = state(selected);
    angles.set(selected, { angle: s.angle + direction * TURN_STEP, flip: s.flip });
    announce(selected + '번 조각을 ' + (direction > 0 ? '오른쪽' : '왼쪽') + '으로 15° 돌렸습니다.');
    draw();
  }
  function updateButtons() {
    place.disabled = !selected || !slotPick.select.value;
    for (const b of turnButtons) b.disabled = !selected;
    hintBtn.disabled = placed.size === model.parts.length;
    undoBtn.disabled = !undo.length;
    reset.disabled = !placed.size && !positions.size && !angles.size;
  }
  function attempt(slotKey) {
    if (!selected) {
      announce('먼저 옮길 조각을 골라 주세요.');
      return;
    }
    if (!slotKey || !freeSlots().some((s) => s.key === slotKey)) return;
    const piece = selected,
      s = state(piece);
    const result = verdict(model, piece, slotKey, s.angle, s.flip, mode);
    if (result !== 'fit') {
      const feedback = {
        shape: '이 자리는 조각의 모양이나 크기가 다릅니다. 다른 자리를 살펴보세요.',
        rotate: '모양과 크기는 맞습니다. 조각을 조금 더 돌려 보세요.',
        flip: '모양과 크기는 맞습니다. 조각을 뒤집고 방향을 맞춰 보세요.',
      };
      positions.delete(piece);
      let detail = '';
      if (hint && result !== 'shape') {
        const next = alignmentHint(model.solutions.get(piece).get(slotKey), s.angle, s.flip);
        if (next.flip) detail += ' 먼저 뒤집기 버튼을 누르세요.';
        if (next.turns)
          detail +=
            ' ' +
            (next.turns > 0 ? '오른쪽' : '왼쪽') +
            ' 15° 버튼을 ' +
            Math.abs(next.turns) +
            '번 누르면 이 자리에 맞습니다.';
      }
      announce(feedback[result] + detail);
      draw();
      return;
    }
    undo.push([...placed]);
    placed.set(piece, slotKey);
    positions.delete(piece);
    angles.delete(piece);
    const persisted = save();
    selected = '';
    hint = false;
    let message = piece + '번 조각을 놓았습니다.';
    if (placed.size === model.parts.length)
      message =
        '완성했습니다. 두 정사각형의 조각이 빗변 정사각형을 빈틈없이 채웁니다. 조각의 모양과 넓이는 그대로입니다.';
    if (!persisted) message += ' 진행 상황은 이 탭에서 유지됩니다.';
    announce(message);
    refresh();
  }
  function refresh() {
    const prevTarget = slotPick.select.value;
    partPick.select.replaceChildren();
    option(partPick.select, '', '조각 선택');
    for (const p of model.parts)
      if (!placed.has(p.label)) option(partPick.select, p.label, p.label + '번 조각');
    partPick.select.value = selected;
    slotPick.select.replaceChildren();
    option(slotPick.select, '', '자리 선택');
    for (const s of freeSlots()) option(slotPick.select, s.key, s.name + ' 자리');
    if (freeSlots().some((s) => s.key === prevTarget)) slotPick.select.value = prevTarget;
    const cells = new Set(placed.values());
    const pct =
      (100 * model.slots.reduce((sum, s) => sum + (cells.has(s.key) ? s.area : 0), 0)) / model.totalArea;
    count.textContent = placed.size + ' / ' + model.parts.length + '조각';
    filled.textContent = '채운 넓이 ' + Number(pct.toFixed(1)) + '%';
    meter.value = pct;
    hintBtn.setAttribute('aria-pressed', String(hint));
    updateButtons();
    draw();
  }
  partPick.select.onchange = () => choose(partPick.select.value);
  slotPick.select.onchange = updateButtons;
  function draw() {
    if (!layout) return;
    updateButtons();
    const out = [];
    const { width, height, vertical, map, scale } = layout;
    svg.setAttribute('viewBox', '0 0 ' + width + ' ' + height);
    const headings = vertical
      ? [
          [16, 24],
          [16, 257],
        ]
      : [
          [24, 26],
          [406, 26],
        ];
    for (const [i, cap] of ['두 직각변의 정사각형', '빗변의 정사각형'].entries()) {
      out.push(svgEl('text', { x: headings[i][0], y: headings[i][1], class: 'board-label' }, cap));
    }
    out.push(svgEl('path', { d: vertical ? 'M16 230 H384' : 'M382 36 V325', class: 'tray-divider' }));
    const [a, h, b] = ['A', 'H', 'B'].map((k) => map(0, record.drawing.points[k]));
    out.push(svgEl('polygon', { points: coords([a, h, b]), class: 'right-triangle' }));
    const arms = [a, b].map((p) => {
      const distance = Math.hypot(p[0] - h[0], p[1] - h[1]);
      return p.map((v, i) => ((v - h[i]) / distance) * 9);
    });
    const marker = [arms[0], arms[0].map((v, i) => v + arms[1][i]), arms[1]].map((p) =>
      p.map((v, i) => v + h[i]),
    );
    out.push(svgEl('polyline', { points: coords(marker), class: 'right-angle-mark' }));
    for (const p of model.parts)
      out.push(svgEl('polygon', { points: coords(p.from.map((a) => map(0, a))), class: 'piece-ghost' }));
    const placedBySlot = new Map([...placed].map(([a, b]) => [b, a]));
    for (const s of model.slots) {
      const slot = svgEl('g', { 'data-slot': s.key });
      const piece = placedBySlot.get(s.key);
      const hinted = selected && hint && model.solutions.get(selected)?.get(s.key)?.length && !piece;
      const p = s.points.map((a) => map(1, a)),
        c = map(1, s.center);
      slot.append(
        svgEl('polygon', {
          points: coords(p),
          class: 'puzzle-slot' + (piece ? ' fitted' : '') + (hinted ? ' hinted' : ''),
          fill: piece ? colors[Number(piece) - 1] : '#284c55',
        }),
      );
      slot.append(
        svgEl('text', { x: c[0], y: c[1], class: piece ? 'piece-label' : 'slot-label' }, piece || s.name),
      );
      out.push(slot);
    }
    const parts = model.parts
      .filter((p) => !placed.has(p.label))
      .sort((a, b) => Number(a.label === selected) - Number(b.label === selected));
    for (const p of parts) {
      const c = positions.get(p.label) || map(0, middle(p.from));
      const s = state(p.label);
      const shape = pose(p.local, s.angle, s.flip).map(([x, y]) => [c[0] + x * scale, c[1] + y * scale]);
      const g = svgEl('g', {
        'data-piece': p.label,
        class: 'move-piece' + (p.label === selected ? ' chosen' : ''),
      });
      g.append(svgEl('polygon', { points: coords(shape), fill: colors[Number(p.label) - 1] }));
      g.append(svgEl('text', { x: c[0], y: c[1], class: 'piece-label' }, p.label));
      out.push(g);
    }
    svg.replaceChildren(...out);
  }
  function resize() {
    const vertical = board.clientWidth < 550;
    if (layout?.vertical === vertical) return;
    layout = boardLayout(model, vertical);
    positions.clear();
    drag = null;
    draw();
  }
  function point(e) {
    const p = svg.createSVGPoint();
    p.x = e.clientX;
    p.y = e.clientY;
    const matrix = svg.getScreenCTM();
    if (!matrix) return [0, 0];
    const q = p.matrixTransform(matrix.inverse());
    return [q.x, q.y];
  }
  function targetAt(p) {
    return freeSlots().find((s) =>
      inside(
        p,
        s.points.map((v) => layout.map(1, v)),
      ),
    );
  }
  svg.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || !e.isPrimary || drag) return;
    const target = e.target.closest('[data-piece],[data-slot]');
    if (!target) return;
    const label = target.getAttribute('data-piece');
    if (!label) {
      const key = target.getAttribute('data-slot');
      if (selected) attempt(key);
      else announce('먼저 옮길 조각을 골라 주세요.');
      return;
    }
    choose(label);
    const at = point(e),
      p = model.parts.find((x) => x.label === label);
    const c = positions.get(label) || layout.map(0, middle(p.from));
    drag = { pointer: e.pointerId, label, start: at, offset: [at[0] - c[0], at[1] - c[1]], moved: false };
    svg.setPointerCapture(e.pointerId);
  });
  svg.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.pointer) return;
    const at = point(e);
    if (!drag.moved && Math.hypot(at[0] - drag.start[0], at[1] - drag.start[1]) < 4) return;
    drag.moved = true;
    positions.set(drag.label, [
      Math.max(0, Math.min(layout.width, at[0] - drag.offset[0])),
      Math.max(0, Math.min(layout.height, at[1] - drag.offset[1])),
    ]);
    updateButtons();
    draw();
  });
  svg.addEventListener('pointerup', (e) => {
    if (!drag || e.pointerId !== drag.pointer) return;
    const d = drag;
    drag = null;
    if (svg.hasPointerCapture(e.pointerId)) svg.releasePointerCapture(e.pointerId);
    if (!d.moved) return;
    const slot = targetAt(positions.get(d.label)) || targetAt(point(e));
    if (slot) attempt(slot.key);
    else {
      positions.delete(d.label);
      announce('빈 자리 안에 놓아 보세요.');
      draw();
    }
  });
  svg.addEventListener('pointercancel', (e) => {
    if (!drag || e.pointerId !== drag.pointer) return;
    positions.delete(drag.label);
    drag = null;
    draw();
  });
  resize();
  refresh();
  if (placed.size)
    announce(
      placed.size === model.parts.length
        ? '완성한 퍼즐입니다. 처음부터 다시 맞출 수 있습니다.'
        : '지난번에 맞춘 조각부터 이어서 시작합니다.',
    );
  const observer = new ResizeObserver(resize);
  observer.observe(board);
  return () => observer.disconnect();
}
