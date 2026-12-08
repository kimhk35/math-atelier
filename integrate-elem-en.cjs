// 초등 실험 267개 + 파동 확장 실험 4개 영어판(2026-12-09)
// 원본: elem-en/ko/*.json(한국어 원문 뽑기) + elem-en/en/*.json(같은 모양의 영어)
// → public/lab-chunks/en/elem.js (영어 실험 사전 한 묶음) + en/index.js에 등록
const fs = require('fs');
const path = require('path');
const root = __dirname;
const pub = path.join(root, 'public');
const src = path.join(root, 'elem-en');
const version = '20261209-labs-en';

const files = fs.readdirSync(path.join(src, 'ko')).filter((f) => f.endsWith('.json'));
const out = {};
let n = 0;
const fail = (m) => { throw new Error('elem-en: ' + m); };
const KO = /[가-힣]/;
for (const f of files) {
  const ko = JSON.parse(fs.readFileSync(path.join(src, 'ko', f), 'utf8'));
  const en = JSON.parse(fs.readFileSync(path.join(src, 'en', f), 'utf8'));
  if (ko.length !== en.length) fail(f + ' 개수 다름');
  ko.forEach((k, i) => {
    const e = en[i];
    if (e.id !== k.id) fail(f + ' id 다름 ' + k.id);
    const x = {};
    const pair = (a, b, where) => {
      if (a == null || b == null) return;
      if (Array.isArray(a)) { if (!Array.isArray(b) || a.length !== b.length) fail(k.id + ' ' + where + ' 길이'); a.forEach((v, j) => pair(v, b[j], where)); return; }
      if (typeof a !== 'string') return;
      if (KO.test(b)) fail(k.id + ' ' + where + ' 한글 남음: ' + b);
      if (KO.test(a) && a.trim()) x[a.trim()] = b.trim();
    };
    for (const key of ['title', 'desc', 'q', 'obs', 'formula', 'controls', 'missions', 'lesson', 'type', 'time', 'tags']) pair(k[key], e[key], key);
    const ent = { t: e.title, d: e.desc, q: e.q, o: e.obs, f: e.formula, x };
    // 파동 확장 실험(params 모양)은 조작 이름을 key로 넘긴다
    if (k.keys) ent.p = Object.fromEntries(k.keys.map((key, j) => [key, e.controls[j]]));
    for (const key of Object.keys(ent)) if (ent[key] == null) delete ent[key];
    out[k.id] = ent; n++;
  });
}
fs.writeFileSync(path.join(pub, 'lab-chunks/en/elem.js'), '// 영어판 — 초등 1~6학년 실험과 파동 확장 실험(integrate-elem-en.cjs가 만듦)\nexport default ' + JSON.stringify(out) + ';\n');
const idx = path.join(pub, 'lab-chunks/en/index.js');
let s = fs.readFileSync(idx, 'utf8');
if (!s.includes('./elem.js')) s += 'export { default as elem } from "./elem.js";\n';
fs.writeFileSync(idx, s);

// 목록·초등 첫 화면에 남던 화면 글(숫자가 든 것은 틀 규칙)
const UI = {
  "› 전체": "› All", "전체 실험": "All experiments", "초등 수학 탐구": "Elementary Math Inquiry",
  "그림을 바꾸며 발견하는 수학": "Math you discover by changing the picture",
  "선형대수": "Linear algebra", "복소수": "Complex numbers", "곡선과 극좌표": "Curves and polar coordinates", "극한과 해석": "Limits and analysis",
  "다변수 미적분": "Multivariable calculus", "수치해석과 모델링": "Numerical analysis and modelling", "이산수학": "Discrete mathematics",
  "확률과 정보": "Probability and information", "미분방정식과 동역학": "Differential equations and dynamics",
  // 초등 실험 화면·파동 확장 실험실의 공통 글
  "그림 SVG 저장": "Save picture (SVG)", "현재 조건 확인": "Current settings", "먼저 예상하고 그림의 변화를 살펴보세요": "Predict first, then watch how the picture changes",
  "처음 값으로": "Reset", "지금 그림 고정하기": "Pin this picture", "화면에 맞추기": "Fit to screen",
  "그림을 고정해 두고 조건을 바꾸어 보세요. 무엇이 달라졌는지 그림 아래에서 확인할 수 있어요. 연속 그림 탐구에서는 한 칸씩 바뀌는 과정을 볼 수 있어요.": "Pin the picture, then change a setting. You can see what changed below the picture. In the picture sequence you can watch it change one step at a time.",
  "연속 그림으로 변화 살펴보기": "Watch the change as a picture sequence",
  "조건 하나를 골라 한 칸씩 바꾸어 보세요. 아래 그림을 누르면 그 조건으로 바로 탐구할 수 있어요.": "Choose one setting and change it one step at a time. Tap a picture below to explore with that setting.",
  "바꿀 조건": "Setting to change", "재생 방향": "Play direction", "한 칸 줄이기": "One step down", "천천히 재생": "Play slowly", "한 칸 늘리기": "One step up",
  "움직이기 전에 그림이 어떻게 달라질지 예상해 보세요.": "Before you move anything, predict how the picture will change.",
  "연속 그림은 작은 조건부터 큰 조건 순서예요. 함께 달라지는 조건과 각 그림의 눈금도 확인하세요. 옆으로 넘겨 다른 그림을 볼 수 있어요.": "The sequence goes from the smallest setting to the largest. Check the settings that change together and each picture's scale. Swipe sideways to see more.",
  "먼저 예상한 뒤 숫자를 바꾸어 보세요.": "Predict first, then change the numbers.", "1. 먼저 예상해요": "1. Predict first", "조건을 바꾸면 어떻게 될까요?": "What happens if you change the setting?",
  "2. 그림을 보고 설명해요": "2. Explain from the picture", "내가 발견한 것": "What I found", "이 브라우저에 저장됩니다.": "Saved in this browser.",
  "그림과 탐구 기록 저장": "Save picture and notes",
  "예상과 발견한 내용 및 현재 그림과 연속 그림을 HTML 파일에 담아요. 인터넷 없이 다시 열거나 인쇄할 수 있어요.": "Saves your prediction, findings, the current picture and the sequence in an HTML file you can open offline or print.",
  "같은 학년의 다른 실험": "Other experiments in this grade", "그림에서 읽기": "Read from the picture", "고정 조건": "Fixed settings",
  "파동 확장 실험실": "Wave extension lab", "먼저 예상한 뒤 조건을 조절해 보세요.": "Predict first, then adjust the settings.", "나의 발견": "My findings",
  "메모는 이 브라우저에 저장됩니다.": "Notes are saved in this browser.", "탐구 주제": "Topic", "실험 조건": "Settings", "비교 예시": "Comparison examples",
  "회전과 파동 스튜디오로": "To the rotation and wave studio", "원리 참고": "Background", "그림과 조작 화면은 독자 제작했습니다.": "Pictures and controls were made independently.",
  "조건을 바꾸고 비교 예시로 차이를 관찰하세요": "Change the settings and use the comparison examples to see the difference",
  // 회전과 파동 스튜디오 실험 10개 이름(사이트맵)과 설명
  "회전에서 파동으로 — 단위원과 두 그래프": "From rotation to waves — the unit circle and two graphs",
  "회전으로 이해하는 진폭과 주기": "Amplitude and period through rotation",
  "접선에서 펼쳐지는 탄젠트": "Tangent unfolding from the tangent line",
  "두 회전의 합 — 보강과 상쇄": "Sum of two rotations — reinforcement and cancellation",
  "리사주 곡선 — 두 진동이 그리는 도형": "Lissajous curves — figures drawn by two oscillations",
  "맥놀이 — 비슷한 두 파동의 세기 변화": "Beats — loudness of two similar waves",
  "푸리에 합성 — 작은 회전이 만드는 파형": "Fourier synthesis — waveforms built from small rotations",
  "감쇠 진동 — 작아지는 원과 파동": "Damped oscillation — shrinking circles and waves",
  "진행파 — 파형은 이동하고 한 점은 진동한다": "Travelling waves — the shape moves, each point oscillates",
  "정상파 — 움직이지 않는 마디와 진동하는 배": "Standing waves — still nodes and oscillating antinodes",
  "원의 크기와 회전 배율 및 시작 각도를 바꾸며 변환된 사인 그래프를 기본 그래프와 비교합니다.": "Change the circle's size, the rotation rate and the starting angle, and compare the transformed sine graph with the basic one.",
  "두 회전 벡터를 이어 붙이고 높이를 더해 두 파동의 보강과 상쇄 및 배율 차이를 탐구합니다.": "Join two rotating vectors and add their heights to explore how two waves reinforce, cancel and drift apart.",
  "회전 배율이 조금 다른 두 파동을 더하고 합성파의 진폭 포락선과 세기가 반복되는 간격을 비교합니다.": "Add two waves with slightly different rotation rates and compare the amplitude envelope with the interval at which loudness repeats.",
  "홀수 고조파를 회전하는 원으로 연결하고 합성할 항의 개수를 바꾸며 사각파와 삼각파의 부분합을 비교합니다.": "Chain odd harmonics as rotating circles and change the number of terms to compare partial sums of square and triangle waves.",
  "지수적으로 줄어드는 회전 반지름을 파동의 진폭과 연결하고 감쇠 계수와 진폭이 절반이 되는 각도를 비교합니다.": "Link an exponentially shrinking radius to the wave's amplitude and compare the damping coefficient with the angle at which the amplitude halves.",
};
const PAT = [
  "[/^(\\d+)개 실험 · (\\d+)개 주제$/, (m) => `${m[1]} experiments · ${m[2]} topics`]",
  "[/^(\\d+)개 전체 보기 →$/, (m) => `See all ${m[1]} →`]",
  "[/^초(\\d) 과정 보기$/, (m) => `Open Grade ${m[1]}`]",
  "[/^탐구 도전 (\\d+)개$/, (m) => `${m[1]} inquiry challenges`]",
  "[/^탐구 도전 (\\d+) \\/ (\\d+) 완료$/, (m) => `Challenges ${m[1]} / ${m[2]} done`]",
  "[/^탐구 (\\d+)$/, (m) => `Challenge ${m[1]}`]",
  // 초등 그림 속 시각·수의 범위·규칙 (2026-12-09)
  "[/^(\\d+)시 (\\d+)분$/, (m) => `${m[1]}:${m[2].padStart(2, '0')}`]",
  "[/^다음 날 (\\d+)시 (\\d+)분$/, (m) => `next day ${m[1]}:${m[2].padStart(2, '0')}`]",
  "[/^(\\d+)시 (\\d+)분에서 (\\d+)분 뒤$/, (m) => `${m[3]} min after ${m[1]}:${m[2].padStart(2, '0')}`]",
  "[/^시 (\\d+)$/, (m) => `Hour ${m[1]}`]",
  "[/^처음 (\\d+)에서 (\\d+)씩 커지기$/, (m) => `Start at ${m[1]}, add ${m[2]} each time`]",
  "[/^([\\d.]+)은 ([\\d.]+) 이상에 포함$/, (m) => `${m[1]} is included in \"${m[2]} or more\"`]",
  "[/^([\\d.]+)은 ([\\d.]+) 이하에 포함$/, (m) => `${m[1]} is included in \"${m[2]} or less\"`]",
  "[/^([\\d.]+)은 ([\\d.]+) 초과에 포함되지 않음$/, (m) => `${m[1]} is not included in \"more than ${m[2]}\"`]",
  "[/^([\\d.]+)은 ([\\d.]+) 미만에 포함되지 않음$/, (m) => `${m[1]} is not included in \"less than ${m[2]}\"`]",
  "[/^([\\d.]+)은 ([\\d.]+) 이상 ([\\d.]+) 이하에 포함$/, (m) => `${m[1]} is included in \"${m[2]} to ${m[3]}\"`]",
  "[/^([\\d.]+)의 자리까지 반올림합니다$/, (m) => `Round to the nearest ${m[1]}`]",
  "[/^순간 변위$/, () => 'Instant displacement']",
  "[/^주제 (\\d+) (.+)$/, (m, tr) => ok(`Topic ${m[1]} · ${tr(m[2])}`)]",
  "[/^초1부터 초6까지 (\\d+)개 실험을 단원별 학습 내용에 맞춰 준비했습니다\\. 먼저 예상하고 그림을 바꿔 확인한 뒤 내 말로 설명해 보세요\\.$/, (m) => `${m[1]} experiments from Grade 1 to Grade 6, matched to each unit. Predict first, change the picture to check, then explain it in your own words.`]",
];
{
  const f = path.join(pub, 'lab-chunks/en-ui.js');
  let t = fs.readFileSync(f, 'utf8');
  if (!t.includes('// 초등·고급 실험 영어판 화면 글')) {
    t += '\n// 초등·고급 실험 영어판 화면 글 (integrate-elem-en.cjs, 2026-12-09)\nObject.assign(EN_UI, ' + JSON.stringify(UI) + ');\nEN_PAT.unshift(' + PAT.join(',\n  ') + ');\n';
    fs.writeFileSync(f, t);
  }
}

const edit = (p, fn) => { const f = path.join(pub, p); fs.writeFileSync(f, fn(fs.readFileSync(f, 'utf8'))); };
edit('sw.js', (t) => t.replace(/const VERSION = "[^"]+";/, 'const VERSION = "' + version + '";'));
edit('index.html', (t) => t.replace(/src="atelier\.js\?v=[^"]+"/, 'src="atelier.js?v=' + version + '"'));
console.log('Elementary labs English: ' + n + ' labs.');
