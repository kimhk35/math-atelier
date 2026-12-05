// 한 파일짜리 화면(<style> 안에 CSS가 든 HTML)의 어두운 화면 색 파일을 만든다.
// 실행: node contrast/tools/gen-dark-page.cjs <HTML 파일> <만들 CSS 파일> [뒤집지 않을 선택자 정규식] [무채색 색조,채도 예: 200,0.3]
//   예) node contrast/tools/gen-dark-page.cjs public/solid-classroom/index.html contrast/solid-dark-auto.css
// postcss가 필요하다(NODE_PATH로 찾는다). 만든 CSS는 저장소에 넣고, 빌드는 그 파일을 복사만 한다.
// 손으로 다듬을 곳은 따로 둔 *-polish.css에 적는다(이 파일 뒤에 읽힘).
const fs = require('fs');
const { darkBlocks } = require('./dark-lib.cjs');

const [input, output, keep, tint] = process.argv.slice(2);
if (!input || !output) throw Error('사용법: node gen-dark-page.cjs <HTML> <CSS> [KEEP 정규식]');
const html = fs.readFileSync(input, 'utf8');
const css = [...html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1]).join('\n');
const DARK = 'html[data-theme="dark"]';
const { blocks, count } = darkBlocks(css, { DARK, KEEP: keep ? new RegExp(keep) : /$^/, TINT: tint ? tint.split(',').map(Number) : null });
fs.writeFileSync(output, `/* 자동 생성: contrast/tools/gen-dark-page.cjs ${input.replace(/\\/g, '/')} — 손으로 고치지 말 것 */\n` + blocks.join('\n') + `\n${DARK} { color-scheme: dark; }\n`);
console.log(output + ': ' + count + ' color declarations');
