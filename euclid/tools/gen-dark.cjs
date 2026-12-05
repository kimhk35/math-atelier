// 원론 화면의 어두운 모드 색 파일(dist/dark-auto.css)을 만든다.
// 각 CSS 파일에서 색이 들어간 선언만 골라, 밝기를 뒤집은 색으로 바꿔 html[data-theme="dark"] 아래에 다시 적는다.
// 색 뒤집기 규칙은 공용 부품 contrast/tools/dark-lib.cjs에 있다.
// 손으로 다듬을 곳은 dist/dark.css(이 파일 뒤에 읽힘)에 적는다.
// 실행: node euclid/tools/gen-dark.cjs   (postcss가 필요: NODE_PATH로 찾는다)
const fs = require('fs');
const path = require('path');
const { darkBlocks } = require('../../contrast/tools/dark-lib.cjs');

const DIST = path.join(__dirname, '..', 'dist');
const FILES = ['style.css', 'explore.css', 'classroom/classroom.css', 'labs/widget.css', 'construct/construct.css', 'roots/roots.css', 'progress/progress.css', 'links/links.css', 'polish.css'];
const DARK = 'html[data-theme="dark"]';
// 원래부터 어두운 바탕에 밝은 글자로 만든 곳(첫 화면 전시 상자, 연결 지도 가운데 칸): 어두운 화면에서도 원래 색 그대로
const KEEP = /\.exhibit|\.net-node\.center/;

let out = '/* 자동 생성: euclid/tools/gen-dark.cjs — 손으로 고치지 말 것 (다듬기는 dark.css) */\n';
let total = 0;
for (const f of FILES) {
  const { blocks, count } = darkBlocks(fs.readFileSync(path.join(DIST, f), 'utf8'), { DARK, KEEP });
  total += count;
  out += `\n/* ── ${f} ── */\n` + blocks.join('\n') + '\n';
}
out += `\n${DARK} { color-scheme: dark; }\n`;
fs.writeFileSync(path.join(DIST, 'dark-auto.css'), out);
console.log('dark-auto.css: ' + total + ' color declarations');
