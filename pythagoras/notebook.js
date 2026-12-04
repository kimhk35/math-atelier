import { geometry } from './diagram.js';
import { address, button, el, groupText, idOf, link, sourceLink } from './elements.js';

const prefix = 'atelier-pythagoras-note-v1:';
const empty = () => ({ finding: '', reason: '', updated: 0 });

export function notebookStore(storage) {
  const pending = new Map();
  function read(id) {
    if (pending.has(id)) return pending.get(id);
    try {
      const item = JSON.parse(storage.getItem(prefix + id));
      return item && typeof item.finding === 'string' && typeof item.reason === 'string' ? item : empty();
    } catch {
      return empty();
    }
  }
  function write(id, field, value) {
    if (!['finding', 'reason'].includes(field)) throw Error('Unknown notebook field');
    const note = { ...read(id), [field]: value, updated: Date.now() };
    try {
      if (note.finding.trim() || note.reason.trim()) storage.setItem(prefix + id, JSON.stringify(note));
      else storage.removeItem(prefix + id);
      pending.delete(id);
      return true;
    } catch {
      pending.set(id, note);
      return false;
    }
  }
  return { read, write };
}
let storage;
try {
  storage = globalThis.localStorage;
} catch {}
const notes = notebookStore(storage);
const hasText = (note) => Boolean(note.finding.trim() || note.reason.trim());

function question(r) {
  if (r.status === 'circular' || r.status === 'repair' || r.status === 'premise')
    return '어느 단계에서 근거를 더 확인해야 할까요?';
  if (r.status === 'example') return '이 그림이 사용하는 특별한 조건은 무엇인가요?';
  if (r.group === 'Q' || r.group === 'D') return '계산에 쓰인 양과 직각 조건은 어떻게 연결되나요?';
  return '그림에서 찾은 길이나 넓이의 관계는 무엇인가요?';
}
const reasonQuestion = '그 관계가 성립하는 이유를 자신의 말로 설명해 보세요.';

export function proofNotebook(root, r) {
  const id = idOf(r);
  const note = notes.read(id);
  const details = el('details');
  const summary = el('summary', '', '내 탐구 노트');
  const info = el('p', 'work-intro', '이 브라우저에 자동으로 저장됩니다.');
  const status = el('p', 'note-status');
  status.setAttribute('role', 'status');
  const inputs = el('div', 'note-fields');
  for (const [field, label] of [
    ['finding', question(r)],
    ['reason', reasonQuestion],
  ]) {
    const wrap = el('label', 'field', label);
    const input = el('textarea');
    input.rows = 3;
    input.value = note[field];
    input.addEventListener('input', () => {
      const saved = notes.write(id, field, input.value);
      status.textContent = saved
        ? '이 기기에 저장했습니다.'
        : '저장 공간을 사용할 수 없어 이 탭에 임시 보관했습니다.';
    });
    wrap.append(input);
    inputs.append(wrap);
  }
  details.append(summary, info, inputs, status, link('#notes', '작성한 노트 모아 보기', 'text-link'));
  root.replaceChildren(details);
  if (hasText(note)) summary.append(el('small', '', '기록 있음'));
}
export function notesRoom(root, records) {
  const top = el('div', 'room-heading');
  const heading = el('h1', '', '내 탐구 노트');
  heading.id = 'work-title';
  heading.tabIndex = -1;
  top.append(heading, link('#catalog', '증명 도감', 'text-link'));
  const entries = records
    .map((r) => [r, notes.read(idOf(r))])
    .filter(([, n]) => hasText(n))
    .sort((a, b) => b[1].updated - a[1].updated);
  const intro = el(
    'p',
    'work-intro',
    entries.length
      ? '이 브라우저에서 작성한 증명 노트 ' + entries.length + '개입니다.'
      : '증명에서 발견한 관계와 설명을 적으면 여기에 모입니다.',
  );
  const list = el('div', 'journal-list');
  for (const [r, note] of entries) {
    const item = el('article', 'journal-card');
    const header = el('h2');
    header.append(link(address(idOf(r)) + '?note=1', r.title));
    item.append(el('small', 'type-line', groupText(r)), header);
    if (note.finding.trim()) item.append(el('p', '', note.finding));
    if (note.reason.trim()) item.append(el('p', '', note.reason));
    item.append(button('기록 활동지', () => worksheet([r], { filled: true }), 'outline'));
    list.append(item);
  }
  if (!entries.length)
    list.append(link(address('A1') + '?note=1', '르장드르의 증명에서 첫 노트 쓰기', 'text-link'));
  root.replaceChildren(top, intro, list);
}

let paper;
export function worksheet(records, { filled = false, prompt, diagrams } = {}) {
  paper?.remove();
  document.getElementById('sheet-print')?.remove();
  paper = el('dialog', 'paper-modal');
  paper.id = 'paper-preview';
  paper.setAttribute('aria-label', '탐구 활동지 미리보기');
  const bar = el('div', 'paper-actions');
  bar.append(
    el('b', '', '활동지 미리보기'),
    button('인쇄 / PDF 저장', () => window.print(), 'solid'),
    button('닫기', () => paper.close(), 'outline'),
  );
  const sheet = el('article', 'worksheet');
  const title = el('header', 'sheet-head');
  const name = el('span', 'student-name', '이름 ____________________');
  title.append(
    el('small', '', 'McKay Math Atelier   /   피타고라스 정리 탐구실'),
    el('h2', '', records.length > 1 ? '두 증명 비교 활동지' : records[0].title),
    name,
  );
  sheet.append(title);
  const figs = el('div', records.length > 1 ? 'sheet-figs paired' : 'sheet-figs');
  records.forEach((r, i) => {
    const figure = el('figure');
    const caption =
      groupText(r) +
      ' / ' +
      (records.length > 1 ? r.title : /^\d/.test(r.figure) ? '원전 그림 ' + r.figure : r.figure);
    figure.append(
      el('figcaption', '', caption),
      geometry(diagrams?.[i] || r.drawing, r.title, { dark: false }),
    );
    figure.append(el('p', '', r.steps[0]));
    figs.append(figure);
  });
  sheet.append(figs);
  const first = records[0];
  const note = filled ? notes.read(idOf(first)) : empty();
  const writing =
    records.length === 1
      ? [
          [question(first), note.finding],
          [reasonQuestion, note.reason],
        ]
      : [
          [prompt || '두 증명이 같은 결론에 이르는 과정을 비교해 보세요.', ''],
          ['두 증명에서 같은 점 한 가지와 다른 점 한 가지를 적어 보세요.', ''],
        ];
  for (const [q, answer] of writing) {
    const block = el('section', 'response-block');
    block.append(el('h3', '', q), el('div', 'response-lines', answer));
    sheet.append(block);
  }
  const refs = el('footer', 'sheet-refs');
  refs.append(el('span', '', 'E. S. Loomis / The Pythagorean Proposition / 1940'));
  for (const r of records) {
    refs.append(
      sourceLink(
        r.sourceUrl || 'https://files.eric.ed.gov/fulltext/ED037335.pdf#page=' + r.page,
        groupText(r) + ' / 원전 PDF ' + r.page + '쪽',
      ),
    );
  }
  sheet.append(refs);
  paper.append(bar, sheet);
  const printed = sheet.cloneNode(true);
  printed.id = 'sheet-print';
  printed.setAttribute('aria-hidden', 'true');
  document.body.append(paper, printed);
  document.body.classList.add('with-worksheet');
  paper.addEventListener(
    'close',
    () => {
      if (document.getElementById('sheet-print') === printed)
        document.body.classList.remove('with-worksheet');
      printed.remove();
    },
    { once: true },
  );
  paper.showModal();
}
