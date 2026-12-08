// 난제 3묶음(목록 21~30번) 주제 내용과 실험 설정.
import {isPrime, ulamCoords, logIntegral, primeCountCurve, primeRace, piDigits, eulerBricks, squarefreePart, tunnell, congruentTriangle,
  bealSearch, unitGraph, colorGraph, completeEdges, monoTriangles, triangleFreeColorings, inscribedSquare} from '../model.mjs';
import {axisChart} from '../viz.mjs';
import {pillList, barChart} from '../viz-number.mjs';
import {esc} from '../lab-core.mjs';

const mw = page => 'https://mathworld.wolfram.com/' + page + '.html';
const wiki = page => 'https://en.wikipedia.org/wiki/' + page;
const f1 = v => v.toFixed(1), f2 = v => v.toFixed(2);
// 단위가 화면 픽셀인 그림은 원래 크기보다 커지지 않게 한다(글자가 지나치게 커지는 것 막기). 울람 나선만 늘려 그린다.
const fig = (vb, aria, body, cap, cls = '') => '<figure class="viz"><svg class="chart viz-chart' + cls + '" viewBox="' + vb + '"' + (cls ? '' : ' style="max-width:' + Math.round(Number(vb.split(' ')[2]) * 1.15) + 'px;margin:auto"') + ' role="img" tabindex="0" aria-label="' + esc(aria) + '">' + body + '</svg>' + (cap ? '<figcaption>' + cap + '</figcaption>' : '') + '</figure>';
const frac = ([a, b]) => b === 1 ? String(a) : a + '/' + b;

// 소수 경주 표: 한 번 만들어 반례 수사실에서 다시 쓴다
let raceTable = null;
const race = () => raceTable || (raceTable = primeRace(30000));

// ---- 단위 거리 그래프 그림 ----
function unitView(g, colors, k) {
  const xs = g.pts.map(p => p[0]), ys = g.pts.map(p => p[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const S = Math.min(380 / ((x1 - x0) || 1), 220 / ((y1 - y0) || 1)), X = x => 40 + (x - x0) * S, Y = y => 30 + (y1 - y) * S;
  const bad = g.edges.filter(([a, b]) => colors[a] >= 0 && colors[a] === colors[b]);
  const W = 80 + (x1 - x0) * S, H = 60 + (y1 - y0) * S;
  const body = g.edges.map(([a, b]) => '<line class="ed ' + (bad.some(e => e[0] === a && e[1] === b) ? 'bad' : 'plain') + '" x1="' + f1(X(g.pts[a][0])) + '" y1="' + f1(Y(g.pts[a][1])) + '" x2="' + f1(X(g.pts[b][0])) + '" y2="' + f1(Y(g.pts[b][1])) + '"/>').join('')
    + g.pts.map((p, i) => '<circle class="vx ' + (colors[i] < 0 ? 'none' : 'k' + colors[i]) + '" data-v="' + i + '" r="13" cx="' + f1(X(p[0])) + '" cy="' + f1(Y(p[1])) + '" data-tip="점 ' + (i + 1) + (colors[i] < 0 ? ' · 색 없음' : ' · ' + (colors[i] + 1) + '번 색') + '"/>').join('');
  const empty = colors.filter(c => c < 0).length;
  const msg = bad.length ? '같은 색끼리 거리 1인 곳이 ' + bad.length + '군데 있습니다(붉은 굵은 선).' : empty ? '아직 색을 칠하지 않은 점이 ' + empty + '개 있습니다.' : k + '가지 색으로 거리 1인 두 점이 모두 다른 색입니다!';
  return fig('0 0 ' + f1(W) + ' ' + f1(H), '단위 거리 그래프 색칠', body, '모든 선의 길이는 1입니다. 점을 누를 때마다 색이 바뀝니다(' + k + '가지 색).') + '<p class="metric">' + msg + '</p>';
}

// ---- 램지: K_n 두 색 칠하기 그림 ----
function ramseyView(n, colors) {
  const E = completeEdges(n), mono = monoTriangles(n, colors), R = 110, cx = 150, cy = 135;
  const P = i => [cx + R * Math.sin(2 * Math.PI * i / n), cy - R * Math.cos(2 * Math.PI * i / n)];
  const hot = new Set(); if (mono.length) { const [a, b, c] = mono[0]; for (const [u, v] of [[a, b], [b, c], [a, c]]) hot.add(u * 32 + v); }
  const body = E.map(([a, b], i) => { const [x1, y1] = P(a), [x2, y2] = P(b); const xy = ' x1="' + f1(x1) + '" y1="' + f1(y1) + '" x2="' + f1(x2) + '" y2="' + f1(y2) + '"'; return '<line class="ed c' + colors[i] + (hot.has(a * 32 + b) ? ' mono' : '') + '"' + xy + '/><line class="ed-hit" data-e="' + i + '"' + xy + ' data-tip="' + (a + 1) + '–' + (b + 1) + ' 선: 눌러서 색 바꾸기"/>'; }).join('')
    + Array.from({length: n}, (_, i) => { const [x, y] = P(i); return '<circle class="vx none" r="11" cx="' + f1(x) + '" cy="' + f1(y) + '"/><text class="tk" x="' + f1(x) + '" y="' + f1(y + 5) + '" text-anchor="middle">' + (i + 1) + '</text>'; }).join('');
  const name = c => c ? '주황' : '청록';
  return fig('0 0 300 270', '점 ' + n + '개를 모두 이은 선을 두 색으로 칠한 그림', body, '선을 누르면 색이 바뀝니다. 굵은 선이 한 색으로 된 삼각형입니다.')
    + '<p class="metric">' + (mono.length ? '한 색 삼각형 ' + mono.length + '개 (예: ' + mono[0].slice(0, 3).map(v => v + 1).join('–') + ', ' + name(mono[0][3]) + ')' : '한 색 삼각형이 없습니다!') + '</p>';
}

// ---- 곡선 모양 ----
function shape(name, warp) {
  const poly = vs => { const out = [], per = Math.ceil(140 / vs.length); vs.forEach((a, i) => { const b = vs[(i + 1) % vs.length]; for (let t = 0; t < per; t++) out.push([a[0] + (b[0] - a[0]) * t / per, a[1] + (b[1] - a[1]) * t / per]); }); return out; };
  const polar = r => Array.from({length: 140}, (_, i) => { const t = 2 * Math.PI * i / 140, q = r(t); return [q * Math.cos(t), q * Math.sin(t)]; });
  const w = warp / 100;
  if (name === 'ellipse') return polar(t => 1 / Math.sqrt(Math.cos(t) ** 2 / (1 + w) ** 2 + Math.sin(t) ** 2 / (1 - 0.6 * w) ** 2));
  if (name === 'blob') return polar(t => 1 + 0.25 * w * Math.sin(3 * t) + 0.18 * w * Math.cos(5 * t + 1));
  if (name === 'triangle') return poly([[-1, -0.6], [1, -0.6 + 0.8 * w], [-0.2, 1]]);
  if (name === 'star') return poly(Array.from({length: 10}, (_, i) => { const r = i % 2 ? 0.45 + 0.4 * (1 - w) : 1, t = Math.PI / 2 + Math.PI * i / 5; return [r * Math.cos(t), r * Math.sin(t)]; }));
  if (name === 'L') { const k = 0.2 + 0.8 * (1 - w), x = -0.2 + 0.4 * w; return poly([[-1, -1], [1, -1], [1, -1 + k], [x, -1 + k], [x, 1], [-1, 1]]); }
  return polar(() => 1);
}
// 점 목록을 둘레 길이 기준으로 고르게 n개 다시 뽑기
function resample(pts, n = 140) {
  const len = [0]; for (let i = 1; i <= pts.length; i++) { const a = pts[i - 1], b = pts[i % pts.length]; len.push(len[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1])); }
  const total = len.at(-1), out = []; let j = 0;
  for (let k = 0; k < n; k++) { const s = total * k / n; while (j < pts.length - 1 && len[j + 1] < s) j++; const a = pts[j], b = pts[(j + 1) % pts.length], t = (s - len[j]) / ((len[j + 1] - len[j]) || 1); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }
  return out;
}
const scaleOf = pts => { const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]); return Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys), 1e-9); };
const findSquare = pts => inscribedSquare(pts, 0.012 * scaleOf(pts));
function squareView(pts, found, aria) {
  const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), x0 = Math.min(...xs), y1 = Math.max(...ys);
  const S = 230 / scaleOf(pts), X = x => 20 + (x - x0) * S, Y = y => 20 + (y1 - y) * S;
  const path = 'M' + pts.map(p => f1(X(p[0])) + ' ' + f1(Y(p[1]))).join('L') + 'Z';
  const sq = found ? '<path class="shp" d="M' + found.sq.map(p => f1(X(p[0])) + ' ' + f1(Y(p[1]))).join('L') + 'Z"/>' + found.sq.map((p, i) => '<circle class="pt alt" r="5" cx="' + f1(X(p[0])) + '" cy="' + f1(Y(p[1])) + '" data-tip="꼭짓점 ' + (i + 1) + '"/>').join('') : '';
  return fig('0 0 ' + f1(40 + (Math.max(...xs) - x0) * S) + ' ' + f1(40 + (y1 - Math.min(...ys)) * S), aria, '<path class="curve" d="' + path + '"/>' + sq, '');
}

// ---- 오일러 벽돌 그림(비스듬한 상자) ----
function brickView({a, b, c}) {
  const s = Math.min(300 / (a + 0.4 * c), 170 / (b + 0.3 * c)), dx = 0.4 * c * s, dy = -0.3 * c * s;
  const A = [70, 30 - dy + b * s], B = [A[0] + a * s, A[1]], C = [B[0], A[1] - b * s], D = [A[0], C[1]];
  const sh = p => [p[0] + dx, p[1] + dy], [B2, C2, D2] = [B, C, D].map(sh);
  const L = (p, q, cls = '') => '<line class="bx ' + cls + '" x1="' + f1(p[0]) + '" y1="' + f1(p[1]) + '" x2="' + f1(q[0]) + '" y2="' + f1(q[1]) + '"/>';
  const dAB = Math.sqrt(a * a + b * b), dAC = Math.sqrt(a * a + c * c), dBC = Math.sqrt(b * b + c * c);
  const body = L(A, B) + L(B, C) + L(C, D) + L(D, A) + L(B, B2) + L(C, C2) + L(D, D2) + L(B2, C2) + L(C2, D2)
    + L(A, C, 'dg') + L(D, C2, 'dg') + L(B, C2, 'dg')
    + '<text class="tk" x="' + f1((A[0] + B[0]) / 2) + '" y="' + f1(A[1] + 18) + '" text-anchor="middle">a = ' + a + '</text>'
    + '<text class="tk" x="' + f1(A[0] - 6) + '" y="' + f1((A[1] + D[1]) / 2) + '" text-anchor="end">b = ' + b + '</text>'
    + '<text class="tk" x="' + f1((B[0] + B2[0]) / 2 + 8) + '" y="' + f1((B[1] + B2[1]) / 2 + 16) + '">c = ' + c + '</text>';
  return fig('0 0 ' + f1(B2[0] + 70) + ' ' + f1(A[1] + 30), '모서리 ' + a + ', ' + b + ', ' + c + '인 상자', body,
    '점선은 세 면의 대각선입니다: √(a²+b²) = ' + dAB + ', √(a²+c²) = ' + dAC + ', √(b²+c²) = ' + dBC + '.');
}

// ---- 합동수 직각삼각형 그림 ----
function rightTriangle(sides) {
  const [a, b] = sides.map(([p, q]) => p / q), s = Math.min(300 / a, 170 / b);
  const P = [70, 20 + b * s], Q = [70 + a * s, 20 + b * s], R = [70, 20];
  const body = '<path class="shp" d="M' + P.map(f1).join(' ') + 'L' + Q.map(f1).join(' ') + 'L' + R.map(f1).join(' ') + 'Z"/><path class="bx" d="M70 ' + f1(P[1] - 12) + 'h12v12"/>'
    + '<text class="tk" x="' + f1((P[0] + Q[0]) / 2) + '" y="' + f1(P[1] + 20) + '" text-anchor="middle">' + frac(sides[0]) + '</text>'
    + '<text class="tk" x="64" y="' + f1((P[1] + R[1]) / 2) + '" text-anchor="end">' + frac(sides[1]) + '</text>'
    + '<text class="hl" x="' + f1((Q[0] + R[0]) / 2 + 8) + '" y="' + f1((Q[1] + R[1]) / 2 - 6) + '">' + frac(sides[2]) + '</text>';
  return fig('0 0 ' + f1(Q[0] + 120) + ' ' + f1(P[1] + 32), '세 변이 유리수인 직각삼각형', body, '직각을 낀 두 변을 곱해 2로 나누면 넓이가 됩니다.');
}

// 육각형 7색 칠하기(평면을 7색으로 칠하는 방법)
function hexSeven() {
  const pal = ['#2f8f83', '#d9822b', '#5b6fd6', '#c2477a', '#8bb43a', '#8a5cc2', '#d4b62c'], r = 22, out = [];
  for (let q = -5; q <= 5; q++) for (let rr = -5; rr <= 5; rr++) {
    const x = 220 + r * 1.5 * q, y = 120 + r * Math.sqrt(3) * (rr + q / 2); if (x < 15 || x > 425 || y < 15 || y > 225) continue;
    const col = ((q + 3 * rr) % 7 + 7) % 7;
    out.push('<path fill="' + pal[col] + '" stroke="var(--paper)" stroke-width="1.5" d="M' + Array.from({length: 6}, (_, i) => f1(x + r * Math.cos(Math.PI / 3 * i)) + ' ' + f1(y + r * Math.sin(Math.PI / 3 * i))).join('L') + 'Z" data-tip="' + (col + 1) + '번 색"/>');
  }
  return fig('0 0 440 240', '정육각형 타일을 7가지 색으로 칠한 평면', out.join(''), '육각형의 지름을 1보다 조금 작게 잡으면, 같은 색 육각형끼리는 1보다 멀리 떨어집니다. 그래서 평면은 7가지 색이면 충분합니다.');
}

export default {
  ulam: {
    title: '수를 나선으로 감으면 소수가 줄을 설까?',
    rule: '가운데에서 시작해 수를 나선 모양으로 늘어놓고, 소수인 칸만 칠합니다. 1963년 울람이 학회에서 낙서하다 발견한 그림입니다.',
    prompt: '소수 칸이 비스듬한 줄을 이루나요? 출발 수를 41로 바꾸면 어떤 줄이 눈에 띌까요?',
    guide: '<p>대각선 줄은 n² + n + 41 같은 2차식 값이 놓인 자리입니다. 오일러는 n = 0부터 39까지 n² + n + 41이 모두 소수임을 알았습니다.</p><p>어떤 2차식에 소수가 얼마나 자주 나오는지 예측하는 하디–리틀우드 추측(1923)은 아직 증명되지 않았습니다. 1차식(등차수열)에 소수가 끝없이 있다는 것은 디리클레가 증명했습니다.</p>',
    source: mw('PrimeSpiral'),
    params: {
      inputs: [{name: 'size', label: '한 변 칸 수(홀수)', min: 11, max: 151, step: 2, initial: 61}, {name: 'start', label: '출발 수', kind: 'select', options: [[1, '1에서 시작'], [41, '41에서 시작']], initial: 1}],
      button: '나선 그리기',
      compute: ({size, start}) => {
        const coords = ulamCoords(size * size), euler = new Set(Array.from({length: 40}, (_, n) => n * n + n + 41));
        const cells = []; let primes = 0, onEuler = 0;
        coords.forEach(([x, y], k) => { const v = start + k; if (isPrime(v)) { primes++; const e = start === 41 && euler.has(v); if (e) onEuler++; cells.push([x, y, v, e]); } });
        return {cells, primes, onEuler, total: coords.length};
      },
      render({cells, primes, onEuler, total}, {size, start}) {
        const h = (size - 1) / 2, tips = size <= 61;
        const body = '<rect class="u-bg" x="' + (-h - .5) + '" y="' + (-h - .5) + '" width="' + size + '" height="' + size + '"/>'
          + cells.map(([x, y, v, e]) => '<rect class="' + (e ? 'u-e' : 'u-p') + '" x="' + (x - .45) + '" y="' + (y - .45) + '" width=".9" height=".9"' + (tips ? ' data-tip="' + v + '"' : '') + '/>').join('')
          + '<rect class="u-c" x="-.5" y="-.5" width="1" height="1"/>';
        return {metric: start + '부터 ' + (start + total - 1) + '까지 ' + total + '칸 중 소수 ' + primes + '개' + (start === 41 ? ' · n²+n+41 값 ' + onEuler + '개(주황)' : ''),
          html: fig((-h - .5) + ' ' + (-h - .5) + ' ' + size + ' ' + size, '울람 나선 ' + size + '×' + size, body, '가운데 테두리 칸이 출발 수입니다. ' + (tips ? '칸에 마우스를 올리면 수가 보입니다.' : '칸이 작아 수 표시는 생략합니다.') + (start === 41 ? ' 주황 칸은 n² + n + 41 (n = 0~39)입니다.' : ''), ' ulam')};
      },
      note: ({primes, total}, {size, start}) => [size + '×' + size + ' · 출발 ' + start, '소수 ' + primes + '/' + total]
    }
  },

  riemann: {
    title: 'x까지 소수는 몇 개일까? 어림식은 얼마나 정확할까?',
    rule: 'x 이하 소수의 개수 π(x)를 세고, 가우스의 어림식 li(x)(로그 적분)와 비교합니다. 아래 그래프는 오차 li(x) − π(x)입니다.',
    prompt: 'x가 커지면 오차도 커질까요? 오차를 소수 개수에 비하면 어떨까요?',
    guide: '<p>리만 가설(1859)이 참이면 오차는 대략 √x · ln x 정도로만 자랍니다. 아래 그래프의 비교선은 쇤펠트(1976)가 리만 가설을 가정하고 구한 한계 √x · ln x ÷ 8π입니다(x ≥ 2657).</p><p>리만 가설은 밀레니엄 문제 중 하나로, 상금 100만 달러가 걸려 있습니다.</p>',
    source: mw('RiemannHypothesis'),
    params: {
      inputs: [{name: 'X', label: 'x', min: 100, max: 1000000, step: 100, initial: 10000}],
      button: '세어 보기',
      compute: ({X}) => primeCountCurve(X, 120),
      render(curve, {X}) {
        const pi = curve.at(-1)[1], li = logIntegral(X), xl = X / Math.log(X);
        const err = curve.filter(p => p[0] >= 10).map(([x, c]) => [x, logIntegral(x) - c]);
        const bound = err.filter(p => p[0] >= 2657).map(([x]) => [x, Math.sqrt(x) * Math.log(x) / (8 * Math.PI)]);
        return {metric: 'π(' + X + ') = ' + pi + ' · li(' + X + ') ≈ ' + f1(li) + ' · x/ln x ≈ ' + f1(xl),
          html: axisChart({series: [{points: curve, label: 'π(x) 실제'}, {points: curve.map(([x]) => [x, x < 2 ? 0 : logIntegral(x)]), label: 'li(x) 어림', dots: false, alt: true}], xLabel: 'x', yLabel: '소수 개수', aria: '소수 개수와 로그 적분'})
            + '<p>li(x)는 ' + f1(li - pi) + '개(' + f2(100 * (li - pi) / pi) + '%), x/ln x는 ' + f1(xl - pi) + '개(' + f2(100 * (xl - pi) / pi) + '%) 차이가 납니다.</p>'
            + '<h3>오차 li(x) − π(x)</h3>' + axisChart({series: [{points: err, label: '오차'}, ...(bound.length ? [{points: bound, label: '리만 가설 한계', dots: false, alt: true}] : [])], xLabel: 'x', yLabel: '오차', aria: '오차와 한계'})};
      },
      note: (curve, {X}) => ['x = ' + X, 'π(x) = ' + curve.at(-1)[1] + ', 오차 ' + f1(logIntegral(X) - curve.at(-1)[1])]
    }
  },

  'prime-race': {
    title: '4로 나눈 나머지가 1인 소수와 3인 소수, 누가 이길까?',
    rule: '홀수 소수를 4로 나눈 나머지에 따라 두 팀으로 나눕니다. 수가 커지는 동안 각 팀의 소수 개수를 세어 경주시킵니다.',
    prompt: '나머지 3 팀은 늘 앞설까요? 나머지 1 팀이 처음으로 앞서는 곳을 찾아보세요.',
    guide: '<p>체비쇼프(1853)는 나머지 3 팀이 거의 늘 앞선다는 것을 눈치챘습니다. 처음 역전은 26861에서 일어납니다(1957년 리치).</p><p>1914년 리틀우드는 역전이 끝없이 일어남을 증명했습니다. 그래서 이 주제는 “해결됨”입니다. 그런데도 3 팀이 대부분 앞서 보이는 이유(체비쇼프 편향)는 지금도 연구 대상입니다.</p>',
    source: wiki('Prime_number_race'),
    params: {
      inputs: [{name: 'N', label: '어디까지', min: 100, max: 200000, step: 100, initial: 30000}],
      button: '경주시키기',
      compute: ({N}) => primeRace(N),
      render({one, three}, {N}) {
        const pts = [], size = Math.max(1, Math.ceil(N / 300)), leads = [];
        for (let s = 1; s <= N; s += size) { let best = [s, three[s] - one[s]]; for (let n = s; n < Math.min(N + 1, s + size); n++) if (three[n] - one[n] < best[1]) best = [n, three[n] - one[n]]; pts.push(best); }
        for (let n = 2; n <= N; n++) if (one[n] > three[n] && one[n - 1] <= three[n - 1]) leads.push(n);
        return {metric: N + '까지 나머지 1 팀 ' + one[N] + '개 · 나머지 3 팀 ' + three[N] + '개',
          html: axisChart({series: [{points: pts, label: '(3 팀) − (1 팀)'}], xLabel: '수', yLabel: '3 팀이 앞선 개수', aria: '소수 경주 차이'})
            + '<p>' + (leads.length ? '나머지 1 팀이 앞서기 시작한 곳: <b>' + leads.slice(0, 12).join(', ') + '</b>' : '이 범위에서는 나머지 1 팀이 한 번도 앞서지 못했습니다.') + '</p><p class="muted">0 아래로 내려간 곳이 역전입니다. 구간마다 가장 낮은 값을 그려 짧은 역전도 놓치지 않습니다.</p>'};
      },
      note: ({one, three}, {N}) => ['범위 ' + N, '1 팀 ' + one[N] + ' : 3 팀 ' + three[N]],
      challenge: {claim: '나머지 3 팀의 소수 개수는 언제나 나머지 1 팀 이상일 것이다.', boundary: 30000, min: 3, step: 1, initial: 10000, hint: '3부터 차례로 두 팀의 개수를 비교합니다.',
        evaluate: n => { const r = race(); return r.one[n] > r.three[n] ? n + '까지 나머지 1 팀 ' + r.one[n] + '개, 나머지 3 팀 ' + r.three[n] + '개로 역전되었습니다.' : null; }}
    }
  },

  'normal-pi': {
    title: 'π의 숫자 0~9는 고르게 나올까?',
    rule: 'π = 3.14159…의 소수점 아래 숫자를 계산해 0부터 9까지 각각 몇 번 나오는지 셉니다. 원하는 숫자 줄(예: 생일)도 찾아봅니다.',
    prompt: '숫자를 많이 볼수록 각 숫자의 비율은 10%에 가까워질까요? 762번째 자리에서는 무슨 일이 일어날까요?',
    guide: '<p>어떤 숫자 줄이든 길이에 맞는 비율로 나오는 수를 정규수라고 합니다. π는 수조 자리까지 보면 매우 고르게 보이지만, 정규수인지는 아직 증명되지 않았습니다.</p><p>열 개 숫자가 얼마나 고른지는 카이제곱 값으로 봅니다. 숫자가 고르면 대략 9 근처이고, 21.7을 넘는 일은 100번에 1번 정도입니다.</p>',
    source: mw('NormalNumber'),
    params: {
      inputs: [{name: 'N', label: '볼 자릿수', min: 100, max: 5000, step: 100, initial: 1000}, {name: 'pat', label: '찾을 숫자 줄', kind: 'text', max: 8, initial: '999999'}],
      button: '세기',
      compute: ({N, pat}) => {
        const d = piDigits(N), counts = Array(10).fill(0); for (const ch of d) counts[ch.charCodeAt(0) - 48]++;
        const p = String(pat).replace(/\D/g, ''); const pos = p ? d.indexOf(p) : -1;
        return {d, counts, p, pos};
      },
      render({d, counts, p, pos}, {N}) {
        const e = N / 10, chi = counts.reduce((s, c) => s + (c - e) ** 2 / e, 0);
        const shown = d.slice(0, 300), hl = p && pos >= 0 && pos + p.length <= 300 ? shown.slice(0, pos) + '<span class="hl">' + p + '</span>' + shown.slice(pos + p.length) : shown;
        return {metric: N + '자리: 가장 많은 숫자 ' + counts.indexOf(Math.max(...counts)) + '(' + Math.max(...counts) + '번), 가장 적은 숫자 ' + counts.indexOf(Math.min(...counts)) + '(' + Math.min(...counts) + '번)',
          html: barChart(counts.map((c, i) => ({n: i, value: c})), '나온 횟수') + '<p>기대 횟수 ' + e + '번 · 카이제곱 값 ' + f2(chi) + (chi > 21.7 ? ' (꽤 치우침)' : ' (고른 편)') + '</p>'
            + '<p>' + (!p ? '찾을 숫자 줄에 숫자를 넣어 보세요.' : pos >= 0 ? '“' + p + '”은(는) 소수점 아래 <b>' + (pos + 1) + '번째</b> 자리에서 처음 나옵니다.' : '“' + p + '”은(는) ' + N + '자리 안에 없습니다. 자릿수를 늘려 보세요.') + '</p>'
            + '<p class="sequence">3.' + hl + (N > 300 ? '…' : '') + '</p>'};
      },
      note: ({counts, p, pos}, {N}) => [N + '자리 · “' + p + '”', '0~9: ' + counts.join(' ') + (p ? ' / 위치 ' + (pos >= 0 ? pos + 1 : '없음') : '')]
    }
  },

  'euler-brick': {
    title: '모든 대각선이 자연수인 상자가 있을까?',
    rule: '모서리 a < b < c가 자연수이고 세 면의 대각선도 모두 자연수인 상자를 오일러 벽돌이라고 합니다. 범위 안의 벽돌을 모두 찾고, 공간 대각선 √(a²+b²+c²)도 자연수인지 봅니다.',
    prompt: '가장 작은 오일러 벽돌은 무엇일까요? 공간 대각선까지 자연수인 “완전한 상자”가 나올까요?',
    guide: '<p>가장 작은 오일러 벽돌 (44, 117, 240)은 1719년 할케가 찾았습니다. 오일러 벽돌은 끝없이 많습니다.</p><p>공간 대각선까지 자연수인 완전 직육면체는 아주 큰 수까지 컴퓨터로 찾았지만 하나도 나오지 않았고, 없다는 증명도 없습니다.</p>',
    source: mw('PerfectCuboid'),
    params: {
      inputs: [{name: 'M', label: '가장 긴 모서리 한계', min: 50, max: 2000, step: 10, initial: 300}],
      button: '찾기',
      compute: ({M}) => eulerBricks(M),
      render(list, {M}) {
        if (!list.length) return {metric: M + '까지는 오일러 벽돌이 없습니다', html: '<p>한계를 240 이상으로 늘려 보세요.</p>'};
        const off = b => Math.abs(b.d - Math.round(b.d)), near = list.reduce((a, b) => (off(b) < off(a) ? b : a));
        return {metric: M + '까지 오일러 벽돌 ' + list.length + '개 · 완전한 상자 ' + list.filter(b => b.space).length + '개',
          html: brickView(list[0]) + '<p>공간 대각선 √(' + list[0].a + '² + ' + list[0].b + '² + ' + list[0].c + '²) ≈ ' + list[0].d.toFixed(4) + ' — 자연수가 아닙니다.</p>'
            + '<p>공간 대각선이 자연수에 가장 가까운 벽돌: (' + near.a + ', ' + near.b + ', ' + near.c + ') → ' + near.d.toFixed(4) + '</p>'
            + '<details><summary>벽돌 목록</summary>' + pillList(list.slice(0, 80).map(b => '(' + b.a + ', ' + b.b + ', ' + b.c + ')')) + '</details>'};
      },
      note: (list, {M}) => ['한계 ' + M, '벽돌 ' + list.length + '개 / 완전 ' + list.filter(b => b.space).length + '개']
    }
  },

  congruent: {
    title: '세 변이 유리수인 직각삼각형의 넓이가 될 수 있는 수는?',
    rule: '세 변이 유리수(분수)인 직각삼각형의 넓이가 n이면 n을 합동수라고 합니다. 삼각형을 직접 찾아보고, 투넬의 판정법으로도 확인합니다.',
    prompt: '5, 6, 7은 합동수일까요? 1, 2, 3은 어떨까요?',
    guide: '<p>페르마는 1이 합동수가 아님을 증명했습니다. 1983년 투넬은 정수 x, y, z로 된 식의 해 개수를 세어 판정하는 방법을 찾았습니다.</p><p>판정에서 “아니다”가 나오면 합동수가 아님이 확실합니다. “그렇다”가 나오면 버치–스위너턴다이어 추측(밀레니엄 문제)이 참일 때 합동수입니다. 157처럼 삼각형의 분모가 수십 자리인 경우도 있어 직접 찾기는 어렵습니다.</p>',
    source: mw('CongruentNumber'),
    params: {
      inputs: [{name: 'n', label: '검사할 수 n', min: 1, max: 300, initial: 5}, {name: 'N', label: '목록 범위', min: 10, max: 300, initial: 60}],
      button: '판정하기',
      compute: ({n, N}) => {
        const s = squarefreePart(n), t = tunnell(s), tri = t.congruent ? congruentTriangle(n) : null;
        const list = []; for (let m = 1; m <= N; m++) if (tunnell(squarefreePart(m)).congruent) list.push(m);
        return {s, t, tri, list};
      },
      render({s, t, tri, list}, {n, N}) {
        const verdict = t.congruent ? (tri ? '합동수입니다 (삼각형을 찾았습니다)' : '투넬 판정으로는 합동수 (작은 범위에서는 삼각형을 못 찾음)') : '합동수가 아닙니다 (투넬 판정)';
        return {metric: n + ': ' + verdict,
          html: (tri ? rightTriangle(tri) + '<p>' + frac(tri[0]) + ' × ' + frac(tri[1]) + ' ÷ 2 = ' + n + ', (' + frac(tri[0]) + ')² + (' + frac(tri[1]) + ')² = (' + frac(tri[2]) + ')²</p>' : '')
            + '<p class="muted">' + (s !== n ? n + ' = ' + s + ' × ' + Math.round(Math.sqrt(n / s)) + '²이므로 ' + s + '을(를) 판정합니다. ' : '') + '투넬 판정: 첫째 식의 해 ' + t.A + '개, 둘째 식의 해 ' + t.B + '개 → 2 × ' + t.A + (t.congruent ? ' = ' : ' ≠ ') + t.B + '</p>'
            + '<h3>' + N + '까지의 합동수 (투넬 판정)</h3>' + pillList(list)};
      },
      note: ({t, tri}, {n}) => ['n = ' + n, t.congruent ? '합동수' + (tri ? ' (' + tri.map(frac).join(', ') + ')' : '') : '합동수 아님']
    }
  },

  beal: {
    title: 'aˣ + bʸ = cᶻ이면 세 밑은 공통 약수를 가질까?',
    rule: '지수 x, y, z가 모두 3 이상일 때 aˣ + bʸ = cᶻ를 만족하는 자연수를 찾습니다. 찾은 식마다 a, b, c의 최대공약수를 확인합니다.',
    prompt: '해가 있기는 할까요? 찾은 해들의 a, b, c에는 어떤 공통점이 있나요?',
    guide: '<p>1993년 은행가 앤드루 빌은 이런 해가 있으면 a, b, c가 반드시 1보다 큰 공통 약수를 가진다고 예상했습니다. 증명이나 반례에는 100만 달러의 상금이 걸려 있습니다.</p><p>x = y = z인 경우는 페르마의 마지막 정리로, 해가 없음이 증명되었습니다(1995).</p>',
    source: wiki('Beal_conjecture'),
    params: {
      inputs: [{name: 'A', label: 'a, b의 한계', min: 2, max: 60, initial: 12}, {name: 'E', label: '지수 한계', min: 3, max: 7, initial: 5}],
      button: '찾기',
      compute: ({A, E}) => bealSearch(A, E),
      render(list) {
        const sup = v => String(v).split('').map(ch => '⁰¹²³⁴⁵⁶⁷⁸⁹'[ch]).join('');
        return {metric: '해 ' + list.length + '개 · 그중 공통 약수가 1인 것 ' + list.filter(s => s.g === 1).length + '개',
          html: list.length ? pillList(list.slice(0, 60).map(s => s.a + sup(s.x) + ' + ' + s.b + sup(s.y) + ' = ' + s.c + sup(s.z) + ' (공약수 ' + s.g + ')')) + (list.length > 60 ? '<p class="muted">처음 60개만 보입니다.</p>' : '') : '<p>이 범위에는 해가 없습니다.</p>'};
      },
      note: (list, {A, E}) => ['a, b ≤ ' + A + ' · 지수 ≤ ' + E, '해 ' + list.length + '개 / 공약수 1: ' + list.filter(s => s.g === 1).length + '개'],
      challenge: {claim: '지수가 모두 3 이상이면 aˣ + bʸ = cᶻ를 만족하는 자연수는 없을 것이다.', boundary: 20, min: 2, step: 1, initial: 5, hint: 'a, b를 2부터 한계까지 늘려 가며 찾습니다(지수는 5까지).',
        evaluate: n => { const s = bealSearch(n, 5).find(t => Math.max(t.a, t.b) === n); return s ? s.a + '^' + s.x + ' + ' + s.b + '^' + s.y + ' = ' + s.c + '^' + s.z + ' (' + s.a ** s.x + ' + ' + s.b ** s.y + ' = ' + s.c ** s.z + ')입니다. 다만 세 밑의 공약수는 ' + s.g + '입니다.' : null; }}
    }
  },

  'hadwiger-nelson': {
    title: '거리가 1인 두 점을 다른 색으로 칠하려면 몇 색이 필요할까?',
    rule: '평면의 모든 점을 칠하되, 거리가 정확히 1인 두 점은 다른 색이어야 합니다. 거리 1인 점들로 된 작은 그림(단위 거리 그래프)을 직접 칠해 봅니다.',
    prompt: '정삼각형은 몇 색이 필요할까요? 모저 방추(점 7개, 선 11개)는 3색으로 칠할 수 있을까요?',
    guide: '<p>모저 방추는 3색으로 칠할 수 없어서 평면에는 적어도 4색이 필요합니다. 반대로 육각형 타일로 7색이면 충분함을 보일 수 있습니다.</p><p>2018년 아마추어 수학자 오브리 드 그레이가 점 1581개짜리 그래프로 5색이 필요함을 보였습니다. 답이 5, 6, 7 중 무엇인지는 아직 모릅니다.</p>',
    source: wiki('Hadwiger%E2%80%93Nelson_problem'),
    params: {
      inputs: [{name: 'graph', label: '그림', kind: 'select', options: [['moser', '모저 방추'], ['triangle', '정삼각형']], initial: 'moser'}, {name: 'k', label: '쓸 색 수', kind: 'select', options: [[2, '2색'], [3, '3색'], [4, '4색']], initial: 3}],
      live: true,
      compute: ({graph, k}) => { const g = unitGraph(graph); return {g, auto: colorGraph(g.pts.length, g.edges, k)}; },
      render({g, auto}, {k}) {
        const start = Array(g.pts.length).fill(-1);
        return {metric: auto ? k + '색으로 칠하는 방법이 있습니다. 점을 눌러 직접 찾아보세요!' : k + '색으로는 어떻게 칠해도 안 됩니다(컴퓨터가 모든 경우를 확인). 직접 시도해 보세요.',
          html: '<div class="unit-box">' + unitView(g, start, k) + '</div>' + (auto ? '<details><summary>컴퓨터가 찾은 칠하기 보기</summary>' + unitView(g, auto, k) + '</details>' : ''),
          bind(host) {
            const box = host.querySelector('.unit-box'), cols = start.slice();
            box.addEventListener('click', e => { const v = e.target.closest('[data-v]'); if (!v) return; const i = Number(v.dataset.v); cols[i] = (cols[i] + 1) % k; box.innerHTML = unitView(g, cols, k); });
          }};
      },
      note: ({auto}, {graph, k}) => [(graph === 'moser' ? '모저 방추' : '정삼각형') + ' · ' + k + '색', auto ? '칠할 수 있음' : '칠할 수 없음'],
      extras: [{summary: '7색이면 충분한 이유: 육각형 칠하기', render: () => hexSeven()}]
    }
  },

  'inscribed-square': {
    title: '닫힌 곡선 위에는 늘 정사각형의 네 꼭짓점이 있을까?',
    rule: '스스로 겹치지 않는 닫힌 곡선을 고릅니다. 컴퓨터가 네 꼭짓점이 모두 곡선 위에 놓이는 가장 큰 정사각형을 찾습니다.',
    prompt: '찌그러진 모양이나 별 모양에서도 정사각형을 찾을 수 있을까요? 직접 곡선을 그려 시험해 보세요.',
    guide: '<p>1911년 톱리츠가 던진 질문입니다. 볼록한 곡선이나 매끄러운 곡선에서는 늘 찾을 수 있음이 증명되었지만, 모든 연속 닫힌 곡선에 대해서는 아직 열려 있습니다.</p><p>이 실험은 곡선을 점 140개로 근사하고, 꼭짓점이 곡선에서 아주 조금(크기의 1.2%) 벗어나는 것까지 허용합니다.</p>',
    source: wiki('Inscribed_square_problem'),
    params: {
      inputs: [{name: 'shape', label: '곡선', kind: 'select', options: [['blob', '울퉁불퉁한 곡선'], ['ellipse', '타원'], ['triangle', '삼각형'], ['star', '별'], ['L', 'ㄴ자 모양'], ['circle', '원']], initial: 'blob'}, {name: 'warp', label: '찌그러짐', kind: 'range', min: 0, max: 100, step: 10, initial: 60}],
      live: true,
      compute: ({shape: s, warp}) => { const pts = resample(shape(s, warp)); return {pts, found: findSquare(pts)}; },
      render({pts, found}) {
        return {metric: found ? '정사각형을 찾았습니다 (대각선이 곡선 폭의 ' + (found.diag / scaleOf(pts) * 100).toFixed(0) + '%)' : '허용 오차 안에서 정사각형을 찾지 못했습니다',
          html: squareView(pts, found, '곡선과 그 위의 정사각형')
            + '<h3>직접 그려 보기</h3><p class="muted">아래 칸에 손가락이나 마우스로 닫힌 곡선을 한 번에 그리세요. 손을 떼면 끝점과 시작점을 이어 정사각형을 찾습니다.</p><svg class="chart draw-pad" viewBox="0 0 300 220" role="img" aria-label="곡선 그리는 칸" tabindex="0"><path class="curve" d=""/></svg><div class="draw-out" aria-live="polite"></div>',
          bind(host) {
            const pad = host.querySelector('.draw-pad'), path = pad.querySelector('path'), out = host.querySelector('.draw-out');
            let pts = null;
            const at = e => { const p = pad.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; const q = p.matrixTransform(pad.getScreenCTM().inverse()); return [q.x, q.y]; };
            pad.addEventListener('pointerdown', e => { pts = [at(e)]; pad.setPointerCapture(e.pointerId); out.textContent = ''; });
            pad.addEventListener('pointermove', e => { if (!pts) return; const p = at(e), last = pts.at(-1); if (Math.hypot(p[0] - last[0], p[1] - last[1]) > 2) { pts.push(p); path.setAttribute('d', 'M' + pts.map(q => q.map(f1).join(' ')).join('L')); } });
            pad.addEventListener('pointerup', () => {
              if (!pts || pts.length < 12) { pts = null; out.textContent = '조금 더 크게 그려 주세요.'; return; }
              const curve = resample(pts.map(([x, y]) => [x, -y])); pts = null;
              const found = findSquare(curve);
              out.innerHTML = '<p class="metric">' + (found ? '정사각형을 찾았습니다!' : '정사각형을 찾지 못했습니다. 곡선이 겹치지 않게 다시 그려 보세요.') + '</p>' + squareView(curve, found, '직접 그린 곡선과 정사각형');
            });
          }};
      },
      note: ({found}, {shape: s, warp}) => [s + ' · 찌그러짐 ' + warp, found ? '찾음' : '못 찾음']
    }
  },

  ramsey: {
    title: '몇 명이 모이면 서로 아는 셋이나 모르는 셋이 꼭 생길까?',
    rule: '점 n개를 모두 선으로 잇고, 선마다 두 색 중 하나를 칠합니다(청록 = 서로 앎, 주황 = 서로 모름). 세 선이 모두 같은 색인 삼각형이 생기는지 봅니다.',
    prompt: '점 5개에서 한 색 삼각형이 없게 칠할 수 있을까요? 점 6개에서는 어떨까요? 선을 눌러 직접 바꿔 보세요.',
    guide: '<p>점 6개에서는 어떻게 칠해도 한 색 삼각형이 생깁니다. 그래서 램지 수 R(3,3) = 6입니다. 서로 아는 넷이나 모르는 넷을 보장하는 R(4,4)는 18입니다.</p><p>R(5,5)는 43 이상 46 이하라는 것만 알려져 있습니다(46은 2024년). 경우의 수가 너무 많아 컴퓨터로도 아직 정확한 값을 모릅니다.</p>',
    source: mw('RamseyNumber'),
    params: {
      inputs: [{name: 'n', label: '점 개수', min: 3, max: 8, initial: 5}, {name: 'pattern', label: '처음 칠하기', kind: 'select', options: [['ring', '둘레는 주황, 안쪽은 청록'], ['random', '무작위']], initial: 'ring'}, {name: 'seed', label: '무작위 번호', min: 0, max: 9999, initial: 2026}],
      button: '칠하기',
      compute: ({n, pattern}, random) => {
        const E = completeEdges(n);
        const colors = E.map(([a, b]) => pattern === 'random' ? (random() < 0.5 ? 0 : 1) : (b - a === 1 || b - a === n - 1 ? 1 : 0));
        return {colors, free: n <= 6 ? triangleFreeColorings(n) : null, total: E.length};
      },
      render({colors, free, total}, {n}) {
        return {html: '<div class="ramsey-box">' + ramseyView(n, colors) + '</div>'
            + '<p>' + (free != null ? '선 ' + total + '개를 두 색으로 칠하는 방법 ' + (2 ** total).toLocaleString('ko-KR') + '가지 중 한 색 삼각형이 없는 방법은 <b>' + free + '가지</b>입니다.' : '점 ' + n + '개는 경우가 너무 많아 전부 세지 않습니다. 6개에서 이미 0가지였다면 ' + n + '개에서는 어떨까요?') + '</p>',
          bind(host) {
            const box = host.querySelector('.ramsey-box'), cols = colors.slice();
            box.addEventListener('click', e => { const t = e.target.closest('[data-e]'); if (!t) return; const i = Number(t.dataset.e); cols[i] = 1 - cols[i]; box.innerHTML = ramseyView(n, cols); });
          }};
      },
      note: ({colors}, {n, pattern}) => ['점 ' + n + ' · ' + (pattern === 'random' ? '무작위' : '둘레 칠하기'), '한 색 삼각형 ' + monoTriangles(n, colors).length + '개']
    }
  }
};
