// 난제 4묶음(목록 31~40번) 주제 내용과 실험 설정.
import {isPrime, primesUpTo, largestConvex, hasCollinear, distanceCounts, gridDistinct, golombDiffs, golombOptimal, additionChain, chainLength, binaryChainLength,
  isProbablePrime, repunit, repunitSmallFactor, sofaArea, sofaOutline, fermatNear, makeMap, colorMap, squarePack, hexPack, randomPack, perfectPowers, powerForm} from '../model.mjs';
import {axisChart} from '../viz.mjs';
import {pillList, segmentDots} from '../viz-number.mjs';
import {esc} from '../lab-core.mjs';

const wiki = page => 'https://en.wikipedia.org/wiki/' + page;
const f1 = v => v.toFixed(1), f2 = v => v.toFixed(2);
const fig = (vb, aria, body, cap, cls = '') => '<figure class="viz"><svg class="chart viz-chart' + cls + '" viewBox="' + vb + '"' + (cls ? '' : ' style="max-width:' + Math.round(Number(vb.split(' ')[2]) * 1.15) + 'px;margin:auto"') + ' role="img" tabindex="0" aria-label="' + esc(aria) + '">' + body + '</svg>' + (cap ? '<figcaption>' + cap + '</figcaption>' : '') + '</figure>';
const sup = v => String(v).split('').map(ch => '⁰¹²³⁴⁵⁶⁷⁸⁹'[ch]).join('');
const sub = v => String(v).split('').map(ch => '₀₁₂₃₄₅₆₇₈₉'[ch]).join('');
const abs = d => d < 0n ? -d : d;
// SVG 안에서 누른 곳의 그림 좌표
const svgPoint = (svg, e) => { const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; const q = p.matrixTransform(svg.getScreenCTM().inverse()); return [q.x, q.y]; };

// ---- 해피 엔딩: 점 찍기 판(그림 좌표 = 점 좌표 × 0.5, 위아래 뒤집기) ----
const NO5 = [[50, 10], [37, 25], [29, 28], [24, 34], [23, 20], [33, 20], [59, 39], [10, 13]];
const HX = x => 10 + x * 0.5, HY = y => 310 - y * 0.5;
const HE_NAME = {random: '무작위', no5: '오각형 없는 8점', circle: '원 위'};
function scatter(layout, N, random) {
  if (layout === 'no5') return NO5.map(([x, y]) => [80 + x * 14, 30 + y * 13]);
  if (layout === 'circle') return Array.from({length: N}, (_, i) => [500 + 270 * Math.cos(2 * Math.PI * i / N + 0.3), 300 + 270 * Math.sin(2 * Math.PI * i / N + 0.3)]);
  let pts = [];
  for (let t = 0; t < 200; t++) { pts = Array.from({length: N}, () => [Math.floor(random() * 1000), Math.floor(random() * 600)]); if (!hasCollinear(pts)) break; }
  return pts;
}
function convexView(pts, best) {
  const on = new Set(pts.length > 2 ? best : []), poly = pts.length > 2 ? '<path class="shp" d="M' + best.map(i => f1(HX(pts[i][0])) + ' ' + f1(HY(pts[i][1]))).join('L') + 'Z"/>' : '';
  const body = '<rect class="sq-frame" x="4" y="4" width="512" height="312" rx="8"/>' + poly
    + pts.map((p, i) => '<circle class="pt ' + (on.has(i) ? 'alt' : 'main') + '" r="' + (on.has(i) ? 6.5 : 4.5) + '" cx="' + f1(HX(p[0])) + '" cy="' + f1(HY(p[1])) + '" data-tip="점 ' + (i + 1) + (on.has(i) ? ' · 볼록 다각형의 꼭짓점' : '') + '"/>').join('');
  return fig('0 0 520 320', '점 ' + pts.length + '개와 그중 가장 큰 볼록 다각형', body, '빈 곳을 누르면 점이 하나 더 생깁니다. 주황 점이 가장 큰 볼록 다각형의 꼭짓점입니다.', ' pick-pad');
}
const ngon = k => k < 3 ? '아직 없음' : ['삼각형', '사각형', '오각형', '육각형', '칠각형', '팔각형'][k - 3] || k + '각형';

// ---- 서로 다른 거리 ----
const DD_NAME = {grid: '바둑판 격자', polygon: '정다각형', line: '한 줄', random: '무작위'};
function ddPoints(layout, n, random) {
  if (layout === 'grid') { const k = Math.max(2, Math.round(Math.sqrt(n))); const pts = []; for (let i = 0; i < k; i++) for (let j = 0; j < k; j++) pts.push([i, j]); return pts; }
  if (layout === 'polygon') return Array.from({length: n}, (_, i) => [Math.cos(2 * Math.PI * i / n), Math.sin(2 * Math.PI * i / n)]);
  if (layout === 'line') return Array.from({length: n}, (_, i) => [i, 0]);
  return Array.from({length: n}, () => [Math.floor(random() * 10000), Math.floor(random() * 10000)]);
}
const distLabel = d2 => { const r = Math.round(Math.sqrt(d2)); if (Number.isInteger(d2) && r * r === d2) return String(r); if (Number.isInteger(d2)) return '√' + d2; return Math.sqrt(d2).toFixed(3); };
function distView(pts, d2) {
  const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), x0 = Math.min(...xs), y0 = Math.min(...ys);
  const span = Math.max(Math.max(...xs) - x0, Math.max(...ys) - y0, 1e-9), wide = Math.max(...ys) - y0 < span / 4;
  const S = (wide ? 460 : 280) / span, X = x => 20 + (x - x0) * S, Y = y => (wide ? 40 : 300) - (y - y0) * S;
  let lines = '', c = 0;
  for (let i = 0; i < pts.length && c < 400; i++) for (let j = i + 1; j < pts.length && c < 400; j++) {
    const v = Math.round(((pts[i][0] - pts[j][0]) ** 2 + (pts[i][1] - pts[j][1]) ** 2) * 1e6) / 1e6;
    if (v === d2) { c++; lines += '<line class="dl" x1="' + f1(X(pts[i][0])) + '" y1="' + f1(Y(pts[i][1])) + '" x2="' + f1(X(pts[j][0])) + '" y2="' + f1(Y(pts[j][1])) + '"/>'; }
  }
  const r = pts.length > 100 ? 2.5 : 4;
  const body = lines + pts.map((p, i) => '<circle class="pt main" r="' + r + '" cx="' + f1(X(p[0])) + '" cy="' + f1(Y(p[1])) + '" data-tip="점 ' + (i + 1) + '"/>').join('');
  return fig(wide ? '0 0 500 80' : '0 0 320 320', '점들과 가장 흔한 거리로 이어진 쌍', body, '주황 선은 가장 많이 나온 거리(' + distLabel(d2) + ')만큼 떨어진 두 점입니다.');
}

// ---- 골롬 자 ----
function rulerView(marks, dup) {
  const L = marks.at(-1) || 1, X = m => 20 + m * 480 / L, bad = new Set(dup);
  const arcs = golombDiffs(marks).diffs.map(([d, i, j]) => { const a = X(marks[i]), b = X(marks[j]), h = 14 + 120 * d / L; return '<path class="gl' + (bad.has(d) ? ' bad' : '') + '" d="M' + f1(a) + ' 150C' + f1(a) + ' ' + f1(150 - h * 1.33) + ' ' + f1(b) + ' ' + f1(150 - h * 1.33) + ' ' + f1(b) + ' 150" data-tip="' + marks[i] + '에서 ' + marks[j] + '까지 거리 ' + d + (bad.has(d) ? ' (겹침)' : '') + '"/>'; }).join('');
  const body = arcs + '<rect class="sq-frame" x="14" y="150" width="492" height="16" rx="3"/>'
    + marks.map(m => '<path class="axis" d="M' + f1(X(m)) + ' 150V166"/><text class="tk" x="' + f1(X(m)) + '" y="186" text-anchor="middle">' + m + '</text>').join('');
  return fig('0 0 520 196', '눈금 ' + marks.join(', ') + '인 자', body, '눈금 두 개를 잇는 곡선 하나가 잴 수 있는 거리 하나입니다.' + (dup.length ? ' 붉은 곡선은 같은 거리가 두 번 이상 나온 곳입니다.' : ''));
}
const OGR = [[2, 1], [3, 3], [4, 6], [5, 11], [6, 17], [7, 25], [8, 34], [9, 44], [10, 55], [11, 72], [12, 85], [13, 106], [14, 127]];

// ---- 덧셈 사슬 ----
const stepsOf = chain => chain.slice(1).map((v, i) => { const prev = chain.slice(0, i + 1); for (let a = prev.length - 1; a >= 0; a--) if (prev.includes(v - prev[a])) return v + ' = ' + prev[a] + ' + ' + (v - prev[a]); return String(v); });
const binaryChain = n => { const bits = n.toString(2), out = [1]; let v = 1; for (const b of bits.slice(1)) { v *= 2; out.push(v); if (b === '1') { v += 1; out.push(v); } } return out; };

// ---- 이동 소파: 소파 좌표 p를 각도 t만큼 돌린 복도 좌표로 ----
const toHall = ([x, y], r, t, sx, sy) => { const cx = r * Math.cos(2 * t), cy = r * Math.sin(2 * t), dx = x - cx, dy = y - cy; return [dx * Math.cos(t) + dy * Math.sin(t) + sx, -dx * Math.sin(t) + dy * Math.cos(t) + sy]; };
const SX = x => 4 + (x + 5.4) * 42, SY = y => 4 + (1.6 - y) * 42;
function sofaScene(outline, r, k, K) {
  const slide = 10, turnN = K - 2 * slide;
  let t = 0, sx = 0, sy = 0;
  if (k < slide) sx = -2 * (slide - k) / slide;
  else if (k < slide + turnN) t = Math.PI / 2 * (k - slide) / (turnN - 1);
  else { t = Math.PI / 2; sy = -2 * (k - slide - turnN + 1) / slide; }
  const hall = '<path class="hall" d="M' + SX(-5.4) + ' ' + SY(0) + 'H' + SX(0) + 'V' + SY(-5.4) + 'H' + SX(1) + 'V' + SY(1) + 'H' + SX(-5.4) + 'Z"/>';
  const sofa = '<path class="sofa" d="M' + outline.map(p => { const [x, y] = toHall(p, r, t, sx, sy); return f1(SX(x)) + ' ' + f1(SY(y)); }).join('L') + 'Z"/>';
  return fig('0 0 300 300', '폭 1인 꺾인 복도를 지나는 소파', hall + sofa + '<text class="tk" x="' + f1(SX(-5.2)) + '" y="' + f1(SY(1) - 8) + '">복도 폭 1</text>', '돌아간 각도 ' + Math.round(t * 180 / Math.PI) + '°');
}

// ---- 4색: 칸 지도 ----
const MW = 36, MH = 22, CS = 12;
const MAP_NAME = {random: '무작위 지도', wheel5: '둘레 5나라', wheel6: '둘레 6나라'};
function mapView(mp, cols, k) {
  let rects = '', line = '', bad = '';
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) {
    const r = mp.cell[y * MW + x], c = cols[r];
    rects += '<rect class="rg ' + (c < 0 ? 'none' : 'k' + c) + '" data-r="' + r + '" x="' + x * CS + '" y="' + y * CS + '" width="' + CS + '" height="' + CS + '"/>';
    for (const [nx, ny, seg] of [[x + 1, y, 'M' + (x + 1) * CS + ' ' + y * CS + 'v' + CS], [x, y + 1, 'M' + x * CS + ' ' + (y + 1) * CS + 'h' + CS]]) {
      if (nx >= MW || ny >= MH) continue; const s = mp.cell[ny * MW + nx]; if (s === r) continue;
      if (c >= 0 && cols[s] === c) bad += seg; else line += seg;
    }
  }
  const conflicts = mp.edges.filter(([a, b]) => cols[a] >= 0 && cols[a] === cols[b]).length, empty = cols.filter(c => c < 0).length;
  const msg = conflicts ? '같은 색 나라가 맞닿은 곳이 ' + conflicts + '군데 있습니다(붉은 굵은 경계).' : empty ? '아직 칠하지 않은 나라가 ' + empty + '개 있습니다.' : k + '가지 색으로 맞닿은 나라가 모두 다른 색입니다!';
  return fig('0 0 ' + MW * CS + ' ' + MH * CS, '나라 ' + mp.n + '개짜리 지도', rects + '<path class="bd" d="' + line + '"/>' + (bad ? '<path class="bd bad" d="' + bad + '"/>' : ''), '나라를 누를 때마다 색이 바뀝니다(' + k + '가지 색). 꼭짓점 하나에서만 만나는 것은 맞닿은 것으로 치지 않습니다.', ' map-pad') + '<p class="metric">' + msg + '</p>';
}

// ---- 케플러: 원 쌓기 ----
const PACK_NAME = {hex: '벌집', square: '바둑판', random: '무작위'};
const density = (count, w, h) => count * Math.PI / 4 / (w * h) * 100;
function packView(W, H, pts) {
  const S = Math.min(440 / W, 300 / H);
  const body = '<rect class="sq-frame" x="10" y="10" width="' + f1(W * S) + '" height="' + f1(H * S) + '"/>' + pts.map(([x, y]) => '<circle class="disc" r="' + f1(S / 2 - 0.3) + '" cx="' + f1(10 + x * S) + '" cy="' + f1(10 + y * S) + '"/>').join('');
  return fig('0 0 ' + f1(W * S + 20) + ' ' + f1(H * S + 20), W + '×' + H + ' 상자 속 원 ' + pts.length + '개', body, '');
}
function layersView() {
  const r = 22, h = Math.sqrt(3) * r, out = [];
  const layer = (dx, dy, cls) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 5; j++) { const x = 40 + dx + j * 2 * r + (i % 2) * r, y = 40 + dy + i * h; if (x < 270) out.push('<circle class="disc ' + cls + '" r="' + (r - 1) + '" cx="' + f1(x) + '" cy="' + f1(y) + '"/>'); } };
  layer(0, 0, ''); layer(r, h / 3, 'b'); layer(2 * r, 2 * h / 3, 'c');
  return fig('0 0 300 200', '세 층으로 쌓은 공', out.join(''), '청록 층 위의 오목한 곳에 주황 층을, 그 위에 다시 보라 층을 올립니다. 과일 가게에서 귤을 쌓는 방법입니다.');
}

export default {
  'happy-ending': {
    title: '점을 몇 개 찍으면 볼록 다각형이 꼭 생길까?',
    rule: '평면에 점을 찍되 세 점이 한 직선 위에 놓이지 않게 합니다. 그 가운데 몇 개를 골라 오목한 곳 없는 볼록 다각형을 만들 때, 꼭짓점이 가장 많은 것을 찾습니다.',
    prompt: '점 5개면 볼록 사각형이 꼭 생길까요? 볼록 오각형이 꼭 생기려면 점이 몇 개 필요할까요?',
    guide: '<p>1933년 에스테르 클라인은 점 5개면 볼록 사각형이 꼭 생긴다는 것을 보였습니다. 이 문제를 함께 풀던 세케레시와 클라인이 결혼해서 “해피 엔딩 문제”라는 이름이 붙었습니다.</p><p>볼록 오각형은 점 9개, 볼록 육각형은 점 17개(2006년 컴퓨터 계산)면 꼭 생깁니다. 에르되시와 세케레시는 볼록 k각형에는 점 2<sup>k−2</sup> + 1개가 필요하다고 예상했지만, 칠각형부터는 아직 모릅니다.</p>',
    source: wiki('Happy_ending_problem'),
    params: {
      inputs: [{name: 'layout', label: '점 놓기', kind: 'select', options: [['random', '무작위로 찍기'], ['no5', '오각형이 없는 점 8개'], ['circle', '원 위에 찍기']], initial: 'random'}, {name: 'N', label: '점 개수', min: 3, max: 30, initial: 9}, {name: 'seed', label: '무작위 번호', min: 0, max: 9999, initial: 2026}],
      button: '점 찍기',
      compute: ({layout, N}, random) => { const pts = scatter(layout, N, random); return {pts, best: largestConvex(pts)}; },
      render({pts, best}) {
        return {metric: '점 ' + pts.length + '개 → 가장 큰 볼록 다각형은 ' + ngon(best.length),
          html: '<div class="he-box">' + convexView(pts, best) + '</div><p class="he-msg muted" aria-live="polite"></p><p><button type="button" class="he-clear">점 모두 지우기</button></p>'
            + '<h3>볼록 다각형이 꼭 생기는 점의 수</h3>' + pillList(['삼각형 3개', '사각형 5개', '오각형 9개', '육각형 17개 (2006)', '칠각형 33개? (예상)']),
          bind(host) {
            const box = host.querySelector('.he-box'), msg = host.querySelector('.he-msg'), cur = pts.slice();
            const draw = () => { const b = largestConvex(cur); box.innerHTML = convexView(cur, b); msg.textContent = '점 ' + cur.length + '개 → 가장 큰 볼록 다각형: ' + ngon(cur.length < 3 ? 0 : b.length); };
            box.addEventListener('click', e => { const svg = box.querySelector('svg'); if (!svg || cur.length >= 40) return; const [gx, gy] = svgPoint(svg, e); const x = Math.round((gx - 10) * 2), y = Math.round((310 - gy) * 2); if (x < 0 || x > 1000 || y < 0 || y > 600) return; cur.push([x, y]); draw(); if (hasCollinear(cur)) msg.textContent += ' (세 점이 한 직선 위에 있습니다)'; });
            host.querySelector('.he-clear').addEventListener('click', () => { cur.length = 0; draw(); });
          }};
      },
      note: ({pts, best}, {layout}) => [HE_NAME[layout] + ' · 점 ' + pts.length + '개', ngon(best.length)]
    }
  },

  'distinct-distances': {
    title: '점 n개를 찍을 때 서로 다른 거리를 가장 적게 만들려면?',
    rule: '점 n개를 찍으면 두 점 사이 거리가 n(n−1)/2개 생깁니다. 그 가운데 서로 다른 값이 몇 가지인지 셉니다. 점을 어떻게 놓아야 가짓수가 가장 적을까요?',
    prompt: '한 줄로 놓기, 정다각형, 바둑판 격자 가운데 무엇이 가장 적을까요? 점이 많아지면 순위가 바뀔까요?',
    guide: '<p>1946년 에르되시는 바둑판 격자가 거의 가장 좋은 배치이고, 서로 다른 거리는 대략 n ÷ √(log n)가지보다 적을 수 없다고 예상했습니다.</p><p>2010년 거스와 카츠가 적어도 n ÷ log n가지 정도는 생긴다는 것을 증명해 거의 해결했습니다. 하지만 √(log n)과 log n 사이의 작은 틈은 아직 남아 있습니다.</p>',
    source: wiki('Erd%C5%91s_distinct_distances_problem'),
    params: {
      inputs: [{name: 'layout', label: '점 놓기', kind: 'select', options: [['grid', '바둑판 격자'], ['polygon', '정다각형 꼭짓점'], ['line', '한 줄 같은 간격'], ['random', '무작위']], initial: 'grid'}, {name: 'n', label: '점 개수', min: 3, max: 400, initial: 25}, {name: 'seed', label: '무작위 번호', min: 0, max: 9999, initial: 2026}],
      button: '거리 세기',
      compute: ({layout, n}, random) => {
        const pts = ddPoints(layout, n, random), counts = distanceCounts(pts);
        const top = [...counts].sort((a, b) => b[1] - a[1] || a[0] - b[0])[0];
        return {pts, counts, top};
      },
      render({pts, counts, top}, {layout, n}) {
        const N = pts.length, pairs = N * (N - 1) / 2;
        const grid = [], poly = []; for (let k = 2; k <= 20; k++) { grid.push([k * k, gridDistinct(k)]); poly.push([k * k, Math.floor(k * k / 2)]); }
        const list = [...counts].sort((a, b) => a[0] - b[0]);
        return {metric: '점 ' + N + '개 · 두 점 쌍 ' + pairs + '개 · 서로 다른 거리 ' + counts.size + '가지',
          html: (layout === 'grid' && N !== n ? '<p class="muted">격자는 정사각형이어야 해서 ' + Math.sqrt(N) + '×' + Math.sqrt(N) + ' = ' + N + '개로 맞췄습니다.</p>' : '') + distView(pts, top[0])
            + '<p>가장 많이 나온 거리는 ' + distLabel(top[0]) + '로 ' + top[1] + '쌍입니다.</p>'
            + '<details><summary>거리 목록 (짧은 것부터, 거리 × 쌍 수)</summary>' + pillList(list.slice(0, 60).map(([d, c]) => distLabel(d) + ' × ' + c)) + (list.length > 60 ? '<p class="muted">처음 60가지만 보입니다.</p>' : '') + '</details>'
            + '<h3>격자와 정다각형 비교</h3>' + axisChart({series: [{points: grid, label: '바둑판 격자'}, {points: poly, label: '정다각형 (n÷2)', alt: true}], xLabel: '점 개수', yLabel: '서로 다른 거리의 가짓수', aria: '격자와 정다각형의 서로 다른 거리 수'})};
      },
      note: ({pts, counts}, {layout}) => [DD_NAME[layout] + ' · 점 ' + pts.length + '개', '서로 다른 거리 ' + counts.size + '가지']
    }
  },

  golomb: {
    title: '어떤 두 눈금 사이 거리도 겹치지 않는 가장 짧은 자는?',
    rule: '자에 눈금을 몇 개만 새기되, 두 눈금 사이 거리가 모두 달라야 합니다. 이런 자를 골롬 자라고 합니다. 직접 눈금을 정해 검사하고, 컴퓨터가 찾은 가장 짧은 자와 비교합니다.',
    prompt: '눈금 4개로 길이 6인 골롬 자를 만들 수 있을까요? 눈금 5개짜리 가장 짧은 자의 길이는 얼마일까요?',
    guide: '<p>골롬 자는 전파 망원경 안테나 배치, 통신 주파수 고르기처럼 간섭을 피해야 하는 곳에 쓰입니다. 눈금 n개짜리 가장 짧은 자를 바로 알려 주는 공식은 없습니다.</p><p>눈금이 하나 늘 때마다 계산량이 크게 늘어납니다. 2022년에는 자원봉사자들의 컴퓨터 수만 대가 8년 넘게 계산해 눈금 28개짜리 가장 짧은 자를 확정했습니다.</p>',
    source: wiki('Golomb_ruler'),
    params: {
      inputs: [{name: 'marks', label: '내 자의 눈금 (띄어 쓰기)', kind: 'text', max: 48, initial: '0 1 4 6'}, {name: 'n', label: '가장 짧은 자를 찾을 눈금 수', min: 2, max: 9, initial: 5}],
      button: '검사하기',
      compute: ({marks, n}) => {
        const m = [...new Set(String(marks).split(/[^0-9]+/).filter(Boolean).map(Number).filter(v => v <= 999))].sort((a, b) => a - b).slice(0, 12);
        return {m, check: golombDiffs(m), best: golombOptimal(n)};
      },
      render({m, check, best}, {n}) {
        const L = best.at(-1);
        const mine = m.length < 2 ? '<p>눈금을 두 개 이상 숫자로 적어 주세요. 예: 0 1 4 6</p>'
          : rulerView(m, check.dup) + '<p>' + (check.dup.length ? '겹치는 거리: <b>' + check.dup.join(', ') + '</b> → 골롬 자가 아닙니다.' : '눈금 ' + m.length + '개, 길이 ' + m.at(-1) + '인 <b>골롬 자</b>입니다. 잴 수 있는 거리 ' + check.diffs.length + '가지가 모두 다릅니다.') + '</p>'
            + pillList(check.diffs.map(([d]) => check.dup.includes(d) ? '<b>' + d + '</b>' : String(d)));
        return {metric: m.length < 2 ? '눈금이 부족합니다' : check.dup.length ? '겹치는 거리가 ' + check.dup.length + '가지 있습니다' : '골롬 자입니다 (눈금 ' + m.length + '개, 길이 ' + m.at(-1) + ')',
          html: '<h3>내 자</h3>' + mine + '<h3>눈금 ' + n + '개짜리 가장 짧은 골롬 자</h3>' + rulerView(best, []) + '<p>눈금 ' + best.join(', ') + ' → 길이 <b>' + L + '</b></p>'
            + '<details><summary>지금까지 알려진 가장 짧은 길이</summary>' + pillList(OGR.map(([k, len]) => '눈금 ' + k + '개: ' + len)) + '</details>'};
      },
      note: ({m, check, best}, {n}) => ['눈금 ' + (m.join(' ') || '없음'), (m.length < 2 ? '눈금 부족' : check.dup.length ? '겹침 ' + check.dup.join(',') : '골롬 자') + ' / ' + n + '개 최단 ' + best.at(-1)]
    }
  },

  'addition-chain': {
    title: '1에서 시작해 더하기만으로 n을 가장 빨리 만드는 방법은?',
    rule: '1에서 출발해, 이미 만든 두 수(같은 수 두 번도 됨)를 더해 새 수를 만듭니다. n에 닿을 때까지 더한 횟수가 가장 적은 방법(덧셈 사슬)을 찾습니다.',
    prompt: '15를 만들려면 몇 번 더해야 할까요? 2배 하기와 1 더하기만 쓰는 방법보다 빠를 수 있을까요?',
    guide: '<p>덧셈 사슬은 xⁿ을 빨리 계산하는 방법과 같습니다. 암호(RSA)에서 아주 큰 거듭제곱을 계산할 때 곱셈 횟수를 줄이는 데 쓰입니다.</p><p>1937년 숄츠는 2ⁿ − 1을 만드는 데 필요한 횟수가 (n − 1) + (n을 만드는 횟수)를 넘지 않는다고 예상했습니다. 특별한 사슬에 대해서는 증명되었고 아주 큰 n까지 컴퓨터로 확인했지만, 모든 경우의 증명은 아직 없습니다.</p>',
    source: wiki('Addition_chain'),
    params: {
      inputs: [{name: 'n', label: '만들 수 n', min: 1, max: 1023, initial: 15}, {name: 'N', label: '그래프 범위', min: 16, max: 2048, step: 16, initial: 128}],
      button: '사슬 찾기',
      compute: ({n, N}) => {
        const curve = [], bin = []; for (let m = 1; m <= N; m++) { curve.push([m, chainLength(m)]); bin.push([m, binaryChainLength(m)]); }
        return {chain: additionChain(n), curve, bin};
      },
      render({chain, curve, bin}, {n}) {
        const b = binaryChain(n), L = chain.length - 1;
        const scholz = Array.from({length: 11}, (_, i) => { const k = i + 1, left = chainLength(2 ** k - 1), right = k - 1 + chainLength(k); return 'n=' + k + ': ' + left + ' ≤ ' + right + (left === right ? '' : ' (여유 ' + (right - left) + ')'); });
        return {metric: n + '을(를) 만드는 가장 짧은 사슬: ' + L + '번 더하기' + (b.length - 1 > L ? ' (2배·1 더하기 방법은 ' + (b.length - 1) + '번)' : ''),
          html: '<p class="sequence">' + chain.join(' → ') + '</p>' + (L ? pillList(stepsOf(chain)) : '<p>1은 더하지 않아도 이미 있습니다.</p>')
            + '<p>2배 하기와 1 더하기만 쓰면: <span class="sequence">' + b.join(' → ') + '</span> (' + (b.length - 1) + '번)</p>'
            + axisChart({series: [{points: curve, label: '가장 짧은 사슬', dots: false}, {points: bin, label: '2배·1 더하기', alt: true, dots: false}], xLabel: 'n', yLabel: '더하는 횟수', aria: '덧셈 사슬 길이'})
            + '<h3>숄츠 추측 확인: 2ⁿ−1의 횟수 ≤ (n−1) + n의 횟수</h3>' + pillList(scholz)};
      },
      note: ({chain}, {n}) => ['n = ' + n, chain.length - 1 + '번: ' + chain.join(',')]
    }
  },

  repunit: {
    title: '1만 늘어선 수 11, 111, 1111… 가운데 소수는 몇 개일까?',
    rule: '1이 n개 늘어선 수를 렙유닛 Rₙ이라고 합니다(R₂ = 11, R₃ = 111). n을 늘려 가며 Rₙ이 소수인지 판정합니다. 2진법·3진법에서도 해 봅니다.',
    prompt: 'n이 합성수이면 Rₙ은 늘 합성수일까요? n이 소수이면 Rₙ도 소수일까요?',
    guide: '<p>R₆ = 111111 = 111 × 1001처럼, n이 합성수이면 Rₙ은 늘 나누어집니다. 그래서 n이 소수인 경우만 보면 됩니다.</p><p>10진법 렙유닛 소수는 R₂, R₁₉, R₂₃, R₃₁₇, R₁₀₃₁이 확인되었고, 그보다 큰 것은 수만~수백만 자리의 “아마도 소수”만 몇 개 알려져 있습니다. 끝없이 많으리라 예상하지만 증명은 없습니다. 2진법 렙유닛은 메르센 수입니다.</p><p class="muted">이 실험은 밀러–라빈 검사로 판정합니다. 틀릴 확률이 아주 작은 빠른 방법입니다.</p>',
    source: wiki('Repunit'),
    params: {
      inputs: [{name: 'N', label: 'n의 범위', min: 2, max: 400, initial: 120}, {name: 'b', label: '진법', kind: 'select', options: [[10, '10진법 (11, 111…)'], [2, '2진법 (메르센 수)'], [3, '3진법']], initial: 10}],
      button: '판정하기',
      compute: ({N, b}) => {
        const base = Number(b), state = [];
        for (let n = 2; n <= N; n++) state.push([n, !isPrime(n) ? 'n' : isProbablePrime(repunit(n, base)) ? 'p' : 'f']);
        const rows = primesUpTo(Math.min(N, 47)).map(p => { const R = repunit(p, base), pr = state[p - 2][1] === 'p'; return [p, R.toString().length, pr ? '소수' : (q => q ? q + '로 나누어떨어짐' : '작은 인수 없는 합성수')(repunitSmallFactor(p, base))]; });
        return {state, rows};
      },
      render({state, rows}, {N, b}) {
        const per = 20, primesN = state.filter(s => s[1] === 'p').map(s => s[0]);
        const cells = state.map(([n, s], i) => '<rect class="cl c-' + s + '" x="' + (4 + (i % per) * 25) + '" y="' + (4 + Math.floor(i / per) * 25) + '" width="23" height="23" rx="3" data-tip="R' + sub(n) + ': ' + (s === 'p' ? '소수' : s === 'f' ? 'n은 소수지만 Rₙ은 합성수' : 'n이 합성수라 Rₙ도 합성수') + '"/>' + (N <= 120 ? '<text class="tk sm" x="' + (15.5 + (i % per) * 25) + '" y="' + (20 + Math.floor(i / per) * 25) + '" text-anchor="middle">' + n + '</text>' : '')).join('');
        const H = Math.ceil(state.length / per) * 25 + 8;
        return {metric: (b == 10 ? '' : b + '진법 ') + 'Rₙ이 소수인 n (' + N + '까지): ' + (primesN.join(', ') || '없음'),
          html: fig('0 0 508 ' + H, 'n = 2부터 ' + N + '까지 렙유닛 판정', cells, '주황 칸: Rₙ이 소수 · 청록 칸: n은 소수지만 Rₙ은 합성수 · 옅은 칸: n이 합성수.')
            + '<table class="tri"><tr><th>n (소수)</th><th>Rₙ 자릿수</th><th>판정</th></tr>' + rows.map(([p, len, v]) => '<tr' + (v === '소수' ? ' class="hi"' : '') + '><td>' + p + '</td><td>' + len + '</td><td>' + v + '</td></tr>').join('') + '</table>'
            + (b == 10 ? '<p class="muted">예: R₆ = 111111 = 11 × 10101 = 111 × 1001 (n = 6 = 2 × 3)</p>' : '')};
      },
      note: ({state}, {N, b}) => [b + '진법 · n ≤ ' + N, '소수 Rₙ: ' + (state.filter(s => s[1] === 'p').map(s => s[0]).join(',') || '없음')],
      challenge: {claim: 'n이 소수이면 1이 n개 늘어선 수 Rₙ도 소수일 것이다.', boundary: 60, min: 2, step: 1, initial: 2, hint: 'n = 2부터 차례로, n이 소수인 경우만 Rₙ을 판정합니다.',
        evaluate: n => { if (!isPrime(n) || isProbablePrime(repunit(n))) return null; const q = repunitSmallFactor(n); return 'n = ' + n + '은 소수이지만 R' + sub(n) + (q ? (n <= 12 ? ' = ' + repunit(n) + ' = ' + q + ' × ' + repunit(n) / BigInt(q) : '은 ' + q + '로 나누어떨어집니다') : '은 합성수입니다') + '.'; }}
    }
  },

  'moving-sofa': {
    title: '폭 1인 꺾인 복도를 지나갈 수 있는 가장 넓은 소파는?',
    rule: '폭이 1인 복도가 직각으로 꺾여 있습니다. 소파를 밀고 돌려 모퉁이를 지나가게 할 때, 넓이가 가장 큰 모양을 찾는 문제입니다. 반원을 파낸 해머슬리 소파로 실험합니다.',
    prompt: '파낸 반원의 반지름 r을 바꾸면 넓이는 어떻게 변할까요? 어떤 r에서 가장 넓을까요?',
    guide: '<p>1966년 모저가 낸 문제입니다. 1968년 해머슬리는 넓이 π/2 + 2/π ≈ 2.2074인 이 소파를 찾았고, 1992년 거버는 곡선 18조각으로 된 넓이 약 2.2195인 소파를 찾았습니다.</p><p>2024년 한국의 수학자 백진언이 거버의 소파가 가장 넓다는 증명을 발표했습니다. 100쪽이 넘는 증명이라 지금 전문가들이 검증하고 있습니다.</p>',
    source: wiki('Moving_sofa_problem'),
    params: {
      inputs: [{name: 'r', label: '파낸 반원의 반지름 (%)', kind: 'range', min: 0, max: 100, step: 1, initial: 64}],
      live: true,
      compute: ({r}) => { const R = r / 100; return {R, area: sofaArea(R), outline: sofaOutline(R)}; },
      render({R, area, outline}) {
        const curve = Array.from({length: 51}, (_, i) => [i / 50, sofaArea(i / 50)]);
        return {metric: 'r = ' + f2(R) + ' → 소파 넓이 ≈ ' + area.toFixed(4),
          frames: {count: 60, label: '소파 옮기기', interval: 70, draw: k => sofaScene(outline, R, k, 60)},
          html: axisChart({series: [{points: curve, label: '해머슬리 소파 넓이', dots: false}, {points: [[R, area]], label: '지금 고른 r', alt: true}], xLabel: '반지름 r', yLabel: '넓이', hline: {y: 2.2195, label: '거버의 소파 2.2195'}, domain: {x: [0, 1], y: [1.5, 2.3]}, aria: '반지름에 따른 소파 넓이'})
            + '<p>넓이 = π/2 + 2r − πr²/2. 반원(r = 0)은 π/2 ≈ 1.571, 가장 넓은 것은 r = 2/π ≈ 0.64일 때 ' + sofaArea(2 / Math.PI).toFixed(4) + '입니다.</p>'};
      },
      note: ({R, area}) => ['r = ' + f2(R), '넓이 ' + area.toFixed(4)]
    }
  },

  'fermat-last': {
    title: 'xⁿ + yⁿ = zⁿ은 n이 3 이상이면 정말 해가 없을까?',
    rule: '자연수 x ≤ y ≤ N에 대해 xⁿ + yⁿ에 가장 가까운 zⁿ을 찾고 차이를 잽니다. n = 2이면 피타고라스 세 수가 나오고, n이 3 이상이면 “아깝게 놓친” 경우를 모아 봅니다.',
    prompt: 'n = 3일 때 차이가 1인 경우가 있을까요? 아무리 찾아도 차이가 0이 될까요?',
    guide: '<p>1637년 페르마는 책 여백에 “놀라운 증명을 찾았지만 여백이 좁아 적지 않는다”고 남겼습니다. n = 4는 페르마 자신이, n = 3은 오일러가 증명했습니다.</p><p>모든 n에 대한 증명은 358년 뒤인 1994년 앤드루 와일스가 완성했습니다(1995년 발표). 타원곡선과 모듈러 형식이라는 전혀 다른 분야를 이어서 증명했습니다.</p>',
    source: wiki('Fermat%27s_Last_Theorem'),
    params: {
      inputs: [{name: 'n', label: '지수 n', min: 2, max: 10, initial: 3}, {name: 'N', label: 'x, y의 한계', min: 5, max: 300, initial: 100}],
      button: '찾기',
      compute: ({n, N}) => {
        const all = fermatNear(n, N), exact = all.filter(r => r.d === 0n);
        const near = all.filter(r => r.d !== 0n).sort((a, b) => (abs(a.d) < abs(b.d) ? -1 : abs(a.d) > abs(b.d) ? 1 : a.z - b.z)).slice(0, 10);
        const rel = all.filter(r => r.d !== 0n).map(r => ({...r, e: Math.abs(Number(r.d) / Number(BigInt(r.z) ** BigInt(n)))})).sort((a, b) => a.e - b.e).slice(0, 5);
        return {exact, near, rel};
      },
      render({exact, near, rel}, {n, N}) {
        const eq = r => r.x + sup(n) + ' + ' + r.y + sup(n) + ' = ' + r.z + sup(n) + (r.d > 0n ? ' + ' + r.d : r.d < 0n ? ' − ' + (-r.d) : '');
        if (n === 2) return {metric: N + '까지 x² + y² = z²의 해 ' + exact.length + '개', html: pillList(exact.slice(0, 40).map(eq)) + (exact.length > 40 ? '<p class="muted">처음 40개만 보입니다.</p>' : '') + '<p>n = 2에서는 해가 끝없이 많습니다. 지수를 3으로 바꿔 보세요.</p>'};
        return {metric: N + '까지 xⁿ + yⁿ = zⁿ의 해 ' + exact.length + '개 · 가장 아깝게 놓친 차이 ' + (near[0] ? abs(near[0].d) : '-'),
          html: '<h3>차이가 가장 작은 경우</h3>' + pillList(near.map(eq)) + '<h3>비율로 가장 가까운 경우</h3>' + pillList(rel.map(r => eq(r) + ' (' + (r.e * 100).toPrecision(2) + '% 차이)'))
            + (n === 3 ? '<p class="muted">9³ + 10³ = 12³ + 1 = 1729는 라마누잔의 택시 번호 이야기로 유명한 수입니다.</p>' : '')};
      },
      note: ({exact, near}, {n, N}) => ['n = ' + n + ', 한계 ' + N, '해 ' + exact.length + '개' + (near[0] ? ' / 최소 차이 ' + abs(near[0].d) : '')],
      extras: [{summary: '텔레비전 만화 속 “반례” 확인하기', render: () => {
        const a = 3987n ** 12n + 4365n ** 12n, c = 4472n ** 12n, sa = a.toString(), sc = c.toString();
        return '<p>만화 「심슨 가족」(1998)의 칠판에 3987¹² + 4365¹² = 4472¹²이 적힌 적이 있습니다. 계산기 화면에서는 맞아 보입니다.</p>'
          + '<p class="sequence">왼쪽: ' + sa.slice(0, 12) + '… (' + sa.length + '자리)<br>오른쪽: ' + sc.slice(0, 12) + '… (' + sc.length + '자리)</p>'
          + '<p>앞자리 몇 개가 같아 보여도 정확히 계산하면 다릅니다. 더 쉬운 확인: 3987과 4365는 3의 배수라 왼쪽은 3의 배수인데(' + (a % 3n === 0n ? '맞음' : '아님') + '), 4472는 3의 배수가 아니라 오른쪽은 3의 배수가 아닙니다(' + (c % 3n === 0n ? '배수' : '배수 아님') + ').</p>';
      }}]
    }
  },

  'four-color': {
    title: '어떤 지도든 네 가지 색이면 충분할까?',
    rule: '맞닿은 나라끼리는 다른 색이 되도록 지도를 칠합니다. 나라를 눌러 직접 칠해 보고, 컴퓨터가 몇 가지 색으로 칠할 수 있는지도 확인합니다.',
    prompt: '세 가지 색으로 칠할 수 있는 지도와 없는 지도는 무엇이 다를까요? 다섯 가지 색이 꼭 필요한 지도를 만들 수 있을까요?',
    guide: '<p>1852년 거스리가 영국 지도를 칠하다 떠올린 질문입니다. 1879년 켐프의 증명은 11년 뒤 히우드가 틀린 곳을 찾았고, 히우드는 대신 다섯 색이면 충분함을 증명했습니다.</p><p>1976년 아펠과 하켄이 컴퓨터로 1936가지 경우를 모두 확인해 증명했습니다. 사람이 손으로 다 확인할 수 없는 최초의 큰 증명이라 논란이 있었고, 2005년에는 증명 검사 프로그램(Coq)으로 다시 확인되었습니다.</p>',
    source: wiki('Four_color_theorem'),
    params: {
      inputs: [{name: 'map', label: '지도', kind: 'select', options: [['random', '무작위 지도'], ['wheel5', '가운데 + 둘레 5나라'], ['wheel6', '가운데 + 둘레 6나라']], initial: 'random'}, {name: 'regions', label: '나라 수 (무작위 지도)', min: 4, max: 30, initial: 14}, {name: 'k', label: '쓸 색 수', kind: 'select', options: [[3, '3색'], [4, '4색']], initial: 4}, {name: 'seed', label: '무작위 번호', min: 0, max: 9999, initial: 2026}],
      button: '지도 만들기',
      compute: ({map, regions, k}, random) => {
        const mp = makeMap(map, regions, MW, MH, random);
        let chi = 1; while (chi < 5 && !colorMap(mp.n, mp.edges, chi)) chi++;
        return {mp, chi, auto: colorMap(mp.n, mp.edges, Number(k))};
      },
      render({mp, chi, auto}, {k}) {
        const K = Number(k), start = Array(mp.n).fill(-1);
        return {metric: '나라 ' + mp.n + '개 · 맞닿은 곳 ' + mp.edges.length + '군데 · 꼭 필요한 색 ' + chi + '가지',
          html: '<p>' + (auto ? K + '색으로 칠하는 방법이 있습니다. 나라를 눌러 직접 찾아보세요!' : K + '색으로는 어떻게 칠해도 안 됩니다(컴퓨터가 모든 경우를 확인). 직접 시도해 보세요.') + '</p><div class="map-box">' + mapView(mp, start, K) + '</div>'
            + (auto ? '<details><summary>컴퓨터가 찾은 칠하기 보기</summary>' + mapView(mp, auto, K) + '</details>' : ''),
          bind(host) {
            const box = host.querySelector('.map-box'), cols = start.slice();
            box.addEventListener('click', e => { const t = e.target.closest('[data-r]'); if (!t) return; const r = Number(t.dataset.r); cols[r] = (cols[r] + 1) % K; box.innerHTML = mapView(mp, cols, K); });
          }};
      },
      note: ({mp, chi, auto}, {map, k}) => [MAP_NAME[map] + ' · 나라 ' + mp.n + '개 · ' + k + '색', (auto ? '칠할 수 있음' : '칠할 수 없음') + ' / 최소 ' + chi + '색']
    }
  },

  kepler: {
    title: '공을 가장 빽빽하게 쌓는 방법은 과일 가게 방식일까?',
    rule: '먼저 평면에서 실험합니다. 지름 1인 동전을 상자에 겹치지 않게 넣을 때 바둑판 모양, 벌집 모양, 무작위로 던지기를 비교해 상자를 몇 %나 채우는지 잽니다.',
    prompt: '상자가 작을 때와 클 때, 어느 방법이 더 많이 들어갈까요? 큰 상자에서는 몇 %까지 채울 수 있을까요?',
    guide: '<p>1611년 케플러는 공을 과일 가게처럼 쌓는 방법(비율 약 74.05%)이 가장 빽빽하다고 예상했습니다. 평면에서는 벌집 모양(약 90.69%)이 가장 빽빽하다는 것이 1940년대에 증명되었습니다.</p><p>3차원은 1998년 토머스 헤일스가 컴퓨터로 증명했지만 심사위원들이 “99% 확신한다”고 할 만큼 검증이 어려웠습니다. 2014년 증명 검사 프로그램으로 확인을 마쳤습니다. 2016년 비아조프스카는 8차원과 24차원의 답을 찾아 필즈상을 받았습니다.</p>',
    source: wiki('Kepler_conjecture'),
    params: {
      inputs: [{name: 'W', label: '상자 가로', min: 2, max: 24, initial: 10}, {name: 'H', label: '상자 세로', min: 2, max: 24, initial: 10}, {name: 'mode', label: '넣는 방법', kind: 'select', options: [['hex', '벌집 모양'], ['square', '바둑판 모양'], ['random', '무작위로 던지기']], initial: 'hex'}, {name: 'seed', label: '무작위 번호', min: 0, max: 9999, initial: 2026}],
      button: '넣어 보기',
      compute: ({W, H, mode}, random) => ({pts: mode === 'square' ? squarePack(W, H) : mode === 'hex' ? hexPack(W, H) : randomPack(W, H, 4000, random), sq: squarePack(W, H).length, hx: hexPack(W, H).length}),
      render({pts, sq, hx}, {W, H}) {
        const cs = [], ch = []; for (let n = 2; n <= 24; n++) { cs.push([n, density(squarePack(n, n).length, n, n)]); ch.push([n, density(hexPack(n, n).length, n, n)]); }
        return {metric: '원 ' + pts.length + '개 · 상자를 ' + f1(density(pts.length, W, H)) + '% 채움',
          html: packView(W, H, pts) + '<p>같은 상자에 바둑판 모양은 ' + sq + '개, 벌집 모양은 ' + hx + '개가 들어갑니다.</p>'
            + '<h3>정사각형 상자의 크기에 따른 채운 비율</h3>' + axisChart({series: [{points: cs, label: '바둑판'}, {points: ch, label: '벌집', alt: true}], xLabel: '상자 한 변', yLabel: '채운 비율(%)', domain: {x: [2, 24], y: [55, 92]}, aria: '상자 크기에 따른 채운 비율'})
            + '<p class="muted">상자가 아주 커지면 바둑판은 78.54%, 벌집은 90.69%에 가까워집니다.</p>'};
      },
      note: ({pts}, {W, H, mode}) => [W + '×' + H + ' · ' + PACK_NAME[mode], '원 ' + pts.length + '개'],
      extras: [{summary: '3차원: 공 쌓기 방법 비교', render: () => layersView() + pillList(['바둑판처럼 쌓기 52.36%', '가운데 하나 더 넣기(체심) 68.02%', '과일 가게 쌓기 74.05%'])}]
    }
  },

  catalan: {
    title: '연이은 두 거듭제곱 수는 8과 9뿐일까?',
    rule: '제곱수, 세제곱수처럼 aᵇ(a ≥ 2, b ≥ 2) 꼴인 수를 거듭제곱 수라고 합니다. 거듭제곱 수를 작은 것부터 늘어놓고, 차이가 작은 쌍을 찾습니다.',
    prompt: '차이가 1인 쌍은 8 = 2³, 9 = 3² 말고 또 있을까요? 차이가 2, 3인 쌍은 얼마나 자주 나올까요?',
    guide: '<p>1844년 카탈랑은 차이가 1인 거듭제곱 수는 8과 9뿐이라고 예상했습니다. 1976년 테이드먼은 그런 쌍이 많아야 유한 개라는 것을 보였고, 2002년 미허일레스쿠가 8과 9뿐임을 완전히 증명했습니다.</p><p>차이가 2 이상인 쌍도 저마다 유한 개뿐이라는 필라이 추측은 아직 풀리지 않았습니다.</p>',
    source: wiki('Catalan%27s_conjecture'),
    params: {
      inputs: [{name: 'E', label: '범위 10의 몇 제곱까지', min: 2, max: 10, initial: 6}, {name: 'K', label: '볼 차이의 한계', min: 1, max: 20, initial: 8}],
      button: '찾기',
      compute: ({E, K}) => {
        const pp = perfectPowers(10 ** E), pairs = [];
        for (let i = 0; i < pp.length; i++) for (let j = i + 1; j < pp.length && pp[j] - pp[i] <= K; j++) pairs.push([pp[i], pp[j]]);
        const gaps = [], size = Math.max(1, Math.ceil(pp.length / 300));
        for (let s = 1; s < pp.length; s += size) { let best = null; for (let i = s; i < Math.min(pp.length, s + size); i++) { const g = pp[i] - pp[i - 1]; if (!best || g < best[1]) best = [Math.log10(pp[i]), g]; } gaps.push(best); }
        return {count: pp.length, small: pp.filter(v => v <= 130), pairs, gaps};
      },
      render({count, small, pairs, gaps}, {E, K}) {
        const form = v => { const [a, b] = powerForm(v); return v + ' = ' + a + sup(b); };
        const rows = Array.from({length: K}, (_, i) => { const k = i + 1, list = pairs.filter(([a, b]) => b - a === k); return '<tr' + (k === 1 ? ' class="hi"' : '') + '><td>' + k + '</td><td class="lt">' + (list.length ? list.slice(0, 6).map(([a, b]) => form(a) + ' → ' + form(b)).join('<br>') + (list.length > 6 ? ' 외 ' + (list.length - 6) + '쌍' : '') : '없음') + '</td></tr>'; }).join('');
        const one = pairs.filter(([a, b]) => b - a === 1);
        return {metric: '10' + sup(E) + '까지 거듭제곱 수 ' + count + '개 · 차이가 1인 쌍: ' + (one.map(([a, b]) => a + '과 ' + b).join(', ') || '없음'),
          html: segmentDots(1, 130, small, {label: '거듭제곱 수', caption: '1부터 130까지의 거듭제곱 수입니다. 8과 9가 나란히 붙어 있습니다.'})
            + '<table class="tri"><tr><th>차이</th><th>쌍 (처음 몇 개)</th></tr>' + rows + '</table>'
            + '<h3>이웃한 거듭제곱 수 사이의 간격</h3>' + axisChart({series: [{points: gaps, label: '구간마다 가장 좁은 간격'}], xLabel: '수의 자릿수 (log₁₀)', yLabel: '간격', log: true, aria: '거듭제곱 수 사이의 간격'})};
      },
      note: ({pairs}, {E, K}) => ['10^' + E + ' · 차이 ≤ ' + K, '쌍 ' + pairs.length + '개 / 차이 1: ' + pairs.filter(([a, b]) => b - a === 1).length + '개'],
      challenge: {claim: '연이은 두 자연수가 둘 다 거듭제곱 수(제곱수, 세제곱수 …)인 경우는 없을 것이다.', boundary: 100000, min: 2, step: 1, initial: 5, hint: 'n과 n + 1이 모두 aᵇ(b ≥ 2) 꼴인지 차례로 확인합니다.',
        evaluate: n => { const a = powerForm(n), b = powerForm(n + 1); return a[1] >= 2 && b[1] >= 2 ? n + ' = ' + a[0] + '^' + a[1] + ', ' + (n + 1) + ' = ' + b[0] + '^' + b[1] + '입니다.' : null; }}
    }
  }
};
