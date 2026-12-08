// 역설 5묶음(목록 41~50번): 해안선·칸토어의 대각선·계단·사라진 한 칸·동전 돌리기·아리스토텔레스의 바퀴·지구 밧줄·거짓말쟁이와 이발사·예고 없는 시험·모래 무더기.
import {coastPoints, divider, cantorTable, staircase, curryPuzzle, coinTurns, wheelPathLen, ropeLift, SELF_REF, selfRefCheck, surpriseKnown,
  heapSharp, heapFuzzy, heapVoters, heapVote} from '../model.mjs';
import {fmtNum, esc, pct} from '../lab-core.mjs';
import {fig} from '../viz-prob.mjs';
import {axisChart} from '../viz.mjs';
import {seededRandom} from '../repeat.mjs';
import {seedInput} from './b1.mjs';

const T = (x, y, s, cls = 'tk', anchor = 'start') => '<text class="' + cls + '" x="' + x + '" y="' + y + '" text-anchor="' + anchor + '">' + esc(s) + '</text>';
const f2 = x => x.toFixed(2), f3 = x => x.toFixed(3), f4 = x => x.toFixed(4);
const table = (head, rows) => '<table class="tri"><thead><tr>' + head.map(h => '<th>' + h + '</th>').join('') + '</tr></thead><tbody>' + rows.map(r => '<tr' + (r.on ? ' class="on"' : '') + '>' + r.map(c => '<td>' + c + '</td>').join('') + '</tr>').join('') + '</tbody></table>';
const poly = (pts, cls) => '<path class="' + cls + '" d="M' + pts.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L') + '"/>';
const arrow = (x1, y1, x2, y2, cls = 'arw', cut = 0) => {
  const L = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / L, uy = (y2 - y1) / L, sx = x1 + ux * cut, sy = y1 + uy * cut, ex = x2 - ux * cut, ey = y2 - uy * cut, a = Math.atan2(uy, ux);
  const head = [a + 2.6, a - 2.6].map(t => (ex + 10 * Math.cos(t)).toFixed(1) + ' ' + (ey + 10 * Math.sin(t)).toFixed(1));
  return '<path class="' + cls + '" d="M' + sx.toFixed(1) + ' ' + sy.toFixed(1) + 'L' + ex.toFixed(1) + ' ' + ey.toFixed(1) + 'M' + head[0] + 'L' + ex.toFixed(1) + ' ' + ey.toFixed(1) + 'L' + head[1] + '"/>';
};
const len = m => m >= 1000 ? fmtNum(Math.round(m / 100) / 10) + ' km' : m >= 1 ? f2(m) + ' m' : m >= .01 ? (m * 100).toFixed(1) + ' cm' : (m * 1000).toFixed(2) + ' mm';

// ---- 해안선 ----
const COAST = {rough: '울퉁불퉁한 해안 (무작위로 만든 섬 해안)', koch: '코흐 곡선 (반듯한 프랙털)', smooth: '매끈한 반원 (모래사장 만)'};
const ruler = k => 3 ** (-(k + 1) / 2);
function coastFig(P, path) {
  const ys = P.map(p => p[1]), lo = Math.min(...ys), hi = Math.max(...ys), L = 20, W = 480, H = 210, s = Math.min(W, (H - 20) / ((hi - lo) || 1));
  const X = x => L + x * W, Y = y => 10 + (hi - y) * s;
  const step = Math.max(1, Math.floor(P.length / 1500)), pts = P.filter((_, i) => i % step === 0).concat([P.at(-1)]);
  let body = poly(pts.map(p => [X(p[0]), Y(p[1])]), 'coast') + poly(path.map(p => [X(p[0]), Y(p[1])]), 'rul');
  path.slice(0, -1).forEach(p => { body += '<circle class="rul-pt" cx="' + X(p[0]).toFixed(1) + '" cy="' + Y(p[1]).toFixed(1) + '" r="2.6"/>'; });
  return fig(520, Math.min(260, 20 + (hi - lo) * s), '해안선과 컴퍼스 자국', body, '얇은 선이 해안선, 굵은 꺾은선이 같은 길이의 자(컴퍼스)를 해안을 따라 이어 놓은 자국입니다. 자가 짧을수록 작은 굽이까지 따라 들어갑니다.');
}

// ---- 칸토어 ----
function cantorHtml({rows, diag}, base) {
  const n = rows.length;
  let h = '<table class="cantor"><thead><tr><th></th>' + rows.map((_, j) => '<th>' + (j + 1) + '째</th>').join('') + '</tr></thead><tbody>';
  rows.forEach((r, i) => { h += '<tr><th>' + (i + 1) + '번 수</th>' + r.map((d, j) => '<td' + (i === j ? ' class="dg"' : '') + '>' + d + '</td>').join('') + '</tr>'; });
  h += '<tr class="new"><th>새 수</th>' + diag.map(d => '<td>' + d + '</td>').join('') + '</tr></tbody></table>';
  return '<figure class="viz">' + h + '<figcaption>진한 칸이 대각선(i번 수의 i째 자리)입니다. 맨 아래 「새 수」는 대각선 숫자를 하나씩 바꿔 만든 것' + (base === 2 ? '(0↔1)' : '(1 큰 수로, 8은 1로, 9는 2로)') + '이라 목록의 ' + n + '개 수 모두와 적어도 한 자리가 다릅니다.</figcaption></figure>';
}

// ---- 계단 ----
function stairFig(n) {
  const L = 40, S = 220, top = 14, X = x => L + x * S, Y = y => top + (1 - y) * S, pts = [[X(0), Y(1)]];
  for (let i = 0; i < n; i++) { pts.push([X((i + 1) / n), Y(1 - i / n)]); pts.push([X((i + 1) / n), Y(1 - (i + 1) / n)]); }
  const body = '<path class="axis" d="M' + X(0) + ' ' + Y(1) + 'V' + Y(0) + 'H' + X(1) + '"/>' + poly(pts, 'stair') + '<path class="diag" d="M' + X(0) + ' ' + Y(1) + 'L' + X(1) + ' ' + Y(0) + '"/>'
    + T(X(0) - 6, Y(1) + 4, '1', 'muted-t', 'end') + T(X(1), Y(0) + 16, '1', 'muted-t', 'middle') + T(X(.62), Y(.62) - 6, '대각선 √2 ≈ 1.414', 'lose') + T(X(.02), Y(0) + 16, '계단: 가로 합 1 + 세로 합 1 = 2', 'win');
  return fig(300, S + top + 24, n + '칸 계단과 대각선', body, '계단의 가로 마디를 모두 더하면 1, 세로 마디를 모두 더하면 1이라 칸 수와 상관없이 길이가 2입니다.');
}

// ---- 사라진 한 칸 ----
function curryPanel(P, which, y0, c, reveal) {
  const {t1, t2, W, H} = P, first = which === 'A' ? t1 : t2, second = which === 'A' ? t2 : t1, cls1 = which === 'A' ? 'tri-r' : 'tri-b', cls2 = which === 'A' ? 'tri-b' : 'tri-r';
  const L = 20, X = x => L + x * c, Y = y => y0 + (H - y) * c, pt = (x, y) => [X(x), Y(y)];
  let body = '';
  for (let x = 0; x <= W; x++) body += '<path class="grid" d="M' + X(x) + ' ' + Y(0) + 'V' + Y(H) + '"/>';
  for (let y = 0; y <= H; y++) body += '<path class="grid" d="M' + X(0) + ' ' + Y(y) + 'H' + X(W) + '"/>';
  const rect = [first[0], 0, W, first[1]];
  body += poly([pt(0, 0), pt(first[0], 0), pt(first[0], first[1]), pt(0, 0)], cls1) + poly([pt(first[0], first[1]), pt(W, first[1]), pt(W, H), pt(first[0], first[1])], cls2)
    + '<rect class="pc" x="' + X(rect[0]) + '" y="' + Y(rect[3]) + '" width="' + ((rect[2] - rect[0]) * c) + '" height="' + (rect[3] * c) + '" data-tip="나머지 조각들이 놓일 자리: ' + ((rect[2] - rect[0]) * rect[3]) + '칸"/>';
  const area = (rect[2] - rect[0]) * rect[3];
  if (area > P.pieces) body += '<rect class="hole" x="' + (X(rect[0]) + 1) + '" y="' + (Y(rect[3]) + 1) + '" width="' + (c - 2) + '" height="' + (c - 2) + '" data-tip="조각으로 못 채우는 한 칸"/>';
  if (reveal) body += '<path class="sliver" d="M' + X(0) + ' ' + Y(0) + 'L' + X(first[0]) + ' ' + Y(first[1]) + 'L' + X(W) + ' ' + Y(H) + 'Z"/><path class="diag" d="M' + X(0) + ' ' + Y(0) + 'L' + X(W) + ' ' + Y(H) + '"/>';
  body += T(X(W) + 6, Y(H / 2), which === 'A' ? '배치 ①' : '배치 ②', 'tk sm');
  return body;
}
function curryFig(P, reveal) {
  const c = Math.min(430 / P.W, 140 / P.H), h = P.H * c;
  return fig(520, 2 * h + 40, '같은 조각, 두 가지 배치', curryPanel(P, 'A', 10, c, reveal) + curryPanel(P, 'B', h + 30, c, reveal),
    '빨간 삼각형(' + P.t1[0] + '×' + P.t1[1] + '), 파란 삼각형(' + P.t2[0] + '×' + P.t2[1] + '), 초록 자리는 나머지 조각들(합쳐서 ' + P.pieces + '칸)이 놓이는 곳입니다.' + (reveal ? ' 점선은 진짜 대각선, 붉은 띠는 빗변이 꺾여 생긴 틈입니다.' : ''));
}

// ---- 동전 돌리기 ----
function coinFig(k, inside, t) {
  const cx = 260, cy = 170, u = inside ? 140 / k : 150 / (k + 2), R = k * u, r = u, D = inside ? R - r : R + r, phi0 = -Math.PI / 2;
  let body = '<circle class="coin-f" cx="' + cx + '" cy="' + cy + '" r="' + R + '"/>';
  const at = (tt, ghost) => {
    const ph = phi0 + 2 * Math.PI * tt, x = cx + D * Math.cos(ph), y = cy + D * Math.sin(ph), a = phi0 + (inside ? 1 - k : k + 1) * (ph - phi0);
    return '<g class="' + (ghost ? 'ghost' : '') + '"><circle class="coin-m" cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + r + '"/>' + arrow(x, y, x + .85 * r * Math.cos(a), y + .85 * r * Math.sin(a), 'arw hi') + '</g>';
  };
  for (const g of [0, .25, .5, .75]) if (g < t - .01) body += at(g, true);
  body += at(t, false);
  return fig(520, 340, '돌아가는 동전', body, '가운데 동전은 고정, 작은 동전이 미끄러지지 않고 ' + (inside ? '안쪽을' : '바깥을') + ' 굴러 돕니다. 화살표가 동전이 스스로 얼마나 돌았는지 보여 줍니다. 흐린 동전은 0, 1/4, 1/2, 3/4 바퀴 지점입니다.');
}

// ---- 아리스토텔레스의 바퀴 ----
function wheelFig(r, t) {
  const u = 470 / (2 * Math.PI + 2.2), L = 30, base = 186, X = x => L + (x + 1) * u, Y = y => base - y * u, th = 2 * Math.PI * t;
  const big = [], small = [];
  for (let i = 0; i <= 120; i++) { const a = th * i / 120; big.push([X(a - Math.sin(a)), Y(1 - Math.cos(a))]); small.push([X(a - r * Math.sin(a)), Y(1 - r * Math.cos(a))]); }
  let body = '<path class="ground" d="M' + X(-1) + ' ' + Y(0) + 'H' + X(2 * Math.PI + 1.1) + '"/><path class="rail" d="M' + X(-1) + ' ' + Y(1 - r) + 'H' + X(2 * Math.PI + 1.1) + '"/>'
    + '<path class="rolled" d="M' + X(0) + ' ' + Y(0) + 'H' + X(th) + '"/><path class="rolled b" d="M' + X(0) + ' ' + Y(1 - r) + 'H' + X(th) + '"/>'
    + poly(big, 'trace') + poly(small, 'trace b')
    + '<circle class="whl" cx="' + X(th) + '" cy="' + Y(1) + '" r="' + u + '"/><circle class="whl b" cx="' + X(th) + '" cy="' + Y(1) + '" r="' + (r * u) + '"/>'
    + '<circle class="ach" cx="' + X(th - Math.sin(th)).toFixed(1) + '" cy="' + Y(1 - Math.cos(th)).toFixed(1) + '" r="5"/><circle class="tor" cx="' + X(th - r * Math.sin(th)).toFixed(1) + '" cy="' + Y(1 - r * Math.cos(th)).toFixed(1) + '" r="5"/>'
    + T(X(2 * Math.PI + 1.1), Y(0) + 14, '땅', 'muted-t', 'end') + T(X(2 * Math.PI + 1.1), Y(1 - r) + 14, '안쪽 원이 닿는 선', 'muted-t', 'end');
  return fig(520, 210, '함께 굴러가는 두 원', body, '굵은 색 선이 지금까지 굴러간 거리입니다. 두 선의 길이는 늘 같습니다. 점 두 개는 처음에 맨 아래에 있던 바깥 원·안쪽 원 위의 점이고, 얇은 곡선이 그 점이 지나온 길입니다.');
}

// ---- 지구 밧줄 ----
const BODIES = [[.11, '축구공 (반지름 11 cm)'], [10, '둥근 화단 (반지름 10 m)'], [6371000, '지구 (반지름 6,371 km)'], [696340000, '태양 (반지름 69만 6천 km)']];
function ropeFig(d, even, peak) {
  const cx = 150, cy = 120, R = 80, g = 14;
  let body = '<circle class="earth" cx="' + cx + '" cy="' + cy + '" r="' + R + '"/><circle class="rope-r" cx="' + cx + '" cy="' + cy + '" r="' + (R + g) + '"/>' + T(cx, cy + 4, '고르게 띄우기', 'tk sm', 'middle') + T(cx, cy + R + g + 18, '틈 ' + len(even), 'win', 'middle');
  const cx2 = 380, th = .55, tx = cx2 + R * Math.sin(th), ty = cy - R * Math.cos(th), top = cy - R / Math.cos(th);
  body += '<circle class="earth" cx="' + cx2 + '" cy="' + cy + '" r="' + R + '"/><path class="rope-r" d="M' + (cx2 - R * Math.sin(th)).toFixed(1) + ' ' + ty.toFixed(1) + 'L' + cx2 + ' ' + top.toFixed(1) + 'L' + tx.toFixed(1) + ' ' + ty.toFixed(1) + '"/>'
    + '<path class="rope-r" d="M' + (cx2 - R * Math.sin(th)).toFixed(1) + ' ' + ty.toFixed(1) + 'A' + R + ' ' + R + ' 0 1 0 ' + tx.toFixed(1) + ' ' + ty.toFixed(1) + '"/>'
    + T(cx2, cy + 4, '한 점에서 당기기', 'tk sm', 'middle') + T(cx2, top - 8, '높이 ' + len(peak), 'win', 'middle');
  return fig(520, 250, '밧줄 ' + len(d) + '를 더했을 때 (크기는 과장해서 그림)', body, '왼쪽은 밧줄을 고르게 띄운 경우, 오른쪽은 한 곳을 위로 잡아당겨 팽팽하게 한 경우입니다. 그림은 차이가 보이도록 크게 과장했습니다.');
}

// ---- 자기 지시 문장 ----
function selfRefFig(kind) {
  const res = selfRefCheck(kind), K = SELF_REF[kind], n = res.length, cx = 260, cy = n === 2 ? 66 : 120, Rr = n === 2 ? 130 : 110;
  const pos = res.map((_, i) => n === 2 ? [cx + (i ? Rr : -Rr), cy] : [cx + Rr * Math.cos(Math.PI / 4 + i * Math.PI / 2) * 1.5, cy + Rr * Math.sin(Math.PI / 4 + i * Math.PI / 2) * .75]);
  const idx = Object.fromEntries(res.map((o, i) => [o.key, i])), label = o => K.vars.map(x => x + (o.v[x] ? ' 참' : ' 거짓')).join(' · ');
  let body = '';
  res.forEach((o, i) => {
    const [x, y] = pos[i], [x2, y2] = pos[idx[o.nkey]];
    if (o.fixed) body += '<circle class="loop" cx="' + x + '" cy="' + (y - 34) + '" r="13"/>';
    else { const Ld = Math.hypot(x2 - x, y2 - y), ux = (x2 - x) / Ld, uy = (y2 - y) / Ld, ox = -uy * 9, oy = ux * 9, cut = Math.min(Math.abs(ux) > 1e-6 ? 58 / Math.abs(ux) : 1e9, Math.abs(uy) > 1e-6 ? 19 / Math.abs(uy) : 1e9) + 10; body += arrow(x + ox, y + oy, x2 + ox, y2 + oy, 'arw hi', cut); }
  });
  res.forEach((o, i) => { const [x, y] = pos[i]; body += '<rect class="st' + (o.fixed ? ' ok' : '') + '" x="' + (x - 58) + '" y="' + (y - 19) + '" width="116" height="38" rx="8" data-tip="' + label(o) + '이라고 하면, 문장 내용대로 따지면 ' + label({v: o.nx}) + '"/>' + T(x, y + 5, label(o), 'tk sm', 'middle'); });
  return fig(520, n === 2 ? 110 : 240, '「참이라고 해 보면 → 문장 내용상 → …」의 흐름', body, '칸은 참·거짓을 정해 보는 경우이고, 화살표는 「그렇다면 문장 내용상 이렇게 되어야 한다」로 옮겨 가는 곳입니다. 제자리로 돌아오는 고리(초록 칸)만 앞뒤가 맞습니다.');
}

// ---- 예고 없는 시험 ----
function examFig(n, d) {
  const w = Math.min(80, 480 / n), L = 20;
  let body = '';
  for (let j = 1; j <= n; j++) {
    const x = L + (j - 1) * w, cls = j === d ? 'day exam' : j < d ? 'day past' : 'day';
    body += '<rect class="' + cls + '" x="' + x + '" y="20" width="' + (w - 6) + '" height="50" rx="6" data-tip="' + j + '일째' + (j <= d ? ' 전날 밤: 남은 날 ' + (n - j + 1) + '일' : '') + '"/>' + T(x + (w - 6) / 2, 50, j + '일', 'tk sm' + (j === d ? ' on' : ''), 'middle');
    if (j <= d) body += T(x + (w - 6) / 2, 88, '남은 ' + (n - j + 1) + '일', 'muted-t', 'middle');
  }
  return fig(520, 100, n + '일 가운데 ' + d + '일째에 시험', body, '각 날의 전날 밤, 그때까지 시험이 없었다면 아직 가능한 날이 몇 개인지 적었습니다. 남은 날이 1일일 때만 학생이 확실히 알 수 있습니다.');
}

// ---- 모래 무더기 ----
function heapFig(n) {
  const dots = Math.min(n, 600), each = n > 600 ? n / 600 : 1, rows = Math.ceil((Math.sqrt(8 * dots + 1) - 1) / 2), r = 4, cx = 260, base = 190;
  let body = '<path class="axis" d="M60 ' + (base + 6) + 'H460"/>', k = 0;
  for (let row = 0; row < rows && k < dots; row++) { const m = rows - row; for (let i = 0; i < m && k < dots; i++, k++) body += '<circle class="grain" cx="' + (cx + (i - (m - 1) / 2) * 2 * r).toFixed(1) + '" cy="' + (base - row * 1.75 * r).toFixed(1) + '" r="' + r + '"/>'; }
  return fig(520, 204, '모래 ' + fmtNum(n) + '알', body, each > 1 ? '점 하나가 모래 약 ' + fmtNum(Math.round(each)) + '알입니다.' : '점 하나가 모래 한 알입니다.');
}

export default {
  coastline: {
    title: '영국 해안선의 길이는 얼마일까?',
    rule: '같은 길이의 자(컴퍼스)를 해안을 따라 이어 놓아 길이를 잽니다. 자를 점점 짧게 바꾸며 잰 길이가 어떻게 변하는지 봅니다.',
    prompt: '자를 짧게 할수록 해안선의 길이는 어떤 값에 다가갈까요, 아니면 끝없이 늘어날까요?',
    guide: '<p>1950년대 리처드슨은 나라마다 국경 길이 기록이 크게 다른 것을 보고, 자가 짧을수록 길이가 일정한 규칙으로 늘어남을 발견했습니다. 1967년 망델브로는 이를 「영국 해안선의 길이는 얼마인가?」라는 논문으로 정리했습니다. 매끈한 곡선은 잰 길이가 한 값에 다가가지만, 어느 크기에서나 굽이가 있는 해안은 자를 줄일 때마다 길이가 늘어 「정해진 길이」가 없습니다. 늘어나는 빠르기를 나타내는 수가 프랙털 차원입니다(영국 서해안 약 1.25).</p>',
    source: 'https://en.wikipedia.org/wiki/Coastline_paradox', sourceName: '위키백과 (영문)',
    params: {
      inputs: [{name: 'kind', label: '해안 모양', kind: 'select', options: Object.entries(COAST), initial: 'rough'}, {name: 'k', label: '자 줄이기 단계', kind: 'range', min: 1, max: 8, initial: 3}, seedInput],
      live: true,
      compute: ({kind, k, seed}) => { const P = coastPoints(kind, seededRandom(seed)); return {P, rows: [1, 2, 3, 4, 5, 6, 7, 8].map(j => ({j, r: ruler(j), ...divider(P, ruler(j))}))}; },
      render({P, rows}, {kind, k}) {
        const cur = rows[k - 1], a = rows[1], b = rows[7], D = 1 + Math.log(b.L / a.L) / Math.log(a.r / b.r);
        return {
          metric: '자 길이 ' + f3(cur.r) + ' → 자 ' + cur.n + '번, 잰 길이 ' + f3(cur.L) + ' (가장 긴 자로 잰 값의 ' + f2(cur.L / rows[0].L) + '배)',
          html: coastFig(P, cur.path)
            + axisChart({series: [{points: rows.map(x => [x.j, x.L]), label: '잰 길이'}], xLabel: '자 줄이기 단계 (단계마다 자 길이 ÷ √3)', yLabel: '잰 길이(가로 폭 = 1)', domain: {x: [1, 8], y: [0, Math.max(...rows.map(x => x.L)) * 1.1]}, aria: '자 길이에 따른 잰 길이'})
            + table(['단계', '자 길이', '자 놓은 횟수', '잰 길이'], rows.map(x => Object.assign([x.j, f4(x.r), fmtNum(x.n), f3(x.L)], {on: x.j === k})))
            + '<p>' + (kind === 'smooth' ? '매끈한 곡선은 자를 줄여도 길이가 π/2 ≈ 1.571에 다가가며 멈춥니다.' : '자를 줄일 때마다 길이가 같은 비율로 늘어나며 멈추지 않습니다.') + ' 늘어나는 빠르기로 어림한 차원은 약 <b>' + f2(D) + '</b>입니다(매끈한 선 1, ' + (kind === 'koch' ? '코흐 곡선의 이론값 1.26' : '평면을 꽉 채우는 도형 2') + ').</p>'
        };
      },
      note: ({rows}, {kind, k}) => [COAST[kind].split(' (')[0] + ' · 자 ' + f3(rows[k - 1].r), '잰 길이 ' + f3(rows[k - 1].L)]
    }
  },

  cantor: {
    title: '0과 1 사이의 수를 빠짐없이 한 줄로 세울 수 있을까?',
    rule: '0과 1 사이의 수를 소수점 아래 자리로 적은 목록이 있다고 합시다. 1번 수의 첫째 자리, 2번 수의 둘째 자리, …처럼 대각선 숫자를 하나씩 바꿔 새 수를 만듭니다.',
    prompt: '새로 만든 수는 목록에 있을까요? 목록을 어떻게 만들어도 이런 수를 만들 수 있다면 무엇을 뜻할까요?',
    guide: '<p>칸토어가 1891년에 발표한 대각선 논법입니다. 새 수는 n번 수와 n째 자리가 달라서 목록의 어떤 수와도 같지 않습니다. 목록이 아무리 길어도, 끝없이 길어도 마찬가지이므로 0과 1 사이의 실수는 자연수 번호를 하나씩 붙여 셀 수 없습니다. 자연수(힐베르트 호텔)보다 「더 큰 무한」이 있다는 뜻입니다. 0.4999… = 0.5000…처럼 표현이 두 개인 수를 피하려고, 바꾼 숫자에는 0과 9가 나오지 않게 합니다.</p>',
    source: 'https://en.wikipedia.org/wiki/Cantor%27s_diagonal_argument', sourceName: '위키백과 (영문)',
    params: {
      inputs: [{name: 'n', label: '목록의 수 개수', kind: 'range', min: 3, max: 12, initial: 6}, {name: 'base', label: '숫자', kind: 'select', options: [[10, '0~9 (보통 소수)'], [2, '0과 1 (이진 소수)']], initial: 10}, seedInput],
      live: true,
      compute: ({n, base, seed}) => cantorTable(n, base, seededRandom(seed)),
      render(res, {n, base}) {
        const show = d => '0.' + d.join('') + '…';
        return {
          metric: '새 수 ' + show(res.diag) + ' 는 목록의 ' + n + '개 수 모두와 적어도 한 자리씩 다름',
          html: cantorHtml(res, base)
            + '<ul>' + res.rows.map((r, i) => '<li>' + (i + 1) + '번 수 ' + show(r) + ' 와는 ' + (i + 1) + '째 자리(' + r[i] + ' ≠ ' + res.diag[i] + ')가 다릅니다.</li>').join('') + '</ul>'
            + '<p>재현 번호를 바꿔 다른 목록을 만들어도 새 수는 늘 목록 밖에 있습니다. 새 수를 목록에 끼워 넣어도, 늘어난 목록에서 다시 대각선을 뒤집으면 또 다른 수가 나옵니다.</p>'
        };
      },
      note: ({diag}, {n}) => [n + '개 목록', '새 수 0.' + diag.join('') + '…'],
      extras: [{summary: '길이 n인 0·1 수열은 모두 몇 개일까? (목록이 따라잡지 못하는 이유)', render: () => table(['자리 수 n', '목록 길이(대각선에 쓰는 수)', '가능한 0·1 수열'], [3, 5, 10, 20, 30].map(n => [n, n + '개', fmtNum(2 ** n) + '개']))
        + '<p>자리 수가 늘면 가능한 수열은 2배씩 늘지만 목록은 하나씩만 늘어납니다. 끝없는 자리에서는 이 차이가 「셀 수 있는 무한」과 「셀 수 없는 무한」의 차이가 됩니다.</p>'}]
    }
  },

  staircase: {
    title: '계단을 잘게 쪼개면 대각선이 될까? (√2 = 2?)',
    rule: '한 변이 1인 정사각형의 왼쪽 위에서 오른쪽 아래로 가는 계단을 만듭니다. 칸 수를 늘리면 계단은 대각선에 점점 붙습니다.',
    prompt: '계단이 대각선과 거의 구별되지 않으면 계단의 길이 2도 대각선의 길이 √2에 다가갈까요?',
    guide: '<p>계단의 가로 마디 합은 늘 1, 세로 마디 합도 늘 1이라 길이는 언제나 2입니다. 반면 계단과 대각선 사이의 거리는 1/(n√2)로 0에 다가갑니다. 「모양이 다가가면 길이도 다가간다」는 생각이 틀렸다는 예입니다. 길이를 구하려면 모양뿐 아니라 <b>방향(기울기)</b>도 다가가야 합니다. 계단의 기울기는 늘 0 아니면 무한대라 대각선의 기울기 −1에 다가가지 않습니다. 원주율을 4라고 「증명」하는 그림도 같은 함정입니다.</p>',
    source: 'https://en.wikipedia.org/wiki/Staircase_paradox', sourceName: '위키백과 (영문)',
    params: {
      inputs: [{name: 'n', label: '계단 칸 수', kind: 'range', min: 1, max: 64, initial: 4}],
      live: true,
      compute: ({n}) => staircase(n),
      render({len: L, diag, gap, area}, {n}) {
        const pts = [], gp = []; for (let i = 1; i <= 64; i *= 2) { pts.push([i, 2]); gp.push([i, staircase(i).gap]); }
        return {
          metric: n + '칸: 계단 길이 ' + L + ' · 대각선 ' + f4(diag) + ' · 가장 먼 곳까지 거리 ' + f4(gap) + ' · 사이 넓이 ' + f4(area),
          html: stairFig(n)
            + axisChart({series: [{points: pts, label: '계단 길이'}, {points: gp, label: '대각선과의 최대 거리'}], xLabel: '칸 수', yLabel: '길이', hline: {y: Math.SQRT2, label: '√2'}, domain: {x: [1, 64], y: [0, 2.2]}, aria: '칸 수에 따른 계단 길이와 거리'})
            + '<p>칸을 늘리면 거리와 넓이는 0에 다가가지만 길이는 2에서 꿈쩍하지 않습니다. 계단의 마디는 아무리 짧아져도 가로 아니면 세로로만 갑니다.</p>'
        };
      },
      note: ({gap}, {n}) => [n + '칸', '길이 2 · 거리 ' + f4(gap)]
    }
  },

  'missing-square': {
    title: '같은 조각을 다시 놓았는데 한 칸이 사라진다?',
    rule: '두 삼각형과 나머지 조각들로 큰 「삼각형」을 만든 뒤, 두 삼각형의 자리만 바꿔 다시 놓습니다. 두 번째 배치에서는 모눈 한 칸이 비어 보입니다.',
    prompt: '조각은 그대로인데 한 칸은 어디서 생겼을까요? 두 배치는 정말 같은 삼각형일까요?',
    guide: '<p>마술사 폴 커리가 1953년에 소개한 퍼즐입니다. 빨간 삼각형의 기울기(' + '3/8 = 0.375)와 파란 삼각형의 기울기(2/5 = 0.4)가 조금 달라서, 이어 붙인 빗변은 곧은 선이 아니라 아주 살짝 꺾여 있습니다. 배치 ①은 안으로, 배치 ②는 밖으로 꺾여 둘의 넓이가 꼭 1칸 차이 납니다. 길이 비가 피보나치 수(…, 2, 3, 5, 8, 13, …)라서 기울기가 아주 비슷하고, 그 차이가 꼭 한 칸이 되는 것은 카시니 항등식 Fₙ₋₁Fₙ₊₁ − Fₙ² = ±1 덕분입니다.</p>',
    source: 'https://en.wikipedia.org/wiki/Missing_square_puzzle', sourceName: '위키백과 (영문)',
    params: {
      inputs: [{name: 'n', label: '퍼즐 크기', kind: 'select', options: [[4, '8 × 3'], [5, '13 × 5 (유명한 판)'], [6, '21 × 8'], [7, '34 × 13']], initial: 5},
        {name: 'reveal', label: '보기', kind: 'select', options: [['no', '조각만'], ['yes', '진짜 대각선과 틈 함께']], initial: 'no'}],
      live: true,
      compute: ({n}) => curryPuzzle(n),
      render(P, {reveal}) {
        const more = P.diff > 0;
        return {
          metric: P.W + '×' + P.H + ' 판: 빨강 기울기 ' + P.t1[1] + '/' + P.t1[0] + ' = ' + f4(P.slope1) + ' · 파랑 ' + P.t2[1] + '/' + P.t2[0] + ' = ' + f4(P.slope2) + ' · 차이 ' + f4(Math.abs(P.slope1 - P.slope2)),
          html: curryFig(P, reveal === 'yes')
            + table(['', '배치 ①', '배치 ②'], [['나머지 조각이 놓일 자리', P.rectA + '칸', P.rectB + '칸'], ['나머지 조각들의 넓이', P.pieces + '칸', P.pieces + '칸'], ['결과', '꼭 맞음', more ? '한 칸이 빔' : '한 칸이 모자라 조각이 겹쳐야 함']])
            + '<p>두 삼각형의 기울기 차이는 ' + f4(Math.abs(P.slope1 - P.slope2)) + '뿐이라 눈으로는 빗변이 곧아 보입니다. 하지만 두 배치의 빗변 사이에는 넓이 1칸짜리 아주 가는 띠(평행사변형)가 숨어 있습니다. 「보기」를 바꿔 진짜 대각선을 확인해 보세요.</p>'
        };
      },
      note: (P, {reveal}) => [P.W + '×' + P.H + (reveal === 'yes' ? ' · 대각선 보기' : ''), '조각 자리 ' + P.rectA + '칸 대 ' + P.rectB + '칸']
    }
  },

  'coin-rotation': {
    title: '같은 크기 동전을 한 바퀴 굴리면 몇 바퀴 돌까?',
    rule: '가운데 동전을 고정하고, 다른 동전을 미끄러지지 않게 그 둘레를 따라 한 바퀴 굴립니다. 굴리는 동전이 스스로 몇 바퀴 도는지 셉니다.',
    prompt: '두 동전의 둘레가 같으니 한 바퀴만 돌 것 같습니다. 정말 그럴까요?',
    guide: '<p>같은 크기 동전은 바깥을 한 바퀴 돌면 <b>두 바퀴</b> 돕니다. 굴러가며 닿은 거리만큼 한 바퀴, 그리고 가운데를 한 바퀴 빙 돌면서 방향이 한 바퀴 더 바뀌기 때문입니다. 반지름 비가 k이면 바깥은 k + 1바퀴, 안쪽은 k − 1바퀴입니다. 1982년 미국 SAT 시험에 이 문제(출제 의도는 3바퀴였지만 실제 답 4바퀴가 보기에 없었음)가 나와 정답이 없다는 사실이 알려졌습니다. 지구가 1년에 해를 한 바퀴 돌기 때문에 별을 기준으로 한 하루는 1년에 366번 남짓 있는 것도 같은 이유입니다.</p>',
    source: 'https://en.wikipedia.org/wiki/Coin_rotation_paradox', sourceName: '위키백과 (영문)',
    params: {
      inputs: [{name: 'k', label: '가운데 동전 반지름 ÷ 굴리는 동전 반지름', kind: 'select', options: [[1, '1 (같은 크기)'], [2, '2'], [3, '3'], [4, '4'], [.5, '1/2 (가운데가 더 작음)']], initial: 1},
        {name: 'side', label: '굴리는 곳', kind: 'select', options: [['out', '바깥'], ['in', '안쪽']], initial: 'out'}, {name: 't', label: '돈 정도(%)', kind: 'range', min: 0, max: 100, step: 5, initial: 50}],
      live: true,
      compute: ({k, side, t}) => ({ok: side === 'out' || k >= 2, turns: coinTurns(k, side === 'in', t / 100), total: coinTurns(k, side === 'in')}),
      render({ok, turns, total}, {k, side, t}) {
        if (!ok) return {metric: '안쪽으로 굴리려면 가운데가 굴리는 동전보다 2배 이상 커야 합니다', html: '<p class="callout">반지름 비를 2 이상으로 고르거나 「바깥」을 골라 보세요.</p>'};
        return {
          metric: t + '% 돌았을 때 ' + f2(turns) + '바퀴 · 한 바퀴 다 돌면 ' + fmtNum(total) + '바퀴 (굴러간 거리로는 ' + fmtNum(k) + '바퀴)',
          html: coinFig(k, side === 'in', t / 100)
            + table(['반지름 비 k', '바깥으로 돌기', '안쪽으로 돌기', '직선 위를 같은 거리'], [.5, 1, 2, 3, 4].map(x => Object.assign([fmtNum(x), fmtNum(x + 1) + '바퀴', x >= 2 ? fmtNum(x - 1) + '바퀴' : '—', fmtNum(x) + '바퀴'], {on: x === k})))
            + '<p>굴러간 둘레 길이로만 세면 ' + fmtNum(k) + '바퀴입니다. 하지만 동전의 중심이 가운데 동전을 한 바퀴 빙 도는 동안 ' + (side === 'out' ? '같은 방향으로 한 바퀴가 더해져' : '반대 방향으로 한 바퀴가 빠져') + ' 모두 ' + fmtNum(total) + '바퀴가 됩니다.</p>'
        };
      },
      note: ({ok, total}, {k, side}) => ['반지름 비 ' + k + ' · ' + (side === 'out' ? '바깥' : '안쪽'), ok ? total + '바퀴' : '—']
    }
  },

  'aristotle-wheel': {
    title: '큰 원과 작은 원이 함께 구르면 둘레가 같아질까?',
    rule: '큰 원(반지름 1)과 같은 중심의 작은 원을 붙여 한 덩어리로 굴립니다. 큰 원이 땅 위를 한 바퀴 구르는 동안, 작은 원도 자기 선 위를 같은 거리만큼 지나갑니다.',
    prompt: '두 원이 지나간 거리가 같으니 둘레도 같을까요? 작은 원의 둘레는 분명 더 짧은데, 어디서 차이가 났을까요?',
    guide: '<p>아리스토텔레스 학파의 『기계학』(기원전 4세기 무렵)에 나오는 문제입니다. 두 원이 모두 「굴러간다」고 생각하면 모순입니다. 실제로는 큰 원만 땅 위를 미끄럼 없이 구르고, 작은 원은 자기 선 위에서 구르면서 <b>미끄러집니다</b>. 한 바퀴에 미끄러지는 거리는 2π(1 − r)입니다. 두 원 위의 점이 그리는 길도 다릅니다. 큰 원의 점은 사이클로이드(길이 8), 작은 원의 점은 그보다 납작한 곡선을 그립니다. 갈릴레오는 이 문제를 무한히 작은 틈으로 설명하려고 했습니다.</p>',
    source: 'https://en.wikipedia.org/wiki/Aristotle%27s_wheel_paradox', sourceName: '위키백과 (영문)',
    params: {
      inputs: [{name: 'r', label: '작은 원 반지름', kind: 'range', min: .1, max: .9, step: .1, initial: .5}, {name: 't', label: '굴린 정도(%)', kind: 'range', min: 0, max: 100, step: 5, initial: 60}],
      live: true,
      compute: ({r}) => ({small: wheelPathLen(r), big: 8}),
      render({small, big}, {r, t}) {
        const d = 2 * Math.PI * t / 100;
        return {
          metric: '중심이 ' + f3(d) + ' 이동 · 큰 원이 땅에 닿은 둘레 ' + f3(d) + ' · 작은 원 둘레 중 ' + f3(r * d) + '만 닿고 ' + f3((1 - r) * d) + '은 미끄러짐',
          html: wheelFig(r, t / 100)
            + table(['', '큰 원(반지름 1)', '작은 원(반지름 ' + r + ')'], [['한 바퀴 둘레', f3(2 * Math.PI), f3(2 * Math.PI * r)], ['한 바퀴에 지나는 거리', f3(2 * Math.PI), f3(2 * Math.PI)], ['미끄러지는 거리', '0', f3(2 * Math.PI * (1 - r))], ['원 위 한 점이 그리는 길', f3(big) + ' (사이클로이드)', f3(small)]])
            + '<p>두 원은 한 몸이라 지나가는 거리는 같지만, 작은 원의 둘레는 ' + f3(2 * Math.PI * r) + '뿐입니다. 남는 ' + f3(2 * Math.PI * (1 - r)) + '만큼은 선 위를 미끄러지며 갑니다. 기차 바퀴의 테두리(플랜지)가 레일보다 바깥으로 튀어나와 있어도 문제없는 것도 같은 까닭입니다.</p>'
        };
      },
      note: ({small}, {r, t}) => ['작은 원 ' + r + ' · ' + t + '%', '미끄러짐 ' + f3(2 * Math.PI * (1 - r)) + '/바퀴']
    }
  },

  'rope-earth': {
    title: '지구를 감은 밧줄을 1 m 늘리면 틈이 얼마나 생길까?',
    rule: '공 둘레에 딱 맞게 밧줄을 감은 뒤 밧줄을 조금 늘립니다. 밧줄을 고르게 띄우면 생기는 틈과, 한 곳을 잡아 위로 당기면 올라가는 높이를 계산합니다.',
    prompt: '지구 둘레(약 4만 km)에 1 m를 더하면 틈은 거의 없을 것 같습니다. 축구공에 1 m를 더할 때와 비교하면 어떨까요?',
    guide: '<p>둘레가 2πR에서 2π(R + h)로 늘면 늘어난 길이는 2πh뿐이라, 틈 h = (늘린 길이)/2π는 <b>공의 크기와 상관없습니다</b>. 1 m를 늘리면 축구공이든 지구든 약 16 cm가 뜹니다. 반대로 한 곳에서 팽팽하게 당겨 올리면 지구에서는 1 m만 더해도 약 121 m(40층 건물 높이)까지 올라갑니다. 큰 원에서는 아주 조금 바깥으로 비켜도 길이가 거의 늘지 않기 때문입니다. 「크기에 비해」라는 직관이 두 번 모두 빗나가는 문제입니다(1702년 윌리엄 휘스턴의 책에 처음 실림).</p>',
    source: 'https://en.wikipedia.org/wiki/String_girdling_Earth', sourceName: '위키백과 (영문)',
    params: {
      inputs: [{name: 'R', label: '감는 것', kind: 'select', options: BODIES, initial: 6371000}, {name: 'd', label: '늘린 밧줄 길이', min: .01, max: 1000, step: .01, initial: 1, unit: 'm'}],
      live: true,
      compute: ({R, d}) => ropeLift(R, d),
      render({even, peak}, {R, d}) {
        return {
          metric: len(d) + ' 늘림 → 고르게 띄우면 틈 ' + len(even) + ' · 한 곳에서 당기면 높이 ' + len(peak),
          html: ropeFig(d, even, peak)
            + table(['감는 것', '둘레', '고르게 띄운 틈', '한 곳에서 당긴 높이'], BODIES.map(([r, name]) => { const x = ropeLift(r, d); return Object.assign([name.split(' (')[0], len(2 * Math.PI * r), len(x.even), len(x.peak)], {on: r === R}); }))
            + '<p>고르게 띄운 틈은 모든 줄에서 ' + len(even) + '로 같습니다. 한 곳에서 당긴 높이는 공이 클수록 커집니다. 늘린 길이가 같아도 「어떻게 늘어진 밧줄을 처리하느냐」에 따라 답이 전혀 다릅니다.</p>'
        };
      },
      note: ({even, peak}, {R, d}) => [BODIES.find(b => b[0] === R)[1].split(' (')[0] + ' · ' + len(d), '틈 ' + len(even) + ' · 당김 ' + len(peak)]
    }
  },

  'liar-barber': {
    title: '「이 문장은 거짓이다」는 참일까, 거짓일까?',
    rule: '자기 자신에 대해 말하는 문장을 고릅니다. 문장이 참이라고 해 보고, 거짓이라고 해 보고, 각각 문장 내용과 앞뒤가 맞는지 따져 봅니다.',
    prompt: '참이라고 해도 거짓이라고 해도 앞뒤가 안 맞는 문장이 있을까요? 거꾸로 둘 다 맞는 문장은요?',
    guide: '<p>거짓말쟁이 역설은 기원전 4세기 에우불리데스까지 거슬러 올라갑니다. 러셀은 1901년 같은 구조를 집합에서 찾아(러셀의 역설) 프레게의 수학 기초를 흔들었고, 마을 이발사는 이를 쉽게 풀어 쓴 이야기입니다. 공통점은 「자기 자신을 부정하는 자기 지시」입니다. 이발사 이야기는 「그런 이발사는 있을 수 없다」로 끝나지만, 집합론은 아무 모임이나 집합으로 인정하지 않도록 규칙(공리)을 고쳐 해결했습니다. 「이 문장은 참이다」는 반대로 참·거짓 어느 쪽도 앞뒤가 맞아 값을 정할 수 없습니다.</p>',
    source: 'https://plato.stanford.edu/entries/liar-paradox/', sourceName: '스탠퍼드 철학백과',
    params: {
      inputs: [{name: 'kind', label: '문장', kind: 'select', options: Object.entries(SELF_REF).map(([k, v]) => [k, v.name]), initial: 'liar'}],
      live: true,
      compute: ({kind}) => ({res: selfRefCheck(kind)}),
      render({res}, {kind}) {
        const K = SELF_REF[kind], good = res.filter(o => o.fixed), lab = v => K.vars.map(x => x + ' ' + (v[x] ? '참' : '거짓')).join(', ');
        const verdict = !good.length ? '어떤 경우도 앞뒤가 맞지 않습니다. <b>역설</b>입니다.' : good.length === res.length ? '모든 경우가 앞뒤가 맞습니다. 모순은 없지만 <b>참·거짓을 정할 근거가 없습니다</b>.' : good.length > 1 ? '앞뒤가 맞는 경우가 ' + good.length + '가지라 하나로 정할 수 없습니다: ' + good.map(o => lab(o.v)).join(' / ') : '앞뒤가 맞는 경우는 ' + lab(good[0].v) + ' 하나뿐입니다.';
        return {
          metric: K.name + ': ' + res.length + '가지 경우 중 앞뒤가 맞는 경우 ' + good.length + '가지',
          html: '<p class="callout">' + K.text.map(esc).join('<br>') + '</p>' + selfRefFig(kind)
            + table(['이렇게 정하면', '문장 내용상 따라 나오는 것', '앞뒤'], res.map(o => [lab(o.v), lab(o.nx), o.fixed ? '맞음' : '어긋남']))
            + '<p>' + verdict + '</p>'
        };
      },
      note: ({res}, {kind}) => [SELF_REF[kind].name, '앞뒤 맞는 경우 ' + res.filter(o => o.fixed).length + '/' + res.length]
    }
  },

  'surprise-exam': {
    title: '「다음 주에 예고 없이 시험을 본다」면 시험을 볼 수 있을까?',
    rule: '선생님이 「다음 n일 가운데 하루, 전날 밤에는 너희가 알 수 없는 날에 시험을 본다」고 말합니다. 학생은 거꾸로 따져 그런 날이 없다고 결론 내립니다. 시험 날을 골라 무슨 일이 일어나는지 봅니다.',
    prompt: '학생의 추론은 어디가 잘못되었을까요? 시험이 실제로 「예고 없이」 치러질 수 있을까요?',
    guide: '<p>1940년대 스웨덴 라디오 방송의 「예고 없는 민방위 훈련」 발표에서 퍼졌다고 전해집니다. 학생의 추론: 마지막 날까지 시험이 없으면 전날 밤 알 수 있으니 마지막 날은 안 된다 → 그러면 그 앞날이 마지막이 되니 또 안 된다 → … → 모든 날이 안 된다. 그런데 이렇게 결론 내린 학생은 수요일 시험에 정말 놀랍니다. 문제는 「놀랄 것」이라는 선생님의 말을 학생이 확실히 안다고 놓은 데 있습니다. 그 말을 믿으면 모순이 나오므로 학생은 그 말을 확실히 알 수 없고, 그러면 마지막 날을 지우는 첫걸음부터 무너집니다. 지금도 해석이 갈리는 역설입니다.</p>',
    source: 'https://en.wikipedia.org/wiki/Unexpected_hanging_paradox', sourceName: '위키백과 (영문)',
    params: {
      inputs: [{name: 'n', label: '기간(일)', kind: 'range', min: 2, max: 10, initial: 5}, {name: 'd', label: '실제 시험 날', kind: 'range', min: 1, max: 10, initial: 3}],
      live: true,
      compute: ({n, d}) => { const day = Math.min(d, n); return {day, known: surpriseKnown(day, n)}; },
      render({day, known}, {n}) {
        const chain = []; for (let j = n; j >= 1; j--) chain.push('<li>' + j + '일째' + (j < n ? '도 안 된다: ' + (j + 1 === n ? n : (j + 1) + '~' + n) + '일째를 이미 지웠으니, ' + (j - 1 ? (j - 1) + '일째까지 시험이 없으면 ' : '') + j + '일째가 남은 마지막 날이 되어 전날 밤 알 수 있다.' : '는 안 된다: 그때까지 시험이 없으면 전날 밤 「내일이다」라고 알 수 있다.') + '</li>');
        return {
          metric: n + '일 중 ' + day + '일째 시험 → 전날 밤 ' + (known ? '학생이 알 수 있음 (놀라지 않음)' : '학생은 알 수 없음 (놀람)'),
          html: '<p><b>학생의 추론</b></p><ol>' + chain.join('') + '</ol><p>→ 학생: 「예고 없는 시험은 볼 수 없다.」</p>' + examFig(n, day)
            + '<p><b>실제</b>: ' + (known ? '마지막 날까지 시험이 없었으니 학생은 전날 밤 알 수 있습니다. 이 날만은 선생님의 약속이 깨집니다.' : day + '일째 전날 밤에는 아직 ' + (n - day + 1) + '일이 남아 있어 학생은 내일인지 알 수 없습니다. 「볼 수 없다」고 믿은 학생은 더 크게 놀랍니다.') + ' 마지막 날만 빼면 선생님은 약속을 지킬 수 있습니다.</p>'
        };
      },
      note: ({day, known}, {n}) => [n + '일 중 ' + day + '일째', known ? '알아챔' : '놀람'],
      sim: {
        summary: '선생님이 날을 무작위로 고르면 학생이 놀라는 비율 (모의실험)',
        intro: '시험 날을 고르게 뽑을 때와, 마지막 날을 빼고 뽑을 때 학생이 전날 밤 알아채지 못하는(놀라는) 비율을 셉니다.',
        strategies: [{name: 'n일 중 고르게 뽑기', trial: (r, v) => !surpriseKnown(1 + Math.floor(r() * v.n), v.n)}, {name: '마지막 날 빼고 뽑기', trial: (r, v) => !surpriseKnown(1 + Math.floor(r() * (v.n - 1)), v.n)}],
        theory: v => (v.n - 1) / v.n, condition: v => v.n + '일'
      }
    }
  },

  sorites: {
    title: '모래 무더기에서 한 알씩 빼면 언제 무더기가 아니게 될까?',
    rule: '모래 한 알을 빼도 무더기는 무더기입니다. 이 말을 되풀이하면 모래 한 알도 무더기라는 결론이 나옵니다. 「무더기」를 정하는 세 가지 방법으로 알갱이 수에 따른 판정을 비교합니다.',
    prompt: '어느 한 알을 빼는 순간 무더기가 아니게 될까요? 그런 순간이 없다면 무엇이 잘못된 걸까요?',
    guide: '<p>기원전 4세기 에우불리데스의 역설입니다(소리테스 = 무더기). 하나씩 이어지는 작은 차이가 쌓여 큰 차이가 되는데, 「무더기」 같은 낱말에는 날카로운 경계가 없습니다. 답은 여럿입니다. ① <b>칼같은 경계</b>: 어딘가 정확한 수가 있지만 우리가 모를 뿐이다(인식론적 견해). ② <b>정도</b>: 「무더기다」는 0과 1 사이의 정도로 참이며 한 알마다 아주 조금씩 줄어든다(퍼지 논리). ③ <b>사람들의 쓰임</b>: 기준이 사람마다 달라 「무더기라고 부르는 사람의 비율」이 서서히 변한다. 대머리·키 큰 사람·색 이름도 같은 문제를 가집니다.</p>',
    source: 'https://plato.stanford.edu/entries/sorites-paradox/', sourceName: '스탠퍼드 철학백과',
    params: {
      inputs: [{name: 'n', label: '지금 모래 알 수', min: 1, max: 100000, initial: 300}, {name: 'T', label: '기준 알 수', hint: '(대체로 무더기라 부르기 시작하는 수)', min: 2, max: 10000, initial: 100}, seedInput],
      live: true,
      compute: ({T, seed}) => ({th: heapVoters(T, 400, seededRandom(seed))}),
      render({th}, {n, T}) {
        const sharp = heapSharp(n, T), fuzzy = heapFuzzy(n, T), vote = heapVote(n, th), fz = [], vt = [];
        for (let j = 0; j <= 50; j++) { const m = Math.round(10 ** (j / 10)); fz.push([j / 10, heapFuzzy(m, T)]); vt.push([j / 10, heapVote(m, th)]); }
        const step = heapFuzzy(n, T) - heapFuzzy(n - 1, T);
        return {
          metric: fmtNum(n) + '알 → 칼같은 기준: ' + (sharp ? '무더기' : '무더기 아님') + ' · 정도 ' + f3(fuzzy) + ' · 400명 중 ' + pct(vote) + '가 「무더기」',
          html: heapFig(n)
            + axisChart({series: [{points: fz, label: '정도(퍼지)', dots: false}, {points: vt, label: '「무더기」라 답한 사람 비율', dots: false}], xLabel: '알 수 = 10^x', yLabel: '무더기다', hline: {y: .5, label: '반반'}, domain: {x: [0, 5], y: [0, 1]}, aria: '알 수에 따른 무더기 판정'})
            + table(['방법', fmtNum(n) + '알', fmtNum(n - 1) + '알 (한 알 뺌)'], [['① 칼같은 경계 (' + T + '알부터)', sharp ? '무더기' : '아님', heapSharp(n - 1, T) ? '무더기' : '아님'], ['② 정도', f4(fuzzy), f4(heapFuzzy(n - 1, T))], ['③ 사람들 투표', pct(vote), pct(heapVote(n - 1, th))]])
            + '<p>' + (n === T ? '바로 이 한 알에서 ①은 무더기를 아님으로 뒤집습니다. 1알 차이로 판정이 바뀌는 것이 어색하다는 것이 ①의 약점입니다. ' : '') + '②에서는 한 알을 뺄 때 정도가 ' + (step < 1e-4 ? step.toExponential(1) : f4(step)) + '만 줄어 어느 한 알도 「경계」가 아닙니다. 하지만 수천 번 빼면 그 작은 차이가 쌓여 0이 됩니다. 「한 알 빼도 무더기」는 거의 참이지만 완전히 참은 아니라는 것이 ②의 답입니다.</p>'
        };
      },
      note: (_, {n, T}) => [fmtNum(n) + '알 · 기준 ' + T, '정도 ' + f3(heapFuzzy(n, T))]
    }
  }
};
