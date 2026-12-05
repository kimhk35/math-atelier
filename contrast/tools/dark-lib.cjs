// 밝은 화면 CSS에서 색이 든 선언만 골라 밝기를 뒤집어, 어두운 화면용 CSS를 만드는 공용 부품
// 쓰는 곳: euclid/tools/gen-dark.cjs(원론), contrast/tools/gen-dark-page.cjs(입체 수업실 등)
// 색조(초록·갈색·남색)는 그대로 두고 밝기만 뒤집으므로, 원래 글자/바탕의 밝기 차이가 어두운 화면에서도 유지된다.
// postcss가 필요하다(개발할 때만, NODE_PATH로 찾는다). 빌드에는 쓰지 않는다.
const postcss = require('postcss');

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
function flip([r, g, b, a], tint) {
  let [h, s, l] = rgbToHsl(r, g, b);
  const chroma = (Math.max(r, g, b) - Math.min(r, g, b)) / 255; // 실제 색 진하기(HSL 채도는 흰색 근처에서 부풀려짐)
  let nl = 0.07 + (1 - l) * 0.86;
  s = Math.min(1, chroma / Math.max(0.01, 1 - Math.abs(2 * nl - 1)));
  if (tint && chroma < 0.06) { h = tint[0]; s = tint[1]; } // 무채색(흰·회색·검정)에 화면 고유의 색조를 살짝 입힌다
  else if (nl < 0.3) s *= 0.6; // 어두운 바탕은 채도를 낮춰 탁하지 않게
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
  const a = n[3] === undefined ? 1 : n[3].endsWith('%') ? parseFloat(n[3]) / 100 : +n[3];
  return [+n[0], +n[1], +n[2], a];
}
const COLOR_PROPS = /^(color|background|background-color|background-image|border|border-(top|right|bottom|left)|border-(top-|right-|bottom-|left-)?color|outline|outline-color|box-shadow|text-shadow|fill|stroke|caret-color|accent-color|text-decoration|text-decoration-color|column-rule|--.*)$/;

// cssText의 색 선언을 DARK 아래로 옮겨 적은 블록 목록과 선언 수를 돌려준다.
// KEEP: 원래부터 어두운 바탕으로 디자인되어 뒤집지 않고 그대로 옮길 선택자
// TINT: [색조(도), 채도] — 무채색을 이 색조로 살짝 물들인다(없으면 회색 그대로)
function darkBlocks(cssText, { DARK = 'html[data-theme="dark"]', KEEP = /$^/, TINT = null } = {}) {
  const scope = (sel) =>
    sel.split(',').map((s) => s.trim()).map((s) => {
      if (/^:root\b/.test(s)) return DARK + s.slice(5);
      if (/^html\b/.test(s)) return DARK + s.slice(4);
      return DARK + ' ' + s;
    }).join(',\n');
  const blocks = [];
  let count = 0;
  postcss.parse(cssText).walkRules((rule) => {
    // @font-face, @keyframes, print 전용은 건너뛴다
    let p = rule.parent;
    const media = [];
    while (p && p.type !== 'root') {
      if (p.type === 'atrule') {
        if (/keyframes|font-face/.test(p.name) || /print/.test(p.params)) return;
        if (p.name === 'media' || p.name === 'supports') media.unshift('@' + p.name + ' ' + p.params);
      }
      p = p.parent;
    }
    const keep = KEEP.test(rule.selector);
    const decls = [];
    rule.each((d) => {
      if (d.type !== 'decl' || !COLOR_PROPS.test(d.prop)) return;
      if (/url\(/i.test(d.value)) return; // 그림 주소(긴 data: 그림 포함)는 옮기지 않는다
      COLOR_RE.lastIndex = 0;
      const literal = COLOR_RE.test(d.value);
      COLOR_RE.lastIndex = 0;
      // 색 글자가 없어도(var(...)만 써도) 옮겨 적는다: 앞에 붙는 DARK 때문에 우선순위가 올라간
      // 다른 규칙이 이 규칙을 덮어쓰지 않도록, 원래 규칙끼리의 순서를 그대로 유지하기 위해서다.
      if (!literal && !/var\(|currentcolor|transparent|inherit/i.test(d.value)) return;
      const v = literal && !keep ? d.value.replace(COLOR_RE, (c) => flip(parseColor(c.toLowerCase()), TINT)) : d.value;
      decls.push(`  ${d.prop}: ${v}${d.important ? ' !important' : ''};`);
    });
    if (!decls.length) return;
    count += decls.length;
    let block = `${scope(rule.selector)} {\n${decls.join('\n')}\n}`;
    for (const m of media.reverse()) block = `${m} {\n${block}\n}`;
    blocks.push(block);
  });
  return { blocks, count };
}

module.exports = { darkBlocks, flip, parseColor };
