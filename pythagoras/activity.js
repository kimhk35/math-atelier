import { GROUP, el, groupText, idOf, link, sourceLink } from './elements.js';

export function proofPicker(label, r, records, choose) {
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

export const sceneLabels = (r) =>
  r.status === 'circular' || r.status === 'repair'
    ? ['출발점', '논증 검토', '근거 확인']
    : ['도형과 조건', '관계 찾기', '결론 설명'];

export function activityHeader(kind, record, records, statuses, presets) {
  const isStage = kind === 'stage';
  const heading = el('header', 'activity-heading');
  const bar = el('div', 'activity-bar');
  const title = el('h1', '', isStage ? '증명 상영관' : '논증 도전');
  title.id = 'work-title';
  title.tabIndex = -1;
  bar.append(
    title,
    proofPicker(isStage ? '상영할' : '도전할', record, records, (id) => {
      location.hash = kind + '/' + id;
    }),
  );
  const nav = el('nav', 'activity-presets');
  nav.setAttribute('aria-label', isStage ? '먼저 볼 증명' : '이유를 묻는 증명');
  for (const [id, name] of presets) {
    const item = link('#' + kind + '/' + id, name);
    if (id === idOf(record)) item.setAttribute('aria-current', 'true');
    nav.append(item);
  }
  heading.append(bar, nav);
  if (record.status) {
    heading.append(el('p', 'activity-status', statuses[record.status].join(' / ')));
  }
  return heading;
}

export function activityLinks(record, kind) {
  const id = idOf(record);
  const links = el('nav', 'activity-links');
  links.setAttribute('aria-label', '이 항목으로 이어서 탐구');
  if (kind === 'stage') links.append(link('#challenge/' + id, '이 증명으로 논증 도전', 'solid action-link'));
  else links.append(link('#stage/' + id, '이 증명을 상영관에서 보기', 'outline action-link'));
  links.append(
    link('#proof/' + id, '도감 해설'),
    link('#proof/' + id + '?note=1', '탐구 노트 쓰기'),
    sourceLink(
      record.sourceUrl || 'https://files.eric.ed.gov/fulltext/ED037335.pdf#page=' + record.page,
      '원전 ' + record.page + '쪽',
    ),
  );
  const figures = new Set([...(record.figurePages || []), record.figurePage]);
  for (const page of figures) {
    if (page && page !== record.page)
      links.append(
        sourceLink('https://files.eric.ed.gov/fulltext/ED037335.pdf#page=' + page, '도판 ' + page + '쪽'),
      );
  }
  return links;
}
