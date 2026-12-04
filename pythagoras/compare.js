import { geometry } from './diagram.js';
import { GROUP, address, button, copyUrl, el, groupText, idOf, link } from './elements.js';
import { worksheet } from './notebook.js';

export const PAIRS = [
  {
    ids: ['A1', 'G33'],
    name: '닮음과 넓이',
    question: '빗변 AB를 고정하고 수선의 발을 B 쪽으로 옮기면 어느 직사각형이 넓어질까요?',
    common:
      '두 증명 모두 빗변을 두 구간으로 나눕니다. 각 구간의 길이에 빗변 길이를 곱하면 대응하는 직각변의 제곱이 됩니다.',
    difference:
      '르장드르는 닮은 삼각형의 대응변을 비교합니다. 유클리드는 합동인 삼각형의 넓이를 두 배 하여 정사각형과 직사각형을 연결합니다.',
    answer: 'A 쪽 직사각형의 폭이 커져 그 넓이 AH²가 커집니다. 두 직사각형의 넓이 합은 고정된 AB²입니다.',
    notation: '수선의 발은 대수 1번에서 C입니다. 기하 33번의 조절 그림에서는 M입니다.',
  },
  {
    ids: ['G231', 'A36'],
    name: '가필드와 바스카라',
    question:
      '가필드의 사다리꼴을 복사해 AC의 중점을 중심으로 반 바퀴 돌려 붙이면 가운데 두 삼각형은 무엇이 될까요?',
    common: '합동인 직각삼각형을 모아 한 도형의 넓이를 두 방식으로 셉니다.',
    difference:
      '가필드는 사다리꼴을 세 삼각형으로 나눕니다. 바스카라는 네 직각삼각형을 써서 한 변이 a+b인 정사각형과 한 변이 b−a인 정사각형의 넓이를 비교합니다.',
    answer:
      '가운데에는 한 변이 빗변 h인 정사각형이 생깁니다. 바깥 정사각형은 한 변이 a+b이므로 (a+b)² = h² + 2ab입니다.',
    notation:
      '두 조절 그림에서 AB는 빗변입니다. 짧은 변 a는 가필드 그림에서 AH이고 바스카라 그림에서 BH입니다.',
  },
  {
    ids: ['G16', 'G9'],
    name: '다섯 조각의 두 분할',
    question: '기하 9번에서 합동인 사각형 네 개를 먼저 옮기면 가운데 빈칸을 무엇으로 채울 수 있을까요?',
    common: '두 직각변의 정사각형에서 얻은 다섯 조각이 빗변 정사각형을 빈틈없이 채웁니다.',
    difference:
      '기하 16번은 두 정사각형을 세 조각과 두 조각으로 자릅니다. 기하 9번은 큰 쪽을 네 조각으로 자르고 작은 쪽은 통째로 옮깁니다.',
    answer:
      '짧은 직각변 위에 그린 정사각형을 통째로 넣습니다. 기하 16번에서는 4번과 5번 조각이 함께 이 넓이를 차지합니다.',
  },
  {
    ids: ['A58', 'A82'],
    name: '현의 곱과 접선',
    question: 'BH가 3이고 AH가 4라면 (c−3)(c+3)과 (c−4)(c+4)는 각각 얼마일까요?',
    common: '원에서 얻은 두 선분의 곱을 합과 차의 곱으로 바꾸면 두 제곱의 차가 나타납니다.',
    difference:
      '대수 58번은 원 안에서 만나는 두 현을 사용합니다. 대수 82번은 원 밖의 한 점에서 그은 접선과 할선을 사용합니다.',
    answer: '첫 곱은 AH²이므로 16입니다. 둘째 곱은 BH²이므로 9입니다. 어느 식에서도 c²는 25입니다.',
    notation: '이 두 항목의 빗변 AB는 c입니다.',
  },
];
export function comparisonLink(id) {
  const pair = PAIRS.find((p) => p.ids.includes(id));
  const other = pair ? pair.ids.find((x) => x !== id) : 'A1';
  return '#compare/' + id + '/' + other;
}
export function ratioParameter(id, ratio) {
  return id === 'A1' || id === 'G33' ? (ratio * ratio) / (1 + ratio * ratio) : ratio;
}
function picker(label, r, records, choose) {
  const wrap = el('details', 'proof-picker');
  wrap.append(el('summary', '', label + ' 증명 바꾸기'));
  const input = el('input');
  input.type = 'search';
  input.placeholder = '이름 또는 원전 번호';
  input.setAttribute('aria-label', label + ' 증명 검색');
  const select = el('select');
  select.setAttribute('aria-label', label + ' 증명 선택');
  const fill = () => {
    const q = input.value.normalize('NFKC').trim().toLowerCase();
    const tokens = q.split(/\s+/).filter(Boolean);
    const code = q.replace(/\s|번/g, '').match(/^(대수|기하|사원수|역학|[agqd])(\d+)$/);
    const choices = records.filter((x) =>
      code
        ? (GROUP[x.group] === code[1] || x.group.toLowerCase() === code[1]) &&
          Number(x.number) === Number(code[2])
        : tokens.every((t) => x.search.includes(t)),
    );
    select.replaceChildren();
    const prompt = el('option', '', choices.length ? choices.length + '개 중에서 선택' : '검색 결과 없음');
    prompt.value = '';
    select.append(prompt);
    for (const x of choices) {
      const op = el('option', '', groupText(x) + ' / ' + x.title);
      op.value = idOf(x);
      select.append(op);
    }
    select.value = choices.includes(r) && !q ? idOf(r) : '';
    select.disabled = !choices.length;
  };
  input.addEventListener('input', fill);
  select.addEventListener('change', () => {
    if (select.value) choose(select.value);
  });
  fill();
  wrap.append(input, select);
  return wrap;
}

export function comparison(root, ctx, left, right, params) {
  const { byId, records, guides, statuses } = ctx;
  const ids = [left, right];
  const pair = PAIRS.find((x) => x.ids.includes(left) && x.ids.includes(right));
  const rows = ids.map((k) => byId.get(k));
  let step = Math.max(0, Math.min(2, (Number(params.get('step')) || 1) - 1)) | 0;
  const parsed = Number(params.get('ratio'));
  let ratio = params.has('ratio') && Number.isFinite(parsed) ? Math.min(1, Math.max(0.25, parsed)) : 0.75;
  const url = () =>
    '#compare/' + ids.join('/') + '?step=' + (step + 1) + '&ratio=' + Number(ratio.toFixed(2));
  const title = el('h1', '', '증명 비교실');
  title.id = 'work-title';
  title.tabIndex = -1;
  const top = el('div', 'room-heading');
  const actions = el('div', 'room-actions');
  const drawings = () =>
    ids.map((id, i) => (guides[id] ? guides[id].construct(ratioParameter(id, ratio)) : rows[i].drawing));
  actions.append(
    button('비교 활동지', () => worksheet(rows, { prompt: pair?.question, diagrams: drawings() }), 'outline'),
    button(
      '비교 주소 복사',
      (event) => copyUrl(event.currentTarget, new URL(url(), location.href).href),
      'outline',
    ),
  );
  top.append(title, actions);
  const presets = el('nav', 'pair-links');
  presets.setAttribute('aria-label', '수업용 증명 짝');
  for (const p of PAIRS) {
    const a = link('#compare/' + p.ids.join('/'), p.name);
    if (p === pair) a.setAttribute('aria-current', 'true');
    presets.append(a);
  }
  const tools = el('div', 'comparison-tools');
  const stages = el('div', 'compare-stages');
  stages.setAttribute('role', 'group');
  stages.setAttribute('aria-label', '함께 볼 해설 단계');
  stages.append(el('b', '', '함께 볼 단계'));
  const tabs = [0, 1, 2].map((i) =>
    button(
      i + 1 + '단계',
      () => {
        step = i;
        update(true);
      },
      'step-tab',
    ),
  );
  stages.append(...tabs);
  tools.append(stages);
  const guideNames = ids.map((id, i) => (guides[id] ? groupText(rows[i]) : null)).filter(Boolean);
  if (guideNames.length) {
    const adjust = el('label', 'ratio-control');
    const slider = el('input');
    slider.type = 'range';
    slider.min = 0.25;
    slider.max = 1;
    slider.step = 0.01;
    slider.value = ratio;
    const txt = guideNames.length === 2 ? '두 그림의 짧은 변 ÷ 긴 변' : guideNames[0] + '의 짧은 변 ÷ 긴 변';
    slider.setAttribute('aria-label', txt);
    const out = el('output', '', ratio.toFixed(2));
    slider.addEventListener('input', () => {
      ratio = Number(slider.value);
      out.textContent = ratio.toFixed(2);
      update(true);
    });
    adjust.append(el('span', '', txt), slider, out);
    tools.append(adjust);
  }
  const grid = el('div', 'compare-grid');
  const layoutButton = button(
    '한 줄씩 크게 보기',
    () => {
      const large = grid.classList.toggle('stacked');
      layoutButton.setAttribute('aria-pressed', String(large));
      layoutButton.textContent = large ? '나란히 보기' : '한 줄씩 크게 보기';
    },
    'outline compare-layout-toggle',
  );
  layoutButton.setAttribute('aria-pressed', 'false');
  tools.append(layoutButton);
  const views = rows.map((r, i) => {
    const card = el('article', 'compare-card');
    const header = el('div', 'compare-card-head');
    const group = el('small', 'type-line', groupText(r) + (r.status ? ' / ' + statuses[r.status][0] : ''));
    const h = el('h2');
    h.append(link(address(ids[i]), r.title));
    header.append(
      group,
      h,
      picker(i === 0 ? '왼쪽' : '오른쪽', r, records, (next) => {
        if (ids[i] === next) return;
        const nextIds = ids.slice();
        if (nextIds[1 - i] === next) nextIds[1 - i] = ids[i];
        nextIds[i] = next;
        location.hash = '#compare/' + nextIds.join('/') + '?step=' + (step + 1) + '&ratio=' + ratio;
      }),
    );
    const board = el('div', 'board compare-drawing');
    const explanation = el('p', 'compare-step');
    const eq = el('p', 'compare-equation');
    card.append(header, board, explanation, eq);
    if (r.status) card.append(el('small', 'compare-status', statuses[r.status][1]));
    grid.append(card);
    return { board, explanation, eq };
  });
  const ask = el('section', 'compare-question');
  ask.append(
    el('h2', '', '두 증명에 묻기'),
    el(
      'p',
      '',
      pair?.question ||
        '각 증명에서 직각이라는 조건을 어느 단계에 사용했나요? 두 그림에서 그 근거를 찾아보세요.',
    ),
  );
  if (pair) {
    const detail = el('details');
    detail.append(el('summary', '', '비교 해설 보기'));
    const dl = el('dl');
    for (const [heading, text] of [
      ['공통 원리', pair.common],
      ['서로 다른 방법', pair.difference],
      ['질문의 답', pair.answer],
      ['기호 읽기', pair.notation],
    ]) {
      if (text) dl.append(el('dt', '', heading), el('dd', '', text));
    }
    detail.append(dl);
    ask.append(detail);
  }
  function update(changeUrl) {
    if (changeUrl) history.replaceState(null, '', url());
    tabs.forEach((t, i) => t.setAttribute('aria-pressed', String(i === step)));
    const draw = drawings();
    rows.forEach((r, i) => {
      views[i].board.replaceChildren(
        geometry(draw[i], r.title + ' / ' + r.steps[step], { sentence: r.steps[step] }),
      );
      views[i].explanation.textContent = r.steps[step];
      views[i].eq.hidden = step !== 2;
      views[i].eq.textContent = r.visual + (r.visualNote ? '\n' + r.visualNote : '');
    });
  }
  root.replaceChildren(
    top,
    el(
      'p',
      'work-intro',
      '두 증명의 도형과 설명을 같은 단계에서 비교하세요. 각 제목 아래에서 다른 증명을 고를 수 있습니다.',
    ),
    presets,
    tools,
    grid,
    ask,
  );
  update(false);
}
