// 종이접기 공방 언어 준비(원본 origami-v2/i18n.js). model.js 다음, app.js 앞에서 실행된다.
// 영어면 500개 활동 글과 주제 이름을 미리 영어로 바꿔 두므로 app.js는 그대로 영어를 그린다.
(() => {
  'use strict';
  const D = __DATA__;
  let lang = 'ko';
  try {
    const q = new URLSearchParams(location.search).get('lang');
    if (q === 'en' || q === 'ko') { lang = q; localStorage.setItem('mckay-origami-lang', q); }
    else if (localStorage.getItem('mckay-origami-lang') === 'en') lang = 'en';
  } catch {}
  const RE = /-?\d+(\.\d+)?/g;
  const tr = (s) => {
    if (typeof s !== 'string' || !/[가-힣]/.test(s)) return s;
    const v = D.tpl[s.replace(RE, '#')];
    if (v == null) return s;
    const nums = s.match(RE) || []; let i = 0;
    return v.replace(/#/g, () => nums[i++]);
  };
  window.ORI2 = { lang, data: D, tr, ui: D.ui };
  window.L = (s) => (lang === 'en' && D.ui[s] != null ? D.ui[s] : s);
  document.documentElement.lang = lang;
  if (lang !== 'en') return;
  for (let i = 0; i < TOPICS.length; i++) TOPICS[i] = D.topics[i] || TOPICS[i];
  for (const a of ACTS) {
    a.topic = TOPICS[a.group - 1];
    for (const k of ['title', 'formula', 'q', 'explain']) a[k] = tr(a[k]);
    for (const s of a.steps) s.text = tr(s.text);
    for (const p of a.points || []) p.label = tr(p.label);
  }
})();
