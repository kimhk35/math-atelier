// 원론 화면의 어두운 모드 색 파일(dist/dark-auto.css)을 만든다.
// 각 CSS 파일에서 색이 들어간 선언만 골라, 밝기를 뒤집은 색으로 바꿔 html[data-theme="dark"] 아래에 다시 적는다.
// 색조(초록·갈색·남색)는 그대로 두고 밝기만 뒤집으므로, 원래 글자/바탕의 밝기 차이가 어두운 화면에서도 유지된다.
// 손으로 다듬을 곳은 dist/dark.css(이 파일 뒤에 읽힘)에 적는다.
// 실행: node euclid/tools/gen-dark.cjs   (postcss가 필요: NODE_PATH로 찾는다)
const fs = require('fs');
const path = require('path');
const postcss = require('postcss');

const DIST = path.join(__dirname, '..', 'dist');
const FILES = ['style.css', 'explore.css', 'classroom/classroom.css', 'labs/widget.css', 'construct/construct.css', 'roots/roots.css', 'progress/progress.css', 'links/links.css', 'polish.css'];
const DARK = 'html[data-theme="dark"]';
// 원래부터 어두운 바탕에 밝은 글자로 만든 곳(첫 화면 전시 상자, 연결 지도 가운데 칸): 어두운 화면에서도 원래 색 그대로
const KEEP = /\.exhibit|\.net-node\.center/;

function hexToRgb(h) {
  h = h.slice(1);
  if (h.length === 3 || h.length === 4) h = h.split('').map((c) => c + c).join('');
  const n = (i) => parseInt(h.slice(i, i + 2), 16);
  return [n(0), n(2), n(4), h.length === 8 ? n(6) / 255 : 1];
}
function rgbToHsl(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2;
  if (max === min) return [0, 0, l];
  const d = max - min, s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  const h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h * 60, s, l];
}
function hslToRgb(h, s, l) {
  const k = (n) => (n + h / 30) % 12, a = s * Math.min(l, 1 - l);
  const f = (n) => Math.round(255 * (l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)))));
  return [f(0), f(8), f(4)];
}
// 밝기 뒤집기: 아주 밝은 바탕(0.97) → 0.11, 진한 글자(0.15) → 0.86
function flip([r, g, b, a]) {
  let [h, s, l] = rgbToHsl(r, g, b);
  const chroma = (Math.max(r, g, b) - Math.min(r, g, b)) / 255; // 실제 색 진하기(HSL 채도는 흰색 근처에서 부풀려짐)
  let nl = 0.07 + (1 - l) * 0.86;
  s = Math.min(1, chroma / Math.max(0.01, 1 - Math.abs(2 * nl - 1)));
  if (nl < 0.3) s *= 0.6; // 어두운 바탕은 채도를 낮춰 탁하지 않게
  else if (nl > 0.7) s = Math.min(s, 0.45); // 밝아진 글자는 너무 형광이 되지 않게
  const [R, G, B] = hslToRgb(h, s, nl);
  const hex = '#' + [R, G, B].map((x) => x.toString(16).padStart(2, '0')).join('');
  return a < 1 ? `rgb(${R} ${G} ${B} / ${+a.toFixed(3)})` : hex;
}
const NAMED = { white: '#ffffff', black: '#000000' };
const COLOR_RE = /#[0-9a-fA-F]{3,8}\b|rgba?\(\s*[\d.]+[\s,]+[\d.]+[\s,]+[\d.]+(?:\s*[,/]\s*[\d.]+%?)?\s*\)|(?<![-\w])(?:white|black)\b/g;
function parseColor(c) {
  if (c[0] === '#') return hexToRgb(c);
  if (NAMED[c]) return hexToRgb(NAMED[c]);
  const n = c.match(/[\d.]+%?/g);
  let a = n[3] === undefined ? 1 : n[3].endsWith('%') ? parseFloat(n[3]) / 100 : +n[3];
  return [+n[0], +n[1], +n[2], a];
}
const COLOR_PROPS = /^(color|background|background-color|background-image|border|border-(top|right|bottom|left)|border-(top-|right-|bottom-|left-)?color|outline|outline-color|box-shadow|text-shadow|fill|stroke|caret-color|accent-color|text-decoration|text-decoration-color|column-rule|--.*)$/;

function scopeSelector(sel) {
  return sel
    .split(',')
    .map((s) => s.trim())
    .map((s) => {
      if (/^:root\b/.test(s)) return DARK + s.slice(5);
      if (/^html\b/.test(s)) return DARK + s.slice(4);
      return DARK + ' ' + s;
    })
    .join(',\n');
}

let out = '/* 자동 생성: euclid/tools/gen-dark.cjs — 손으로 고치지 말 것 (다듬기는 dark.css) */\n';
let count = 0;
for (const f of FILES) {
  const root = postcss.parse(fs.readFileSync(path.join(DIST, f), 'utf8'));
  const blocks = [];
  root.walkRules((rule) => {
    // @font-face, @keyframes, print 전용은 건너뛴다
    let p = rule.parent, media = [];
    while (p && p.type !== 'root') {
      if (p.type === 'atrule') {
        if (/keyframes|font-face/.test(p.name) || /print/.test(p.params)) return;
        if (p.name === 'media' || p.name === 'supports') media.unshift('@' + p.name + ' ' + p.params);
      }
      p = p.parent;
    }
    // 원래 어두운 바탕으로 디자인된 곳은 색을 뒤집지 않고 그대로 옮겨 적는다
    const keep = KEEP.test(rule.selector);
    const decls = [];
    rule.each((d) => {
      if (d.type !== 'decl' || !COLOR_PROPS.test(d.prop)) return;
      COLOR_RE.lastIndex = 0;
      const literal = COLOR_RE.test(d.value);
      COLOR_RE.lastIndex = 0;
      // 색 글자가 없어도(var(...)만 써도) 옮겨 적는다: 앞에 붙는 html[data-theme] 때문에
      // 우선순위가 올라간 다른 규칙이 이 규칙을 덮어쓰지 않도록, 원래 규칙끼리의 순서를 그대로 유지하기 위해서다.
      if (!literal && !/var\(|currentcolor|transparent|inherit/i.test(d.value)) return;
      const v = literal && !keep ? d.value.replace(COLOR_RE, (c) => flip(parseColor(c.toLowerCase()))) : d.value;
      decls.push(`  ${d.prop}: ${v}${d.important ? ' !important' : ''};`);
    });
    if (!decls.length) return;
    count += decls.length;
    let block = `${scopeSelector(rule.selector)} {\n${decls.join('\n')}\n}`;
    for (const m of media.reverse()) block = `${m} {\n${block}\n}`;
    blocks.push(block);
  });
  out += `\n/* ── ${f} ── */\n` + blocks.join('\n') + '\n';
}
out += `\n${DARK} { color-scheme: dark; }\n`;
fs.writeFileSync(path.join(DIST, 'dark-auto.css'), out);
console.log('dark-auto.css: ' + count + ' color declarations');
