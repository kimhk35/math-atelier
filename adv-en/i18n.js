// 고급수학 탐구실 영어판 (integrate-adv-en.cjs가 __DATA__를 사전으로 바꿔 넣음)
// 언어: ?lang=en|ko → 기억(localStorage mckay-advanced-lang). 영어면 화면 글·속성·제목을 사전으로 바꾼다.
(function () {
  'use strict';
  const D = __DATA__;
  const KEY = 'mckay-advanced-lang';
  const q = new URLSearchParams(location.search).get('lang');
  let lang = 'ko';
  try { if (q === 'en' || q === 'ko') localStorage.setItem(KEY, q); lang = localStorage.getItem(KEY) === 'en' ? 'en' : 'ko'; } catch (e) { if (q === 'en') lang = 'en'; }
  const KO = /[가-힣]/;
  // 사전: 앞뒤 공백을 뺀 열쇠로 찾는다
  const EX = new Map();
  for (const [k, v] of Object.entries(D)) { const t = k.trim(); if (t) EX.set(t, v.trim()); }
  // 조각 바꾸기용: 긴 것부터
  const keys = [...EX.keys()].filter((k) => KO.test(k)).sort((a, b) => b.length - a.length);
  const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const RE = keys.length ? new RegExp(keys.map(esc).join('|'), 'g') : null;
  const cache = new Map();
  function tr(s) {
    const k = s.trim();
    if (!k || !KO.test(k)) return s;
    if (cache.has(s)) return cache.get(s);
    let r = s;
    if (EX.has(k)) r = s.replace(k, EX.get(k));
    else if (RE) {
      // 조각마다 바꾸고, 한글이 남지 않을 때만 쓴다(반쯤 바뀐 글은 만들지 않음)
      const w = k.replace(RE, (m) => EX.get(m));
      if (!KO.test(w)) r = s.replace(k, w.replace(/\s{2,}/g, ' '));
    }
    cache.set(s, r);
    return r;
  }
  window.ADV_LANG = lang;
  window.ADV_TR = tr;
  function walk(root) {
    if (root.nodeType === 3) { const t = tr(root.data); if (t !== root.data) root.data = t; return; }
    if (root.nodeType !== 1) return;
    for (const a of ['aria-label', 'title', 'placeholder', 'alt']) if (root.hasAttribute(a)) { const v = root.getAttribute(a), t = tr(v); if (t !== v) root.setAttribute(a, t); }
    if (root.matches('script,style,textarea')) return;
    for (const c of root.childNodes) walk(c);
  }
  function setButtons() {
    document.querySelectorAll('[data-lang]').forEach((b) => {
      b.setAttribute('aria-pressed', String(b.dataset.lang === lang));
      b.onclick = () => { const u = new URL(location.href); u.searchParams.set('lang', b.dataset.lang); location.href = u.href; };
    });
  }
  function start() {
    setButtons();
    if (lang !== 'en') return;
    document.documentElement.lang = 'en';
    walk(document.body);
    document.title = tr(document.title);
    new MutationObserver((ms) => {
      for (const m of ms) {
        if (m.type === 'characterData') walk(m.target);
        else if (m.type === 'attributes') walk(m.target);
        else for (const n of m.addedNodes) walk(n);
      }
    }).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['aria-label', 'title', 'placeholder'] });
    const ti = document.querySelector('title');
    if (ti) new MutationObserver(() => { const t = tr(document.title); if (t !== document.title) document.title = t; }).observe(ti, { childList: true, characterData: true, subtree: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
