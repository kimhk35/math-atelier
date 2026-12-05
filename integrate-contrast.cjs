'use strict';
// 밝은·어두운 화면 가독성 손질 (2026-12-05 전체 점검)
// 원래 파일은 그대로 두고, 빌드된 public/ 문서에 손질 파일을 붙이거나 어두운 화면 연결 코드를 넣는다.
//  - Atelier 본 화면: contrast/atelier-contrast.css → /atelier-ui/contrast.css
//  - 탐구 꾸러미·고등 수학: contrast/subsite-contrast.css → /atelier-ui/subsite-contrast.css
//  - 피타고라스 탐구실: "컴퓨터 설정이 어두울 때만" 규칙을 "Atelier에서 어두운 화면을 골랐을 때"로 바꾼다
//  - 사용설명서·큐브 실험실: Atelier의 테마 선택(mckay-theme)을 읽게 하고, 흐린 글자를 진하게
const fs = require('node:fs');
const path = require('node:path');

const version = '20261205-contrast';
const pub = (f) => path.join('public', f);

function edit(file, fn) {
  const before = fs.readFileSync(pub(file), 'utf8');
  const after = fn(before);
  if (before === after) throw Error('Missing contrast integration in ' + file);
  fs.writeFileSync(pub(file), after);
}
function insert(text, anchor, replacement, file) {
  const i = text.indexOf(anchor);
  if (i < 0) throw Error('Missing contrast anchor in ' + file + ': ' + anchor);
  if (i !== text.lastIndexOf(anchor)) throw Error('Contrast anchor is not unique in ' + file + ': ' + anchor);
  return text.replace(anchor, () => replacement);
}
const link = (href) => `<link rel="stylesheet" href="${href}?v=${version}">`;

// 1) 손질 파일 복사
fs.copyFileSync(path.join('contrast', 'atelier-contrast.css'), pub('atelier-ui/contrast.css'));
fs.copyFileSync(path.join('contrast', 'subsite-contrast.css'), pub('atelier-ui/subsite-contrast.css'));

// 2) Atelier 본 화면: 맨 마지막 스타일 뒤에 붙인다
fs.copyFileSync(path.join('contrast', 'svg-text-contrast.js'), pub('atelier-ui/svg-text-contrast.js'));
edit('index.html', (t) => insert(t, '</head>', link('/atelier-ui/contrast.css') + `<script defer src="/atelier-ui/svg-text-contrast.js?v=${version}"></script></head>`, 'index.html'));

// 3) 탐구 꾸러미(3곳)·고등 수학
for (const f of ['exploration-pack/index.html', 'exploration-pack/classroom/index.html', 'exploration-pack/denominator/index.html', 'advanced-math/index.html']) {
  edit(f, (t) => insert(t, '</head>', link('/atelier-ui/subsite-contrast.css') + '</head>', f));
}

// 종이접기: 문서에 </head>가 없어 <body 앞에 붙인다(단계 표시 동그라미 색 손질)
edit('origami/index.html', (t) => insert(t, '<body', link('/atelier-ui/subsite-contrast.css') + '<body', 'origami/index.html'));

// 4) 피타고라스 탐구실
const THEME_BOOT = `<script>(()=>{let t=null;try{t=localStorage.getItem('mckay-theme')}catch{}const d=t?t==='dark':matchMedia('(prefers-color-scheme: dark)').matches;document.documentElement.dataset.theme=d?'dark':'light';addEventListener('storage',e=>{if(e.key==='mckay-theme'&&e.newValue)document.documentElement.dataset.theme=e.newValue})})();</script>`;
// @media (prefers-color-scheme: dark) { 규칙들 } → :root[data-theme="dark"] 규칙들
function mediaDarkToAttr(css, file) {
  const OPEN = /@media\s*\(prefers-color-scheme:\s*dark\)\s*\{/g;
  let out = '', last = 0, m, n = 0;
  while ((m = OPEN.exec(css))) {
    let depth = 1, i = OPEN.lastIndex;
    for (; i < css.length && depth; i++) depth += css[i] === '{' ? 1 : css[i] === '}' ? -1 : 0;
    const body = css.slice(OPEN.lastIndex, i - 1);
    if (/@/.test(body)) throw Error('Nested at-rule inside dark media in ' + file);
    const rules = body.replace(/([^{}]+)\{([^{}]*)\}/g, (_, sel, decl) => {
      const s = sel.split(',').map((x) => x.trim()).filter(Boolean).map((x) => (/^(:root|html)\b/.test(x) ? ':root[data-theme="dark"]' + x.replace(/^(:root|html)/, '') : ':root[data-theme="dark"] ' + x)).join(',\n');
      return `${s} {${decl}}`;
    });
    out += css.slice(last, m.index) + '/* 어두운 화면: Atelier 선택을 따름 (integrate-contrast.cjs) */\n' + rules;
    last = i; OPEN.lastIndex = i; n++;
  }
  if (!n) throw Error('No dark media blocks in ' + file);
  return out + css.slice(last);
}
edit('pythagoras/lab.css', (t) => mediaDarkToAttr(t, 'pythagoras/lab.css'));
edit('pythagoras/index.html', (t) => insert(t, '<head>', '<head>\n    ' + THEME_BOOT, 'pythagoras/index.html'));

// 5) 사용설명서: Atelier의 선택을 읽고, 설명서 안 단추로 바꾸면 Atelier에도 저장. 밝은 화면의 금색 글자는 진하게
const GUIDE = 'guide/McKay-Math-Atelier-Guide.html';
edit(GUIDE, (t) =>
  insert(
    t,
    '<head>',
    `<head><script>(()=>{try{const t=localStorage.getItem('mckay-theme');if(t==='dark'||t==='light')document.documentElement.dataset.theme=t}catch{}new MutationObserver(()=>{const v=document.documentElement.dataset.theme;if(v==='dark'||v==='light')try{localStorage.setItem('mckay-theme',v)}catch{}}).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']})})();</script><style>:root:not([data-theme=dark]){--gold:#8f6418}:root:not([data-theme=dark]) .tip b{color:#7a5412}:root[data-theme=dark] .tip b{color:#e8bd6c}@media (prefers-color-scheme:dark){:root:not([data-theme=light]){--gold:#e0b062}}main li,main p{overflow-wrap:anywhere}</style>`,
    GUIDE,
  ),
);

// 6) 큐브 실험실: Atelier 선택을 읽어 어두운 화면 켜기(실험 화면 안에 끼워져 있어도 따라감), 흐린 회색 글자 진하게
edit('cube-lab/index.html', (t) =>
  insert(
    t,
    '</body>',
    `<style>html:not(.dark){--muted:#5c6a63}.tab,footer,.empty,.stage-tag,#face-count small,.intro-note>span,.segmented button{color:var(--muted)!important}.net-face h3{color:#4c5c50}footer .brand-footer{color:#3f5f49!important}html.dark .drag-mode,html.dark .segmented,html.dark .history{background:#1a302b;border-color:var(--line)}html.dark .drag-mode button,html.dark .segmented button{color:var(--muted)!important}html.dark .drag-mode button.active,html.dark .segmented button.active{background:#24433b;color:#eef6f1!important}html.dark .stage-steps li.done{color:#9fe0c4}html.dark .net-face{background:#1a302b;border-color:var(--line)}html.dark .net-face h3{color:var(--muted)}html.dark footer .brand-footer{color:#9fd3b5!important}html.dark #viewport{background:radial-gradient(circle at 50% 50%,#2b4842 0%,#1d3531 56%,#162a26 100%)}</style><script>(()=>{const apply=()=>{let t=null;try{t=localStorage.getItem('mckay-theme')}catch{}const d=t?t==='dark':matchMedia('(prefers-color-scheme: dark)').matches;if(window.CubeLabAPI&&CubeLabAPI.theme)CubeLabAPI.theme(d);else document.documentElement.classList.toggle('dark',d)};apply();addEventListener('storage',e=>{if(e.key==='mckay-theme')apply()})})();</script></body>`,
    'cube-lab/index.html',
  ),
);

// 7) 밝은/어두운 단추 이름 통일: 「라이트/다크」「밝게/다크」 → 「밝은 화면/어두운 화면」(누르면 바뀔 화면)
edit('atelier.js', (t) => {
  const from = '<span>${v ? "라이트" : "다크"}</span>';
  const n = t.split(from).length - 1;
  if (n !== 2) throw Error('Theme label expected twice in atelier.js, found ' + n);
  return t.replaceAll(from, '<span>${v ? "밝은 화면" : "어두운 화면"}</span>');
});
edit('lab-chunks/en-ui.js', (t) => insert(t, '"다크": "Dark",', '"다크": "Dark", "밝은 화면": "Light", "어두운 화면": "Dark",', 'lab-chunks/en-ui.js'));
edit(GUIDE, (t) => {
  t = insert(t, '<button type="button" id="theme">다크</button>', '<button type="button" id="theme">어두운 화면</button>', GUIDE);
  t = insert(t, '머리글 오른쪽의 ‘다크’ 단추로', '머리글 오른쪽의 ‘어두운 화면’ 단추로', GUIDE);
  return insert(t, 'b.textContent=dark()?"밝게":"다크"', 'b.textContent=dark()?"밝은 화면":"어두운 화면"', GUIDE);
});

// 8) 입체 수업실(solid-classroom): 어두운 화면 새로 만들기 + 밝은 화면 흐린 글자 진하게
//    solid-dark-auto.css = contrast/tools/gen-dark-page.cjs로 만든 자동 색, solid-polish.css = 손 다듬기
fs.copyFileSync(path.join('contrast', 'solid-dark-auto.css'), pub('atelier-ui/solid-dark-auto.css'));
fs.copyFileSync(path.join('contrast', 'solid-polish.css'), pub('atelier-ui/solid-polish.css'));
for (const f of ['solid-classroom/index.html', 'solid-classroom/offline.html']) {
  edit(f, (t) => {
    t = insert(t, '<head>', '<head>' + THEME_BOOT, f);
    // 원래 스타일 뒤에 읽히도록 마지막 </head> 바로 앞에
    const i = t.lastIndexOf('</head>');
    if (i < 0) throw Error('Missing </head> in ' + f);
    return t.slice(0, i) + link('/atelier-ui/solid-dark-auto.css') + link('/atelier-ui/solid-polish.css') + `<script defer src="/atelier-ui/theme-button.js?v=${version}" data-slot="header .badge"></script>` + t.slice(i);
  });
}

// 9) 개선 안내 화면(enhancements.html, 심화 실험 8개를 따로 여는 곳): Atelier 손질 파일을 같이 쓴다
edit('enhancements.html', (t) =>
  insert(
    t,
    '</head>',
    THEME_BOOT + link('atelier-ui/contrast.css') + link('atelier-ui/enhancements.css') + `<script defer src="atelier-ui/svg-text-contrast.js?v=${version}"></script><script defer src="atelier-ui/theme-button.js?v=${version}" data-slot="header .ap-back" data-place="before"></script></head>`,
    'enhancements.html',
  ),
);
fs.copyFileSync(path.join('contrast', 'enhancements.css'), pub('atelier-ui/enhancements.css'));
fs.copyFileSync(path.join('contrast', 'theme-button.js'), pub('atelier-ui/theme-button.js'));

// 9-1) 업데이트 소식: 밝은 화면의 갈색 안내 글자(p.where, 대비 4.03)를 진하게
edit('updates/index.html', (x) => insert(x, '</head>', '<style>html:not([data-theme=dark]) p.where{color:#83540f}</style></head>', 'updates/index.html'));

// 10) 하위 화면 글자 크기: Atelier에서 고른 「크게/더 크게」(atelier-reading:v1)를 따라 화면 전체를 그 비율만큼 확대한다.
//     하위 화면은 글자 크기를 px로 정한 곳이 많아 바탕 글자 크기만 바꾸면 커지지 않으므로 zoom을 쓴다.
//     고르지 않았으면(저장값 없음) 원래 크기 그대로. 다른 탭에서 바꾸면 바로 따라간다.
//     끌기·그리기가 있는 화면(피타고라스·종이접기·큐브·입체 수업실·개선 안내)은 넣지 않는다: 확대하면 브라우저가
//     마우스 위치와 그림 위치를 다른 기준으로 재서 누른 곳이 어긋난다(2026-12-05 SVG 가운데가 (240,129) 대신 (84,55)로 잡힘).
const READING_BOOT = `<script>(()=>{const K='atelier-reading:v1',Z={large:1.125,extra:1.3125},a=()=>{let v=null;try{v=localStorage.getItem(K)}catch{}document.documentElement.style.zoom=Z[v]?String(Z[v]):'';};a();addEventListener('storage',e=>{if(e.key===K)a()})})();</script>`;
for (const f of [
  'exploration-pack/index.html', 'exploration-pack/classroom/index.html', 'exploration-pack/denominator/index.html', 'advanced-math/index.html', 'fair-share/index.html',
  GUIDE, 'updates/index.html',
]) {
  edit(f, (t) => {
    const m = /<head[^>]*>/.exec(t);
    if (!m) throw Error('Missing <head> in ' + f);
    return t.slice(0, m.index + m[0].length) + READING_BOOT + t.slice(m.index + m[0].length);
  });
}

console.log('Contrast polish: Atelier, 4 subsites, pythagoras dark link, guide, cube-lab, theme button names, solid-classroom, enhancements, reading size on 7 reading pages.');
