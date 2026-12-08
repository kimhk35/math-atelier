import { button, copyUrl, replaceViewHash, el, groupText, idOf } from './elements.js';
import { activityHeader, activityLinks, sceneLabels } from './activity.js';
import { sceneCaption, sceneFormula, sceneIllustration, stageDrawing } from './stage-geometry.js';
import { formulaNode } from './formula.js';
import { recordRoles } from './roles.js';

const presets = [
  ['G33', '유클리드의 회전'],
  ['G253', '구고도 재배열'],
  ['G231', '가필드의 사다리꼴'],
  ['A1', '르장드르의 닮음'],
  ['A36', '바스카라의 두 넓이'],
  ['G16', '다섯 조각'],
  ['G9', '페리갈의 네 조각'],
  ['G37', '두 번 밀기'],
  ['G46', '레오나르도의 육각형'],
  ['A18', '접어서 같은 넓이'],
  // 4차 확장: 예측 질문이 붙은 증명 10개
  ['G7', '이등변 직각삼각형'],
  ['G12', '평행선 하나로 가르기'],
  ['G25', '둘과 셋으로 나누기'],
  ['G19', '여덟 삼각형'],
  ['G24', '네 부분씩 나누기'],
  ['G27', '두 내접 정사각형'],
  ['G56', '네 삼각형 빼기'],
  ['A82', '원과 접선'],
  ['G82', '파푸스의 평행사변형'],
  ['A66', '프톨레마이오스'],
];

export function scenePosition(position) {
  const value = Math.min(3, Math.max(0, Number.isFinite(position) ? position : 0));
  const index = Math.min(2, Math.floor(value));
  return { index, fraction: value - index };
}
export function stageAddress(id, position) {
  const { index, fraction } = scenePosition(position);
  const frame = Math.min(index === 2 ? 100 : 99, Math.round(fraction * 100));
  return '#stage/' + id + '?scene=' + (index + 1) + (frame ? '&frame=' + frame : '');
}
export function startPosition(params) {
  const n = Math.max(1, Math.min(3, parseInt(params.get('scene'), 10) || 1));
  return n - 1 + Math.min(n === 3 ? 100 : 99, Math.max(0, parseInt(params.get('frame'), 10) || 0)) / 100;
}

export function stageRoom(root, ctx, record, params) {
  const id = idOf(record);
  const labels = sceneLabels(record);
  const drawing = stageDrawing(record);
  const narrow = matchMedia('(max-width: 680px)');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let position = startPosition(params);
  let index = -1;
  let illustration;
  let playing = false;
  let speed = 1;
  let handle = 0;
  let previousTime = 0;
  let paintedTime = 0;
  let showWords = true;
  let expanded = false;
  let disposed = false;

  const header = activityHeader('stage', record, ctx.records, ctx.statuses, presets);
  const theatre = el('section', 'scene-theatre');
  theatre.setAttribute('aria-label', '장면 상영 및 재생 조절');
  const board = el('figure', 'scene-board');
  const cap = el('figcaption', 'scene-board-heading');
  cap.append(el('span', '', groupText(record)), el('h2', '', record.title));
  const frame = el('div', 'scene-art');
  const formula = el('div', 'scene-formula');
  board.append(cap, frame, formula);
  const side = el('section', 'scene-copy');
  const tabs = el('div', 'scene-tabs');
  tabs.setAttribute('role', 'group');
  tabs.setAttribute('aria-label', '상영할 장면');
  const sceneButtons = labels.map((label, n) => button(String(n + 1) + ' ' + label, () => seek(n)));
  tabs.append(...sceneButtons);
  const words = el('div', 'scene-words');
  words.setAttribute('aria-live', 'polite');
  words.setAttribute('aria-atomic', 'true');
  const sceneName = el('h3');
  const narration = el('p', 'scene-narration');
  const cue = el('p', 'scene-cue');
  const spoiler = button(
    '해설 가리기',
    () => {
      showWords = !showWords;
      syncText();
    },
    'outline',
  );
  function syncText() {
    const description = record.title + ' / ' + (showWords ? record.steps[index] : labels[index]);
    illustration.svg.setAttribute('aria-label', description);
    illustration.svg.querySelector('title').textContent = description;
    narration.hidden = !showWords;
    cue.hidden = !showWords || !cue.textContent;
    formula.hidden = !showWords || !formula.textContent;
    spoiler.setAttribute('aria-pressed', String(!showWords));
    spoiler.textContent = showWords ? '해설 가리기' : '해설 펼치기';
  }
  words.append(sceneName, narration, cue);
  side.append(tabs, words, spoiler);

  const controls = el('div', 'scene-controls');
  const scrub = el('input');
  scrub.type = 'range';
  scrub.min = '0';
  scrub.max = '300';
  scrub.step = '1';
  scrub.setAttribute('aria-label', '전체 상영 진행 위치');
  const prev = button('이전 장면', () => seek(Math.max(0, index - 1)), 'outline');
  const play = button('재생', togglePlayback, 'solid stage-play');
  const next = button('다음 장면', () => seek(Math.min(2, index + 1)), 'outline');
  const speedLabel = el('label', 'speed-control', '재생 속도');
  const speeds = el('select');
  for (const v of [0.75, 1, 1.5, 2]) {
    const op = el('option', '', v + '배');
    op.value = String(v);
    speeds.append(op);
  }
  speeds.value = '1';
  speeds.addEventListener('change', () => {
    speed = Number(speeds.value);
  });
  speedLabel.append(speeds);
  const expand = button('크게 상영', toggleExpanded, 'outline');
  const copy = button(
    '이 장면 주소 복사',
    (e) => copyUrl(e.currentTarget, new URL(stageAddress(id, position), location.href).href),
    'outline',
  );
  const player = el('div', 'scene-transport');
  player.append(prev, play, next, speedLabel);
  const tools = el('div', 'scene-tools');
  tools.append(expand, copy);
  const timeline = el('div', 'scene-timeline');
  const readout = el('output');
  timeline.append(readout, scrub);
  controls.append(timeline, player, tools);
  theatre.append(board, controls, side);
  root.replaceChildren(header, theatre, activityLinks(record, 'stage'));

  function draw() {
    const state = scenePosition(position);
    if (state.index !== index) {
      index = state.index;
      illustration = sceneIllustration(record, drawing, index, narrow.matches);
      frame.replaceChildren(illustration.svg);
      sceneName.textContent = String(index + 1) + '장면 / ' + labels[index];
      narration.textContent = record.steps[index];
      cue.textContent = sceneCaption(record, index);
      formula.replaceChildren(formulaNode(sceneFormula(record, index, drawing), recordRoles(record).find(Boolean)?.hypName));
      if (index === 2 && record.visualNote)
        formula.append(el('small', 'scene-formula-note', record.visualNote));
      sceneButtons.forEach((b, i) => b.setAttribute('aria-pressed', String(i === index)));
      prev.disabled = index === 0;
      next.disabled = index === 2;
      syncText();
    }
    illustration.update(reduce.matches && playing ? 1 : state.fraction);
    const hundred = Math.round(state.fraction * 100);
    scrub.value = String(Math.round(position * 100));
    readout.textContent = '장면 ' + (index + 1) + ' / 3';
    scrub.setAttribute('aria-valuetext', index + 1 + '장면 ' + hundred + '%');
    play.textContent = playing ? '일시정지' : position >= 3 ? '처음부터 재생' : '재생';
    play.setAttribute('aria-pressed', String(playing));
  }
  function updateUrl() {
    replaceViewHash(stageAddress(id, position));
  }
  function stop() {
    cancelAnimationFrame(handle);
    playing = false;
    handle = 0;
    previousTime = 0;
  }
  function seek(value) {
    stop();
    position = Math.max(0, Math.min(3, value));
    draw();
    updateUrl();
  }
  function tick(now) {
    if (!playing || disposed) return;
    const elapsed = previousTime ? Math.max(0, now - previousTime) : 0;
    previousTime = now;
    const duration = Math.max(7500, Math.min(21000, record.steps[index].length * 130));
    position = Math.min(3, position + (elapsed * speed) / duration);
    if (position >= 3) {
      stop();
      draw();
      updateUrl();
      return;
    }
    if (Math.floor(position) !== index || now - paintedTime >= (reduce.matches ? 230 : 42)) {
      draw();
      paintedTime = now;
    }
    handle = requestAnimationFrame(tick);
  }
  function togglePlayback() {
    if (playing) {
      stop();
      draw();
      updateUrl();
      return;
    }
    if (position >= 3) position = 0;
    playing = true;
    draw();
    handle = requestAnimationFrame(tick);
  }
  scrub.addEventListener('input', () => seek(Number(scrub.value) / 100));

  function setExpanded(value) {
    expanded = value;
    theatre.classList.toggle('scene-expanded', value);
    document.body.classList.toggle('scene-locked', value);
    expand.setAttribute('aria-pressed', String(value));
    expand.textContent = value ? '상영 화면 줄이기' : '크게 상영';
  }
  async function toggleExpanded() {
    if (expanded) {
      if (document.fullscreenElement === theatre) await document.exitFullscreen().catch(() => {});
      setExpanded(false);
    } else {
      setExpanded(true);
      if (theatre.requestFullscreen) await theatre.requestFullscreen().catch(() => {});
    }
  }
  function fullChanged() {
    if (!document.fullscreenElement) setExpanded(false);
  }
  function onKey(event) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.defaultPrevented) return;
    if (event.key === 'Escape' && expanded) {
      setExpanded(false);
      expand.focus();
      return;
    }
    if (event.key === 'Tab' && expanded) {
      const items = Array.from(theatre.querySelectorAll('button:not(:disabled), input, select')).filter(
        (n) => n.offsetWidth,
      );
      const first = items[0],
        last = items.at(-1);
      if ((event.shiftKey && event.target === first) || (!event.shiftKey && event.target === last)) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
        return;
      }
    }
    if (event.target?.closest('input, select, textarea, [contenteditable=true], summary')) return;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      seek(Math.max(0, Math.min(2, index + (event.key === 'ArrowLeft' ? -1 : 1))));
    } else if (event.code === 'Space' && !event.target?.closest('a, button')) {
      event.preventDefault();
      togglePlayback();
    }
  }
  function visibility() {
    if (document.hidden && playing) {
      stop();
      draw();
      updateUrl();
    }
  }
  function resizeDrawing() {
    index = -1;
    draw();
  }
  narrow.addEventListener('change', resizeDrawing);
  document.addEventListener('keydown', onKey);
  document.addEventListener('fullscreenchange', fullChanged);
  document.addEventListener('visibilitychange', visibility);
  setExpanded(false);
  draw();
  return () => {
    disposed = true;
    stop();
    narrow.removeEventListener('change', resizeDrawing);
    document.removeEventListener('keydown', onKey);
    document.removeEventListener('fullscreenchange', fullChanged);
    document.removeEventListener('visibilitychange', visibility);
    if (document.fullscreenElement === theatre) document.exitFullscreen().catch(() => {});
    setExpanded(false);
  };
}
