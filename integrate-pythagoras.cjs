const fs = require('node:fs');
const path = require('node:path');

const folder = 'pythagoras';
const version = '20261205-pythagoras-classroom';
const expected = { A: 109, G: 256, Q: 4, D: 2 };
const files = fs.readdirSync(path.join(folder, 'data')).filter((name) => name.endsWith('.json'));
const records = files.flatMap((name) => JSON.parse(fs.readFileSync(path.join(folder, 'data', name), 'utf8')));
const ids = new Set(records.map((r) => r.group + r.number));
for (const [group, count] of Object.entries(expected)) {
  for (let n = 1; n <= count; n++) if (!ids.has(group + n)) throw Error('Missing proof ' + group + n);
}
if (ids.size !== 371 || records.length !== 371) throw Error('Unexpected proof count');
for (const r of records) {
  if (!r.title || !r.visual || r.steps.length !== 3 || !r.drawing || !Number.isInteger(r.page))
    throw Error('Incomplete proof ' + r.group + r.number);
}
fs.cpSync(folder, path.join('public', folder), { recursive: true });

function edit(file, fn) {
  const full = path.join('public', file);
  const before = fs.readFileSync(full, 'utf8');
  const after = fn(before);
  if (before === after) throw Error('Missing build integration in ' + file);
  fs.writeFileSync(full, after);
}
function insert(text, anchor, replacement) {
  if (!text.includes(anchor)) throw Error('Missing Atelier anchor: ' + anchor);
  return text.replace(anchor, () => replacement);
}
const catalogueItem = {
  id: 'pythagoras-proof-lab',
  module: 'pythagoras-proofs',
  grade: 2,
  unit: 7,
  lesson: '7.3',
  title: '피타고라스 정리 탐구실',
  type: '조작',
  time: '15분',
  color: '#10695f',
  tags: ['피타고라스', '증명', '닮음', '루미스', '유클리드', '가필드', '바스카라', '직각삼각형'],
  desc: '원전 371개 항목의 도형을 세 장면으로 보고 해설 순서를 복원합니다. 조각 퍼즐을 풀고 두 증명을 나란히 비교합니다.',
  obs: ['수선을 내린 뒤 세 삼각형의 대응변을 찾습니다.'],
  q: '서로 다른 증명은 어떤 방법으로 같은 넓이 관계를 보일까요?',
  formula: 'a² + b² = c²',
  links: [],
  npred: 1,
};
const startCard =
  '<a class="v3-rc v3-start" href="/pythagoras/"><span class="v3-rc-thumb" aria-hidden="true"><img src="/pythagoras/cover.svg" alt="" style="width:100%;height:100%;object-fit:contain"></span><span class="v3-rc-tx"><b>피타고라스 정리 탐구실</b><small>371개 원전 항목과 증명 상영관</small></span></a>';
edit('atelier.js', (text) => {
  text = insert(
    text,
    'for (const lab of PLUS_LABS)',
    'g.push(' + JSON.stringify(catalogueItem) + ');\nfor (const lab of PLUS_LABS)',
  );
  text = insert(
    text,
    'function thumbOf(t) {',
    'function thumbOf(t) {\n  if(t.module==="pythagoras-proofs")return \x60<svg viewBox="0 0 200 120"><image href="/pythagoras/cover.svg" width="200" height="120"/></svg>\x60;',
  );
  text = insert(
    text,
    'if(e[0] === "lab" && a?.module === "paper-fold")',
    'if(e[0] === "lab" && a?.module === "pythagoras-proofs"){ location.replace("/pythagoras/"); return; }\n  if(e[0] === "lab" && a?.module === "paper-fold")',
  );
  return insert(text, '<div class="v3-rcrow">', '<div class="v3-rcrow">' + startCard);
});
edit('index.html', (s) =>
  s
    .replace(/src="atelier\.js\?[^"]+"/, 'src="atelier.js?v=' + version + '"')
    .replace(/src="updates\/notice\.js\?[^"]+"/, 'src="updates/notice.js?v=' + version + '"'),
);
const announcement =
  '<p class="an-intro">유클리드의 삼각형을 90° 돌려 보고 구고도의 네 조각을 옮겨 보세요.</p><p>증명 상영관에서 원전 371개 항목을 세 장면씩 볼 수 있습니다. 논증 도전에서는 해설 순서를 복원하고 대표 12개 항목의 이유 문항을 풀 수 있습니다.</p><p><a class="an-more" href="/pythagoras/">피타고라스 정리 탐구실 열기</a></p>';
edit(
  'updates/notice-content.js',
  () =>
    'export const NOTICE_TITLE = "피타고라스 정리 탐구실을 열었습니다";\nexport const NOTICE_BODY = ' +
    JSON.stringify(announcement) +
    ';\n',
);
edit('updates/notice.js', (s) =>
  s
    .replaceAll('20261118-classroom-kits', version)
    .replaceAll('2026년 11월 18일', '2026년 12월 4일')
    .replaceAll('/updates/#d1118', '/updates/#pythagoras-lab')
    .replace('수학 판단 공방 업데이트', '피타고라스 정리 탐구실')
    .replace(/<div class="an-stats">[\s\S]*?\$\{NOTICE_BODY\}/, '${NOTICE_BODY}'),
);
edit('sw.js', (s) => {
  s = s.replace(/const VERSION = "[^"]+";/, 'const VERSION = "' + version + '";');
  const urls = [
    '/pythagoras/',
    '/pythagoras/lab.css',
    '/pythagoras/lab.js',
    '/pythagoras/diagram.js',
    '/pythagoras/elements.js',
    '/pythagoras/workroom.css',
    '/pythagoras/stage.css',
    '/pythagoras/activity.js',
    '/pythagoras/stage.js',
    '/pythagoras/stage-geometry.js',
    '/pythagoras/challenge.js',
    '/pythagoras/reason-questions.js',
    '/pythagoras/compare.js',
    '/pythagoras/puzzle-room.js',
    '/pythagoras/puzzle-math.js',
    '/pythagoras/notebook.js',
    '/pythagoras/cover.svg',
    ...files.map((f) => '/pythagoras/data/' + f),
  ];
  return insert(s, 'const CORE = [', 'const CORE = [' + urls.map((u) => JSON.stringify(u)).join(',') + ',');
});
edit('updates/index.html', (s) => {
  s = insert(
    s,
    '<nav class="toc" aria-label="날짜">',
    '<nav class="toc" aria-label="날짜"><a href="#pythagoras-lab">12월 4일 / 피타고라스 정리 탐구실</a>',
  );
  return insert(
    s,
    '<section class="day" id="d1118">',
    '<section class="day" id="pythagoras-lab"><h2><time datetime="2026-12-04">2026년 12월 4일</time> <small>피타고라스 정리 탐구실</small></h2><p>증명 상영관에서 장면을 멈춰 보고 논증 도전에서 해설 순서를 맞춰 보세요. 14가지 조각 퍼즐도 풀 수 있습니다. 루미스 원전의 371개 항목에서 두 증명을 나란히 비교할 수 있습니다. 탐구 노트를 적거나 수업용 활동지를 인쇄할 수 있습니다.</p><p><a class="an-more" href="/pythagoras/">피타고라스 정리 탐구실 열기</a></p></section><section class="day" id="d1118">',
  );
});
console.log('Pythagorean proof lab: ' + records.length + ' illustrated source entries.');
