import {attachNotebook} from './notebook.mjs';
import {mountCatalog, isReady, statusLabel} from './catalog.mjs';
export const $ = selector => document.querySelector(selector);

// topics: 주제 데이터 배열, groups: 묶음 이름, mounts: {주제id: {mount(panel, record, topic)} 또는 함수}
// mount가 함수를 돌려주면 다른 주제로 옮길 때 그 함수를 불러 정리한다(타이머 멈춤 등).
export function setup(topics, groups, mounts) {
  const withMount = topics.map(t => {
    const m = mounts[t.id];
    return {...t, mount: typeof m === 'function' ? m : m?.mount};
  });
  const ready = withMount.filter(t => isReady(t) && t.mount);
  const roomTitle = document.querySelector('h1').textContent;
  let cleanup = null;
  function show() {
    if (cleanup) { cleanup(); cleanup = null; }
    const id = decodeURIComponent(location.hash.slice(1));
    const topic = ready.find(t => t.id === id);
    const notebook = $('#notebook');
    if (!topic) {
      $('#question').textContent = '주제 ' + topics.length + '개 가운데 하나를 골라 보세요';
      document.title = roomTitle + ' | Math Atelier';
      notebook.hidden = true;
      mountCatalog($('#experiment'), withMount.map(t => t.mount ? t : {...t, title: ''}), groups);
      return;
    }
    const i = ready.indexOf(topic), prev = ready[i - 1], next = ready[i + 1];
    $('#question').textContent = topic.title;
    document.title = topic.name + ' | ' + roomTitle + ' | Math Atelier';
    const label = statusLabel(topic);
    const nav = '<nav class="topic-nav" aria-label="주제 이동"><a href="#">← 주제 목록</a>'
      + (prev ? '<a href="#' + prev.id + '">이전: ' + prev.name + '</a>' : '')
      + (next ? '<a href="#' + next.id + '">다음: ' + next.name + '</a>' : '') + '</nav>';
    const sourceName = topic.sourceName || (topic.source?.includes('mathworld') ? 'Wolfram MathWorld' : topic.source?.includes('wikipedia') ? '위키백과(영어)' : '더 읽기');
    $('#experiment').innerHTML = nav + '<p class="topic-meta"><b>' + topic.name + '</b>' + (label ? ' <span class="cat-st st-' + topic.status + '">' + label + '</span>' : '') + '</p><p>' + topic.rule + '</p><div class="work"><div class="display"></div><aside class="guide"><h3>탐구 질문</h3><p>' + topic.prompt + '</p>' + (topic.guide || '') + (topic.source ? '<a class="source" href="' + topic.source + '">참고 자료 | ' + sourceName + '</a>' : '') + '<a class="source mat-link" href="' + (document.body.dataset.materials || '/inquiry-materials/') + '#' + topic.id + '">이 주제 학습자료 (활동지·교사용) →</a></aside></div>';
    notebook.hidden = false;
    const record = attachNotebook(topic.id, topic.name, topic.prompt);
    const done = topic.mount($('.display'), record, topic);
    cleanup = typeof done === 'function' ? done : null;
  }
  document.querySelector('.skip').onclick = event => {
    event.preventDefault();
    document.getElementById('desk').focus();
  };
  window.addEventListener('hashchange', () => { show(); $('#desk').scrollIntoView({block: 'start'}); });
  show();
}
export function numberField(label, min, max, step, initial) {
  return '<label for="parameter">' + label + '</label><form class="actions"><input required type="number" id="parameter" min="' + min + '" max="' + max + '" step="' + step + '" value="' + initial + '"><button class="primary">계산하기</button></form>';
}
export function bars(label, percent, alt=false) {
  return '<div>' + label + '</div><div class="bar' + (alt ? ' alt' : '') + '" aria-hidden="true"><i style="width:' + percent + '%"></i></div>';
}
export function pills(items) {
  return '<div class="pills">' + items.map(x => '<span>' + x + '</span>').join('') + '</div>';
}
