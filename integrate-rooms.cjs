// 탐구관(#/rooms): 따로 만든 탐구실과 특별관을 한 쪽에 모으고, 위쪽 메뉴·휴대폰 탭의 「특별관」을 「탐구관」으로 바꾼다.
// 원본: rooms/rooms.json(목록), rooms/route.js(화면), rooms/rooms.css(모양). build.cjs에서 integrate-euclid 다음, integrate-contrast 앞에 부른다.
// 새로 연 곳은 rooms.json의 added 날짜로부터 30일 동안 NEW가 저절로 붙는다(2026-12-08 사용자 요청: 새로 만든 곳은 항상 NEW).
const fs = require('node:fs');
const path = require('node:path');

const NEW_DAYS = 30;
const version = '20261208-rooms';
const pub = (f) => path.join('public', f);

function edit(file, fn) {
  const before = fs.readFileSync(pub(file), 'utf8');
  const after = fn(before);
  if (before === after) throw Error('Missing rooms integration in ' + file);
  fs.writeFileSync(pub(file), after);
}
function insert(text, anchor, replacement, file) {
  const n = text.split(anchor).length - 1;
  if (n !== 1) throw Error('Rooms anchor must appear once in ' + file + ' (found ' + n + '): ' + anchor.slice(0, 80));
  return text.replace(anchor, () => replacement);
}
const until = (iso) => { const t = new Date(iso + 'T00:00:00+09:00'); t.setDate(t.getDate() + NEW_DAYS); return t.toISOString().slice(0, 10) + 'T00:00:00+09:00'; };

// 1) 목록 검사와 정리
const data = JSON.parse(fs.readFileSync(path.join('rooms', 'rooms.json'), 'utf8'));
const atelierText = fs.readFileSync(pub('atelier.js'), 'utf8');
const ICONS = (() => {
  const at = atelierText.indexOf('IC = {');
  if (at < 0) return null;
  // 끝 중괄호를 하나씩 늘려 가며 JSON으로 읽히는 첫 자리에서 멈춘다
  for (let j = atelierText.indexOf('}', at); j > 0; j = atelierText.indexOf('}', j + 1)) {
    try { return JSON.parse(atelierText.slice(at + 5, j + 1)); } catch {}
    if (j - at > 20000) break;
  }
  return null;
})();
if (!ICONS) throw Error('Rooms: IC icons not found in atelier.js');
ICONS.elements = '<svg class="ic" viewBox="0 0 20 20" aria-hidden="true"><circle cx="7.5" cy="11" r="5.5"/><circle cx="12.5" cy="11" r="5.5"/><path d="M7.5 11h5L10 6.2z"/></svg>';
let total = 0;
const groups = data.groups.map((G) => ({
  g: G.g, s: G.s,
  r: G.r.map((o) => {
    total++;
    if (!o.u || !o.d || !o.c || !(o.t || o.hall)) throw Error('Rooms: incomplete entry ' + JSON.stringify(o));
    if (!ICONS[o.i]) throw Error('Rooms: unknown icon ' + o.i);
    if (o.u.startsWith('/')) {
      const p = o.u.split(/[?#]/)[0];
      const f = p.endsWith('/') ? pub(p.slice(1) + 'index.html') : pub(p.slice(1));
      if (!fs.existsSync(f)) throw Error('Rooms: missing page ' + o.u);
    }
    if (o.added && !/^\d{4}-\d{2}-\d{2}$/.test(o.added)) throw Error('Rooms: bad date ' + o.added);
    const x = { u: o.u, d: o.d, c: o.c, i: ICONS[o.i] };
    if (o.t) x.t = o.t; if (o.n) x.n = o.n; if (o.hall) x.hall = o.hall; if (o.also) x.also = o.also;
    if (o.added) x.until = until(o.added);
    return x;
  }),
}));

// 2) 화면: 특별관 경로 바로 앞에 탐구관 경로
const route = fs.readFileSync(path.join('rooms', 'route.js'), 'utf8').replace('__ROOMS__', JSON.stringify(groups));
edit('atelier.js', (s) => {
  s = insert(s, 'if (e[0] === "special") {', route + 'if (e[0] === "special") {', 'atelier.js');
  // 위쪽 메뉴
  s = insert(s, '<a href="#/special"${cur(r0 === "special" ||', '<a href="#/rooms"${cur(r0 === "rooms" || r0 === "special" ||', 'atelier.js');
  s = insert(s, '<span class="nv-t">특별관</span><small class="nv-d">역설 · 역사 · 퍼즐</small>', '<span class="nv-t">탐구관</span><small class="nv-d">탐구실 모음 · 특별관</small>', 'atelier.js');
  // 휴대폰 아래 탭
  s = insert(s, '<a href="#/special"${e[0] === "special" ||', '<a href="#/rooms"${e[0] === "rooms" || e[0] === "special" ||', 'atelier.js');
  s = insert(s, '<span>특별관</span></a><button', '<span>탐구관</span></a><button', 'atelier.js');
  // 원론 메뉴 칸의 NEW도 날짜로 저절로 사라지게
  s = insert(s, '<b class="nv-new">NEW</b>', '${Date.now() < Date.parse("' + until('2026-12-08') + '") ? \'<b class="nv-new">NEW</b>\' : ""}', 'atelier.js');
  // 특별관 화면 위쪽에 「탐구관 전체」로 돌아가는 길
  s = insert(s, '<p class="v3-eyebrow">특별관</p><h1>상식을 뒤집는 역설,', '<p class="v3-eyebrow"><a class="rm-back" href="#/rooms">탐구관</a> / <span>특별관</span></p><h1>상식을 뒤집는 역설,', 'atelier.js');
  return s;
});

// 2-1) 첫 화면 정리(조각 3): 원론 띠 아래 「탐구관」 한 줄, 흩어진 칸 정리
// 한 줄 후보: 새로 연 곳(NEW)이 먼저, 모자라면 아래 차례로 채워 6칸
const FEATURE = ['/euclid/', '/pythagoras/', '/conjecture-lab/', '/paradox-lab/', '/exploration-pack/', '/origami/', '#/lab/cube-lab', '/inquiry-materials/'];
const all = groups.flatMap((G) => G.r);
const featured = FEATURE.map((u) => all.find((o) => o.u === u)).filter(Boolean);
if (featured.length !== FEATURE.length) throw Error('Rooms: featured room missing');
const row =
  '${(() => { const F = ' + JSON.stringify(featured) + '; const nw = (o) => o.until && Date.now() < Date.parse(o.until); const pick = [...F.filter(nw), ...F.filter((o) => !nw(o))].slice(0, 6); ' +
  'return `<section class="rm-row"><div class="v3-sec-head"><h2>탐구관</h2><span>교과 과정 밖 탐구실 ' + total + '곳</span><a class="rm-all" href="#/rooms">탐구관 전체 보기 →</a></div><div class="rm-row-grid">${pick.map((o) => `<a class="rm-mini${nw(o) ? " is-new" : ""}" href="${o.u}" style="--rc:${o.c}"><span class="rm-ic" aria-hidden="true">${o.i}</span><span><b>${o.t}${nw(o) ? \'<em class="rm-new">NEW</em>\' : ""}</b><small>${o.n}</small></span></a>`).join("")}</div></section>`; })()}';
edit('atelier.js', (s) => {
  s = insert(s, '<div class="v3-home">${lvHTML}', '<div class="v3-home">' + row + '${lvHTML}', 'atelier.js');
  // 아래쪽 「새로 열린 곳」 12칸은 탐구관(새로 열린 곳·전체 목록)으로 옮겼으므로 숨긴다(다른 붙이기 파일이 카드를 넣는 자리는 그대로 둔다)
  s = insert(s, '<section><div class="v3-sec-head"><h2>새로 열린 곳</h2>', '<section class="v3-newplaces" hidden><div class="v3-sec-head"><h2>새로 열린 곳</h2>', 'atelier.js');
  // 「처음이라면」 칸은 이어서 할 기록이 있을 때만 보인다(처음 온 사람은 탐구관 줄과 학년 고르기로 충분)
  s = insert(s, '<section class="v3-resume"><div class="v3-sec-head">', '<section class="v3-resume"${rc.length ? "" : " hidden"}><div class="v3-sec-head">', 'atelier.js');
  // 「처음이라면」: 특별관 둘러보기 → 탐구관 둘러보기
  s = insert(s, '"star", "특별관 둘러보기", "역설 · 역사 · 퍼즐 실험"]', '"star", "탐구관 둘러보기", "탐구실 ' + total + '곳 · 특별관"]', 'atelier.js');
  s = s.replace('["#/special", "star", "탐구관 둘러보기"', '["#/rooms", "star", "탐구관 둘러보기"');
  // 「처음이라면」에 붙박인 피타고라스 카드는 탐구관 줄에 있으므로 뺀다(피타고라스 쪽 문구가 바뀌면 그냥 둔다)
  return s.replace(/<a class="v3-rc v3-start" href="\/pythagoras\/">.*?<\/a>(?=\$\{rc\.length \? rc\.map)/, '');
});
edit('atelier-ui/explore.js', (s) => {
  // 첫 화면 「수학 판단 공방」 큰 상자 → 탐구관 줄과 탐구관 쪽으로 옮김
  s = insert(s, "if(home&&!home.querySelector('.ae-new-lab')){", "if(false&&home&&!home.querySelector('.ae-new-lab')){", 'explore.js');
  // 「학년별 과정 고르기」의 영역 단추 줄은 「몇 학년인가요?」와 겹치므로 넣지 않는다(학년 고르기는 하나만)
  return insert(s, "courses.querySelector('.v3-sec-head').after(bar);apply(groupChoice);", "bar.hidden=true;courses.querySelector('.v3-sec-head').after(bar);", 'explore.js');
});

// 3) 모양과 영어
fs.copyFileSync(path.join('rooms', 'rooms.css'), pub('atelier-ui/rooms.css'));
edit('index.html', (s) => insert(s, '</head>', '<link rel="stylesheet" href="/atelier-ui/rooms.css?v=' + version + '">\n</head>', 'index.html'));
const EN = {
  '탐구관': 'Rooms', '탐구실 모음 · 특별관': 'All rooms · Special halls',
  '읽고 증명하기': 'Read and prove', '생각을 시험하기': 'Test your thinking', '손으로 만들기': 'Make by hand', '특별관 · 더 깊이': 'Special halls · Go deeper', '교사용 자료': 'For teachers',
  '새로 열린 곳': 'Newly opened',
  // 탐구관 머리말·묶음 설명
  '교과 과정 밖에서 더 깊이 —': 'Go deeper, beyond the curriculum —', '탐구실을 골라 들어가 보세요': 'pick a room and step in',
  '원론과 피타고라스 증명을 읽고, 난제와 역설을 실험하고, 종이와 큐브로 직접 만들어 봅니다. 교사용 활동지와 학습지도 여기서 찾을 수 있어요.': 'Read Euclid and the Pythagorean proofs, experiment with open problems and paradoxes, and build with paper and cubes. Teacher worksheets and handouts are here too.',
  '원전과 증명을 따라 읽기': 'Follow original texts and proofs', '예측하고 실험으로 확인하기': 'Predict, then check by experiment', '종이·큐브·입체를 직접 다루기': 'Handle paper, cubes and solids', '교과서 밖의 실험과 심화': 'Experiments and enrichment beyond the textbook', '수업 준비와 인쇄': 'Lesson prep and printing',
  ['교과 과정 밖 탐구실 ' + total + '곳']: total + ' rooms beyond the curriculum', '탐구관 전체 보기 →': 'See all rooms →', ['탐구실 ' + total + '곳 · 특별관']: total + ' rooms · Special halls', '탐구관 둘러보기': 'Browse the rooms',
  // 탐구실 이름
  '유클리드 원론 증명 탐구실': "Euclid's Elements Proof Room", '피타고라스 정리 탐구실': 'Pythagorean Theorem Room', '교과서 심화 공방': 'Textbook Enrichment Workshop', '단위원과 삼각함수 탐구': 'Unit Circle and Trigonometry',
  '난제실험실': 'Open Problems Lab', '역설 시험실': 'Paradox Test Lab', '수학 판단 공방': 'Mathematical Judgment Workshop', '공정한 나눔 실험': 'Fair Division Lab',
  '수학 종이접기 공방': 'Mathematical Origami Workshop', '자유접기 작업대': 'Free Folding Bench', '큐브 실험실': 'Cube Lab', '입체도형 수업 스튜디오': 'Solid Figures Studio',
  '고급수학 탐구실': 'Advanced Mathematics Room', '초등 수학 실험실': 'Elementary Math Lab', '탐구 학습자료실': 'Inquiry Materials Library', '학습지 모아 인쇄': 'Print a worksheet set', '성취기준으로 찾기': 'Find by achievement standard',
  // 탐구실 설명
  '13권 465개 명제 · 직접 작도 · 추론 문제': '13 books, 465 propositions · constructions · reasoning questions', '원전 항목과 움직이는 증명 상영관': 'Source entries and animated proof theatre',
  '필기와 탐구 기록을 함께 남기는 심화 실험': 'Enrichment experiments with notes and inquiry records', '11가지 보기와 33개 탐구 미션': '11 views and 33 inquiry missions',
  '수열·소수·도형에서 규칙을 찾는 난제 50개': '50 open problems: find patterns in sequences, primes and shapes', '내 예상과 실험값을 비교하는 역설 50개': '50 paradoxes: compare your guess with the experiment',
  '공정성·선택·데이터 읽기·논증 60가지 상황': '60 situations on fairness, choice, data and argument', '나누는 규칙을 바꾸며 공정함을 따져 보기': 'Change the sharing rule and judge what is fair',
  '종이 질감으로 접는 500개 활동': '500 folding activities on paper texture', '나만의 접는 선과 과정 저장': 'Save your own creases and steps', '2×2부터 7×7까지 큐브 돌리기': 'Turn cubes from 2×2 to 7×7', '정육면체 자르기와 전개도 탐구': 'Slice cubes and explore nets',
  '직관이 틀리는 순간을 실험으로': 'Experiments where intuition fails', '역사 속 실험을 그대로 재현': 'Recreate experiments from history', '풀이 뒤에 숨은 수학과 이기는 전략': 'The mathematics and winning strategies behind puzzles', '곡선과 무늬, 프랙털, 우연, 알고리즘': 'Curves, patterns, fractals, chance and algorithms',
  '영재고 심화 100개 실험': '100 advanced experiments for science high schools', '초1부터 초6까지 학습 내용에 맞춘 조작 실험': 'Hands-on experiments matched to grades 1–6',
  '13권 465개 명제를 그림과 함께 읽고, 직접 작도하고, 증명을 이어 봐요.': 'Read all 465 propositions of the 13 books with figures, construct them yourself, and chain the proofs together.',
  '원론 13권 465개 명제를 도형과 함께 단계별로 읽고 그리스어·영어·한국어로 대조합니다. 명제 연결 지도와 칠판 수업 도구를 함께 써요.': 'Read the 465 propositions of the 13 books of the Elements step by step with figures, comparing Greek, English and Korean. Use the proposition map and the blackboard teaching tools alongside.',
  '빈 문을 열거나 한 반의 생일을 모으면 내 예상은 얼마나 맞을까요? 먼저 선택하고 결과를 비교해 보세요.': 'Open an empty door or collect birthdays in a class — how good is your guess? Choose first, then compare with the result.',
  '초등학교 1학년부터 6학년까지의 기초 탐구 | 2022 개정 중고등 교육과정 · 중학교 수학 1·2·3 · 고등학교 공통수학1·2 · 대수 · 기하 · 미적분Ⅰ·Ⅱ · 확률과 통계 · 인공지능 수학 · 수학과 문화 · 직무 수학 · 수학실험실': 'Foundational inquiry for grades 1–6 | 2022 revised secondary curriculum · Middle school math 1·2·3 · High school Common Math 1·2 · Algebra · Geometry · Calculus I·II · Probability and Statistics · Mathematics for AI · Mathematics and Culture · Mathematics for Work · Math Lab',
  '100주제 개념·활동지·교사용·수업 흐름':'100 topics: concepts, worksheets, teacher notes, lesson flow', '내가 고른 실험을 한 장으로': 'Your chosen experiments on one sheet', '교과서 성취기준에서 실험·원론 명제로': 'From curriculum standards to experiments and Elements propositions',
  '특별관 「수학의 역설」 실험도 보기 →': 'Also see the “Paradoxes” special hall →', '역설 시험실 50주제도 보기 →': 'Also see the 50-topic Paradox Test Lab →',
  // 개수 꼬리표
  '465개 명제': '465 propositions', '371개 항목': '371 entries', '50주제': '50 topics', '100주제': '100 topics', '60가지 상황': '60 situations', '33개 미션': '33 missions', '심화 실험': 'Enrichment', '조작 실험': 'Hands-on', '500개 활동': '500 activities', '자유 작업': 'Free work', '6가지 크기': '6 sizes', '수업 도구': 'Lesson tool', '100개 실험': '100 experiments', '267개 실험': '267 experiments', '인쇄': 'Print', '성취기준': 'Standards',
  // 첫 화면에 남아 있던 글
  '실험과 개념 및 단원 이름으로 찾기': 'Search experiments, concepts and units', '예측하기': 'Predict', '어떻게 달라질까?': 'What will change?', '움직이기': 'Move', '조건을 직접 바꿔요': 'Change the conditions yourself', '설명하기': 'Explain', '발견한 이유를 기록해요': 'Record why it works', '예측과 탐구 과제': 'Predictions and tasks',
  '직접 작도 10': '10 constructions', '추론 문제 117': '117 reasoning questions', '뿌리 나무': 'Dependency tree', '교과서 연결 42': '42 textbook links',
  '초1': 'G1', '초2': 'G2', '초3': 'G3', '초4': 'G4', '초5': 'G5', '초6': 'G6', '종이접기': 'Origami', '고급수학': 'Advanced', '학년별 과정 고르기': 'Choose a course by grade', '종이접기 탐구': 'Origami inquiry',
  '초등학교': 'Elementary school', '초등학교 1학년': 'Grade 1', '초등학교 2학년': 'Grade 2', '초등학교 3학년': 'Grade 3', '초등학교 4학년': 'Grade 4', '초등학교 5학년': 'Grade 5', '초등학교 6학년': 'Grade 6', '영재고 심화 탐구': 'Science high school enrichment', '고급수학 (영재고)': 'Advanced Mathematics (science HS)',
  '학습자료실': 'Materials library', '유클리드': 'Euclid', '특별관': 'Special halls', '융합 탐구 · 500개': 'Cross-subject inquiry · 500',
};
edit('lab-chunks/en-ui.js', (t) => insert(t, '"다크": "Dark",', '"다크": "Dark", ' + Object.entries(EN).filter(([k]) => !t.includes(JSON.stringify(k) + ':')).map(([k, v]) => JSON.stringify(k) + ': ' + JSON.stringify(v)).join(', ') + ',', 'lab-chunks/en-ui.js'));

// 4) 판 번호: 이미 다녀간 기기도 새 화면을 받도록 저장판(sw)·atelier.js 번호를 올린다(공지 팝업 열쇠는 그대로)
edit('sw.js', (s) => s.replace(/const VERSION = "[^"]+";/, 'const VERSION = "' + version + '";'));
edit('index.html', (s) => s.replace(/src="atelier\.js\?v=[^"]+"/, 'src="atelier.js?v=' + version + '"'));

console.log('Rooms hall: ' + total + ' rooms in ' + groups.length + ' groups at #/rooms (NEW for ' + NEW_DAYS + ' days after opening).');
