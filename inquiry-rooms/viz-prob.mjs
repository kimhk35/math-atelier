// 확률·역설 주제 그림(SVG 문자열).
import {esc, pct} from './lab-core.mjs';

export const fig = (w, h, aria, body, cap) => '<figure class="viz"><svg class="chart viz-chart" viewBox="0 0 ' + w + ' ' + h + '" role="img" tabindex="0" aria-label="' + esc(aria) + '">' + body + '</svg>' + (cap ? '<figcaption>' + cap + '</figcaption>' : '') + '</figure>';
const text = (x, y, s, cls = '', anchor = 'start') => '<text class="' + cls + '" x="' + x + '" y="' + y + '" text-anchor="' + anchor + '">' + esc(s) + '</text>';

// 확률 나무그림: branches [{label, p, leaf, win}] (한 층), hi: 강조할 가지 번호
export function probTree(rootLabel, branches, {hi = -1, leafTitle = ''} = {}) {
  const H = Math.max(150, branches.length * 52 + 20), x0 = 16, x1 = 150, x2 = 330;
  const y = i => 20 + (i + .5) * (H - 30) / branches.length, ym = H / 2;
  let body = text(x0, ym + 5, rootLabel, 'tk');
  branches.forEach((b, i) => {
    const on = i === hi ? ' hi' : '';
    body += '<path class="br' + on + '" d="M' + (x0 + 70) + ' ' + ym + 'L' + x1 + ' ' + y(i) + '"/>'
      + '<g data-tip="' + esc(b.label + ' · 확률 ' + b.p + ' → ' + b.leaf) + '">' + text(x1 + 6, y(i) - 4, b.label, 'tk' + on) + text(x1 + 6, y(i) + 13, '확률 ' + b.p, 'muted-t') + '</g>'
      + '<path class="br' + on + '" d="M' + (x1 + 120) + ' ' + y(i) + 'H' + x2 + '"/>' + text(x2 + 6, y(i) + 5, b.leaf, b.win ? 'win' + on : 'lose' + on);
  });
  if (leafTitle) body += text(x2 + 6, 14, leafTitle, 'muted-t');
  return fig(520, H, rootLabel + ' 확률 나무그림', body, '굵게 표시된 가지가 이번 판에서 지나간 길입니다.');
}

// 작은 결과 격자: results 배열(true/false), 한 줄 cols칸
export function resultGrid(results, cols = 50, label = '성공') {
  const n = results.length, cell = Math.max(4, Math.min(10, 500 / cols)), rows = Math.ceil(n / cols);
  let body = '';
  results.forEach((r, i) => { body += '<rect class="' + (r ? 'g-win' : 'g-lose') + '" x="' + (4 + (i % cols) * cell) + '" y="' + (4 + Math.floor(i / cols) * cell) + '" width="' + (cell - 1) + '" height="' + (cell - 1) + '"/>'; });
  return fig(cols * cell + 8, rows * cell + 8, n + '판 결과 격자', body, '칸 하나가 한 판입니다. 진한 칸이 ' + esc(label) + '입니다.');
}

// 원 위의 사람들과 같은 생일 쌍
export function birthdayCircle(days, pairs) {
  const n = days.length, cx = 130, cy = 130, r = 105;
  const P = i => [cx + r * Math.cos(2 * Math.PI * i / n - Math.PI / 2), cy + r * Math.sin(2 * Math.PI * i / n - Math.PI / 2)];
  const dayName = d => { const m = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]; let k = 0; while (d >= m[k]) d -= m[k++]; return (k + 1) + '월 ' + (d + 1) + '일'; };
  const allPairs = n * (n - 1) / 2;
  let body = '<circle class="ring" cx="' + cx + '" cy="' + cy + '" r="' + r + '"/>';
  if (n <= 30) for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const [a, b] = [P(i), P(j)]; body += '<line class="faint" x1="' + a[0].toFixed(1) + '" y1="' + a[1].toFixed(1) + '" x2="' + b[0].toFixed(1) + '" y2="' + b[1].toFixed(1) + '"/>'; }
  for (const [i, j] of pairs) { const [a, b] = [P(i), P(j)]; body += '<line class="match" x1="' + a[0].toFixed(1) + '" y1="' + a[1].toFixed(1) + '" x2="' + b[0].toFixed(1) + '" y2="' + b[1].toFixed(1) + '" data-tip="' + (i + 1) + '번과 ' + (j + 1) + '번: ' + dayName(days[i]) + '"/>'; }
  days.forEach((d, i) => { const [x, y] = P(i); body += '<circle class="person' + (pairs.some(p => p.includes(i)) ? ' hit' : '') + '" cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="6" data-tip="' + (i + 1) + '번 · ' + dayName(d) + '"/>'; });
  body += text(270, 60, n + '명', 'big') + text(270, 90, '비교하는 두 사람 쌍 ' + allPairs + '개', 'tk') + text(270, 115, '생일이 같은 쌍 ' + pairs.length + '개', pairs.length ? 'win' : 'tk');
  return fig(520, 262, n + '명 학급 한 반의 생일, 같은 생일 쌍 ' + pairs.length + '개', body, '점 하나가 한 사람, 옅은 선은 비교하는 두 사람 쌍입니다. 굵은 선이 생일이 같은 쌍입니다.');
}

// 함수 곡선 위 현재 위치: f(x) for x in [x0,x1], 현재 x
export function curveWithPoint(f, x0, x1, xNow, {xLabel = 'x', yLabel = 'y', yMax = 1, asPct = true} = {}) {
  const W = 520, H = 210, L = 50, R = 505, T = 14, B = 172, X = x => L + (x - x0) * (R - L) / (x1 - x0), Y = y => B - y * (B - T) / yMax;
  let d = '';
  for (let x = x0; x <= x1; x++) d += (d ? 'L' : 'M') + X(x).toFixed(1) + ' ' + Y(f(x)).toFixed(1);
  const show = v => asPct ? pct(v) : v.toFixed(2);
  const dots = []; for (let x = x0; x <= x1; x += Math.max(1, Math.round((x1 - x0) / 40))) dots.push('<circle class="pt main" r="2.5" cx="' + X(x).toFixed(1) + '" cy="' + Y(f(x)).toFixed(1) + '" data-tip="' + esc(xLabel) + ' ' + x + ' → ' + show(f(x)) + '"/>');
  return fig(W, H, yLabel + ' 곡선', '<path class="axis" d="M' + L + ' ' + T + 'V' + B + 'H' + R + '"/><path class="hline" d="M' + L + ' ' + Y(yMax / 2).toFixed(1) + 'H' + R + '"/><path class="ln main" d="' + d + '"/>' + dots.join('')
    + '<circle class="now" r="7" cx="' + X(xNow).toFixed(1) + '" cy="' + Y(f(xNow)).toFixed(1) + '" data-tip="지금 ' + xNow + ' → ' + show(f(xNow)) + '"/>' + text(Math.min(X(xNow) + 10, 400), Y(f(xNow)) - 10, xLabel + ' ' + xNow + ' → ' + show(f(xNow)), 'win')
    + '<g class="tick">' + text(L - 5, T + 5, asPct ? '100%' : String(yMax), '', 'end') + text(L - 5, B + 4, '0', '', 'end') + text(L, B + 18, String(x0)) + text(R, B + 18, String(x1), '', 'end') + text((L + R) / 2, B + 18, xLabel, '', 'middle') + '</g>', '점선은 절반(' + (asPct ? '50%' : yMax / 2) + ')입니다. 큰 점이 지금 고른 값입니다.');
}

// 넓이 그림(모자이크): cols [{label, parts:[{label, size, rate}]}] — 폭=size, 칠한 높이=rate
export function mosaic(cols, {sizeLabel = '수', rateLabel = '비율'} = {}) {
  const W = 520, H = 240, T = 24, B = 200, gap = 26;
  const total = cols.reduce((s, c) => s + c.parts.reduce((a, p) => a + p.size, 0), 0) || 1;
  const usable = W - 20 - gap * (cols.length - 1);
  let x = 10, body = '';
  cols.forEach((c, ci) => {
    const cw = c.parts.reduce((a, p) => a + p.size, 0) * usable / total;
    body += text(x, 16, c.label, 'tk');
    c.parts.forEach((p, pi) => {
      const w = p.size * usable / total, hFill = (B - T) * p.rate;
      body += '<g data-tip="' + esc(c.label + ' · ' + p.label + ' ' + p.size + sizeLabel + ', ' + rateLabel + ' ' + pct(p.rate)) + '"><rect class="m-bg p' + pi + '" x="' + x.toFixed(1) + '" y="' + T + '" width="' + Math.max(.5, w - 2).toFixed(1) + '" height="' + (B - T) + '"/><rect class="m-fill p' + pi + '" x="' + x.toFixed(1) + '" y="' + (B - hFill).toFixed(1) + '" width="' + Math.max(.5, w - 2).toFixed(1) + '" height="' + hFill.toFixed(1) + '"/></g>';
      if (w > 34) body += text(x + 4, B + 15, p.label, 'muted-t');
      x += w;
    });
    const all = c.parts.reduce((a, p) => a + p.size, 0), hit = c.parts.reduce((a, p) => a + p.size * p.rate, 0);
    body += text(x - cw, B + 32, '전체 ' + pct(hit / (all || 1)), 'win');
    x += gap;
  });
  return fig(W, H, '넓이 그림: 폭은 ' + sizeLabel + ', 칠한 높이는 ' + rateLabel, body, '칸의 폭이 ' + esc(sizeLabel) + ', 진하게 칠한 높이가 ' + esc(rateLabel) + '입니다. 진한 넓이를 모두 더한 것이 전체 결과입니다.');
}

// 절반씩 채우는 정사각형 + 수직선, k단계, zoom배 확대
export function halvingSquare(k, zoom = 1) {
  const S = 180, x0 = 14, y0 = 14;
  let x = x0, y = y0, w = S, h = S, body = '<rect class="sq-frame" x="' + x0 + '" y="' + y0 + '" width="' + S + '" height="' + S + '"/>';
  for (let i = 1; i <= Math.min(k, 14); i++) {
    if (i % 2) { w /= 2; body += '<rect class="sq s' + (i % 5) + '" x="' + x.toFixed(2) + '" y="' + y.toFixed(2) + '" width="' + w.toFixed(2) + '" height="' + h.toFixed(2) + '" data-tip="' + i + '단계: 1/' + 2 ** i + '"/>'; x += w; }
    else { h /= 2; body += '<rect class="sq s' + (i % 5) + '" x="' + x.toFixed(2) + '" y="' + y.toFixed(2) + '" width="' + w.toFixed(2) + '" height="' + h.toFixed(2) + '" data-tip="' + i + '단계: 1/' + 2 ** i + '"/>'; y += h; }
  }
  // 수직선: 오른쪽 끝(1 m) 근처를 zoom배 확대해서 보여 준다.
  const L = 230, R = 506, span = 1 / zoom, lo = 1 - span, X = v => L + (v - lo) * (R - L) / span;
  let line = '<path class="axis" d="M' + L + ' 110H' + R + '"/>';
  for (let i = 0; i <= Math.min(k, 40); i++) { const pos = 1 - 2 ** -i; if (pos < lo) continue; line += '<circle class="pt ' + (i === k ? 'alt' : 'main') + '" r="' + (i === k ? 6 : 3.5) + '" cx="' + X(pos).toFixed(1) + '" cy="110" data-tip="' + i + '단계 위치 ' + (i ? (2 ** i - 1) + '/' + 2 ** i : '0') + ' m"/>'; }
  line += text(L, 136, (zoom === 1 ? '0' : lo.toFixed(zoom >= 100 ? 2 : 1)) + ' m', 'tk') + text(R, 136, '1 m', 'tk', 'end') + text(L, 80, zoom === 1 ? '수직선 (전체)' : '도착점 근처 ' + zoom + '배 확대', 'muted-t');
  return fig(520, 210, k + '단계까지 절반씩 채운 정사각형과 수직선', body + line, '정사각형 넓이 1에서 칠한 부분이 지금까지 간 거리입니다. 남은 흰 부분은 늘 남습니다.');
}
