// 수 주제 그림(SVG 문자열). DOM 없이 만들어져 Node에서도 시험된다.
import {esc} from './lab-core.mjs';

const svg = (w, h, aria, body, cap) => '<figure class="viz"><svg class="chart viz-chart" viewBox="0 0 ' + w + ' ' + h + '" role="img" tabindex="0" aria-label="' + esc(aria) + '">' + body + '</svg>' + (cap ? '<figcaption>' + cap + '</figcaption>' : '') + '</figure>';

// 수직선 위 무지개 다리: pairs [[a,b],...], 합 n
export function arcs(n, pairs) {
  const L = 24, R = 496, X = v => L + v * (R - L) / n, base = 170;
  const body = '<path class="axis" d="M' + L + ' ' + base + 'H' + R + '"/>'
    + pairs.map(([a, b], i) => { const x1 = X(a), x2 = X(b), r = (x2 - x1) / 2; const h = Math.min(150, r);
      return '<path class="arc c' + (i % 4) + '" d="M' + x1.toFixed(1) + ' ' + base + ' A' + r.toFixed(1) + ' ' + h.toFixed(1) + ' 0 0 1 ' + x2.toFixed(1) + ' ' + base + '" data-tip="' + a + ' + ' + b + ' = ' + n + '"/>'; }).join('')
    + '<g class="tick"><text x="' + L + '" y="' + (base + 18) + '" text-anchor="middle">0</text><text x="' + R + '" y="' + (base + 18) + '" text-anchor="middle">' + n + '</text>'
    + (pairs.length <= 12 ? pairs.flat().filter((v, i, a) => a.indexOf(v) === i).map(v => '<text x="' + X(v).toFixed(1) + '" y="' + (base + 18) + '" text-anchor="middle">' + v + '</text>').join('') : '') + '</g>';
  return svg(520, 200, n + '을 두 소수의 합으로 나타낸 ' + pairs.length + '가지 다리', body, '다리 하나가 두 소수의 합 한 가지입니다. 다리 위에 마우스를 올리면 식이 보입니다.');
}

// 진약수 블록 쌓기: 원래 수 막대와 진약수 합 막대 비교
export function divisorBlocks(n, divisors) {
  const sum = divisors.reduce((a, b) => a + b, 0), top = Math.max(n, sum, 1);
  const L = 70, W = 430, X = v => v * W / top;
  let x = L;
  const blocks = divisors.map((d, i) => { const w = X(d); const r = '<rect class="blk c' + (i % 2) + '" x="' + x.toFixed(2) + '" y="74" width="' + Math.max(.6, w - .6).toFixed(2) + '" height="30" data-tip="진약수 ' + d + '"/>'; x += w; return r; }).join('');
  const kind = sum === n ? '완전수' : sum < n ? '부족수' : '과잉수';
  const body = '<g class="tick"><text x="4" y="42">' + n + '</text><text x="4" y="94">진약수 합</text></g><rect class="blk base" x="' + L + '" y="22" width="' + X(n).toFixed(2) + '" height="30" data-tip="원래 수 ' + n + '"/>' + blocks
    + '<path class="hline" d="M' + (L + X(n)).toFixed(1) + ' 14V116"/><text class="hl" x="' + Math.min(500, L + X(Math.max(n, sum)) ).toFixed(1) + '" y="134" text-anchor="end">' + sum + ' → ' + kind + '</text>';
  return svg(520, 142, n + '의 진약수 ' + divisors.length + '개를 쌓은 합 ' + sum + ', ' + kind, body, '위 막대는 원래 수, 아래는 진약수를 차례로 쌓은 길이입니다. 점선을 넘으면 과잉수, 못 미치면 부족수, 딱 맞으면 완전수입니다.');
}

// 소수 판: 1~n칸(최대 400), 지워진 수, 강조할 수
// state: {gone:Set, mark:Map(수→class), current?:p}
export function numberBoard(n, state, caption) {
  const shown = Math.min(n, 400), cols = shown <= 100 ? 10 : 20, cell = cols === 10 ? 48 : 25, rows = Math.ceil(shown / cols);
  const w = cols * cell + 8, h = rows * cell + 8;
  let body = '';
  for (let v = 1; v <= shown; v++) {
    const i = v - 1, x = 4 + (i % cols) * cell, y = 4 + Math.floor(i / cols) * cell;
    const cls = state.mark?.get(v) || (v === 1 ? 'one' : state.gone?.has(v) ? 'gone' : 'live') + (state.current === v ? ' cur' : '');
    body += '<g class="cell ' + cls + '" data-tip="' + v + (state.tip?.(v) ? ' · ' + esc(state.tip(v)) : '') + '"><rect x="' + x + '" y="' + y + '" width="' + (cell - 3) + '" height="' + (cell - 3) + '" rx="4"/>' + (cell >= 25 ? '<text x="' + (x + (cell - 3) / 2) + '" y="' + (y + (cell - 3) / 2 + (cell > 30 ? 5 : 3.5)) + '" text-anchor="middle">' + v + '</text>' : '') + '</g>';
  }
  return svg(w, h, '1부터 ' + shown + '까지 수 판', body, (caption || '') + (n > 400 ? ' 그림에는 앞 400칸만 보입니다.' : ''));
}

// 콜라츠 나무(층별)
export function treeChart(levels) {
  const W = 520, rowH = Math.max(18, Math.min(40, 360 / levels.length)), H = levels.length * rowH + 20;
  const pos = new Map();
  levels.forEach((lv, k) => lv.forEach((n, i) => pos.set(n, [W / 2 + (i - (lv.length - 1) / 2) * Math.min(56, (W - 40) / Math.max(lv.length, 1)), H - 14 - k * rowH])));
  let lines = '', dots = '';
  levels.forEach((lv, k) => { if (!k) return; for (const n of lv) { const parent = n % 2 === 0 ? n / 2 : 3 * n + 1; const [x1, y1] = pos.get(n), p = pos.get(parent); if (p) lines += '<line class="tr ' + (n % 2 ? 'odd' : 'even') + '" x1="' + x1.toFixed(1) + '" y1="' + y1.toFixed(1) + '" x2="' + p[0].toFixed(1) + '" y2="' + p[1].toFixed(1) + '"/>'; } });
  for (const [n, [x, y]] of pos) dots += '<g class="node ' + (n % 2 ? 'odd' : 'even') + '" data-tip="' + n + ' · ' + levels.findIndex(l => l.includes(n)) + '단계 만에 1"><circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + (levels.length > 12 ? 4 : 9) + '"/>' + (levels.length <= 12 && n < 1000 ? '<text x="' + x.toFixed(1) + '" y="' + (y + 3.5).toFixed(1) + '" text-anchor="middle">' + n + '</text>' : '') + '</g>';
  return svg(W, H, '1에서 거꾸로 펼친 콜라츠 나무 ' + (levels.length - 1) + '층', lines + dots, '맨 아래 1에서 위로 올라갈수록 1까지 걸리는 단계가 하나씩 늘어납니다. 주황은 홀수, 청록은 짝수입니다.');
}

// 계단 그래프(누적 개수): points [[x, 누적값]]
export function stairs(points, xLabel, yLabel) {
  if (!points.length) return '';
  const W = 520, H = 200, L = 46, R = 508, T = 12, B = 170, xmax = points.at(-1)[0] || 1, ymax = Math.max(1, ...points.map(p => p[1]));
  const X = x => L + x * (R - L) / xmax, Y = y => B - y * (B - T) / ymax;
  let d = 'M' + L + ' ' + B, prev = 0;
  for (const [x, y] of points) { d += 'H' + X(x).toFixed(1) + 'V' + Y(y).toFixed(1); prev = y; }
  d += 'H' + R;
  return svg(W, H, yLabel + ' 누적 계단 그래프', '<path class="axis" d="M' + L + ' ' + T + 'V' + B + 'H' + R + '"/><path class="ln main" d="' + d + '"/>' + points.map(([x, y]) => '<circle class="pt main" r="3" cx="' + X(x).toFixed(1) + '" cy="' + Y(y).toFixed(1) + '" data-tip="' + esc(xLabel) + ' ' + x + ' · ' + esc(yLabel) + ' ' + y + '"/>').join('') + '<g class="tick"><text x="' + (L - 5) + '" y="' + (T + 5) + '" text-anchor="end">' + ymax + '</text><text x="' + (L - 5) + '" y="' + B + '" text-anchor="end">0</text><text x="' + R + '" y="' + (H - 12) + '" text-anchor="end">' + xmax + '</text></g>', '가로축은 ' + esc(xLabel) + ', 세로축은 지금까지 나온 ' + esc(yLabel) + '입니다.');
}

export const pillList = items => '<div class="pills">' + items.map(x => '<span>' + x + '</span>').join('') + '</div>';

// 구간 위 점: [a,b] 수직선에 points 표시
export function segmentDots(a, b, points, {label = '소수', caption = ''} = {}) {
  const L = 30, R = 490, X = v => L + (v - a) * (R - L) / ((b - a) || 1);
  const body = '<path class="axis" d="M' + L + ' 60H' + R + '"/><path class="axis" d="M' + L + ' 50V70M' + R + ' 50V70"/>'
    + points.map(p => '<circle class="pt alt" r="6" cx="' + X(p).toFixed(1) + '" cy="60" data-tip="' + label + ' ' + p + '"/>' + (points.length <= 14 ? '<text class="hl" x="' + X(p).toFixed(1) + '" y="40" text-anchor="middle">' + p + '</text>' : '')).join('')
    + '<g class="tick"><text x="' + L + '" y="92" text-anchor="middle">' + a + '</text><text x="' + R + '" y="92" text-anchor="middle">' + b + '</text></g>';
  return svg(520, 104, a + '부터 ' + b + ' 사이 ' + label + ' ' + points.length + '개', body, caption);
}
// 1이 p개 늘어선 2진수(메르센 수)
export function bitRow(p, cls = 'live') {
  const per = Math.min(p, 32), rows = Math.ceil(p / per), cell = 15;
  let body = '';
  for (let i = 0; i < p; i++) body += '<g class="cell ' + cls + '"><rect x="' + (4 + (i % per) * cell) + '" y="' + (4 + Math.floor(i / per) * cell) + '" width="' + (cell - 2) + '" height="' + (cell - 2) + '" rx="2"/></g>';
  return svg(per * cell + 8, rows * cell + 8, '2진수로 1이 ' + p + '개', body, '2<sup>' + p + '</sup>−1을 2진수로 쓰면 1이 ' + p + '개 늘어섭니다.');
}

// 0선 위아래 막대
export function barChart(rows, label, {highlight, caption} = {}) {
  const w = 520, h = 200, L = 46, R = 508, T = 12, B = 170;
  const vals = rows.map(r => r.value), hi = Math.max(0, ...vals), lo = Math.min(0, ...vals);
  const Y = v => B - (v - lo) * (B - T) / ((hi - lo) || 1), bw = (R - L) / rows.length;
  return '<figure class="viz"><svg class="chart viz-chart" viewBox="0 0 ' + w + ' ' + h + '" role="img" tabindex="0" aria-label="' + esc(label) + ' 막대그래프"><path class="axis" d="M' + L + ' ' + T + 'V' + B + '"/><path class="axis" d="M' + L + ' ' + Y(0) + 'H' + R + '"/>'
    + rows.map((r, i) => { const y = Math.min(Y(0), Y(r.value)), hh = Math.max(1, Math.abs(Y(r.value) - Y(0))); return '<rect class="bar-r ' + (highlight != null ? (r.n === highlight ? 'up' : 'zero') : r.value > 0 ? 'up' : r.value < 0 ? 'down' : 'zero') + '" x="' + (L + i * bw + 1).toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + Math.max(1, bw - 2).toFixed(1) + '" height="' + hh.toFixed(1) + '" data-tip="입력 ' + r.n + ' → ' + esc(label) + ' ' + r.value + '"/>'; }).join('')
    + '<g class="tick"><text x="' + (L - 5) + '" y="' + (T + 5) + '" text-anchor="end">' + hi + '</text><text x="' + (L - 5) + '" y="' + (B + 4) + '" text-anchor="end">' + lo + '</text><text x="' + L + '" y="' + (h - 10) + '">' + rows[0].n + '</text><text x="' + R + '" y="' + (h - 10) + '" text-anchor="end">' + rows.at(-1).n + '</text></g></svg><figcaption>가로축은 입력, 세로축은 ' + esc(label) + '입니다. 0보다 크면 주황, 작으면 청록입니다.</figcaption></figure>';
}

