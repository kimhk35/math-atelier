// 탐구 학습자료실: 두 실험실 100주제의 개념·학생용 활동지·교사용 자료·수업 흐름. 인쇄 4종.
import {topics as conj, groups as conjGroups} from './conjecture-topics.mjs';
import {topics as para, groups as paraGroups} from './paradox-topics.mjs';
import {conjMaterials, paraMaterials} from './materials/index.mjs';
import {search} from './catalog.mjs';
import {esc} from './lab-core.mjs';

const ROOMS = [
  {key: 'conj', title: '난제실험실', href: document.body.dataset.conj || '/conjecture-lab/', topics: conj, groups: conjGroups, mats: conjMaterials},
  {key: 'para', title: '역설 시험실', href: document.body.dataset.para || '/paradox-lab/', topics: para, groups: paraGroups, mats: paraMaterials}
];
const all = ROOMS.flatMap(r => r.topics.map((t, i) => ({...t, no: i + 1, room: r, mat: r.mats[t.id]})));
const $ = s => document.querySelector(s);
const lines = n => '<span class="ans-lines">' + '<i></i>'.repeat(n) + '</span>';
const ol = (a, ans = 0) => '<ol>' + a.map(x => '<li>' + esc(x) + (ans ? lines(ans) : '') + '</li>').join('') + '</ol>';

function section(t) {
  const m = t.mat, head = '<header class="mat-head"><div><small>' + t.room.title + ' ' + t.no + ' · ' + esc(t.group) + '</small><h3>' + esc(t.name) + '</h3>'
    + (t.title ? '<p class="mat-q">' + esc(t.title) + '</p>' : '') + '</div><div class="mat-tools"><a href="' + t.room.href + '#' + t.id + '">실험하러 가기 →</a>'
    + '<button type="button" data-print="student" data-id="' + t.id + '">학생용 인쇄</button><button type="button" data-print="teacher" data-id="' + t.id + '">교사용 인쇄</button></div></header>';
  if (!m) return '<section class="mat" id="m-' + t.id + '" data-room="' + t.room.key + '">' + head + '<p class="muted">학습자료를 준비하고 있습니다.</p></section>';
  const c = m.concept, s = m.student, tc = m.teacher, f = m.flow;
  return '<section class="mat" id="m-' + t.id + '" data-room="' + t.room.key + '">' + head
    + '<div class="mat-card concept"><h4>개념 한 장</h4><p>' + esc(c.story) + '</p><dl>' + c.terms.map(([a, b]) => '<dt>' + esc(a) + '</dt><dd>' + esc(b) + '</dd>').join('') + '</dl>'
    + '<p class="meta"><b>인물</b> ' + esc(c.person) + '</p><p class="meta"><b>지금은</b> ' + esc(c.status) + '</p></div>'
    + '<div class="mat-card student"><h4>학생용 활동지</h4><p class="sheet-title">' + esc(t.name) + ' <span>이름 ____________ 날짜 ________</span></p>'
    + '<h5>1. 먼저 예측해요</h5>' + ol(s.predict, 2) + '<h5>2. 실험해요</h5>' + ol(s.experiment) + '<p class="hint">실험: ' + (location.protocol.startsWith('http') ? location.host + t.room.href + '#' + t.id : 'Math Atelier ' + t.room.title + ' → 「' + esc(t.name) + '」') + '</p>'
    + '<h5>3. 정리해요</h5>' + ol(s.summary, 3) + '<h5>4. 생각을 넓혀요</h5>' + ol(s.extend, 2) + '</div>'
    + '<details class="mat-card teacher"><summary><h4>교사용: 예상 답·오개념·발문</h4></summary><h5>예상 답</h5>' + ol(tc.answers)
    + '<h5>자주 나오는 오개념</h5><table class="mis"><thead><tr><th>오개념</th><th>바로잡기</th></tr></thead><tbody>' + tc.misconceptions.map(([a, b]) => '<tr><td>' + esc(a) + '</td><td>' + esc(b) + '</td></tr>').join('') + '</tbody></table>'
    + '<h5>발문</h5>' + ol(tc.questions) + '</details>'
    + '<div class="mat-card flow"><h4>수업 흐름</h4><div class="flows"><div><h5>15분 (실험 한 가지)</h5>' + ol(f.m15) + '</div><div><h5>45분 (한 차시)</h5>' + ol(f.m45) + '</div></div></div>'
    + '</section>';
}

const state = {room: 'all', q: ''};
function visible() {
  const pool = all.filter(t => state.room === 'all' || t.room.key === state.room);
  const hit = new Set(search(pool, state.q).map(t => t.room.key + t.id));
  return pool.filter(t => hit.has(t.room.key + t.id));
}
function render() {
  const vis = visible(), ids = new Set(vis.map(t => t.room.key + t.id));
  document.querySelectorAll('.mat').forEach(el => { el.hidden = !ids.has(el.dataset.room + el.id.slice(2)); });
  $('#toc').innerHTML = ROOMS.filter(r => state.room === 'all' || r.key === state.room).map(r => {
    const groups = r.groups.map(g => { const ts = vis.filter(t => t.room === r && t.group === g); return ts.length ? '<li><b>' + esc(g) + '</b> ' + ts.map(t => '<a href="#m-' + t.id + '"' + (t.mat ? '' : ' class="soon"') + '>' + esc(t.name) + '</a>').join('') + '</li>' : ''; }).join('');
    return groups ? '<div class="toc-room"><h3>' + r.title + '</h3><ul>' + groups + '</ul></div>' : '';
  }).join('') || '<p class="muted">찾는 주제가 없습니다.</p>';
  $('#mat-count').textContent = vis.length + '개 주제 · 자료 ' + vis.filter(t => t.mat).length + '개';
}

function printSome(kind, sections) {
  document.querySelectorAll('.mat.print-on').forEach(el => el.classList.remove('print-on'));
  sections.forEach(el => { el.classList.add('print-on'); if (kind === 'teacher') el.querySelector('details')?.setAttribute('open', ''); });
  sections.at(-1)?.classList.add('print-last');
  document.body.classList.add('print-' + kind);
  const done = () => { document.body.classList.remove('print-student', 'print-teacher'); sections.forEach(el => el.classList.remove('print-on', 'print-last')); window.removeEventListener('afterprint', done); };
  window.addEventListener('afterprint', done);
  window.print();
}

function mount() {
  const host = $('#materials');
  host.innerHTML = '<div class="mat-bar"><label class="cat-search">주제 찾기 <input id="mat-q" type="search" placeholder="이름이나 초성으로 찾기 (예: ㅋㄹㅊ)"></label>'
    + '<div class="cat-chips" role="group" aria-label="실험실 고르기">' + [['all', '전체'], ['conj', '난제실험실'], ['para', '역설 시험실']].map(([k, n]) => '<button type="button" data-room="' + k + '" aria-pressed="' + (k === 'all') + '">' + n + '</button>').join('') + '</div>'
    + '<div class="mat-print"><button type="button" data-print-all="student">보이는 주제 학생용 모두 인쇄</button><button type="button" data-print-all="teacher">보이는 주제 교사용 모두 인쇄</button></div>'
    + '<p id="mat-count" class="cat-count"></p></div><nav id="toc" aria-label="주제 목차"></nav><div id="mat-list">' + all.map(section).join('') + '</div>';
  $('#mat-q').addEventListener('input', e => { state.q = e.target.value; render(); });
  host.querySelectorAll('[data-room]').forEach(b => { if (b.tagName !== 'BUTTON') return; b.onclick = () => { state.room = b.dataset.room; host.querySelectorAll('.cat-chips button').forEach(x => x.setAttribute('aria-pressed', String(x === b))); render(); }; });
  host.addEventListener('click', e => {
    const one = e.target.closest('[data-print]'); if (one) printSome(one.dataset.print, [document.getElementById('m-' + one.dataset.id)]);
    const many = e.target.closest('[data-print-all]'); if (many) printSome(many.dataset.printAll, [...document.querySelectorAll('.mat:not([hidden])')].filter(el => el.querySelector('.student')));
  });
  render();
  const go = () => { const id = decodeURIComponent(location.hash.slice(1)).replace(/^m-/, ''), el = document.getElementById('m-' + id); if (el) { el.hidden = false; el.scrollIntoView({block: 'start'}); el.classList.add('flash'); setTimeout(() => el.classList.remove('flash'), 1600); } };
  window.addEventListener('hashchange', go); go();
  // ?print=student|teacher&id=주제 → 인쇄 모양 미리 보기(점검용, 인쇄 창은 띄우지 않음)
  const q = new URLSearchParams(location.search), kind = q.get('print');
  if (kind === 'student' || kind === 'teacher') {
    const els = q.get('id') ? [document.getElementById('m-' + q.get('id'))].filter(Boolean) : [...document.querySelectorAll('.mat')].filter(el => el.querySelector('.student'));
    els.forEach(el => { el.classList.add('print-on'); if (kind === 'teacher') el.querySelector('details')?.setAttribute('open', ''); });
    els.at(-1)?.classList.add('print-last');
    document.body.classList.add('print-' + kind);
  }
}
mount();
