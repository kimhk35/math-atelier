// 유클리드 원론 증명 탐구실(/euclid/)을 Atelier에 붙인다.
// 원본: euclid/dist (고칠 때는 euclid/README.md 참고) → public/euclid 로 복사하고,
// Atelier 목록·첫 화면 카드·검색·새 소식·업데이트 소식·오프라인 설정을 고친다.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

// 공개하는 날에 맞춰 바꾼다.
const RELEASE = { iso: '2026-12-08', ko: '2026년 12월 8일', short: '12월 8일' };
const version = RELEASE.iso.replaceAll('-', '') + '-euclid';
const src = path.join('euclid', 'dist');

// 1) 원본 검사: 13권 465개 명제가 모두 있는지
const ctx = vm.createContext({ globalThis: {} });
ctx.globalThis = ctx;
for (const f of ['edition.js', 'catalog.js']) vm.runInContext(fs.readFileSync(path.join(src, f), 'utf8'), ctx, { filename: f });
const catalog = ctx.ATLAS_CATALOG;
if (!Array.isArray(catalog) || catalog.length !== 465) throw Error('Euclid catalogue must have 465 propositions');
const books = ctx.EDITION.books;
if (books.length !== 13) throw Error('Euclid edition must have 13 books');
for (const p of catalog) if (!p.id || !p.title || !p.ko) throw Error('Incomplete Euclid proposition ' + p.id);

// 2) 복사
fs.cpSync(src, path.join('public', 'euclid'), { recursive: true });

// 3) Atelier 검색용 명제 목록 (검색창을 열 때만 불러온다)
const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII'];
const rows = catalog.map((p) => {
  const [b, n] = p.id.split('.');
  return [+b, +n, p.title, p.ko];
});
const bookNames = books.map((b) => b[1]);
fs.writeFileSync(
  path.join('public', 'euclid', 'atelier-search.js'),
  '// 만든 곳: integrate-euclid.cjs (직접 고치지 않는다)\n' +
    'const R=' + JSON.stringify(ROMAN) + ',B=' + JSON.stringify(bookNames) + ',P=' + JSON.stringify(rows) + ';\n' +
    fs.readFileSync(path.join('euclid', 'atelier-search.template.js'), 'utf8'),
);

// 3-1) 교과서·Atelier 실험 연결 (원본: euclid/links.json)
const links = JSON.parse(fs.readFileSync(path.join('euclid', 'links.json'), 'utf8'));
const stdText = fs.readFileSync(path.join('public', 'lab-chunks', 'standards.js'), 'utf8');
const grab = (name) => JSON.parse(new RegExp('export const ' + name + ' = (\\{.*?\\});', 's').exec(stdText)[1]);
const STD = grab('STD'), SUBJ = grab('SUBJ');
const subjOf = (c) => SUBJ[Object.keys(SUBJ).filter((k) => c.startsWith(k)).sort((a, b) => b.length - a.length)[0]] || '';
const atelierText = fs.readFileSync(path.join('public', 'atelier.js'), 'utf8') + fs.readdirSync(path.join('public', 'lab-chunks')).filter((f) => f.endsWith('.js')).map((f) => fs.readFileSync(path.join('public', 'lab-chunks', f), 'utf8')).join('');
const euData = {}, byLab = {}, byStd = {};
const codeOf = (id) => { const [b, n] = id.split('.'); return ROMAN[+b] + '.' + n; };
for (const [id, v] of Object.entries(links)) {
  if (id.startsWith('_')) continue;
  const p = catalog.find((x) => x.id === id);
  if (!p) throw Error('links.json: unknown proposition ' + id);
  for (const c of v.std) { if (!STD[c]) throw Error('links.json: unknown standard ' + c); (byStd[c] ||= []).push([id, codeOf(id), p.title]); }
  for (const l of v.labs) {
    if (!links._titles[l]) throw Error('links.json: missing title for lab ' + l);
    if (!atelierText.includes('"' + l + '"')) throw Error('links.json: unknown Atelier lab ' + l);
    (byLab[l] ||= []).push([id, codeOf(id), p.title]);
  }
  euData[id] = { std: v.std.map((c) => [c, STD[c], subjOf(c)]), labs: v.labs.map((l) => [l, links._titles[l]]) };
}
fs.writeFileSync(path.join('public', 'euclid', 'links-data.js'), '// 만든 곳: integrate-euclid.cjs (원본 euclid/links.json)\nglobalThis.EUCLID_LINKS=' + JSON.stringify(euData) + ';\n');
fs.writeFileSync(path.join('public', 'euclid', 'atelier-links.js'), '// 만든 곳: integrate-euclid.cjs (원본 euclid/links.json)\nconst M=' + JSON.stringify(byLab) + ',S=' + JSON.stringify(byStd) + ';\n' + fs.readFileSync(path.join('euclid', 'atelier-links.template.js'), 'utf8'));

function edit(file, fn) {
  const full = path.join('public', file);
  const before = fs.readFileSync(full, 'utf8');
  const after = fn(before);
  if (before === after) throw Error('Missing build integration in ' + file);
  fs.writeFileSync(full, after);
}
function insert(text, anchor, replacement) {
  if (!text.includes(anchor)) throw Error('Missing Atelier anchor: ' + anchor);
  if (text.indexOf(anchor) !== text.lastIndexOf(anchor)) throw Error('Atelier anchor is not unique: ' + anchor);
  return text.replace(anchor, () => replacement);
}

// 4) Atelier 본체: 특별관 '역사 속 수학 실험 › 고대의 실험'에 등록, 첫 화면 카드, 검색
const catalogueItem = {
  id: 'euclid-elements',
  module: 'euclid-elements',
  grade: 16,
  unit: 1,
  lesson: '1.1',
  title: '유클리드 원론 증명 탐구실',
  type: '조작',
  time: '20분',
  color: '#1f4a3a',
  tags: ['유클리드', '원론', '기하학 원론', '증명', '작도', '명제', '공준', '피타고라스', '정다면체', '소수', '그리스어', '고대 그리스'],
  desc: '원론 13권 465개 명제를 도형과 함께 단계별로 읽고 그리스어·영어·한국어로 대조합니다. 명제 연결 지도와 칠판 수업 도구를 함께 써요.',
  obs: ['첫 작도 I.1의 정삼각형이 인용을 따라 I.47 피타고라스 정리까지 이어집니다.'],
  q: '2,300년 전의 증명은 어떤 약속에서 출발해 정리를 하나씩 쌓아 올렸을까요?',
  formula: 'I.1 → I.11 → I.46 → I.47',
  links: ['pythagoras-proof-lab'],
  npred: 1,
};
const startCard =
  '<a class="v3-rc v3-start" href="/euclid/"><span class="v3-rc-thumb" aria-hidden="true"><img src="/euclid/og.png" alt="" style="width:100%;height:100%;object-fit:cover"></span><span class="v3-rc-tx"><b>유클리드 원론 증명 탐구실</b><small>13권 465개 명제 · 세 언어 대조</small></span></a>';
const elIcon = '<svg class="ic" viewBox="0 0 20 20" aria-hidden="true"><circle cx="7.5" cy="11" r="5.5"/><circle cx="12.5" cy="11" r="5.5"/><path d="M7.5 11h5L10 6.2z"/></svg>';
const navItem = '<a href="/euclid/" class="nv-euclid">' + elIcon + '<span class="nv-t">원론</span><b class="nv-new">NEW</b><small class="nv-d">유클리드 13권</small></a>';
const band =
  '<a class="eu-band" href="/euclid/"><svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="24" cy="36" r="18" fill="none" stroke="#bfe9d8" stroke-width="2"/><circle cx="40" cy="36" r="18" fill="none" stroke="#bfe9d8" stroke-width="2"/><path d="M24 36L40 36L32 20.4Z" fill="#f0c46a" stroke="#fff" stroke-width="2"/></svg>' +
  '<span class="eu-tx"><b>유클리드 원론 증명 탐구실</b><p>13권 465개 명제를 그림과 함께 읽고, 직접 작도하고, 증명을 이어 봐요.</p><span class="eu-chips"><span>직접 작도 10</span><span>추론 문제 117</span><span>뿌리 나무</span><span>교과서 연결 42</span></span></span><span class="eu-go">원론 탐구실 열기 →</span></a>';
edit('atelier.js', (text) => {
  text = insert(text, 'for (const lab of PLUS_LABS)', 'g.push(' + JSON.stringify(catalogueItem) + ');\nfor (const lab of PLUS_LABS)');
  text = insert(
    text,
    'function thumbOf(t) {',
    'function thumbOf(t) {\n  if(t.module==="euclid-elements")return \x60<svg viewBox="0 0 200 120"><image href="/euclid/og.png" width="200" height="120" preserveAspectRatio="xMidYMid slice"/></svg>\x60;',
  );
  text = insert(
    text,
    'if(e[0] === "lab" && a?.module === "pythagoras-proofs")',
    'if(e[0] === "lab" && a?.module === "euclid-elements"){ location.replace("/euclid/"); return; }\n  if(e[0] === "lab" && a?.module === "pythagoras-proofs")',
  );
  text = insert(text, '<h2>새로 열린 곳</h2></div><div class="v3-rcrow">', '<h2>새로 열린 곳</h2></div><div class="v3-rcrow">' + startCard);
  // 위쪽 메뉴: 특별관 다음에 「원론」 칸(2026-12-08 사용자 요청: 잘 보이는 메뉴)
  text = insert(text, '<small class="nv-d">역설 · 역사 · 퍼즐</small></a>', '<small class="nv-d">역설 · 역사 · 퍼즐</small></a>' + navItem);
  // 첫 화면: 큰 제목 바로 아래 띠
  return insert(text, '</dl></div></section><div class="v3-home">', '</dl></div></section>' + band + '<div class="v3-home">');
});
edit('atelier.js', (text) => {
  // 검색창: 실험 결과 아래에 원론 명제도 함께 보여 준다
  return insert(
    text,
    `ul.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: "nearest" });`,
    `ul.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: "nearest" });\n    if (q.length && !code) { if (window.EUF) window.EUF(ul, q, KS); else if (!window.EUF_LOADING) { window.EUF_LOADING = 1; import("/euclid/atelier-search.js?v=${version}").then((m) => { window.EUF = m.default; if (ul.isConnected) draw(); }).catch(() => { window.EUF_LOADING = 0; }); } }`,
  );
});
edit('index.html', (s) =>
  s
    .replace(/src="atelier\.js\?[^"]+"/, 'src="atelier.js?v=' + version + '"')
    .replace(/src="updates\/notice\.js\?[^"]+"/, 'src="updates/notice.js?v=' + version + '"')
    .replace('</body>', '<script type="module" src="/euclid/atelier-links.js?v=' + version + '"></script>\n</body>')
    .replace('</head>', '<link rel="stylesheet" href="/atelier-ui/euclid-entry.css?v=' + version + '">\n</head>'),
);
fs.copyFileSync(path.join('euclid', 'atelier-entry.css'), path.join('public', 'atelier-ui', 'euclid-entry.css'));
edit('lab-chunks/en-ui.js', (t) => insert(t, '"다크": "Dark",', '"다크": "Dark", "원론": "Elements", "유클리드 13권": "Euclid, 13 books", "유클리드 원론 증명 탐구실": "Euclid\'s Elements proof room", "원론 탐구실 열기 →": "Open the Elements room →",'));

// 5) 새 소식 창과 업데이트 소식
const announcement =
  '<p class="an-intro">정삼각형을 그리는 첫 작도부터 다섯 정다면체까지, 유클리드 원론 13권을 한곳에서 읽어 보세요.</p><p>465개 명제를 도형과 함께 한 단계씩 넘기며 그리스어·영어·한국어로 대조할 수 있습니다. 제1권 작도 문제 10개는 컴퍼스와 자로 직접 그려 보고, 뿌리 나무로 한 명제가 기대는 앞 명제를 공준까지 펼쳐 볼 수 있습니다.</p><p>읽은 명제는 이 기기에 남아 이어 읽기가 되고, 42개 명제에서 교과서 성취기준과 Atelier 실험으로 바로 건너갑니다. 어두운 화면과 글자 크기는 Atelier와 함께 맞춰집니다.</p><p><a class="an-more" href="/euclid/">유클리드 원론 증명 탐구실 열기</a></p>';
edit('updates/notice-content.js', () => 'export const NOTICE_TITLE = "유클리드 원론 증명 탐구실을 열었습니다";\nexport const NOTICE_BODY = ' + JSON.stringify(announcement) + ';\n');
edit('updates/notice.js', (s) =>
  s
    // 피타고라스 쪽이 판 이름을 자주 바꾸므로(theatre → predict-more …) 이름과 상관없이 바꾼다
    .replace(/\d{8}-pythagoras-[a-z-]+/g, version)
    .replaceAll('2026년 12월 4일', RELEASE.ko)
    .replaceAll('/updates/#pythagoras-lab', '/updates/#euclid')
    .replace('<span>NEW</span>피타고라스 정리 탐구실', '<span>NEW</span>유클리드 원론 탐구실')
    // 위쪽 메뉴·첫 화면 띠가 생겼으므로 오른쪽 아래 작은 NEW 단추는 띄우지 않는다(2026-12-08)
    .replace('document.body.append(newsLink);', ''),
);
edit('updates/notice-policy.js', (s) => s.replace(/const NOTICE_KEY = '[^']+'/, "const NOTICE_KEY = 'mckay-notice-" + RELEASE.iso + "-euclid-hidden-day'"));
edit('updates/index.html', (s) => {
  s = insert(s, '<nav class="toc" aria-label="날짜">', '<nav class="toc" aria-label="날짜"><a href="#euclid">' + RELEASE.short + ' / 유클리드 원론 증명 탐구실</a>');
  return insert(
    s,
    '<section class="day" id="pythagoras-lab">',
    '<section class="day" id="euclid"><h2><time datetime="' + RELEASE.iso + '">' + RELEASE.ko + '</time> <small>유클리드 원론 증명 탐구실</small></h2><p>유클리드 원론 13권 465개 명제를 도형과 함께 한 단계씩 읽을 수 있습니다. 그리스어 원문과 히스의 영어 번역, 새 한국어 번역을 나란히 대조하고, 명제 연결 지도로 인용을 따라가 보세요. 증명 교실에서는 다음 문장을 가린 칠판 수업, 문장 잇기 1,383문제, 권마다 세 명제씩 39개 명제의 추론 문제 117개, 활동지 인쇄를 할 수 있습니다. 제1권 작도 문제 10개는 컴퍼스와 자로 직접 그려 보고, 뿌리 나무로 증명이 기대는 앞 명제를 공준까지 펼쳐 볼 수 있습니다. 읽은 명제와 별표는 이 기기에 남아 이어 읽기가 되고, 42개 명제에는 교과서 성취기준과 Atelier 실험 바로가기가 붙어 있습니다. 반대로 Atelier 실험 화면에서도 「원론에서 원문 읽기」로 건너갈 수 있습니다. 어두운 화면과 글자 크기는 Atelier와 같은 설정을 따릅니다. Atelier 검색창에서 「피타고라스」나 「I.47」을 치면 원론 명제도 함께 찾아 줍니다.</p><p><a class="an-more" href="/euclid/">유클리드 원론 증명 탐구실 열기</a></p></section><section class="day" id="pythagoras-lab">',
  );
});

// 6) 오프라인 보관: 새 버전 표시, 전자책(13MB)은 기기에 보관하지 않는다
edit('sw.js', (s) => {
  s = s.replace(/const VERSION = "[^"]+";/, 'const VERSION = "' + version + '";');
  return insert(s, 'const SKIP = [', 'const SKIP = [/\\/euclid\\/downloads\\//, ');
});

console.log('Euclid Elements: ' + catalog.length + ' propositions in ' + books.length + ' books at /euclid/.');
