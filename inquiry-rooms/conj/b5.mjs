// 난제 5묶음(목록 41~50번) 주제 내용과 실험 설정.
import {isPrime, compositeTable, eulerPath, constructibleNgon, pythTriples, pythColoring, powerSums, liouvilleMobius, tourLength, heldKarp, nearestTour, twoOpt,
  cousinOrbit, COUSIN_CAP, smallestFactor, primorial, euclidMullin, primesUpTo} from '../model.mjs';
import {axisChart} from '../viz.mjs';
import {pillList, segmentDots} from '../viz-number.mjs';
import {esc} from '../lab-core.mjs';

const wiki = page => 'https://en.wikipedia.org/wiki/' + page;
const f1 = v => v.toFixed(1), f2 = v => v.toFixed(2);
const fig = (vb, aria, body, cap, cls = '') => '<figure class="viz"><svg class="chart viz-chart' + cls + '" viewBox="' + vb + '" style="max-width:' + Math.round(Number(vb.split(' ')[2]) * 1.15) + 'px;margin:auto" role="img" tabindex="0" aria-label="' + esc(aria) + '">' + body + '</svg>' + (cap ? '<figcaption>' + cap + '</figcaption>' : '') + '</figure>';
const sup = v => String(v).split('').map(ch => '⁰¹²³⁴⁵⁶⁷⁸⁹'[ch]).join('');
const short = big => { const s = big.toString(); return s.length <= 24 ? s : s.slice(0, 8) + '…' + s.slice(-4) + ' (' + s.length + '자리)'; };
const factorText = n => { const out = []; for (let p = 2; p * p <= n; p++) while (n % p === 0) { out.push(p); n /= p; } if (n > 1) out.push(n); return out; };

// ---- 쾨니히스베르크: 땅과 다리 ----
const GRAPHS = {
  koenigsberg: {names: ['북쪽 강가', '남쪽 강가', '섬', '동쪽 땅'], pos: [[190, 40], [190, 250], [120, 145], [330, 145]],
    edges: [[0, 2, 1], [0, 2, 1], [1, 2, 1], [1, 2, 1], [0, 3, 1], [1, 3, 1], [2, 3, 1], [0, 1, 0], [0, 3, 0]]},
  house: {names: ['왼쪽 아래', '오른쪽 아래', '오른쪽 위', '왼쪽 위', '지붕'], pos: [[110, 260], [290, 260], [290, 120], [110, 120], [200, 40]],
    edges: [[0, 1, 1], [1, 2, 1], [2, 3, 1], [3, 0, 1], [0, 2, 1], [1, 3, 1], [2, 4, 1], [3, 4, 1]]},
  star: {names: ['1', '2', '3', '4', '5'], pos: Array.from({length: 5}, (_, i) => [200 + 115 * Math.sin(2 * Math.PI * i / 5), 150 - 115 * Math.cos(2 * Math.PI * i / 5)]),
    edges: [[0, 1, 1], [1, 2, 1], [2, 3, 1], [3, 4, 1], [4, 0, 1], [0, 2, 1], [1, 3, 1], [2, 4, 1], [3, 0, 1], [4, 1, 1]]}
};
const G_NAME = {koenigsberg: '쾨니히스베르크', house: '봉투 모양 집', star: '별과 오각형'};
function bridgeView(g, on) {
  const act = g.edges.map((e, i) => i).filter(i => on[i]), res = eulerPath(g.names.length, act.map(i => g.edges[i]));
  const step = new Map(); if (res.order) res.order.forEach((k, s) => step.set(act[k], s + 1));
  const body = g.edges.map(([a, b], i) => {
    const same = g.edges.map((e, j) => j).filter(j => (g.edges[j][0] === a && g.edges[j][1] === b) || (g.edges[j][0] === b && g.edges[j][1] === a)), idx = same.indexOf(i);
    const off = (idx - (same.length - 1) / 2) * 46, [x1, y1] = g.pos[a], [x2, y2] = g.pos[b], len = Math.hypot(x2 - x1, y2 - y1) || 1;
    const cx = (x1 + x2) / 2 - (y2 - y1) / len * off, cy = (y1 + y2) / 2 + (x2 - x1) / len * off, d = 'M' + f1(x1) + ' ' + f1(y1) + 'Q' + f1(cx) + ' ' + f1(cy) + ' ' + f1(x2) + ' ' + f1(y2);
    const mx = (x1 + 2 * cx + x2) / 4, my = (y1 + 2 * cy + y2) / 4;
    return '<path class="brg' + (on[i] ? '' : ' off') + '" d="' + d + '"/><path class="ed-hit" data-e="' + i + '" d="' + d + '" data-tip="' + g.names[a] + '–' + g.names[b] + ' 다리: 눌러서 ' + (on[i] ? '없애기' : '놓기') + '"/>'
      + (step.has(i) ? '<circle class="stp" r="10" cx="' + f1(mx) + '" cy="' + f1(my) + '"/><text class="tk sm st" x="' + f1(mx) + '" y="' + f1(my + 3.5) + '" text-anchor="middle">' + step.get(i) + '</text>' : '');
  }).join('') + g.pos.map(([x, y], v) => '<circle class="land' + (res.deg[v] % 2 ? ' odd' : '') + '" r="17" cx="' + f1(x) + '" cy="' + f1(y) + '"/><text class="tk" x="' + f1(x) + '" y="' + f1(y + 5) + '" text-anchor="middle">' + res.deg[v] + '</text>').join('');
  const n = act.length;
  const msg = !n ? '다리가 하나도 없습니다.' : !res.connected ? '떨어져 있는 땅이 있어 한 번에 건널 수 없습니다.'
    : res.path ? (res.odd.length ? '건너는 다리 수가 홀수인 땅이 2곳 → 한 곳에서 출발해 다른 곳에서 끝나는 길이 있습니다.' : '모든 땅의 다리 수가 짝수 → 어디서 출발해도 제자리로 돌아오는 길이 있습니다.') + ' 숫자는 건너는 순서입니다.'
    : '다리 수가 홀수인 땅이 ' + res.odd.length + '곳이라 모든 다리를 한 번씩 건너는 길은 없습니다.';
  return fig('0 0 420 300', '땅과 다리 그림', body, '동그라미 안의 수는 그 땅에 닿은 다리 수입니다. 주황 동그라미가 홀수인 땅입니다. 다리를 누르면 없애거나(점선) 새로 놓을 수 있습니다.', '') + '<p class="metric">' + msg + '</p>';
}

// ---- 3등분: 아르키메데스의 눈금 자 작도 ----
function neusisView(theta) {
  const t = theta * Math.PI / 180, phi = t / 3, R = 90, X = x => 215 + x * R, Y = y => 140 - y * R;
  const A = [Math.cos(t), Math.sin(t)], B = [-Math.cos(phi), Math.sin(phi)], D = [-2 * Math.cos(phi), 0];
  const L = (p, q, cls) => '<line class="' + cls + '" x1="' + f1(X(p[0])) + '" y1="' + f1(Y(p[1])) + '" x2="' + f1(X(q[0])) + '" y2="' + f1(Y(q[1])) + '"/>';
  const dot = (p, name, dx = 6, dy = -6) => '<circle class="pt main" r="4" cx="' + f1(X(p[0])) + '" cy="' + f1(Y(p[1])) + '"/><text class="tk" x="' + f1(X(p[0]) + dx) + '" y="' + f1(Y(p[1]) + dy) + '">' + name + '</text>';
  const body = '<circle class="curve" r="' + R + '" cx="' + X(0) + '" cy="' + Y(0) + '"/>' + L(D, [1.25, 0], 'axis') + L(D, A, 'bx') + L([0, 0], A, 'bx') + L([0, 0], B, 'bx dg') + L(D, B, 'ed c1')
    + dot([0, 0], 'O', 4, 18) + dot(A, 'A') + dot(B, 'B', -4, -10) + dot(D, 'D', -6, 18)
    + '<text class="hl" x="' + f1(X(D[0]) + 36) + '" y="' + f1(Y(0) - 6) + '">' + f1(theta / 3) + '°</text><text class="hl" x="' + f1(X(0) + 26) + '" y="' + f1(Y(0) - 8) + '">' + theta + '°</text>';
  return fig('0 0 340 260', theta + '도를 눈금 자로 3등분하는 그림', body, '자에 길이 1(반지름)을 표시해 두고, 한쪽 끝 D는 지름의 연장선 위, 다른 표시 B는 원 위에 오도록 A를 지나게 밀어 맞춥니다. 그러면 ∠ODA = ' + f1(theta / 3) + '°입니다.');
}

// ---- 피타고라스 두 색: 수 판 ----
function pythBoard(N, colors, involved, bad) {
  const shown = Math.min(N, 400), cols = 20, cs = 25, hot = new Set(bad.flat());
  let body = '';
  for (let v = 1; v <= shown; v++) {
    const i = v - 1, x = 4 + (i % cols) * cs, y = 4 + Math.floor(i / cols) * cs, inv = involved.has(v);
    body += '<rect class="rg ' + (inv ? 'k' + colors[v] : 'none') + (hot.has(v) ? ' hot' : '') + '" data-v="' + v + '" x="' + x + '" y="' + y + '" width="' + (cs - 2) + '" height="' + (cs - 2) + '" rx="3"/><text class="tk sm" x="' + (x + 11.5) + '" y="' + (y + 16) + '" text-anchor="middle">' + v + '</text>';
  }
  return fig('0 0 ' + (cols * cs + 8) + ' ' + (Math.ceil(shown / cols) * cs + 8), '1부터 ' + shown + '까지 두 색으로 칠한 수 판', body, '청록·주황이 두 색입니다. 옅은 칸은 어떤 세 수에도 들어가지 않는 수입니다. 붉은 테두리는 한 색 세 수에 든 수입니다. 칸을 누르면 색이 바뀝니다.' + (N > 400 ? ' 판에는 400까지만 보입니다.' : ''), ' map-pad');
}

// ---- 거듭제곱 합 ----
const MODES = {'5-4': [5, 4, '다섯제곱 4개'], '4-3': [4, 3, '네제곱 3개'], '3-3': [3, 3, '세제곱 3개']};
let fifthPairs = null;
const fifthHit = e => {
  if (!fifthPairs) { fifthPairs = new Map(); for (let a = 1; a <= 200; a++) for (let b = a; b <= 200; b++) { const s = a ** 5 + b ** 5; if (!fifthPairs.has(s)) fifthPairs.set(s, []); fifthPairs.get(s).push([a, b]); } }
  for (let c = 1; c < e; c++) for (let d = c; d < e; d++) { const r = e ** 5 - c ** 5 - d ** 5; if (r < 2) break; for (const [a, b] of fifthPairs.get(r) || []) if (b <= c) return [a, b, c, d]; }
  return null;
};

// ---- 리우빌·뫼비우스 합 (같은 범위는 다시 쓰기) ----
let lmCache = null;
const lmUpTo = N => (lmCache && lmCache.N >= N) ? lmCache : (lmCache = {N, ...liouvilleMobius(N)});
function cumulative(arr, N, pickWorst) {
  const pts = [], size = Math.max(1, Math.ceil(N / 300)); let s = 0, best = null;
  for (let n = 1; n <= N; n++) { s += arr[n]; if (!best || pickWorst(s, n, best)) best = [n, s]; if (n % size === 0 || n === N) { pts.push(best); best = null; } }
  return {pts, total: s};
}

// ---- 외판원: 도시 그림 ----
function tourView(pts, order, aria, cap, pad = false) {
  const X = x => 14 + x * 4.4, Y = y => 14 + y * 4.4;
  const path = order ? '<path class="tour" d="M' + order.map(i => f1(X(pts[i][0])) + ' ' + f1(Y(pts[i][1]))).join('L') + (order.length === pts.length ? 'Z' : '') + '"/>' : '';
  const body = path + pts.map(([x, y], i) => '<circle class="pt ' + (i === 0 ? 'alt' : 'main') + '" r="' + (pad ? 9 : 5) + '" cx="' + f1(X(x)) + '" cy="' + f1(Y(y)) + '" data-c="' + i + '" data-tip="도시 ' + (i + 1) + (i === 0 ? ' (출발)' : '') + '"/>').join('');
  return fig('0 0 468 292', aria, body, cap, pad ? ' pick-pad' : '');
}
const routes = n => { let f = 1n; for (let i = 2n; i < BigInt(n); i++) f *= i; return n < 3 ? 1n : f / 2n; };

// ---- 콜라츠 사촌 ----
const ruleName = (a, b) => '홀수면 ' + a + 'n ' + (b < 0 ? '− ' + -b : '+ ' + b);
const endName = o => o.end === 'one' ? '1에 도착' : o.end === 'cycle' ? '고리 (가장 작은 수 ' + o.low + ')' : o.end === 'big' ? '10¹⁴을 넘어 계속 커짐' : '1000단계 안에 끝나지 않음';

export default {
  bertrand: {
    title: 'n과 2n 사이에는 늘 소수가 있을까?',
    rule: '자연수 n을 고르고, n보다 크고 2n보다 작은 소수를 모두 찾습니다. n을 아주 크게 해도 소수가 하나는 있을까요?',
    prompt: 'n과 2n 사이 소수의 개수는 n이 커질수록 어떻게 변할까요? 더 좁은 구간 n과 n + 10 사이에도 늘 소수가 있을까요?',
    guide: '<p>1845년 베르트랑이 300만까지 확인하고 예상했고, 1852년 체비쇼프가 증명했습니다. 1932년에는 19살의 에르되시가 훨씬 쉬운 증명을 찾았습니다.</p><p>n과 2n 사이의 소수는 대략 n ÷ ln n개로 점점 많아집니다. 하지만 n² 과 (n+1)² 사이에도 늘 소수가 있다는 르장드르 추측은 아직 증명되지 않았습니다.</p>',
    source: wiki('Bertrand%27s_postulate'),
    params: {
      inputs: [{name: 'n', label: 'n', min: 1, max: 1000000, initial: 50}],
      button: '찾기',
      compute: ({n}) => {
        const c = compositeTable(2 * n + 1), pi = new Int32Array(2 * n + 2); for (let v = 2; v <= 2 * n + 1; v++) pi[v] = pi[v - 1] + (c[v] ? 0 : 1);
        const list = []; for (let v = n + 1; v < 2 * n && list.length < 60; v++) if (!c[v]) list.push(v);
        const curve = [], step = Math.max(1, Math.ceil(n / 200)); for (let m = 1; m <= n; m += step) curve.push([m, pi[2 * m - 1] - pi[m]]);
        return {count: n < 2 ? (n === 1 ? 0 : 0) : pi[2 * n - 1] - pi[n], list, curve};
      },
      render({count, list, curve}, {n}) {
        const ref = curve.filter(([m]) => m > 2).map(([m]) => [m, m / Math.log(m)]);
        return {metric: n === 1 ? 'n = 1: 1과 2 사이에는 자연수가 없습니다 (그래서 n ≥ 2부터 봅니다)' : n + '과 ' + 2 * n + ' 사이 소수 ' + count + '개 · 가장 작은 것 ' + list[0],
          html: (n >= 2 && n <= 200 ? segmentDots(n, 2 * n, list, {caption: n + '과 ' + 2 * n + ' 사이의 소수입니다.'}) : n >= 2 ? '<p class="sequence">' + list.join(', ') + (count > list.length ? ' …' : '') + '</p>' : '')
            + axisChart({series: [{points: curve, label: 'm과 2m 사이 소수 개수', dots: false}, ...(ref.length ? [{points: ref, label: 'm ÷ ln m', alt: true, dots: false}] : [])], xLabel: 'm', yLabel: '소수 개수', aria: 'm과 2m 사이 소수 개수'})};
      },
      note: ({count, list}, {n}) => ['n = ' + n, count + '개' + (list[0] ? ', 첫 소수 ' + list[0] : '')],
      challenge: {claim: 'n과 n + 10 사이에도 늘 소수가 있을 것이다.', boundary: 2000, min: 1, step: 1, initial: 50, hint: 'n = 1부터 n+1, …, n+10 가운데 소수가 있는지 확인합니다.',
        evaluate: n => { for (let v = n + 1; v <= n + 10; v++) if (isPrime(v)) return null; return n + 1 + '부터 ' + (n + 10) + '까지 10개가 모두 합성수입니다.'; }}
    }
  },

  konigsberg: {
    title: '모든 다리를 한 번씩만 건너 산책할 수 있을까?',
    rule: '1736년 쾨니히스베르크에는 강과 섬을 잇는 다리 7개가 있었습니다. 모든 다리를 꼭 한 번씩 건너는 산책길이 있는지, 땅을 점으로 다리를 선으로 바꿔 살펴봅니다.',
    prompt: '다리를 하나 없애거나 새로 놓으면 산책길이 생길까요? 각 땅에 닿은 다리 수가 무엇을 알려 줄까요?',
    guide: '<p>오일러는 땅의 모양은 버리고 “어느 땅에 다리가 몇 개 닿는가”만 보면 된다는 것을 알아냈습니다. 다리 수가 홀수인 땅이 0곳이나 2곳일 때만 한 번에 건널 수 있습니다.</p><p>이 생각에서 점과 선으로 관계를 나타내는 그래프 이론이 시작되었습니다. 지하철 노선도, 택배 경로, 인터넷 연결도 모두 그래프로 다룹니다.</p>',
    source: wiki('Seven_Bridges_of_K%C3%B6nigsberg'),
    params: {
      inputs: [{name: 'g', label: '그림', kind: 'select', options: [['koenigsberg', '쾨니히스베르크의 다리'], ['house', '봉투 모양 집 (한붓그리기)'], ['star', '별과 오각형']], initial: 'koenigsberg'}],
      live: true,
      compute: ({g}) => { const G = GRAPHS[g], on = G.edges.map(e => e[2] === 1), act = G.edges.filter(e => e[2] === 1); return {G, on, res: eulerPath(G.names.length, act)}; },
      render({G, on, res}) {
        return {metric: '땅 ' + G.names.length + '곳 · 다리 ' + on.filter(Boolean).length + '개 · 다리 수가 홀수인 땅 ' + res.odd.length + '곳',
          html: '<div class="br-box">' + bridgeView(G, on) + '</div>' + (G === GRAPHS.koenigsberg ? '<p class="muted">점선 두 개는 새로 놓아 볼 수 있는 다리 자리입니다.</p>' : ''),
          bind(host) { const box = host.querySelector('.br-box'), cur = on.slice(); box.addEventListener('click', e => { const t = e.target.closest('[data-e]'); if (!t) return; const i = Number(t.dataset.e); cur[i] = !cur[i]; box.innerHTML = bridgeView(G, cur); }); }};
      },
      note: ({res}, {g}) => [G_NAME[g], '홀수인 땅 ' + res.odd.length + '곳 → ' + (res.path ? '건널 수 있음' : '건널 수 없음')]
    }
  },

  trisection: {
    title: '자와 컴퍼스만으로 각을 똑같이 셋으로 나눌 수 있을까?',
    rule: '눈금 없는 자와 컴퍼스로는 각을 둘로 나누기는 쉽지만, 셋으로 나누는 방법은 2000년 넘게 찾지 못했습니다. 반으로 나누기를 거듭해 3등분에 다가가 보고, 눈금 있는 자를 쓰는 아르키메데스의 방법과 비교합니다.',
    prompt: '반으로 나누기를 몇 번 하면 3등분과의 차이가 0.01°보다 작아질까요? 그래도 정확히 같아질 수는 있을까요?',
    guide: '<p>1837년 방첼은 60° 같은 각은 자와 컴퍼스로 3등분할 수 없음을 증명했습니다. 20°를 그리려면 8x³ − 6x − 1 = 0의 해가 필요한데, 이 해는 더하기·빼기·곱하기·나누기·제곱근만으로는 만들 수 없기 때문입니다.</p><p>같은 이유로 정육면체 부피 두 배로 늘리기도 불가능하고, 원과 넓이가 같은 정사각형 그리기(원적 문제)는 1882년 린데만이 π가 초월수임을 보여 불가능해졌습니다. 아래 표의 정다각형 작도 규칙은 가우스가 19살에 정17각형을 그리며 찾았습니다.</p>',
    source: wiki('Angle_trisection'),
    params: {
      inputs: [{name: 'theta', label: '각 θ (도)', min: 10, max: 170, initial: 60}, {name: 'k', label: '반으로 나누기 횟수', min: 1, max: 12, initial: 4}],
      button: '그려 보기',
      compute: ({theta, k}) => { const rows = []; let sum = 0; for (let i = 1; i <= 12; i++) { sum += theta / 4 ** i; rows.push([i, sum, theta / 3 - sum]); } return {rows, approx: rows[k - 1][1], err: rows[k - 1][2]}; },
      render({rows, approx, err}, {theta, k}) {
        const cells = Array.from({length: 98}, (_, i) => { const n = i + 3, ok = constructibleNgon(n); return '<rect class="cl c-' + (ok ? 'p' : 'n') + '" x="' + (4 + (i % 14) * 36) + '" y="' + (4 + Math.floor(i / 14) * 30) + '" width="34" height="28" rx="3" data-tip="정' + n + '각형: ' + (ok ? '작도 가능' : '작도 불가능') + '"/><text class="tk sm" x="' + (21 + (i % 14) * 36) + '" y="' + (22 + Math.floor(i / 14) * 30) + '" text-anchor="middle">' + n + '</text>'; }).join('');
        return {metric: angleText(theta) + ' → 3등분 ' + f2(theta / 3) + '° · 반으로 나누기 ' + k + '번 어림 ' + approx.toFixed(4) + '° (차이 ' + err.toPrecision(3) + '°)',
          html: neusisView(theta)
            + '<h3>반으로 나누기로 다가가기</h3><p>θ/4 + θ/16 + θ/64 + … 처럼 “반의 반”을 계속 더하면 θ/3에 다가갑니다. 한 번 더할 때마다 차이가 4분의 1로 줄지만 0이 되지는 않습니다.</p>'
            + axisChart({series: [{points: rows.map(([i, , e]) => [i, e]), label: '3등분과의 차이(°)'}], xLabel: '나눈 횟수', yLabel: '차이(°)', log: false, aria: '반으로 나누기 횟수에 따른 차이'})
            + '<h3>자와 컴퍼스로 그릴 수 있는 정다각형 (3~100)</h3>' + fig('0 0 512 214', '작도 가능한 정다각형 표', cells, '주황 칸이 작도 가능합니다. 2의 거듭제곱과 서로 다른 페르마 소수(3, 5, 17, 257, 65537)를 곱한 수만 됩니다. 정9각형이 안 되는 것은 40°를 3등분할 수 없다는 뜻이기도 합니다.')};
      },
      note: ({err}, {theta, k}) => ['θ = ' + theta + '°, ' + k + '번', '차이 ' + err.toPrecision(3) + '°']
    }
  },

  'pythagorean-coloring': {
    title: '피타고라스 세 수가 한 색이 되지 않게 두 색으로 칠할 수 있을까?',
    rule: '1부터 N까지의 수를 청록과 주황 두 색으로 칠합니다. 3² + 4² = 5²처럼 a² + b² = c²인 세 수가 모두 같은 색이 되면 안 됩니다. 컴퓨터가 찾은 칠하기를 보고, 직접 바꿔 봅니다.',
    prompt: 'N을 키우면 칠하기가 점점 어려워질까요? 어디까지 칠할 수 있을까요?',
    guide: '<p>로널드 그레이엄은 이 문제에 100달러 상금을 걸었습니다. 2016년 횔레·쿨만·마렉은 7824까지는 칠할 수 있지만 7825부터는 어떻게 칠해도 한 색 세 수가 생긴다는 것을 컴퓨터로 증명했습니다.</p><p>그 증명 기록은 200테라바이트로, 당시 가장 긴 수학 증명이었습니다. 컴퓨터가 낸 “아니다”를 어떻게 믿을 수 있는지도 함께 생각해 볼 문제입니다.</p>',
    source: wiki('Boolean_Pythagorean_triples_problem'),
    params: {
      inputs: [{name: 'N', label: '어디까지 칠할까 (N)', min: 10, max: 3000, initial: 300}, {name: 'seed', label: '무작위 번호', min: 0, max: 9999, initial: 2026}],
      button: '칠하기',
      compute: ({N}, random) => pythColoring(N, random),
      render({triples, colors, bad, flips}, {N}) {
        const involved = new Set(triples.flat());
        return {metric: 'N = ' + N + ': 세 수 ' + triples.length + '묶음 · 한 색 세 수 ' + bad.length + '개' + (bad.length ? '' : ' (성공!)'),
          html: '<p class="muted">컴퓨터가 색을 ' + flips + '번 바꿔 가며 찾았습니다.</p><div class="py-box">' + pythBoard(N, colors, involved, bad) + '<p class="metric">' + (bad.length ? '한 색 세 수 ' + bad.length + '개' : '한 색 세 수가 없습니다.') + '</p></div>'
            + '<details><summary>세 수 목록 (처음 40개)</summary>' + pillList(triples.slice(0, 40).map(([a, b, c]) => a + '² + ' + b + '² = ' + c + '²')) + '</details>'
            + '<p>세 수 묶음 수: 100까지 52 · 1000까지 881 · 3000까지 3172 · 7825까지 9472</p>',
          bind(host) {
            const box = host.querySelector('.py-box'), col = colors.slice();
            box.addEventListener('click', e => { const t = e.target.closest('[data-v]'); if (!t) return; const v = Number(t.dataset.v); if (!involved.has(v)) return; col[v] ^= 1; const b = triples.filter(([x, y, z]) => col[x] === col[y] && col[y] === col[z]); box.innerHTML = pythBoard(N, col, involved, b) + '<p class="metric">' + (b.length ? '한 색 세 수 ' + b.length + '개: ' + b.slice(0, 4).map(([x, y, z]) => x + '·' + y + '·' + z).join(', ') + (b.length > 4 ? ' …' : '') : '한 색 세 수가 없습니다.') + '</p>'; });
          }};
      },
      note: ({triples, bad}, {N, seed}) => ['N = ' + N + ' · 번호 ' + seed, '세 수 ' + triples.length + ' / 한 색 ' + bad.length]
    }
  },

  'euler-powers': {
    title: '다섯제곱수를 만들려면 다섯제곱수가 다섯 개 필요할까?',
    rule: '3² + 4² = 5²처럼 제곱수 2개로 제곱수를, 3³ + 4³ + 5³ = 6³처럼 세제곱수 3개로 세제곱수를 만들 수 있습니다. 오일러는 n제곱수를 만들려면 n제곱수가 n개 이상 필요하다고 예상했습니다. 더 적은 개수로 되는지 찾아봅니다.',
    prompt: '다섯제곱수 4개의 합이 다섯제곱수가 될 수 있을까요? 네제곱수 3개는 어떨까요?',
    guide: '<p>1769년 오일러의 예상은 200년 가까이 버텼습니다. 1966년 랜더와 파킨은 컴퓨터로 27⁵ + 84⁵ + 110⁵ + 133⁵ = 144⁵를 찾아 두 쪽짜리 논문으로 반증했습니다.</p><p>네제곱수 3개짜리 반례는 1986년 엘키스가 타원곡선을 이용해 찾았는데, 수가 수백만 단위라 이 실험 범위로는 닿지 않습니다. 아래 “확인하기”에서 직접 계산해 보세요.</p>',
    source: wiki('Euler%27s_sum_of_powers_conjecture'),
    params: {
      inputs: [{name: 'mode', label: '찾을 식', kind: 'select', options: [['5-4', '다섯제곱 4개의 합 = 다섯제곱'], ['4-3', '네제곱 3개의 합 = 네제곱'], ['3-3', '세제곱 3개의 합 = 세제곱']], initial: '5-4'}, {name: 'N', label: '가장 큰 수의 한계', min: 10, max: 150, initial: 150}],
      button: '찾기',
      compute: ({mode, N}) => { const [p, k] = MODES[mode]; return {list: powerSums(p, k, N), p}; },
      render({list, p}, {mode, N}) {
        const eq = t => t.slice(0, -1).map(v => v + sup(p)).join(' + ') + ' = ' + t.at(-1) + sup(p);
        const prim = list.filter(t => { let g = 0; const gcd = (a, b) => b ? gcd(b, a % b) : a; for (const v of t) g = gcd(g, v); return g === 1; });
        const first = list[0], check = first ? first.slice(0, -1).reduce((s, v) => s + BigInt(v) ** BigInt(p), 0n) : 0n;
        return {metric: N + '까지 ' + MODES[mode][2] + '의 합이 되는 식 ' + list.length + '개' + (list.length ? ' (공약수 없는 것 ' + prim.length + '개)' : ''),
          html: list.length ? pillList(prim.slice(0, 30).map(eq)) + (first ? '<p>확인: 왼쪽 = ' + check + ', 오른쪽 = ' + BigInt(first.at(-1)) ** BigInt(p) + '</p>' : '') + (mode === '5-4' ? '<p class="muted">오일러의 예상(다섯 개 필요)이 틀렸습니다!</p>' : '')
            : '<p>이 범위에는 없습니다.' + (mode === '5-4' ? ' 한계를 144 이상으로 올려 보세요.' : mode === '4-3' ? ' 가장 작은 예는 95800, 217519, 414560, 422481입니다(1988년 프라이).' : '') + '</p>'};
      },
      note: ({list}, {mode, N}) => [MODES[mode][2] + ' · 한계 ' + N, '식 ' + list.length + '개'],
      extras: [{summary: '네제곱수 3개짜리 반례 확인하기', render: () => {
        const sum = a => a.reduce((s, v) => s + BigInt(v) ** 4n, 0n), A = [95800, 217519, 414560], B = [2682440, 15365639, 18796760];
        return '<p>프라이(1988): 95800⁴ + 217519⁴ + 414560⁴ = ' + sum(A) + '<br>422481⁴ = ' + 422481n ** 4n + ' → ' + (sum(A) === 422481n ** 4n ? '같습니다' : '다릅니다') + '</p>'
          + '<p>엘키스(1986): 2682440⁴ + 15365639⁴ + 18796760⁴ = 20615673⁴ → ' + (sum(B) === 20615673n ** 4n ? '같습니다' : '다릅니다') + '</p>';
      }}],
      challenge: {claim: '다섯제곱수 4개를 더해서는 다섯제곱수를 만들 수 없을 것이다.', boundary: 200, min: 2, step: 1, initial: 100, hint: '오른쪽 수 e를 2부터 늘리며 e⁵가 더 작은 다섯제곱수 4개의 합인지 확인합니다.',
        evaluate: e => { const h = fifthHit(e); return h ? h.map(v => v + '⁵').join(' + ') + ' = ' + e + '⁵입니다.' : null; }}
    }
  },

  polya: {
    title: '소인수가 홀수 개인 수가 늘 절반 이상일까?',
    rule: '12 = 2 × 2 × 3처럼 소인수를 겹치는 것까지 셉니다. 소인수가 홀수 개면 −1, 짝수 개면 +1을 주고(리우빌 함수), x까지 더한 값 L(x)를 그립니다. L(x) ≤ 0이면 홀수 개인 수가 절반 이상이라는 뜻입니다.',
    prompt: 'L(x)는 0보다 커지는 일이 있을까요? 범위를 300만까지 늘려 보세요.',
    guide: '<p>1919년 폴리아는 x ≥ 2이면 언제나 L(x) ≤ 0이라고 예상했습니다. 컴퓨터가 없던 시절 꽤 큰 수까지 확인되었습니다.</p><p>1958년 하젤그로브가 반례가 있음을 증명했고, 1980년 다나카가 가장 작은 반례 906,150,257을 찾았습니다. 9억까지 참이던 예상이 틀린 것입니다. 이 실험 범위로는 반례에 닿지 않습니다.</p>',
    source: wiki('P%C3%B3lya_conjecture'),
    params: {
      inputs: [{name: 'N', label: 'x의 범위', min: 10, max: 3000000, initial: 100000}],
      button: '그리기',
      compute: ({N}) => { const {lam} = lmUpTo(N); const {pts, total} = cumulative(lam, N, (s, n, b) => s > b[1]); let max = -Infinity, at = 2, s = 0; for (let n = 1; n <= N; n++) { s += lam[n]; if (n >= 2 && s > max) { max = s; at = n; } } return {pts, total, max, at, first: Array.from({length: 16}, (_, i) => [i + 2, lam[i + 2]])}; },
      render({pts, total, max, at, first}, {N}) {
        return {metric: 'L(' + N + ') = ' + total + ' · 2 ≤ x ≤ ' + N + '에서 가장 큰 값 ' + max + ' (x = ' + at + ')',
          html: axisChart({series: [{points: pts, label: 'L(x) (구간마다 가장 높은 값)', dots: false}], xLabel: 'x', yLabel: 'L(x)', hline: {y: 0, label: '0선'}, aria: '리우빌 함수의 합'})
            + '<p>' + (max <= 0 ? '이 범위에서는 L(x)가 한 번도 0을 넘지 않았습니다.' : 'L(x)가 0을 넘었습니다!') + '</p>'
            + pillList(first.map(([n, l]) => n + ' = ' + factorText(n).join('×') + ' → ' + (l < 0 ? '−1' : '+1')))};
      },
      note: ({total, max}, {N}) => ['x ≤ ' + N, 'L = ' + total + ', 최댓값 ' + max]
    }
  },

  mertens: {
    title: '뫼비우스 함수의 합은 늘 √x 안에 머물까?',
    rule: '제곱수로 나누어떨어지는 수는 0, 서로 다른 소인수가 짝수 개면 +1, 홀수 개면 −1을 줍니다(뫼비우스 함수). x까지 더한 값 M(x)가 ±√x 사이에 머무는지 봅니다.',
    prompt: 'M(x)는 √x에 얼마나 가까이 갈까요? 범위를 늘리면 비율 |M(x)| ÷ √x는 어떻게 될까요?',
    guide: '<p>1897년 메르텐스는 언제나 |M(x)| < √x라고 예상했습니다. 이것이 참이면 리만 가설도 참이 되기 때문에 많은 관심을 받았습니다.</p><p>1985년 오들리즈코와 테 릴레가 반례가 있음을 증명했습니다. 그런데 반례가 어디 있는지는 아직 모릅니다. 10¹⁶보다는 크고 아주아주 큰 어떤 수보다는 작다는 것만 알려져 있습니다.</p>',
    source: wiki('Mertens_conjecture'),
    params: {
      inputs: [{name: 'N', label: 'x의 범위', min: 10, max: 3000000, initial: 10000}],
      button: '그리기',
      compute: ({N}) => { const {mu} = lmUpTo(N); const {pts, total} = cumulative(mu, N, (s, n, b) => Math.abs(s) > Math.abs(b[1])); let best = 0, at = 1, s = 0; for (let n = 1; n <= N; n++) { s += mu[n]; const r = Math.abs(s) / Math.sqrt(n); if (n >= Math.min(100, N) && r > best) { best = r; at = n; } } return {pts, total, best, at}; },
      render({pts, total, best, at}, {N}) {
        const root = pts.map(([x]) => [x, Math.sqrt(x)]);
        return {metric: 'M(' + N + ') = ' + total + ' · |M(x)| ÷ √x의 최댓값' + (N >= 100 ? '(x ≥ 100) ' : ' ') + best.toFixed(3) + ' (x = ' + at + ')',
          html: axisChart({series: [{points: pts, label: 'M(x)', dots: false}, {points: root, label: '±√x', alt: true, dots: false}, {points: root.map(([x, y]) => [x, -y]), label: '', alt: true, dots: false}], xLabel: 'x', yLabel: 'M(x)', aria: '메르텐스 함수와 제곱근'})
            + '<p>' + (best < 1 ? '이 범위에서는 M(x)가 늘 ±√x 사이에 있습니다. 가장 가까이 간 곳도 √x의 ' + (best * 100).toFixed(0) + '%입니다.' : '√x를 넘었습니다!') + '</p>'};
      },
      note: ({total, best}, {N}) => ['x ≤ ' + N, 'M = ' + total + ', 최대 비율 ' + best.toFixed(3)]
    }
  },

  tsp: {
    title: '모든 도시를 한 번씩 들르는 가장 짧은 길은?',
    rule: '외판원이 출발 도시(주황)에서 모든 도시를 한 번씩 들르고 돌아옵니다. 도시가 적으면 컴퓨터가 모든 경우를 따져 가장 짧은 길을 찾고, 많으면 빠른 어림 방법을 씁니다. 직접 길을 만들어 겨뤄 보세요.',
    prompt: '도시가 하나 늘면 가능한 길의 수는 얼마나 늘까요? 가까운 도시부터 가는 방법은 가장 짧은 길과 얼마나 차이 날까요?',
    guide: '<p>도시 n곳을 도는 길은 (n−1)! ÷ 2가지라 도시가 20곳만 되어도 6경 가지가 넘습니다. 모든 경우를 따지지 않고 언제나 빨리 가장 짧은 길을 찾는 방법이 있는지는 아무도 모릅니다.</p><p>이것은 “P 대 NP” 문제와 이어져 있습니다. 답을 확인하기 쉬운 문제는 답을 찾기도 쉬운가를 묻는 밀레니엄 문제로, 상금 100만 달러가 걸려 있습니다.</p>',
    source: wiki('Travelling_salesman_problem'),
    params: {
      inputs: [{name: 'N', label: '도시 수', min: 4, max: 60, initial: 8}, {name: 'seed', label: '무작위 번호', min: 0, max: 9999, initial: 2026}],
      button: '도시 놓기',
      compute: ({N}, random) => {
        const pts = Array.from({length: N}, () => [Math.round(random() * 100), Math.round(random() * 60)]);
        const near = nearestTour(pts), better = twoOpt(pts, near), exact = N <= 12 ? heldKarp(pts) : null;
        return {pts, near, better, exact};
      },
      render({pts, near, better, exact}, {N}) {
        const best = exact || better, L = o => f1(tourLength(pts, o));
        return {metric: '도시 ' + N + '곳 · 가능한 길 ' + routes(N).toLocaleString('ko-KR') + '가지 · ' + (exact ? '가장 짧은 길 ' : '어림 최선 ') + L(best),
          html: tourView(pts, best, '가장 짧은 길', (exact ? '모든 경우를 따진 가장 짧은 길' : '도시가 12곳보다 많아 어림 방법(가까운 곳부터 + 엇갈린 길 풀기)으로 찾은 길') + ': 길이 ' + L(best))
            + '<p>가까운 도시부터 가기: ' + L(near) + ' · 엇갈린 길 풀기 후: ' + L(better) + (exact ? ' · 가장 짧은 길: ' + L(exact) : '') + '</p>'
            + '<h3>직접 길 만들기</h3><p class="muted">주황 도시에서 시작해 도시를 차례로 누르세요. 모두 누르면 출발 도시로 돌아와 길이를 잽니다.</p><div class="ts-box">' + tourView(pts, [0], '직접 만드는 길', '', true) + '</div><p class="ts-out metric" aria-live="polite"></p><p><button type="button" class="ts-reset">처음부터</button></p>',
          bind(host) {
            const box = host.querySelector('.ts-box'), out = host.querySelector('.ts-out'); let mine = [0];
            const draw = () => { box.innerHTML = tourView(pts, mine, '직접 만드는 길', '', true); };
            box.addEventListener('click', e => { const c = e.target.closest('[data-c]'); if (!c) return; const i = Number(c.dataset.c); if (mine.includes(i) || mine.length === pts.length) return; mine.push(i); draw(); if (mine.length === pts.length) { const my = tourLength(pts, mine), b = tourLength(pts, best); out.textContent = '내 길 ' + f1(my) + ' · ' + (exact ? '가장 짧은 길 ' : '컴퓨터 어림 ') + f1(b) + (my <= b + 1e-6 ? ' → 같거나 더 짧습니다!' : ' → ' + f1((my / b - 1) * 100) + '% 더 깁니다'); } else out.textContent = mine.length + '/' + pts.length + '곳 방문'; });
            host.querySelector('.ts-reset').addEventListener('click', () => { mine = [0]; out.textContent = ''; draw(); });
          }};
      },
      note: ({pts, near, better, exact}, {N}) => ['도시 ' + N + '곳', '가까운 곳부터 ' + f1(tourLength(pts, near)) + ' / ' + (exact ? '최단 ' + f1(tourLength(pts, exact)) : '어림 ' + f1(tourLength(pts, better)))]
    }
  },

  'collatz-cousins': {
    title: '콜라츠 규칙을 조금 바꾸면 어떻게 될까?',
    rule: '짝수는 2로 나누는 것은 그대로 두고, 홀수일 때 3n + 1 대신 3n − 1, 5n + 1, 7n + 1을 해 봅니다. 수가 1에 닿는지, 고리를 도는지, 끝없이 커지는지 봅니다.',
    prompt: '3n − 1 규칙에서는 어떤 고리들이 나올까요? 5n + 1 규칙에서 7은 어떻게 될까요?',
    guide: '<p>3n − 1 규칙에는 1, 5, 17에서 시작하는 고리 세 개가 있고, 3n + 1 규칙(원래 콜라츠)에는 1→4→2→1 고리 하나만 알려져 있습니다. 5n + 1 규칙에서는 7처럼 한없이 커지는 것처럼 보이는 수도 있습니다.</p><p>콘웨이는 1972년 이런 규칙을 조금 일반화하면 어떤 컴퓨터 프로그램이든 흉내 낼 수 있어서, 결과를 미리 판정하는 일반적인 방법이 없다는 것을 보였습니다. 원래 콜라츠 추측이 어려운 이유를 짐작하게 해 줍니다.</p>',
    source: wiki('Collatz_conjecture'),
    params: {
      inputs: [{name: 'rule', label: '홀수일 때 규칙', kind: 'select', options: [['3,-1', '3n − 1'], ['5,1', '5n + 1'], ['3,1', '3n + 1 (원래 콜라츠)'], ['7,1', '7n + 1']], initial: '3,-1'}, {name: 'n', label: '출발 수', min: 1, max: 9999, initial: 7}, {name: 'M', label: '나눠 볼 범위', min: 10, max: 3000, initial: 500}],
      button: '따라가기',
      compute: ({rule, n, M}) => {
        const [a, b] = String(rule).split(',').map(Number), o = cousinOrbit(a, b, n), kinds = new Map();
        for (let s = 1; s <= M; s++) { const r = cousinOrbit(a, b, s); const key = endName(r); if (!kinds.has(key)) kinds.set(key, {count: 0, first: s, cycle: r.cycle}); kinds.get(key).count++; }
        return {a, b, o, kinds};
      },
      render({a, b, o, kinds}, {n, M}) {
        return {metric: '출발 ' + n + ' (' + ruleName(a, b) + '): ' + endName(o) + ' · ' + (o.values.length - 1) + '단계',
          html: axisChart({series: [{points: o.values.map((v, i) => [i, Math.max(1, v)]), label: '출발 ' + n, updown: o.values.length < 200}], xLabel: '단계', yLabel: '값', log: true, aria: '수의 변화'})
            + (o.cycle ? '<p>고리: <span class="sequence">' + o.cycle.join(' → ') + ' → ' + o.cycle[0] + '</span></p>' : '')
            + '<h3>1부터 ' + M + '까지 출발하면</h3><table class="tri"><tr><th>끝나는 모습</th><th>출발 수 개수</th><th>처음 나온 출발 수</th></tr>' + [...kinds].map(([k, v]) => '<tr><td class="lt">' + k + '</td><td>' + v.count + '</td><td>' + v.first + '</td></tr>').join('') + '</table>'
            + '<p class="muted">값이 10¹⁴을 넘으면 계산을 멈춥니다. 멈췄다고 해서 정말 끝없이 커진다는 증명은 아닙니다.</p>'};
      },
      note: ({a, b, o, kinds}, {n}) => [ruleName(a, b) + ' · 출발 ' + n, endName(o) + ' / 종류 ' + kinds.size]
    }
  },

  'euclid-primes': {
    title: '소수가 끝없이 많다는 것을 어떻게 알까?',
    rule: '유클리드의 증명을 따라 해 봅니다. 처음 k개 소수를 모두 곱하고 1을 더합니다. 이 수는 목록의 어떤 소수로도 나누어떨어지지 않으므로, 그 소인수는 목록에 없는 새 소수입니다.',
    prompt: '곱하고 1을 더한 수는 늘 소수일까요? 소수가 아니라면 그 소인수는 어떤 수일까요?',
    guide: '<p>기원전 300년쯤 유클리드의 『원론』 9권 명제 20에 실린 증명입니다. “소수가 유한 개라면 모두 곱하고 1을 더한 수에 새 소인수가 있어 모순”이라는 짧은 논리로, 지금도 가장 아름다운 증명으로 꼽힙니다.</p><p>2·3·5·7·11·13 + 1 = 30031 = 59 × 509처럼 이 수가 소수가 아닐 때도 있습니다. 증명에 필요한 것은 “목록에 없는 소인수가 있다”는 사실뿐입니다. 이런 꼴의 소수가 끝없이 많은지는 아직 모릅니다.</p>',
    source: wiki('Euclid%27s_theorem'),
    params: {
      inputs: [{name: 'k', label: '처음 몇 개의 소수를 곱할까', min: 1, max: 30, initial: 6}],
      button: '곱하고 1 더하기',
      compute: ({k}) => { const ps = primesUpTo(200).slice(0, k); return {ps, rows: ps.map((p, i) => { const P = primorial(i + 1) + 1n, f = smallestFactor(P); return {p, P, f}; })}; },
      render({ps, rows}, {k}) {
        const last = rows.at(-1), fText = r => r.f == null ? '20만 이하 인수 없는 합성수' : r.f === r.P ? '그 자체가 소수' : '가장 작은 소인수 ' + r.f;
        return {metric: ps.join('·') .slice(0, 60) + (k > 12 ? '…' : '') + ' + 1 = ' + short(last.P) + ' → ' + fText(last),
          html: '<table class="tri"><tr><th>k</th><th>k번째 소수</th><th>곱 + 1</th><th>결과</th></tr>' + rows.map((r, i) => '<tr' + (r.f !== r.P ? ' class="hi"' : '') + '><td>' + (i + 1) + '</td><td>' + r.p + '</td><td class="lt">' + short(r.P) + '</td><td class="lt">' + fText(r) + '</td></tr>').join('') + '</table>'
            + '<p class="muted">굵은 줄은 곱 + 1이 소수가 아닌 경우입니다. 그래도 소인수(예: 59, 509)는 목록의 소수보다 큰 새 소수입니다.</p>'};
      },
      note: ({rows}, {k}) => ['k = ' + k, short(rows.at(-1).P) + (rows.at(-1).f === rows.at(-1).P ? ' 소수' : ' 합성수')],
      extras: [{summary: '유클리드–멀린 수열: 새 소수를 계속 만들어 내기', render: () => { const em = euclidMullin(14); return '<p>2에서 시작해, 지금까지 나온 수를 모두 곱하고 1을 더한 뒤 가장 작은 소인수를 다음 수로 삼습니다.</p><p class="sequence">' + em.join(', ') + ', …</p><p>모든 소수가 언젠가 이 수열에 나오는지는 아직 모릅니다. 15번째 수부터는 큰 수를 소인수분해해야 해서 여기서는 멈춥니다.</p>'; }}],
      challenge: {claim: '처음 k개 소수를 곱하고 1을 더하면 언제나 소수일 것이다.', boundary: 30, min: 1, step: 1, initial: 5, hint: 'k = 1부터 2+1, 2·3+1, 2·3·5+1 … 이 소수인지 확인합니다.',
        evaluate: k => { const P = primorial(k) + 1n, f = smallestFactor(P); return f === P ? null : P + ' = ' + (f ? f + ' × ' + P / f : '합성수') + '입니다.'; }}
    }
  }
};

function angleText(theta) { return 'θ = ' + theta + '°'; }
