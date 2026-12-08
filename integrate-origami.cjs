// 종이접기 공방 고도화(2026-12-09): Atelier 머리글·언어 단추, 주제 지도, 예측 먼저, 휴대폰 단추 띠, 주제 학습지, 영어판 500개.
// 원본: origami-v2/(en.json·ui-en.json·branches.json·i18n.js·upgrade.js·upgrade.css). build.cjs에서 integrate-rooms 다음에 부른다.
const fs = require('node:fs');
const path = require('node:path');

const version = '20261209-origami';
const NEW_UNTIL = '2027-01-08T00:00:00+09:00'; // 연 날(12-09 공개 예정) 기준 30일
const src = (f) => path.join('origami-v2', f);
const pub = (f) => path.join('public', f);
const json = (f) => JSON.parse(fs.readFileSync(src(f), 'utf8'));
function edit(file, fn) {
  const before = fs.readFileSync(pub(file), 'utf8');
  const after = fn(before);
  if (before === after) throw Error('Missing origami integration in ' + file);
  fs.writeFileSync(pub(file), after);
}
function once(text, anchor, replacement, file) {
  const n = text.split(anchor).length - 1;
  if (n !== 1) throw Error('Origami anchor must appear once in ' + file + ' (found ' + n + '): ' + anchor.slice(0, 80));
  return text.replace(anchor, () => replacement);
}

// 1) 자료 검사: 주제 지도는 50주제를 한 번씩, 영어 틀은 500개 활동 글을 모두 덮어야 한다
delete require.cache[require.resolve('./origami/model.js')];
const { TOPICS, ACTS } = require('./origami/model.js');
const EN = json('en.json'), UI = json('ui-en.json'), BR = json('branches.json').branches;
delete EN._note; delete UI._note;
const seen = BR.flatMap((b) => b.t).sort((a, b) => a - b);
if (seen.length !== TOPICS.length || seen.some((t, i) => t !== i + 1)) throw Error('Origami: branches must list topics 1..' + TOPICS.length + ' once each');
if (EN.topics.length !== TOPICS.length) throw Error('Origami: English topic count');
const RE = /-?\d+(\.\d+)?/g, norm = (s) => String(s).replace(RE, '#');
const tr = (s) => { if (!/[가-힣]/.test(s)) return s; const v = EN.tpl[norm(s)]; if (v == null) return null; const nums = String(s).match(RE) || []; let i = 0; return v.replace(/#/g, () => nums[i++]); };
const missing = new Set();
for (const a of ACTS) for (const s of [a.title, a.formula, a.q, a.explain, ...a.steps.map((x) => x.text), ...(a.points || []).map((p) => p.label)]) if (tr(s) == null) missing.add(norm(s));
if (missing.size) throw Error('Origami: English template missing for ' + [...missing].slice(0, 3).join(' | '));
for (const [k, v] of Object.entries(EN.tpl)) if ((k.match(/#/g) || []).length !== (v.match(/#/g) || []).length) throw Error('Origami: placeholder count differs: ' + k);

// 2) 파일 넣기
const data = { tpl: EN.tpl, topics: EN.topics, ui: UI, branches: BR, newUntil: NEW_UNTIL };
fs.writeFileSync(pub('origami/v2-data.js'), fs.readFileSync(src('i18n.js'), 'utf8').replace('__DATA__', () => JSON.stringify(data)));
fs.copyFileSync(src('upgrade.js'), pub('origami/upgrade.js'));
fs.copyFileSync(src('upgrade.css'), pub('origami/upgrade.css'));

// 3) app.js: 한글 글 조각은 L('…')로 감싸 영어로 바꿀 수 있게, 휴대폰에서는 종이를 조금 크게
edit('origami/app.js', (s) => {
  s = s.replace(/'([^'\n]*[가-힣][^'\n]*)'/g, (m, t) => { if (UI[t] == null) throw Error('Origami: no English for app.js text ' + t); return "L('" + t + "')"; });
  return once(s, '*(window.AtelierView?.zoom||1)}', '*(window.AtelierView?.zoom||1)*(innerWidth<=720?1.2:1)}', 'origami/app.js');
});
edit('atelier-ui/visuals.js', (s) => s.replace(/'([^'\n]*[가-힣][^'\n]*)'/g, (m, t) => { if (UI[t] == null) throw Error('Origami: no English for visuals.js text ' + t); return "(window.L||String)('" + t + "')"; }));

// 4) 머리글을 Atelier 본 메뉴와 같은 차례로, 언어 단추, 탐구관 길, 새 파일 불러오기
edit('origami/index.html', (s) => {
  const logo = /<a class="atelier-logo"[\s\S]*?<\/a>/.exec(s)?.[0];
  if (!logo) throw Error('Origami: logo not found');
  const nav = [['/#/dashboard', '처음'], ['/#/sitemap', '과정'], ['/#/rooms', '탐구관', 1], ['/euclid/', '원론'], ['/#/sheet', '학습지'], ['/#/guide', '사용설명서']]
    .map(([u, t, c]) => '<a href="' + u + '"' + (c ? ' aria-current="page"' : '') + '>' + t + '</a>').join('');
  const header = '<header class="atelier-bar"><div class="atelier-bar-inner">' + logo + '<nav aria-label="아틀리에 탐색">' + nav + '</nav><div class="ori-lang" role="group" aria-label="언어 선택"><button type="button" data-lang="ko" lang="ko">한국어</button><button type="button" data-lang="en" lang="en">EN</button></div><button type="button" class="atelier-theme">어두운 화면</button></div></header>';
  s = s.replace(/<header class="atelier-bar">[\s\S]*?<\/header>/, () => header);
  s = once(s, '<p class="atelier-kicker">PAPER FOLDING / 수학 종이접기 공방</p>', '<p class="atelier-kicker"><a href="/#/rooms">탐구관</a> / <span>수학 종이접기 공방</span></p>', 'origami/index.html');
  s = s.replace(/<script src="model\.js\?v=[^"]+"><\/script>/, '<script src="model.js?v=' + version + '"></script><script src="v2-data.js?v=' + version + '"></script>');
  s = s.replace(/src="app\.js\?v=[^"]+"/, 'src="app.js?v=' + version + '"').replace(/src="\/atelier-ui\/visuals\.js\?v=[^"]+"/, 'src="/atelier-ui/visuals.js?v=' + version + '"');
  s = once(s, '</body></html>', '<script src="upgrade.js?v=' + version + '"></script></body></html>', 'origami/index.html');
  return once(s, '<body class="atelier-module atelier-paper">', '<link rel="stylesheet" href="upgrade.css?v=' + version + '"><body class="atelier-module atelier-paper">', 'origami/index.html');
});

// 5) Atelier: 영어 모드에서 종이접기 활동으로 가면 영어판으로, 사이트맵·목록의 종이접기 이름도 영어로
edit('atelier.js', (s) => once(s, 'location.replace("origami/#" + a.id)', 'location.replace("origami/" + (H.language === "en" ? "?lang=en" : "") + "#" + a.id)', 'atelier.js'));
const atelierEN = {};
TOPICS.forEach((t, i) => { atelierEN[t] = EN.topics[i]; });
for (const a of ACTS) { atelierEN[a.title] = tr(a.title); atelierEN[a.q] = tr(a.q); }
edit('lab-chunks/en-ui.js', (t) => once(t, '"다크": "Dark",', '"다크": "Dark", ' + Object.entries(atelierEN).filter(([k]) => !t.includes(JSON.stringify(k) + ':')).map(([k, v]) => JSON.stringify(k) + ': ' + JSON.stringify(v)).join(', ') + ',', 'lab-chunks/en-ui.js'));

// 6) 판 번호: 다녀간 기기도 새 화면을 받게
edit('sw.js', (s) => s.replace(/const VERSION = "[^"]+";/, 'const VERSION = "' + version + '";'));
edit('index.html', (s) => s.replace(/src="atelier\.js\?v=[^"]+"/, 'src="atelier.js?v=' + version + '"'));

console.log('Origami upgrade: topic map ' + BR.length + ' branches, predict-first, phone dock, worksheets, English ' + Object.keys(EN.tpl).length + ' templates for ' + ACTS.length + ' activities.');
