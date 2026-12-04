import {attachNotebook} from './notebook.mjs';
export const $ = selector => document.querySelector(selector);
export function setup(topics) {
  function show() {
    const links = [...document.querySelectorAll('.topics a')];
    const id = location.hash.slice(1);
    const current = Object.hasOwn(topics, id) ? id : links[0].hash.slice(1);
    for (const link of links) {
      if (link.hash === '#' + current) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    }
    const topic = topics[current];
    $('#question').textContent = topic.title;
    document.title = topic.name + ' | ' + document.querySelector('h1').textContent + ' | Math Atelier';
    $('#experiment').innerHTML = '<p>' + topic.rule + '</p><div class="work"><div class="display"></div><aside class="guide"><h3>탐구 질문</h3><p>' + topic.prompt + '</p>' + topic.guide + '<a class="source" href="https://mathworld.wolfram.com/' + topic.source + '.html">참고 자료 | Wolfram MathWorld</a></aside></div>';
    const source = $('.source');
    if (topic.sourceUrl) {
      source.href=topic.sourceUrl;
      source.textContent='참고 자료 | 스탠퍼드 철학백과';
    }
    const record = attachNotebook(current, topic.name, topic.prompt);
    topic.mount($('.display'),record);
  }
  document.querySelector('.skip').onclick = event => {
    event.preventDefault();
    document.getElementById('desk').focus();
  };
  window.addEventListener('hashchange', show);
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
