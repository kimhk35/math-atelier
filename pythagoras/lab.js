import {
  geometry,
  squares,
  triangleRelation,
  altitude,
  euclid,
  bhaskara,
  garfield,
  gugu,
  segmentChoices,
} from './diagram.js';

import {
  GROUP,
  el,
  link,
  sourceLink,
  button,
  copyUrl,
  idOf,
  groupText,
  address,
  replaceViewHash,
  isLocalReplacement,
} from './elements.js';
import { comparison, comparisonLink } from './compare.js';
import { puzzleRoom, puzzleId, puzzleThumbnail } from './puzzle-room.js';
import { proofNotebook, notesRoom, worksheet } from './notebook.js';
import { stageRoom } from './stage.js';
import { challengeRoom } from './challenge.js';
import { sceneLabels } from './activity.js';
import { recordRoles, rolesFor } from './roles.js';
import { formulaNode } from './formula.js';
import { linkSentence } from './linking.js';
import { createClassMode } from './classroom.js';
import { gridSquares, rearrangement } from './hero-views.js';
// 첫 화면 보기: area(넓이 비교) | grid(칸 세기) | move(조각 옮기기)
let heroView = 'area',
  moveHandle = 0;
function setHeroView(view, update = true) {
  heroView = ['grid', 'move'].includes(view) ? view : 'area';
  for (const b of document.querySelectorAll('#hero-views button'))
    b.setAttribute('aria-pressed', String(b.dataset.view === heroView));
  if (update) replaceViewHash(heroView === 'area' ? '#lab' : '#lab?view=' + heroView);
  hero();
}
function playMove() {
  cancelAnimationFrame(moveHandle);
  const input = document.getElementById('move-t');
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    input.value = '100';
    return hero();
  }
  let start = 0;
  const tick = (now) => {
    if (!start) start = now;
    const t = Math.min(1, (now - start) / 2400);
    input.value = String(Math.round(t * 100));
    hero();
    if (t < 1) moveHandle = requestAnimationFrame(tick);
  };
  moveHandle = requestAnimationFrame(tick);
}
import { STAGE_IDS, sceneController, sceneCaption } from './stage-geometry.js';
import {
  predictEnabled,
  setPredictEnabled,
  stepEnter,
  choose,
  startPlay,
  finish,
  verdict,
  classNext,
  choiceKey,
} from './predict.js';
// 도감 그림 자리에서 상영관 장면을 움직여 보기. '예측 먼저'가 켜져 있으면 장면을 멈춘 채 질문부터.
let moving = false,
  stopMotion = () => {},
  scene = null,
  guess = { phase: 'off' };
const reduceMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const storage = () => {
  try {
    return globalThis.localStorage;
  } catch {
    return null;
  }
};
function playStep() {
  stopMotion();
  guess = stepEnter(idOf(readerRecord), step, predictEnabled(storage()));
  scene = sceneController($('proof-drawing'), readerRecord, step, {
    reduce: reduceMotion(),
    dark: boardDark(),
    onDone: () => {
      guess = finish(guess);
      renderStepText();
    },
  });
  stopMotion = scene.stop;
  if (guess.phase === 'off') scene.play();
  renderStepText();
}
function playGuess() {
  if (guess.phase !== 'ask') return;
  guess = startPlay(guess);
  renderStepText();
  scene.play();
}
function pickGuess(i) {
  guess = choose(guess, i);
  renderStepText();
}
function setMoving(value) {
  moving = value;
  const b = document.getElementById('motion-toggle');
  if (b) {
    b.textContent = value ? '원래 그림 보기' : '움직여 보기';
    b.setAttribute('aria-pressed', String(value));
  }
  classMode?.refresh?.();
  if (value) playStep();
  else {
    stopMotion();
    stopMotion = () => {};
    const wasPlaying = !!scene;
    scene = null;
    guess = { phase: 'off' };
    renderStepText();
    if (wasPlaying) showDiagram();
  }
}
function setPredict(on) {
  setPredictEnabled(storage(), on);
  const b = document.getElementById('predict-toggle');
  if (b) b.setAttribute('aria-pressed', String(on));
  if (moving) playStep();
}
// 해설 칸: 움직여 보기를 끄면 원전 해설만, 켜면 질문 카드 → (확인 뒤) 장면 설명 + 작은 원전 해설
function renderStepText() {
  const card = $('predict-card'),
    caption = $('scene-caption'),
    label = $('source-label'),
    text = $('step-text');
  if (!card || !readerRecord) return;
  const asking = moving && (guess.phase === 'ask' || guess.phase === 'playing');
  const explained = moving && !asking;
  card.hidden = !(moving && guess.phase !== 'off');
  caption.hidden = !explained;
  label.hidden = !explained;
  text.hidden = asking;
  text.classList.toggle('source-small', explained);
  // 관계식 칸도 답을 알려 주므로 질문 중에는 가린다(자리는 그대로)
  $('formula').style.visibility = asking ? 'hidden' : '';
  caption.textContent = explained ? sceneCaption(readerRecord, step) : '';
  if (card.hidden) return card.replaceChildren();
  const q = guess.q;
  const head = el('p', 'predict-label', guess.phase === 'done' ? '확인' : '예측해 보세요');
  const ask = el('p', 'predict-ask', q.ask);
  const choices = el('div', 'predict-choices');
  choices.setAttribute('role', 'group');
  choices.setAttribute('aria-label', '선택지');
  q.choices.forEach((c, i) => {
    const b = button(['①', '②', '③'][i] + ' ' + c.text, () => pickGuess(i), 'outline predict-choice');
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
    const play = button(guess.phase === 'playing' ? '움직이는 중…' : '재생해서 확인 ▶', playGuess, 'solid');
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
  card.replaceChildren(...parts);
  // 수업 모드처럼 칸이 좁으면 확인 결과가 보이게 내린다
  if (guess.phase === 'done') card.querySelector('#predict-result')?.scrollIntoView?.({ block: 'nearest' });
}
// 질문 카드가 보일 때만 1·2·3으로 고른다
document.addEventListener('keydown', (event) => {
  if (event.altKey || event.ctrlKey || event.metaKey || event.defaultPrevented) return;
  if (!moving || guess.phase !== 'ask' || $('reader').hidden) return;
  const i = choiceKey(event.key, event.target);
  if (i === null) return;
  event.preventDefault();
  pickGuess(i);
});
const classMode = createClassMode();
// 수업 모드에서 밝은 배경을 고르면 그림도 밝은 배경용 색으로 그린다
const boardDark = () => !(classMode.active && document.documentElement.dataset.classTheme === 'light');
const $ = (id) => document.getElementById(id);
const GUIDES = {
  A1: {
    name: '닮음으로 빗변 나누기',
    aside: '르장드르',
    construct: altitude,
    control: '수선의 발 위치',
  },
  G33: { name: '두 직사각형의 넓이', aside: '유클리드', construct: euclid, control: '수선의 발 위치' },
  G231: {
    name: '사다리꼴 속 세 삼각형',
    aside: '가필드',
    construct: garfield,
    control: '직각변의 길이 비',
  },
  A36: { construct: bhaskara, control: '직각변의 길이 비' },
  G253: { construct: gugu, control: '직각변의 길이 비' },
};
const STATUS = {
  example: [
    '특수 사례',
    '원전에서 특정한 길이나 배치를 관찰하는 예시입니다. 어떤 조건을 사용했는지 살펴보세요.',
  ],
  lemma: ['보조정리', '다음 증명에서 쓰는 넓이 관계를 먼저 보이는 항목입니다.'],
  circular: ['순환논증', '원저자가 지적한 논리적 빈틈을 따라가며 결론이 어느 단계에 들어가는지 살펴보세요.'],
  repair: ['논증 점검', '원전의 논증을 검토한 뒤 독립적인 근거로 보완하는 과정을 담았습니다.'],
  premise: ['전제 점검', '사용한 원리와 그 전제가 어느 단계에 필요한지 확인해 보세요.'],
  extension: [
    '확장 탐구',
    '음의 곡률을 가진 공간에서 출발해 평면의 피타고라스 정리가 나오는 과정을 살펴봅니다.',
  ],
};
const ERIC = 'https://files.eric.ed.gov/fulltext/ED037335.pdf';
const ARCHIVE = 'https://archive.org/details/in.ernet.dli.2015.84599';
const SETS = ['algebra-1', 'algebra-2', 'geometry-1', 'geometry-2', 'geometry-3', 'geometry-4', 'vectors'];
const BUILTIN_TAGS = {
  A1: '르장드르 Legendre 수선 정사영 닮음',
  A36: '바스카라 Bhaskara 재배열',
  A53: '라이프니츠 Leibniz',
  A98: '플라톤 메논',
  G16: '분할 재배열',
  G31: '하위헌스 호이겐스 Huygens',
  G32: '쿨리지 Coolidge',
  G33: '유클리드 Euclid 원론 1권 47 넓이',
  G68: '앤 콘딧 Ann Condit 학생',
  G230: '야셈스키 학생',
  G231: '가필드 Garfield 사다리꼴',
  G253: '주비산경 조상 구고현 구고도 중국',
  G256: '비유클리드 쌍곡기하',
};
const numberFormat = (x) => (Number.isInteger(x) ? String(x) : String(Number(x.toFixed(3))));
let records = [],
  byId = new Map(),
  group = '',
  query = '',
  page = 1,
  onlySaved = false,
  matches = [];
let readerRecord = null,
  step = 0,
  ratio = 0.62,
  labels = true,
  lastList = '',
  focusEdge = '',
  highlight = [],
  pinned = null,
  whichPanel = -1,
  motion = { selection: '', fraction: 0 },
  loaded = false;
let leaveRoom = null;
let saved;
try {
  saved = new Set(JSON.parse(localStorage.getItem('atelier-pythagoras-saved-v1') || '[]'));
} catch {
  saved = new Set();
}
const pageSize = 12;
const dialog = el('dialog', 'zoom-view');
dialog.setAttribute('aria-label', '증명 도형 확대');
const modalTop = el('div', 'zoom-head');
const modalHeading = el('b');
const modalSvg = el('div', 'zoom-svg');
const modalText = el('p');
const zoomLabel = el('label', 'zoom-control', '배율 ');
const zoomInput = el('input');
zoomInput.type = 'range';
zoomInput.min = 1;
zoomInput.max = 3;
zoomInput.step = 0.25;
zoomInput.value = 1;
const zoomValue = el('output', '', '1배');
zoomLabel.append(zoomInput, zoomValue);
function applyZoom() {
  const scale = Number(zoomInput.value),
    svg = modalSvg.firstElementChild;
  if (svg) {
    svg.style.width = scale * 100 + '%';
    svg.style.height = scale * 100 + '%';
  }
  zoomValue.textContent = scale + '배';
}
zoomInput.addEventListener('input', applyZoom);
modalTop.append(
  modalHeading,
  button('닫기', () => dialog.close(), 'outline'),
);
dialog.append(modalTop, modalSvg, zoomLabel, modalText);
document.body.append(dialog);
dialog.addEventListener('click', (event) => {
  if (event.target === dialog) dialog.close();
});

function hero() {
  const a = Number($('side-a').value),
    b = Number($('side-b').value);
  const experiment = $('angle-experiment').open;
  const degrees = experiment ? Number($('angle-input').value) : 90;
  const { sign, cSquared } = triangleRelation(a, b, degrees);
  const leg = degrees === 90 ? '직각변' : '변';
  document.querySelectorAll('.leg-word').forEach((n) => {
    n.textContent = leg;
  });
  $('side-a').setAttribute('aria-label', leg + ' a의 길이');
  $('side-b').setAttribute('aria-label', leg + ' b의 길이');
  $('a-out').textContent = numberFormat(a);
  $('b-out').textContent = numberFormat(b);
  $('hero-prompt').textContent = experiment
    ? '두 변을 고정하고 끼인각을 바꾸면 맞은편 정사각형의 넓이는 어떻게 달라질까요?'
    : '직각을 낀 두 변에 그린 정사각형은 빗변 위의 정사각형을 어떻게 채울까요?';
  $('triangle-name').textContent = degrees === 90 ? '직각삼각형' : '끼인각 ' + degrees + '°';
  $('angle-value').textContent = degrees + '°';
  const feedback =
    degrees === 90
      ? '직각일 때 두 넓이의 합이 맞은편 정사각형의 넓이와 같습니다.'
      : degrees < 90
        ? '끼인각이 90°보다 작아서 맞은편 정사각형의 넓이가 두 넓이의 합보다 작습니다.'
        : '끼인각이 90°보다 커서 맞은편 정사각형의 넓이가 두 넓이의 합보다 큽니다.';
  const rounded = Math.abs(cSquared - Number(numberFormat(cSquared))) > 1e-7;
  $('angle-result').textContent = feedback + (rounded ? ' c²는 소수 셋째 자리까지 표시합니다.' : '');
  // 각도 실험 중에는 보기 전환 없이 기존 넓이 비교만
  const view = experiment ? 'area' : heroView;
  $('hero-views').hidden = experiment;
  $('hero-move').hidden = view !== 'move';
  $('hero-drawing').replaceChildren(
    view === 'grid'
      ? gridSquares(a, b, { dark: boardDark() })
      : view === 'move'
        ? rearrangement(a, b, Number($('move-t').value) / 100, { dark: boardDark() })
        : squares(a, b, degrees, { dark: boardDark() }),
  );
  const formula = el('div', 'eq-symbols'),
    values = el('div', 'eq-values');
  for (const [row, items] of [
    [formula, ['a²', 'b²', 'c²']],
    [values, [a * a, b * b, cSquared].map(numberFormat)],
  ]) {
    row.append(
      el('span', 'a-ink', items[0]),
      el('span', '', '+'),
      el('span', 'b-ink', items[1]),
      el('span', '', sign),
      el('span', 'c-ink', items[2]),
    );
  }
  $('hero-equation').setAttribute(
    'aria-label',
    degrees +
      '도. ' +
      a * a +
      ' 더하기 ' +
      b * b +
      '의 값은 ' +
      (a * a + b * b) +
      '입니다. 맞은편 정사각형의 넓이는 ' +
      (rounded ? '약 ' : '') +
      numberFormat(cSquared) +
      '입니다.',
  );
  $('hero-equation').replaceChildren(formula, values);
}
function sourceNotes() {
  const p1 = el(
    'p',
    '',
    '루미스는 1940년 제2판에서 대수 109개와 기하 255개와 사원수 4개와 역학 2개를 합해 370개라고 집계했습니다. 책 뒤에는 비유클리드 기하를 다룬 기하 256번도 있습니다. 도감에는 이 확장 항목을 포함한 번호 371개를 실었습니다.',
  );
  const p2 = el(
    'p',
    '',
    '각 번호에서 당시의 도형을 새로 작도한 그림과 한국어 해설을 함께 볼 수 있습니다. 특수 사례와 보조정리와 논증을 점검할 항목에는 그 성격을 표시했습니다. 원전의 숫자는 증명 번호와 그림 번호가 서로 다를 수 있습니다.',
  );
  const p3 = el('p');
  p3.append(
    sourceLink(ERIC + '#page=296', '루미스의 집계 확인'),
    document.createTextNode('　'),
    sourceLink(ERIC + '#page=291', '기하 256번 확인'),
    document.createTextNode('　'),
    sourceLink(ARCHIVE, '1940년판 서지 정보'),
  );
  $('source-copy').replaceChildren(p1, p2, p3);
}
function featured() {
  const nodes = ['A1', 'G16', 'G33', 'G231'].map((id) => {
    const r = byId.get(id),
      g = id === 'G16' ? { name: '다섯 조각 옮겨 보기', aside: '도형 분할' } : GUIDES[id],
      a = link(address(id), '', 'featured-link');
    const drawing = el('span', 'featured-icon');
    drawing.setAttribute('aria-hidden', 'true');
    drawing.append(
      geometry(g.construct ? g.construct(0.62) : r.drawing, g.name, {
        mini: true,
        dark: false,
        roles: rolesFor(r, g.construct ? g.construct(0.62) : r.drawing),
      }),
    );
    const copy = el('span');
    copy.append(el('small', '', g.aside + ' / ' + groupText(r)), el('strong', '', g.name));
    a.append(drawing, copy);
    return a;
  });
  $('features').replaceChildren(...nodes);
}
function catalogAddress() {
  const p = new URLSearchParams();
  if (group) p.set('group', group);
  if (query) p.set('q', query);
  if (onlySaved) p.set('saved', '1');
  if (page > 1) p.set('p', String(page));
  return '#catalog' + (p.size ? '?' + p.toString() : '');
}
function updateSearchUrl() {
  lastList = catalogAddress();
  replaceViewHash(lastList);
}
function normalize(text) {
  return String(text || '')
    .normalize('NFKC')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}
function filterRecords() {
  const term = normalize(query),
    terms = term.split(' ').filter(Boolean),
    code = term.replace(/\s+|증명|번/g, '');
  const id = code.match(/^(a|g|q|d|대수|기하|사원수|역학)(\d+)$/);
  const fig = term.match(/^(?:그림|도판|fig\.?)\s*(\d+)$/);
  return records.filter((r) => {
    if ((group && r.group !== group) || (onlySaved && !saved.has(idOf(r)))) return false;
    if (id)
      return (
        (id[1] === r.group.toLowerCase() || id[1] === GROUP[r.group]) && Number(id[2]) === Number(r.number)
      );
    if (fig) return (r.figure.match(/\d+/g) || []).includes(fig[1]);
    if (/^\d+$/.test(term)) return Number(term) === Number(r.number);
    return terms.every((t) => r.search.includes(t));
  });
}
function renderFilters() {
  const items = [['', '전체'], ...Object.entries(GROUP)];
  $('filters').replaceChildren(
    ...items.map(([value, label]) => {
      const b = button(
        label,
        () => {
          group = value;
          page = 1;
          updateSearchUrl();
          renderCatalog();
        },
        'filter',
      );
      b.setAttribute('aria-pressed', String(group === value));
      return b;
    }),
  );
  $('saved-only').checked = onlySaved;
}
function renderCatalog() {
  matches = filterRecords();
  const pages = Math.ceil(matches.length / pageSize);
  page = Math.max(1, Math.min(page, pages || 1));
  renderFilters();
  $('query').value = query;
  $('clear-search').hidden = !query;
  $('result-count').textContent = matches.length
    ? `${matches.length}개 항목 중 ${(page - 1) * pageSize + 1}번부터 ${Math.min(matches.length, page * pageSize)}번까지`
    : '조건에 맞는 항목이 없습니다.';
  const shown = matches.slice((page - 1) * pageSize, page * pageSize);
  const cards = shown.map((r) => {
    const id = idOf(r),
      a = link(address(id), '', 'proof-card');
    const thumb = el('span', 'thumb');
    thumb.setAttribute('aria-hidden', 'true');
    thumb.append(geometry(r.drawing, r.title, { mini: true, dark: false, roles: recordRoles(r) }));
    const copy = el('span', 'card-copy');
    copy.append(
      el('small', '', groupText(r) + (r.status ? ' / ' + STATUS[r.status][0] : '')),
      el('strong', '', r.title),
    );
    a.append(thumb, copy);
    return a;
  });
  if (!cards.length) {
    const box = el('div', 'empty');
    box.append(
      el(
        'p',
        '',
        onlySaved
          ? '도감에서 항목을 열고 저장하기를 누르면 여기에 모입니다.'
          : '이름이나 핵심 단어를 줄여서 찾아보세요.',
      ),
      button(
        '전체 목록 보기',
        () => {
          query = '';
          group = '';
          onlySaved = false;
          page = 1;
          updateSearchUrl();
          renderCatalog();
        },
        'outline',
      ),
    );
    cards.push(box);
  }
  $('results').replaceChildren(...cards);
  const nav = [];
  function move(n) {
    page = n;
    updateSearchUrl();
    renderCatalog();
    $('catalog-title').focus({ preventScroll: true });
    $('catalog').scrollIntoView({ block: 'start' });
  }
  function pageButton(n, label) {
    const b = button(label || String(n), () => move(n));
    if (!label) {
      b.setAttribute('aria-label', n + '쪽');
      if (n === page) b.setAttribute('aria-current', 'page');
    }
    return b;
  }
  if (pages > 1) {
    const prev = pageButton(page - 1, '이전');
    prev.disabled = page === 1;
    nav.push(prev);
    let last = 0;
    for (const n of [...new Set([1, page - 1, page, page + 1, pages])]
      .filter((x) => x > 0 && x <= pages)
      .sort((a, b) => a - b)) {
      if (last && n > last + 1) nav.push(el('span', '', '…'));
      nav.push(pageButton(n));
      last = n;
    }
    const next = pageButton(page + 1, '다음');
    next.disabled = page === pages;
    nav.push(next);
  }
  $('pages').replaceChildren(...nav);
}
function workDrawing() {
  const guide = GUIDES[idOf(readerRecord)];
  return guide ? guide.construct(ratio) : readerRecord.drawing;
}
function selectedDrawing() {
  const drawing = workDrawing();
  return drawing.panels?.[whichPanel] || drawing;
}
function currentRoles() {
  const all = rolesFor(readerRecord, workDrawing());
  return whichPanel >= 0 && workDrawing().panels ? [all[whichPanel]] : all;
}
function proofSvg() {
  return geometry(selectedDrawing(), readerRecord.title + ' / ' + readerRecord.steps[step], {
    labels,
    sentence: readerRecord.steps[step],
    focusEdge,
    highlight,
    motion,
    dark: boardDark(),
    roles: currentRoles(),
  });
}
function showDiagram() {
  if (moving) return playStep();
  $('proof-drawing').replaceChildren(proofSvg());
  if (dialog.open) {
    modalSvg.replaceChildren(proofSvg());
    applyZoom();
  }
}
function renderTools() {
  const g = GUIDES[idOf(readerRecord)],
    controls = [];
  if (g) {
    const label = el('label', '', g.control);
    const slider = el('input');
    slider.type = 'range';
    slider.min = '.14';
    slider.max = '.86';
    slider.step = '.01';
    slider.value = String(ratio);
    const out = el('output', '', Math.round(ratio * 100) + '%');
    slider.setAttribute('aria-valuetext', out.textContent);
    slider.addEventListener('input', () => {
      ratio = Number(slider.value);
      out.textContent = Math.round(ratio * 100) + '%';
      slider.setAttribute('aria-valuetext', out.textContent);
      showDiagram();
    });
    label.append(slider, out);
    controls.push(label);
  }
  const panels = workDrawing().panels;
  if (panels) {
    const wrap = el('label', 'edge-picker');
    const sel = el('select');
    sel.setAttribute('aria-label', '비교할 도형');
    for (const [i, title] of [
      '나란히 보기',
      ...panels.map((_, i) => '그림 ' + (i + 1) + '만 보기'),
    ].entries()) {
      const op = el('option', '', title);
      op.value = String(i - 1);
      sel.append(op);
    }
    sel.value = String(whichPanel);
    sel.addEventListener('change', () => {
      whichPanel = Number(sel.value);
      focusEdge = '';
      showDiagram();
      renderTools();
    });
    wrap.append(sel);
    controls.push(wrap);
  }
  const pieces = selectedDrawing().pieces;
  if (pieces?.length) {
    const group = el('div', 'motion-tools');
    const pick = el('label', 'edge-picker');
    const input = el('select');
    input.setAttribute('aria-label', '옮길 조각');
    for (const piece of [null, ...pieces]) {
      const title = piece
        ? piece.label + '번 조각' + (piece.flip ? ' 뒤집기' : '')
        : pieces.length + '개 함께 옮기기';
      const option = el('option', '', title);
      option.value = piece?.label || '';
      input.append(option);
    }
    input.value = motion.selection;
    input.addEventListener('change', () => {
      motion.selection = input.value;
      showDiagram();
    });
    pick.append(input);
    const label = el('label', '', '조각 옮기기');
    const range = el('input');
    range.type = 'range';
    range.min = 0;
    range.max = 100;
    range.step = 1;
    range.value = Math.round(motion.fraction * 100);
    const out = el('output', '', range.value + '%');
    range.addEventListener('input', () => {
      motion.fraction = Number(range.value) / 100;
      out.textContent = range.value + '%';
      showDiagram();
    });
    label.append(range, out);
    group.append(pick, label);
    controls.push(group);
  }
  const edges = segmentChoices(selectedDrawing());
  if (edges.length) {
    const wrap = el('label', 'edge-picker');
    const span = el('span', 'screen-reader', '강조할 선분');
    const select = el('select');
    const base = el('option', '', '선분 찾기');
    base.value = '';
    select.append(base);
    for (const key of edges) {
      const option = el('option', '', key.split('|').join(' — '));
      option.value = key;
      select.append(option);
    }
    select.value = focusEdge;
    select.addEventListener('change', () => {
      focusEdge = select.value;
      showDiagram();
    });
    wrap.append(span, select);
    controls.push(wrap);
  }
  const toggle = button('점 이름', () => {
    labels = !labels;
    toggle.setAttribute('aria-pressed', String(labels));
    showDiagram();
  });
  toggle.setAttribute('aria-pressed', String(labels));
  controls.push(toggle);
  if (typeof dialog.showModal === 'function')
    controls.push(
      button('그림 확대', () => {
        modalHeading.textContent = groupText(readerRecord) + ' / ' + readerRecord.title;
        modalSvg.replaceChildren(proofSvg());
        zoomInput.value = 1;
        applyZoom();
        modalText.textContent = readerRecord.steps[step];
        dialog.showModal();
      }),
    );
  $('diagram-tools').replaceChildren(...controls);
}
// 해설 문장: 그림에 있는 이름은 눌러서 그림에서 찾을 수 있는 단추가 된다
function stepParts() {
  const panels = whichPanel >= 0 && workDrawing().panels ? [selectedDrawing()] : workDrawing().panels || [workDrawing()];
  return linkSentence(readerRecord.steps[step], panels).map((part) => {
    if (!part.names) return document.createTextNode(part.text);
    const ref = button(part.text, () => {
      pinned = pinned === ref ? null : ref;
      for (const other of $('step-text').querySelectorAll('.ref')) other.setAttribute('aria-pressed', String(other === pinned));
      showHighlight(pinned ? part.names : []);
    }, 'ref');
    ref.setAttribute('aria-pressed', 'false');
    ref.setAttribute('aria-label', part.text + ' 그림에서 찾기');
    const on = () => showHighlight(part.names);
    const off = () => showHighlight(pinned ? pinnedNames() : []);
    ref.addEventListener('pointerenter', on);
    ref.addEventListener('focus', on);
    ref.addEventListener('pointerleave', off);
    ref.addEventListener('blur', off);
    ref.dataset.names = part.names.join(' ');
    return ref;
  });
}
const pinnedNames = () => (pinned ? pinned.dataset.names.split(' ') : []);
function showHighlight(names) {
  if (names.join() === highlight.join()) return;
  highlight = names;
  if (moving) return; // 움직이는 장면을 처음부터 다시 돌리지 않는다
  showDiagram();
}
function setStep(index, update = true) {
  step = Math.max(0, Math.min(index, readerRecord.steps.length - 1));
  if (update) replaceViewHash(address(idOf(readerRecord), step));
  const names = sceneLabels(readerRecord);
  $('step-name').textContent = step + 1 + '단계 / ' + (names[step] || '이어 보기');
  highlight = [];
  pinned = null;
  $('step-text').replaceChildren(...stepParts());
  $('step-tabs').replaceChildren(
    ...readerRecord.steps.map((_, i) => {
      const b = button(String(i + 1), () => setStep(i), 'step-tab');
      b.setAttribute('aria-label', i + 1 + '단계 ' + (names[i] || ''));
      b.setAttribute('aria-pressed', String(i === step));
      return b;
    }),
  );
  $('step-prev').disabled = step === 0;
  $('step-next').disabled = step === readerRecord.steps.length - 1;
  $('formula').replaceChildren(formulaNode(readerRecord.visual, currentRoles().find(Boolean)?.hypName));
  if (readerRecord.visualNote) $('formula').append(el('small', 'formula-note', readerRecord.visualNote));
  showDiagram();
}
function renderPin() {
  const isSaved = saved.has(idOf(readerRecord));
  $('pin').setAttribute('aria-pressed', String(isSaved));
  $('pin').textContent = isSaved ? '저장 해제' : '저장하기';
}
function readerSource(r) {
  const short = r.sourceLabel || 'ERIC 영인본';
  const intro = el(
    'p',
    '',
    r.sourceNote ||
      '첫 화면에서 빗변은 c입니다. 원전 해설에서는 h도 빗변을 나타냅니다. △는 삼각형을 뜻합니다. [ABC]는 삼각형 ABC의 넓이입니다. 원전은 정사각형과 직사각형을 마주 보는 두 꼭짓점으로 줄여 쓰기도 합니다.',
  );
  const links = el('p');
  const url = r.sourceUrl || ERIC + '#page=' + r.page;
  links.append(sourceLink(url, short + ' PDF ' + r.page + '쪽'));
  const figurePages = new Set([...(r.figurePages || []), r.figurePage].filter((n) => n && n !== r.page));
  for (const n of figurePages)
    links.append(
      document.createTextNode('　'),
      sourceLink(ERIC + '#page=' + n, '그림이 있는 PDF ' + n + '쪽'),
    );
  const entry = el('p', '', 'Elisha Scott Loomis / The Pythagorean Proposition / 제2판 1940년');
  $('proof-source').replaceChildren(entry, intro, links);
}
function showReader(r, initialStep) {
  setMoving(false);
  readerRecord = r;
  ratio = 0.62;
  labels = true;
  focusEdge = '';
  whichPanel = -1;
  motion = { selection: '', fraction: 0 };
  $('overview').hidden = true;
  $('reader').hidden = false;
  $('back-list').href = lastList || '#catalog';
  $('proof-title').textContent = r.title;
  $('proof-tag').textContent = groupText(r) + (r.status ? ' / ' + STATUS[r.status][0] : '');
  $('proof-status').hidden = !r.status;
  $('proof-status').textContent = r.status ? STATUS[r.status][1] : '';
  $('diagram-title').textContent = '증명 도형';
  $('figure-number').textContent = /^\d/.test(r.figure) ? '원전 그림 ' + r.figure : r.figure;
  $('reader').querySelector('.reference').open = false;
  renderPin();
  readerSource(r);
  renderTools();
  setStep(initialStep, false);
  proofNotebook($('proof-notebook'), r);
  const id = idOf(r);
  const activities = [];
  if (STAGE_IDS.includes(id)) {
    const motion = button('움직여 보기', () => setMoving(!moving), 'solid');
    motion.id = 'motion-toggle';
    motion.setAttribute('aria-pressed', 'false');
    const ahead = button('예측 먼저', () => setPredict(!predictEnabled(storage())), 'outline');
    ahead.id = 'predict-toggle';
    ahead.title = '움직여 보기를 켰을 때 장면을 틀기 전에 질문을 먼저 보여 줍니다';
    ahead.setAttribute('aria-pressed', String(predictEnabled(storage())));
    activities.push(motion, ahead);
  }
  activities.push(
    link('#stage/' + id, '상영관에서 보기', STAGE_IDS.includes(id) ? 'outline action-link' : 'solid action-link'),
    link('#challenge/' + id, '논증 도전', 'outline action-link'),
    link(comparisonLink(id), '다른 증명과 비교', 'outline action-link'),
  );
  if (puzzleId(id))
    activities.push(link('#puzzle/' + puzzleId(id), '이 분할로 퍼즐 풀기', 'outline action-link'));
  activities.push(button('빈 활동지', () => worksheet([r], { diagrams: [workDrawing()] }), 'outline'));
  $('reader-activities').replaceChildren(...activities);
  const pool = lastList && matches.includes(r) ? matches : records;
  const k = pool.indexOf(r),
    nb = [];
  for (const [entry, cap] of [
    [pool[k - 1], '이전 항목'],
    [pool[k + 1], '다음 항목'],
  ]) {
    if (!entry) continue;
    const a = link(address(idOf(entry)), '');
    a.append(el('small', '', cap), document.createTextNode(groupText(entry) + ' / ' + entry.title));
    nb.push(a);
  }
  $('neighbors').replaceChildren(...nb);
  $('copy-link').textContent = '주소 복사';
  document.title = r.title + ' | 피타고라스 정리 탐구실';
  window.scrollTo(0, 0);
  $('proof-title').focus({ preventScroll: true });
}
function route() {
  if (!loaded) return;
  classMode.exit();
  setMoving(false);
  const [hash, params = ''] = location.hash.slice(1).split('?'),
    p = new URLSearchParams(params);
  if (leaveRoom) {
    leaveRoom();
    leaveRoom = null;
  }
  const room = $('workroom');
  room.hidden = true;
  const [kind, first, second] = hash.split('/');
  if (['compare', 'puzzle', 'notes', 'stage', 'challenge'].includes(kind)) {
    $('overview').hidden = true;
    $('reader').hidden = true;
    room.hidden = false;
    readerRecord = null;
    const left = byId.has(first?.toUpperCase()) ? first.toUpperCase() : 'A1';
    if (kind === 'stage' || kind === 'challenge') {
      const record = byId.get(first?.toUpperCase()) || byId.get('G33');
      const show = kind === 'stage' ? stageRoom : challengeRoom;
      leaveRoom = show(room, { records, byId, statuses: STATUS }, record, p);
    } else if (kind === 'compare') {
      const other = byId.has(second?.toUpperCase()) ? second.toUpperCase() : 'G33';
      const right = other === left ? (left === 'G33' ? 'A1' : 'G33') : other;
      comparison(room, { records, byId, guides: GUIDES, statuses: STATUS }, left, right, p);
    } else if (kind === 'puzzle') {
      leaveRoom = puzzleRoom(
        room,
        byId,
        puzzleId(first?.toUpperCase()) || 'G16',
        p.get('mode') === 'turn' ? 'turn' : 'place',
      );
    } else notesRoom(room, records);
    document.title = $('work-title').textContent + ' | 피타고라스 정리 탐구실';
    window.scrollTo(0, 0);
    $('work-title').focus({ preventScroll: true });
    return;
  }
  const match = hash.match(/^proof\/([AGQD]\d+)$/i);
  if (match && byId.has(match[1].toUpperCase())) {
    showReader(byId.get(match[1].toUpperCase()), Math.max(0, (Number(p.get('step')) || 1) - 1) | 0);
    if (p.get('note') === '1') {
      const note = $('proof-notebook').querySelector('details');
      note.open = true;
      requestAnimationFrame(() => {
        $('proof-notebook').scrollIntoView({ block: 'start' });
        note.querySelector('textarea').focus({ preventScroll: true });
      });
    }
    return;
  }
  readerRecord = null;
  $('overview').hidden = false;
  $('reader').hidden = true;
  document.title = '피타고라스 정리 탐구실 | McKay Math Atelier';
  if (hash === 'catalog') {
    group = Object.hasOwn(GROUP, p.get('group')) ? p.get('group') : '';
    query = p.get('q') || '';
    onlySaved = p.get('saved') === '1';
    page = Math.max(1, parseInt(p.get('p'), 10) || 1);
    renderCatalog();
    lastList = catalogAddress();
    requestAnimationFrame(() => $('catalog').scrollIntoView({ block: 'start' }));
  } else {
    renderCatalog();
    if (hash === 'angle') {
      for (const [key, field] of [
        ['a', 'side-a'],
        ['b', 'side-b'],
        ['degrees', 'angle-input'],
      ]) {
        const input = $(field);
        const value = Number(p.get(key));
        if (p.has(key) && Number.isFinite(value)) {
          const step = Number(input.step);
          input.value = Math.max(
            Number(input.min),
            Math.min(Number(input.max), Math.round(value / step) * step),
          );
        }
      }
      $('angle-experiment').open = true;
      hero();
    }
    if (hash === 'sources') {
      $('sources').querySelector('details').open = true;
      requestAnimationFrame(() => $('sources').scrollIntoView());
    } else if (hash === 'lab' || hash) requestAnimationFrame(() => $('lab').scrollIntoView());
    if (hash === 'lab' || !hash) setHeroView(p.get('view'), false);
  }
}
$('query').addEventListener('input', (e) => {
  query = e.target.value;
  page = 1;
  updateSearchUrl();
  renderCatalog();
});
$('clear-search').addEventListener('click', () => {
  query = '';
  page = 1;
  updateSearchUrl();
  renderCatalog();
  $('query').focus();
});
$('find').addEventListener('submit', (e) => e.preventDefault());
$('saved-only').addEventListener('change', (e) => {
  onlySaved = e.target.checked;
  page = 1;
  updateSearchUrl();
  renderCatalog();
});
$('step-prev').addEventListener('click', () => setStep(step - 1));
$('step-next').addEventListener('click', () => setStep(step + 1));
$('pin').addEventListener('click', () => {
  const id = idOf(readerRecord);
  if (saved.has(id)) saved.delete(id);
  else saved.add(id);
  try {
    localStorage.setItem('atelier-pythagoras-saved-v1', JSON.stringify([...saved]));
  } catch {}
  renderPin();
});
$('copy-link').addEventListener('click', (event) => copyUrl(event.currentTarget));
$('reader-class').addEventListener('click', () =>
  classMode.enter('reader', {
    // 질문이면 재생, 재생 중이면 기다림, 확인 뒤에는 다음 단계
    next: () => {
      const action = moving ? classNext(guess) : 'step';
      if (action === 'play') playGuess();
      else if (action === 'step' && step < readerRecord.steps.length - 1) setStep(step + 1);
    },
    // 대표 증명이면 수업 막대에서도 움직여 보기를 켜고 끈다(아니면 단추 없음)
    motion: () => setMoving(!moving),
    motionState: () => (STAGE_IDS.includes(idOf(readerRecord)) ? moving : null),
    prev: () => setStep(step - 1),
    theme: showDiagram,
    exit: () => {
      showDiagram();
      $('reader-class').focus({ preventScroll: true });
    },
  }),
);
// 첫 화면 수업 모드: 다음·이전으로 대표 직각삼각형을 차례로 보여 준다
const HERO_PRESETS = [
  [3, 4],
  [6, 8],
  [5, 5],
  [2, 7],
  [4.5, 6],
];
let heroPreset = 0;
function heroShow(n) {
  heroPreset = (n + HERO_PRESETS.length) % HERO_PRESETS.length;
  [$('side-a').value, $('side-b').value] = HERO_PRESETS[heroPreset].map(String);
  hero();
}
$('hero-class').addEventListener('click', () => {
  $('angle-experiment').open = false;
  classMode.enter('hero', {
    theme: hero,
    next: () => heroShow(heroPreset + 1),
    prev: () => heroShow(heroPreset - 1),
    exit: () => {
      hero();
      $('hero-class').focus({ preventScroll: true });
    },
  });
  heroShow(0); // 수업 모드(밝은 배경 포함)에 들어간 뒤 3·4부터 그린다. 첫 '다음'이 6·8
});
$('side-a').addEventListener('input', hero);
for (const b of document.querySelectorAll('#hero-views button'))
  b.addEventListener('click', () => setHeroView(b.dataset.view));
$('move-t').addEventListener('input', () => {
  cancelAnimationFrame(moveHandle);
  hero();
});
$('move-play').addEventListener('click', () => {
  if (Number($('move-t').value) >= 100) $('move-t').value = '0';
  playMove();
});
$('side-b').addEventListener('input', hero);
document.querySelector('.skip').addEventListener('click', (e) => {
  e.preventDefault();
  $('main').focus();
});
$('angle-input').addEventListener('input', hero);
for (const preset of document.querySelectorAll('[data-degrees]'))
  preset.addEventListener('click', () => {
    $('angle-input').value = preset.dataset.degrees;
    hero();
  });
$('angle-share').addEventListener('click', (event) => {
  const params = new URLSearchParams({
    a: $('side-a').value,
    b: $('side-b').value,
    degrees: $('angle-input').value,
  });
  const url = new URL('#angle?' + params, location.href).href;
  copyUrl(event.currentTarget, url);
});
$('angle-experiment').addEventListener('toggle', () => {
  if (!$('angle-experiment').open) $('angle-input').value = 90;
  hero();
});
window.addEventListener('hashchange', (event) => {
  if (!isLocalReplacement(event)) route();
});
hero();
sourceNotes();
async function loadProofGroups() {
  const embedded = document.getElementById('proof-data');
  if (embedded) {
    const sets = JSON.parse(embedded.textContent);
    return SETS.map((name) => sets[name]);
  }
  return Promise.all(
    SETS.map(async (name) => {
      const res = await fetch('/pythagoras/data/' + name + '.json');
      if (!res.ok) throw Error(res.status);
      return res.json();
    }),
  );
}

async function initialize() {
  const groups = await loadProofGroups();
  const order = Object.keys(GROUP);
  records = groups
    .flat()
    .sort((a, b) => order.indexOf(a.group) - order.indexOf(b.group) || Number(a.number) - Number(b.number));
  for (const r of records) {
    const id = idOf(r);
    r.search = normalize(
      [
        id,
        groupText(r),
        r.title,
        r.steps.join(' '),
        r.visual,
        BUILTIN_TAGS[id],
        r.status && STATUS[r.status][0],
      ]
        .filter(Boolean)
        .join(' '),
    );
    byId.set(id, r);
  }
  $('catalog-intro').textContent =
    '대수부터 역학까지 원전에 번호가 붙은 ' + records.length + '개 항목을 찾아보세요.';
  featured();
  $('stage-preview').replaceChildren(geometry(gugu(0.75), '구고도의 네 모서리', { mini: true }));
  $('puzzle-preview').replaceChildren(puzzleThumbnail(byId.get('G16').drawing.pieces));
  $('compare-preview').replaceChildren(geometry(euclid(0.45), '두 직사각형', { mini: true, dark: true }));
  loaded = true;
  route();
  delete document.documentElement.dataset.opening;
}
initialize().catch(() => {
  delete document.documentElement.dataset.opening;
  $('load-error').hidden = false;
  $('load-error').append(
    document.createTextNode('증명 목록을 불러오지 못했습니다. '),
    button('다시 불러오기', () => location.reload(), 'outline'),
  );
});
