// 고급수학 탐구실 영어판 + 초등 그림 글 조각 번역 (2026-12-09)
// 원본: adv-en/dict.json(고급 탐구실 글 → 영어), adv-en/elem-frag.json(초등 그림 글 조각 → 영어), adv-en/i18n.js
const fs = require('fs');
const path = require('path');
const root = __dirname;
const pub = path.join(root, 'public');
const src = path.join(root, 'adv-en');
const version = '20261209-labs-en2';
const KO = /[가-힣]/;
const read = (f) => fs.readFileSync(f, 'utf8');
const once = (s, a, b, where) => { const n = s.split(a).length - 1; if (n !== 1) throw new Error('adv-en: ' + where + ' 자리 ' + n + '곳: ' + a.slice(0, 60)); return s.replace(a, () => b); };
const edit = (p, fn) => { const f = path.join(pub, p); fs.writeFileSync(f, fn(read(f))); };

// 1) 고급 탐구실 사전 검사·생성
const dict = Object.assign(Object.fromEntries(Object.entries(JSON.parse(read(path.join(root, 'origami-v2/ui-en.json')))).filter(([k, v]) => /[가-힣]/.test(k) && typeof v === 'string')), JSON.parse(read(path.join(src, 'dict.json')))); // 공용 그림 도구(visuals.js) 글은 종이접기 영어 사전에서
for (const [k, v] of Object.entries(dict)) if (KO.test(v) && k !== '한국어') throw new Error('adv-en: 한글 남은 번역 ' + k);
fs.writeFileSync(path.join(pub, 'advanced-math/adv-en.js'), read(path.join(src, 'i18n.js')).replace('const D = __DATA__;', () => 'const D = ' + JSON.stringify(dict) + ';'));

// 2) 고급 탐구실 머리글: Atelier 메뉴 + 언어 단추, 영어 변환 불러오기
edit('advanced-math/index.html', (s) => {
  const logo = /<a class="atelier-logo"[\s\S]*?<\/a>/.exec(s)?.[0];
  if (!logo) throw new Error('adv-en: logo');
  const nav = [['/#/dashboard', '처음'], ['/#/sitemap', '과정'], ['/#/rooms', '탐구관', 1], ['/euclid/', '원론'], ['/#/sheet', '학습지'], ['/#/guide', '사용설명서']]
    .map(([u, t, c]) => '<a href="' + u + '"' + (c ? ' aria-current="page"' : '') + '>' + t + '</a>').join('');
  s = s.replace(/<header class="atelier-bar">[\s\S]*?<\/header>/, () => '<header class="atelier-bar"><div class="atelier-bar-inner">' + logo + '<nav aria-label="아틀리에 탐색">' + nav + '</nav><div class="ori-lang" role="group" aria-label="언어 선택"><button type="button" data-lang="ko" lang="ko">한국어</button><button type="button" data-lang="en" lang="en">EN</button></div><button type="button" class="atelier-theme">어두운 화면</button></div></header>');
  s = once(s, '<p class="atelier-kicker">ADVANCED MATHEMATICS / 영재고 심화 탐구</p>', '<p class="atelier-kicker"><a href="/#/rooms">탐구관</a> / <span>영재고 심화 탐구</span></p>', 'advanced-math/index.html');
  s = once(s, '</head>', '<link rel="stylesheet" href="/origami/upgrade.css?v=' + version + '"></head>', 'advanced-math/index.html');
  return once(s, '</body></html>', '<script src="adv-en.js?v=' + version + '"></script></body></html>', 'advanced-math/index.html');
});

// 3) Atelier: 영어 모드에서 고급 실험으로 가면 영어판으로
edit('atelier.js', (s) => once(s, 'location.replace("advanced-math/#" + a.id.replace("advanced-", ""))', 'location.replace("advanced-math/" + (H.language === "en" ? "?lang=en" : "") + "#" + a.id.replace("advanced-", ""))', 'atelier.js'));

// 4) 초등 그림 글 조각: 사전에 올리고, 문장 전체가 없을 때 조각을 긴 것부터 바꾸는 규칙 추가
const frag = JSON.parse(read(path.join(src, 'elem-frag.json')));
const F = {};
for (const [k, v] of Object.entries(frag)) { if (KO.test(v)) throw new Error('adv-en: 조각 한글 ' + k); const t = k.trim(); if (t && KO.test(t)) F[t] = v.trim(); }
edit('lab-chunks/en-ui.js', (s) => s.includes('export const EN_FRAG') ? s : s + '\n// 초등 그림 글 조각 (integrate-adv-en.cjs)\nexport const EN_FRAG = ' + JSON.stringify(F) + ';\n');
edit('atelier.js', (s) => {
  s = once(s, 'import { EN_UI, EN_PAT } from "./lab-chunks/en-ui.js";', 'import { EN_UI, EN_PAT, EN_FRAG } from "./lab-chunks/en-ui.js";', 'atelier.js');
  return once(s, '  if (z !== k && !Y.test(z)) return e.replace(k, z);\n  return e;\n}',
    '  if (z !== k && !Y.test(z)) return e.replace(k, z);\n  // 조각 바꾸기: 사전·조각 사전의 글을 긴 것부터 바꿔 한글이 남지 않으면 쓴다\n  if (!FRAG_RE) { let ks = [...new Set([...Object.keys(EN_FRAG), ...Object.keys(C).filter((t) => t.length > 1)])].filter((t) => Y.test(t)).sort((a, b) => b.length - a.length); FRAG_RE = new RegExp(ks.map((t) => t.replace(/[.*+?^${}()|[\\]\\\\]/g, "\\\\$&")).join("|"), "g"); }\n  let w = k.replace(FRAG_RE, (m) => EN_FRAG[m] ?? C[m] ?? m).replace(/\\s{2,}/g, " ");\n  if (w !== k && !Y.test(w)) return e.replace(k, w);\n  return e;\n}\nvar FRAG_RE = null;', 'atelier.js');
});

edit('atelier.js', (s) => once(s, '  for (const t of g) { const e = ENL.EN[t.id]; if (!e) continue;', '  FRAG_RE = null; // 실험 사전이 들어왔으니 조각 목록을 다시 만든다\n  for (const t of g) { const e = ENL.EN[t.id]; if (!e) continue;', 'atelier.js ensureEN'));
edit('lab-chunks/en-ui.js', (s) => s.includes('// 번호 붙은 미션') ? s : s + "\n// 번호 붙은 미션 이름\nEN_PAT.push([/^(\\d+)\\. (.+)$/, (m, tr) => ok(m[1] + '. ' + tr(m[2]))]);\n");
edit('sw.js', (t) => t.replace(/const VERSION = "[^"]+";/, 'const VERSION = "' + version + '";'));
edit('index.html', (t) => t.replace(/src="atelier\.js\?v=[^"]+"/, 'src="atelier.js?v=' + version + '"'));
console.log('Advanced lab English: ' + Object.keys(dict).length + ' strings; elementary picture fragments: ' + Object.keys(F).length + '.');
