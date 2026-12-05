// 역설 2묶음(목록 11~20번): 도박사·페니·에프론 주사위·파론도·친구·버스·생존 편향·버크슨·회귀·쿠폰.
import {coinStreaks, afterStreak, penneyProb, penneyReply, penneyGame, EFRON, diceDuel, parrondoRun, makeNetwork, friendStats,
  busTheory, busSim, busWait, ZONES, planeRaid, berksonData, regressionData, couponRun, harmonic} from '../model.mjs';
import {pct, fmtNum, esc} from '../lab-core.mjs';
import {bars} from '../common.mjs';
import {fig} from '../viz-prob.mjs';
import {axisChart} from '../viz.mjs';
import {seedInput} from './b1.mjs';

const T = (x, y, s, cls = 'tk', anchor = 'start') => '<text class="' + cls + '" x="' + x + '" y="' + y + '" text-anchor="' + anchor + '">' + esc(s) + '</text>';
const wiki = name => 'https://en.wikipedia.org/wiki/' + name;
const face = s => s.replace(/H/g, '앞').replace(/T/g, '뒤');
const PATTERNS = ['HHH', 'HHT', 'HTH', 'HTT', 'THH', 'THT', 'TTH', 'TTT'];
const f1 = x => x.toFixed(1), f2 = x => x.toFixed(2);
const share = (a, b) => b ? pct(a / b) : '—';

// 흩어진 점 그림: pts [[x,y]], cls(i) → '' | 'hi' | 'lo'
function scatter(pts, cls, {xLabel, yLabel, domain = [20, 80], diag = false, marks = [], aria}) {
  const W = 520, H = 320, L = 46, R = 506, Tp = 12, B = 284, [d0, d1] = domain;
  const X = v => L + (Math.min(d1, Math.max(d0, v)) - d0) * (R - L) / (d1 - d0), Y = v => B - (Math.min(d1, Math.max(d0, v)) - d0) * (B - Tp) / (d1 - d0);
  let body = '<path class="axis" d="M' + L + ' ' + Tp + 'V' + B + 'H' + R + '"/>' + (diag ? '<path class="hline" d="M' + X(d0) + ' ' + Y(d0) + 'L' + X(d1) + ' ' + Y(d1) + '"/>' : '');
  const order = pts.map((_, i) => i).sort((a, b) => (cls(a) ? 1 : 0) - (cls(b) ? 1 : 0));
  for (const i of order) { const c = cls(i); body += '<circle class="sp' + (c ? ' ' + c : '') + '" cx="' + X(pts[i][0]).toFixed(1) + '" cy="' + Y(pts[i][1]).toFixed(1) + '" r="' + (pts.length > 1500 ? 1.8 : 2.8) + '"/>'; }
  for (const m of marks) body += '<circle class="now" r="7" cx="' + X(m[0]).toFixed(1) + '" cy="' + Y(m[1]).toFixed(1) + '" data-tip="' + esc(m[2]) + '"/>';
  body += '<g class="tick">' + T(L - 5, Tp + 5, String(d1), '', 'end') + T(L - 5, B + 4, String(d0), '', 'end') + T(R, B + 18, String(d1), '', 'end') + T((L + R) / 2, B + 18, xLabel, '', 'middle') + T(L + 4, Tp + 12, '↑ ' + yLabel, '') + '</g>';
  return fig(W, H + 8, aria, body);
}
// 선 세 개 그림
function lines3(series, {xLabel, yLabel}) {
  const W = 520, H = 240, L = 50, R = 506, Tp = 14, B = 200, all = series.flatMap(s => s.points), xs = all.map(p => p[0]), ys = all.map(p => p[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(0, ...ys), y1 = Math.max(0, ...ys) || 1;
  const X = v => L + (v - x0) * (R - L) / (x1 - x0 || 1), Y = v => B - (v - y0) * (B - Tp) / (y1 - y0 || 1);
  let body = '<path class="axis" d="M' + L + ' ' + Tp + 'V' + B + 'H' + R + '"/><path class="axis zero" d="M' + L + ' ' + Y(0).toFixed(1) + 'H' + R + '"/>';
  series.forEach(s => { body += '<polyline class="ln ' + s.cls + '" points="' + s.points.map(p => X(p[0]).toFixed(1) + ' ' + Y(p[1]).toFixed(1)).join(' ') + '"/>'; const e = s.points.at(-1); body += '<circle class="pt ' + s.cls + '" r="4" cx="' + X(e[0]).toFixed(1) + '" cy="' + Y(e[1]).toFixed(1) + '" data-tip="' + esc(s.label + ' · 마지막 ' + f2(e[1])) + '"/>'; });
  body += '<g class="tick">' + T(L - 6, Tp + 5, f1(y1), '', 'end') + T(L - 6, B + 4, f1(y0), '', 'end') + T(L, B + 17, String(x0)) + T(R, B + 17, String(x1), '', 'end') + T((L + R) / 2, B + 17, xLabel, '', 'middle') + '</g>'
    + '<text x="' + L + '" y="' + (H - 4) + '">' + series.map(s => '<tspan class="lg ' + s.cls + '">■ ' + esc(s.label) + '</tspan>').join('  ') + '</text>';
  return fig(W, H, yLabel + ' 그래프', body, yLabel + '. 오른쪽 끝 점에 마우스를 올리면 마지막 값이 보입니다.');
}

// 동전 격자: 앞면 진하게, 직전 k번 연속 앞면 다음 칸에 테두리
function coinGrid(flips, k, cnt = 300) {
  const cols = 50, c = 10, m = Math.min(cnt, flips.length); let body = '', run = 0;
  for (let i = 0; i < m; i++) {
    const after = run >= k;
    body += '<rect class="' + (flips[i] ? 'g-win' : 'g-lose') + '" x="' + (i % cols) * c + '" y="' + Math.floor(i / cols) * c + '" width="' + (c - 1) + '" height="' + (c - 1) + '"/>'
      + (after ? '<rect class="nx" x="' + ((i % cols) * c - 0.5) + '" y="' + (Math.floor(i / cols) * c - 0.5) + '" width="' + c + '" height="' + c + '" data-tip="' + (i + 1) + '번째: 직전 ' + run + '번 연속 앞면 다음 → ' + (flips[i] ? '앞면' : '뒷면') + '"/>' : '');
    run = flips[i] ? run + 1 : 0;
  }
  return fig(cols * c, Math.ceil(m / cols) * c, '처음 ' + m + '번 던진 결과', body, '칸 하나가 한 번 던진 결과입니다(진한 칸 앞면). 붉은 테두리는 바로 앞 ' + k + '번 이상이 모두 앞면이었던 다음 칸입니다.');
}
// 에프론 주사위 4개의 순환 그림과 6×6 대결표
function diceCycle(a, b) {
  const pos = {A: [260, 30], B: [460, 130], C: [260, 230], D: [60, 130]};
  let body = '';
  [['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'A']].forEach(([x, y]) => {
    const [p, q] = [pos[x], pos[y]], mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2, on = (a === x && b === y) || (a === y && b === x);
    const sx = p[0] + (q[0] - p[0]) * .25, sy = p[1] + (q[1] - p[1]) * .25, ex = p[0] + (q[0] - p[0]) * .75, ey = p[1] + (q[1] - p[1]) * .75, ang = Math.atan2(ey - sy, ex - sx);
    const head = [ang + 2.6, ang - 2.6].map(t => (ex + 12 * Math.cos(t)).toFixed(1) + ' ' + (ey + 12 * Math.sin(t)).toFixed(1));
    body += '<path class="arw' + (on ? ' hi' : '') + '" d="M' + sx + ' ' + sy + 'L' + ex + ' ' + ey + 'M' + head[0] + 'L' + ex + ' ' + ey + 'L' + head[1] + '"/>' + T(mx + (mx > 260 ? 10 : -10), my + (my > 130 ? 18 : -8), x + '가 이김 2/3', 'muted-t', mx > 260 ? 'start' : 'end');
  });
  for (const [k, [x, y]] of Object.entries(pos)) body += '<rect class="die' + (k === a || k === b ? ' hi' : '') + '" x="' + (x - 50) + '" y="' + (y - 22) + '" width="100" height="44" rx="8"/>' + T(x, y - 3, '주사위 ' + k, 'tk st', 'middle') + T(x, y + 14, EFRON[k].join(' '), 'tk sm', 'middle');
  return fig(520, 260, '주사위 A→B→C→D→A가 차례로 이기는 고리', body, '화살표는 "이긴다"를 뜻합니다. 네 주사위가 서로 돌고 돌아, 가장 센 주사위가 없습니다.');
}
function duelGrid(x, y, a, b) {
  const c = 34, L = 60, Tp = 40; let body = T(L, 14, '상대 ' + b + ' →', 'muted-t') + T(4, Tp - 8, '나 ' + a + ' ↓', 'muted-t');
  y.forEach((v, j) => { body += T(L + j * c + c / 2, Tp - 8, String(v), 'tk', 'middle'); });
  x.forEach((u, i) => { body += T(L - 8, Tp + i * c + c / 2 + 5, String(u), 'tk', 'end'); y.forEach((v, j) => { body += '<rect class="cs' + (u > v ? ' bb' : u === v ? ' k' : '') + '" x="' + (L + j * c) + '" y="' + (Tp + i * c) + '" width="' + (c - 2) + '" height="' + (c - 2) + '"/>'; }); });
  return fig(520, Tp + 6 * c + 6, a + ' 대 ' + b + ' 36가지 결과', body, '진한 칸은 ' + a + '가 이기는 경우, 연한 칸은 비기는 경우입니다.');
}
// 친구 연결망(원 위에 놓기)
function networkFig(adj, d) {
  const n = adj.length, cx = 190, cy = 160, r = 140, P = i => [cx + r * Math.cos(2 * Math.PI * i / n - Math.PI / 2), cy + r * Math.sin(2 * Math.PI * i / n - Math.PI / 2)];
  const top = d.indexOf(Math.max(...d));
  let body = '';
  adj.forEach((a, i) => a.forEach(j => { if (j > i) { const [p, q] = [P(i), P(j)]; body += '<line class="edge' + (i === top || j === top ? ' hi' : '') + '" x1="' + p[0].toFixed(1) + '" y1="' + p[1].toFixed(1) + '" x2="' + q[0].toFixed(1) + '" y2="' + q[1].toFixed(1) + '"/>'; } }));
  d.forEach((k, i) => { const [x, y] = P(i); body += '<circle class="node' + (i === top ? ' pop' : '') + '" cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + (2 + Math.sqrt(k) * 1.4).toFixed(1) + '" data-tip="' + (i + 1) + '번 · 친구 ' + k + '명"/>'; });
  body += T(375, 60, '가장 인기 많은 사람', 'muted-t') + T(375, 82, (top + 1) + '번 · 친구 ' + d[top] + '명', 'win') + T(375, 120, '가장 적은 사람의 친구 수', 'muted-t') + T(375, 142, Math.min(...d) + '명', 'tk');
  return fig(520, 320, n + '명의 친구 연결망', body, '점 하나가 한 사람, 선이 친구 관계입니다. 점이 클수록 친구가 많습니다. 주황 점과 진한 선이 가장 인기 많은 사람과 그 친구들입니다.');
}
// 버스 시간표(처음 120분)
function busFig(buses, m) {
  const L = 20, R = 506, X = t => L + Math.min(t, 120) * (R - L) / 120;
  let body = '<path class="axis" d="M' + L + ' 70H' + R + '"/>';
  for (let i = 0; i + 1 < buses.length; i++) { const g = buses[i + 1] - buses[i]; body += '<rect class="gap' + (g > m ? ' long' : '') + '" x="' + X(buses[i]).toFixed(1) + '" y="40" width="' + Math.max(0, X(buses[i + 1]) - X(buses[i])).toFixed(1) + '" height="30" data-tip="' + f1(buses[i]) + '분 ~ ' + f1(buses[i + 1]) + '분: 간격 ' + f1(g) + '분"/>'; }
  for (const b of buses) body += '<path class="bus" d="M' + X(b).toFixed(1) + ' 30V80"/>';
  for (let t = 0; t <= 120; t += 30) body += T(X(t), 98, t + '분', 'muted-t', 'middle');
  return fig(520, 110, '처음 120분 동안의 버스 도착', body, '세로 막대가 버스, 칸의 폭이 버스 사이 간격입니다. 진하게 칠한 칸은 평균(' + m + '분)보다 긴 간격으로, 정류장에 아무 때나 온 사람이 떨어지기 쉬운 곳입니다.');
}
// 비행기 그림과 돌아온 비행기의 구멍
function planeFig(sample) {
  const zone = (z, u, v) => {
    if (z === 0) { const cy = v < .5 ? 66 : 194, a = 2 * Math.PI * u, rr = 11 * Math.sqrt(v < .5 ? v * 2 : v * 2 - 1); return [236 + rr * Math.cos(a), cy + rr * Math.sin(a)]; }
    if (z === 1) return [410 + 40 * u, 122 + 16 * v];
    if (z === 2) return [90 + 300 * u, 117 + 26 * v];
    const top = v < .5, w = top ? v * 2 : v * 2 - 1, yy = 110 - 86 * w, x0 = 202 + 30 * w, x1 = 288 - 28 * w; return [x0 + (x1 - x0) * u, top ? yy : 260 - yy];
  };
  let body = '<path class="plane" d="M200 112L230 20H262L292 112ZM200 148L230 240H262L292 148Z"/><path class="plane" d="M70 116Q60 130 70 144H400Q460 140 476 130Q460 120 400 116Z"/><path class="plane" d="M70 116L48 86H76L100 116ZM70 144L48 174H76L100 144Z"/>'
    + '<circle class="eng" cx="236" cy="66" r="14"/><circle class="eng" cx="236" cy="194" r="14"/>'
    + T(300, 40, '날개', 'muted-t') + T(258, 62, '엔진', 'muted-t') + T(440, 112, '조종석', 'muted-t') + T(110, 108, '동체', 'muted-t');
  for (const h of sample) { const [x, y] = zone(h.z, h.u, h.v); body += '<circle class="hole" cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="2.6"/>'; }
  return fig(520, 262, '돌아온 비행기 60대의 총알 구멍', body, '빨간 점이 돌아온 비행기 60대에서 찾은 구멍입니다. 구멍이 거의 없는 곳은 어디인가요?');
}

export default {
  gambler: {
    title: '앞면이 다섯 번 연속 나왔다면, 다음은 뒷면이 나올 차례일까?',
    rule: '공정한 동전을 여러 번 던지고, 바로 앞에서 앞면이 k번 연속 나온 자리를 모두 찾아 그다음 결과를 셉니다.',
    prompt: '연속 앞면 뒤에는 뒷면이 더 자주 나올까요? 연속 횟수가 길어질수록 달라질까요?',
    guide: '<p>동전에는 기억이 없습니다. 앞의 결과가 무엇이든 다음 앞면 확률은 1/2입니다. 그런데 사람들은 "이제 뒷면이 나올 때가 됐다"고 느낍니다. 1913년 몬테카를로 카지노에서 룰렛 검은색이 26번 연속 나오자 사람들이 빨간색에 큰돈을 걸었다가 잃었습니다.</p>',
    source: wiki("Gambler's_fallacy"), sourceName: '위키백과(영어)',
    params: {
      inputs: [{name: 'k', label: '연속 앞면 횟수', min: 1, max: 10, initial: 5}, {name: 'n', label: '던지는 횟수', min: 100, max: 100000, initial: 10000}, seedInput],
      button: '던지기',
      compute: ({n, k}, random) => coinStreaks(n, k, random),
      render({flips, rows, longest}, {n, k}) {
        const last = rows[k - 1];
        return {
          metric: '앞면 ' + k + '번 연속 뒤 ' + fmtNum(last.seen) + '번 중 다음도 앞면 ' + fmtNum(last.next) + '번 (' + share(last.next, last.seen) + ') · 가장 긴 연속 앞면 ' + longest + '번',
          html: coinGrid(flips, k)
            + '<table class="tri"><thead><tr><th>직전 연속 앞면</th><th>그런 자리</th><th>다음도 앞면</th><th>비율</th></tr></thead><tbody>' + rows.map(r => '<tr><td>' + r.L + '번</td><td>' + fmtNum(r.seen) + '</td><td>' + fmtNum(r.next) + '</td><td>' + share(r.next, r.seen) + '</td></tr>').join('') + '</tbody></table>'
            + '<p>' + fmtNum(n) + '번 던지면 가장 긴 연속 앞면은 보통 log₂' + fmtNum(n) + ' ≈ ' + Math.round(Math.log2(n)) + '번 안팎입니다. 긴 연속은 생각보다 흔하지만, 그다음 결과는 여전히 반반입니다.</p>'
        };
      },
      note: ({rows, longest}, {n, k, seed}) => [n + '번 · ' + k + '연속 · 번호 ' + seed, '다음도 앞면 ' + share(rows[k - 1].next, rows[k - 1].seen) + ' / 최장 ' + longest + '번'],
      sim: {
        summary: '연속 앞면이 나올 때까지 기다렸다가 다음을 보기 (모의실험)',
        intro: '앞면이 k번 연속 나올 때까지 던지고, 바로 다음 한 번이 앞면인지 셉니다.',
        strategies: [{name: '연속 뒤 앞면', trial: (r, v) => afterStreak(v.k, r)}],
        theory: () => .5, condition: v => v.k + '연속 뒤'
      }
    }
  },

  penney: {
    title: '동전 세 번 무늬 대결, 나중에 고르는 사람이 늘 유리할까?',
    rule: '두 사람이 앞·뒤 세 개로 된 무늬를 하나씩 고릅니다. 동전을 계속 던져 자기 무늬가 먼저 나오는 사람이 이깁니다.',
    prompt: '앞앞앞과 뒤앞앞은 둘 다 나올 확률이 1/8인데, 승부도 반반일까요?',
    guide: '<p>상대 무늬가 정해지면 "상대 무늬 둘째 칸의 반대 + 상대 무늬의 앞 두 칸"이 가장 좋은 대응입니다. 이 대응을 따라가면 무늬들이 서로 물고 물려서, 먼저 고르는 사람이 이길 수 있는 무늬는 없습니다(비추이: 가위바위보처럼 순위가 한 줄로 서지 않는 관계). 1969년 월터 페니가 소개했습니다.</p>',
    source: wiki("Penney's_game"), sourceName: '위키백과(영어)',
    params: {
      inputs: [{name: 'A', label: '먼저 고른 사람(A)', kind: 'select', options: PATTERNS.map(p => [p, face(p)]), initial: 'HHH'},
        {name: 'B', label: '나중에 고른 사람(B)', kind: 'select', options: PATTERNS.map(p => [p, face(p)]), initial: 'THH'},
        {name: 'games', label: '대결 횟수', min: 10, max: 10000, initial: 1000}, seedInput],
      button: '대결하기',
      compute({A, B, games}, random) {
        if (A === B) return {same: true};
        let bw = 0, first = null; for (let i = 0; i < games; i++) { const g = penneyGame(A, B, random); if (!first) first = g; if (g.winner === 'B') bw++; }
        return {bw, first};
      },
      render(res, {A, B, games}) {
        if (res.same) return {metric: '두 사람이 같은 무늬를 골랐습니다. 다른 무늬를 골라 보세요.', html: ''};
        const p = penneyProb(A, B), s = res.first.seq;
        return {
          metric: 'B(' + face(B) + ') ' + res.bw + '번 승 (' + pct(res.bw / games) + ') · 이론상 B의 승률 ' + pct(p),
          html: '<p>첫 대결: ' + esc(face(s.slice(0, -3))) + '<b>' + esc(face(s.slice(-3))) + '</b> → ' + res.first.winner + ' 승 (' + s.length + '번 던짐)</p>'
            + bars('A ' + face(A) + ' ' + (games - res.bw) + '번 (' + pct(1 - res.bw / games) + ')', 100 * (1 - res.bw / games)) + bars('B ' + face(B) + ' ' + res.bw + '번 (' + pct(res.bw / games) + ')', 100 * res.bw / games, true)
            + '<table class="tri"><caption>A의 무늬마다 B의 가장 좋은 대응</caption><thead><tr><th>A</th><th>B의 대응</th><th>B의 승률</th></tr></thead><tbody>' + PATTERNS.map(a => '<tr' + (a === A ? ' class="on"' : '') + '><td>' + face(a) + '</td><td>' + face(penneyReply(a)) + '</td><td>' + pct(penneyProb(a, penneyReply(a))) + '</td></tr>').join('') + '</tbody></table>'
        };
      },
      note: (res, {A, B, games, seed}) => [face(A) + ' 대 ' + face(B) + ' · ' + games + '번 · 번호 ' + seed, res.same ? '같은 무늬' : 'B 승률 ' + pct(res.bw / games)],
      sim: {
        summary: '대결을 아주 많이 해 보기 (모의실험)',
        strategies: [{name: 'B 승리', trial: (r, v) => v.A !== v.B && penneyGame(v.A, v.B, r).winner === 'B'}],
        theory: v => penneyProb(v.A, v.B), condition: v => face(v.A) + ' 대 ' + face(v.B)
      }
    }
  },

  'efron-dice': {
    title: '가장 센 주사위는 어느 것일까?',
    rule: '눈이 특이한 주사위 네 개(A, B, C, D)가 있습니다. 두 주사위를 골라 동시에 굴려 큰 눈이 나온 쪽이 이깁니다.',
    prompt: 'A가 B를 이기고, B가 C를, C가 D를 이긴다면 A가 D를 이길까요?',
    guide: '<p>각 주사위는 고리의 다음 주사위를 2/3 확률로 이깁니다. 그런데 D는 A를 이깁니다. "이긴다"는 관계가 이어지지 않아(비추이) 가장 센 주사위가 없습니다. 통계학자 브래들리 에프론이 만들었고, 상대가 먼저 고르게 한 뒤 그 주사위를 이기는 것을 고르면 늘 유리합니다.</p>',
    source: wiki('Intransitive_dice'), sourceName: '위키백과(영어)',
    params: {
      inputs: [{name: 'a', label: '내 주사위', kind: 'select', options: ['A', 'B', 'C', 'D'].map(k => [k, k + ' (' + EFRON[k].join(',') + ')']), initial: 'A'},
        {name: 'b', label: '상대 주사위', kind: 'select', options: ['A', 'B', 'C', 'D'].map(k => [k, k + ' (' + EFRON[k].join(',') + ')']), initial: 'B'},
        {name: 'rolls', label: '굴리는 횟수', min: 10, max: 10000, initial: 300}, seedInput],
      button: '굴리기',
      compute({a, b, rolls}, random) { let w = 0, t = 0; for (let i = 0; i < rolls; i++) { const x = EFRON[a][Math.floor(random() * 6)], y = EFRON[b][Math.floor(random() * 6)]; if (x > y) w++; else if (x === y) t++; } return {w, t}; },
      render({w, t}, {a, b, rolls}) {
        const e = diceDuel(EFRON[a], EFRON[b]);
        return {
          metric: a + ' 대 ' + b + ': ' + rolls + '번 중 ' + a + ' 승 ' + w + '번 (' + pct(w / rolls) + ')' + (t ? ' · 비김 ' + t + '번' : '') + ' · 이론 ' + pct(e.win),
          html: diceCycle(a, b) + duelGrid(EFRON[a], EFRON[b], a, b)
            + bars('나(' + a + ') 승 ' + pct(w / rolls), 100 * w / rolls) + bars('상대(' + b + ') 승 ' + pct((rolls - w - t) / rolls), 100 * (rolls - w - t) / rolls, true)
        };
      },
      note: ({w}, {a, b, rolls, seed}) => [a + ' 대 ' + b + ' · ' + rolls + '번 · 번호 ' + seed, a + ' 승 ' + pct(w / rolls)],
      sim: {
        summary: '아주 많이 굴려 보기 (모의실험)',
        strategies: [{name: '내 주사위 승', trial: (r, v) => EFRON[v.a][Math.floor(r() * 6)] > EFRON[v.b][Math.floor(r() * 6)]}],
        theory: v => diceDuel(EFRON[v.a], EFRON[v.b]).win, condition: v => v.a + ' 대 ' + v.b
      }
    }
  },

  parrondo: {
    title: '지는 게임 둘을 섞으면 이길 수 있을까?',
    rule: '게임 A는 1원을 딸 확률이 1/2 − ε인 동전 게임입니다. 게임 B는 가진 돈이 3의 배수면 딸 확률 1/10 − ε, 아니면 3/4 − ε입니다. 둘 다 혼자 하면 조금씩 잃습니다.',
    prompt: 'A만, B만 하면 지는데, 둘을 섞어서 하면 어떻게 될까요?',
    guide: '<p>A를 끼워 넣으면 돈이 "3의 배수" 칸에 머무는 시간이 줄어, B의 좋은 동전을 더 자주 쓰게 됩니다. 1996년 물리학자 후안 파론도가 톱니바퀴 장치(브라운 래칫)에서 영감을 얻어 만들었습니다. ε를 크게 하면 섞어도 집니다.</p>',
    source: wiki("Parrondo's_paradox"), sourceName: '위키백과(영어)',
    params: {
      inputs: [{name: 'eps', label: 'ε (불리한 정도)', min: 0, max: 0.02, step: 0.001, initial: 0.005},
        {name: 'mix', label: '섞는 방법', kind: 'select', options: [['rand', '무작위로 섞기'], ['AABB', 'A A B B 순서로 반복']], initial: 'rand'},
        {name: 'rounds', label: '판 수', min: 50, max: 2000, initial: 500}, {name: 'runs', label: '평균 낼 사람 수', min: 10, max: 300, initial: 200}, seedInput],
      button: '게임하기',
      compute({eps, mix, rounds, runs}, random) {
        const mean = kind => { const acc = new Float64Array(rounds + 1); for (let r = 0; r < runs; r++) { const p = parrondoRun(kind, rounds, eps, random); for (let i = 0; i <= rounds; i++) acc[i] += p[i]; } return Array.from(acc, x => x / runs); };
        return {A: mean('A'), B: mean('B'), M: mean(mix)};
      },
      render({A, B, M}, {rounds, runs, mix}) {
        const step = Math.max(1, Math.floor(rounds / 120)), pts = arr => arr.map((y, i) => [i, y]).filter(([i]) => i % step === 0 || i === rounds);
        return {
          metric: runs + '명 평균, ' + rounds + '판 뒤 — A만 ' + f2(A[rounds]) + '원 · B만 ' + f2(B[rounds]) + '원 · 섞기 ' + f2(M[rounds]) + '원',
          html: lines3([{points: pts(A), label: 'A만', cls: 'main'}, {points: pts(B), label: 'B만', cls: 'alt'}, {points: pts(M), label: mix === 'rand' ? '무작위로 섞기' : 'AABB 반복', cls: 'third'}], {xLabel: '판', yLabel: '평균 돈(원)'})
            + '<p>' + (M[rounds] > 0 && A[rounds] < 0 && B[rounds] < 0 ? '<b>지는 게임 둘을 섞었더니 이겼습니다!</b> ' : '') + 'B만 할 때는 돈이 3의 배수에 자주 걸려 나쁜 동전(1/10)을 많이 씁니다. A가 중간에 돈을 흔들어 주면 그 칸을 벗어나는 일이 많아집니다.</p>'
        };
      },
      note: ({A, B, M}, {eps, mix, rounds, seed}) => ['ε ' + eps + ' · ' + (mix === 'rand' ? '무작위' : 'AABB') + ' · ' + rounds + '판 · 번호 ' + seed, 'A ' + f2(A[rounds]) + ' / B ' + f2(B[rounds]) + ' / 섞기 ' + f2(M[rounds])],
      sim: {
        summary: '100판 게임을 여러 번 해서 평균 보기 (모의실험)',
        payoff: true, unit: '원',
        strategies: [{name: 'B만 100판', trial: (r, v) => parrondoRun('B', 100, v.eps, r)[100]}, {name: '섞어서 100판', trial: (r, v) => parrondoRun(v.mix, 100, v.eps, r)[100]}],
        condition: v => 'ε ' + v.eps
      }
    }
  },

  friendship: {
    title: '내 친구들은 왜 나보다 친구가 많아 보일까?',
    rule: '무작위로 친구 관계를 만든 연결망에서, 사람들의 평균 친구 수와 "내 친구들의 친구 수" 평균을 비교합니다.',
    prompt: '모두가 같은 규칙으로 사귀는데도, 대부분 사람의 친구들이 그 사람보다 친구가 많을 수 있을까요?',
    guide: '<p>친구가 많은 사람은 그만큼 많은 사람의 "친구 목록"에 들어갑니다. 그래서 친구들을 세면 인기 많은 사람이 여러 번 세어져 평균이 올라갑니다. 1991년 사회학자 스콧 펠드가 밝혔습니다. 인기가 쏠린 연결망일수록 차이가 커집니다.</p>',
    source: wiki('Friendship_paradox'), sourceName: '위키백과(영어)',
    params: {
      inputs: [{name: 'n', label: '사람 수', min: 20, max: 300, initial: 60}, {name: 'avg', label: '평균 친구 수', min: 2, max: 10, initial: 4},
        {name: 'kind', label: '친구 맺는 방식', kind: 'select', options: [['random', '고르게 무작위'], ['popular', '인기 있는 사람에게 쏠림']], initial: 'popular'}, seedInput],
      button: '연결망 만들기',
      compute: ({n, avg, kind}, random) => { const adj = makeNetwork(n, avg, kind, random); return {adj, ...friendStats(adj)}; },
      render({adj, d, mean, ff, less, has}) {
        const top = Math.max(ff, mean, 1);
        return {
          metric: '평균 친구 수 ' + f2(mean) + '명 · 친구들의 친구 수 평균 ' + f2(ff) + '명 · ' + has + '명 중 ' + less + '명(' + share(less, has) + ')은 친구들이 자기보다 친구가 많음',
          html: networkFig(adj, d) + bars('한 사람의 평균 친구 수 ' + f2(mean) + '명', 100 * mean / top) + bars('친구 한 명을 골랐을 때 그 친구의 평균 친구 수 ' + f2(ff) + '명', 100 * ff / top, true)
            + '<p>친구 수가 들쭉날쭉할수록 두 평균의 차이가 큽니다. 식으로는 친구들의 평균 = 평균 + 분산 ÷ 평균입니다(분산: 값들이 평균에서 흩어진 정도).</p>'
        };
      },
      note: ({mean, ff, less, has}, {n, avg, kind, seed}) => [n + '명 · 평균 ' + avg + ' · ' + (kind === 'random' ? '고르게' : '쏠림') + ' · 번호 ' + seed, '평균 ' + f2(mean) + ' / 친구들 ' + f2(ff) + ' / ' + share(less, has)]
    }
  },

  'bus-waiting': {
    title: '버스가 평균 10분마다 오는데, 왜 기다림은 5분보다 길까?',
    rule: '버스가 평균 m분 간격으로 옵니다. 승객은 아무 때나 정류장에 와서 다음 버스를 기다립니다. 버스 간격이 일정할 때, 무작위일 때, 몰려올 때를 비교합니다.',
    prompt: '평균 간격이 같으면 평균 기다리는 시간도 같을까요? 내가 겪는 간격은 평균 간격과 같을까요?',
    guide: '<p>정류장에 아무 때나 오면 긴 간격 안에 떨어질 가능성이 큽니다(긴 칸이 더 넓으니까요). 그래서 승객이 겪는 간격은 평균보다 길고, 기다림도 길어집니다. 이를 검사 역설(inspection paradox)이라고 합니다. 버스가 몰려 다니면 이 효과가 커집니다.</p>',
    source: wiki('Inspection_paradox'), sourceName: '위키백과(영어)',
    params: {
      inputs: [{name: 'm', label: '평균 간격(분)', min: 5, max: 30, initial: 10},
        {name: 'kind', label: '버스 간격', kind: 'select', options: [['regular', '정확히 같은 간격'], ['random', '무작위 간격'], ['bunch', '2분·긴 간격이 섞여 몰려옴']], initial: 'random'},
        {name: 'n', label: '승객 수', min: 100, max: 100000, initial: 2000}, seedInput],
      button: '승객 보내기',
      compute: ({kind, m, n}, random) => busSim(kind, m, n, random),
      render({buses, wait, gap}, {kind, m}) {
        const th = busTheory(kind, m), top = Math.max(wait, gap, m) * 1.05;
        return {
          metric: '평균 기다림 ' + f1(wait) + '분 (이론 ' + f1(th) + '분) · 승객이 겪은 평균 간격 ' + f1(gap) + '분 · 버스 평균 간격 ' + m + '분',
          html: busFig(buses, m) + bars('간격의 절반 ' + f1(m / 2) + '분 (흔한 예상)', 100 * m / 2 / top) + bars('실제 평균 기다림 ' + f1(wait) + '분', 100 * wait / top, true)
            + bars('버스 평균 간격 ' + m + '분', 100 * m / top) + bars('승객이 떨어진 간격의 평균 ' + f1(gap) + '분', 100 * gap / top, true)
            + '<p>평균 기다림 = (간격² 의 평균) ÷ (2 × 간격의 평균)입니다. 간격이 일정하면 m/2, 무작위면 m, 몰려오면 그보다 더 깁니다.</p>'
        };
      },
      note: ({wait, gap}, {kind, m, n, seed}) => [{regular: '일정', random: '무작위', bunch: '몰림'}[kind] + ' · 평균 ' + m + '분 · 승객 ' + n + ' · 번호 ' + seed, '기다림 ' + f1(wait) + '분 / 겪은 간격 ' + f1(gap) + '분'],
      sim: {
        summary: '승객 한 명씩 보내 보기 (모의실험)',
        payoff: true, unit: '분',
        strategies: [{name: '기다린 시간', trial: (r, v) => busWait(v.kind, v.m, r)}],
        theory: v => busTheory(v.kind, v.m), condition: v => ({regular: '일정', random: '무작위', bunch: '몰림'}[v.kind])
      }
    }
  },

  survivorship: {
    title: '돌아온 비행기의 총알 구멍, 어디를 보강해야 할까?',
    rule: '전투에 나간 비행기들이 엔진·조종석·동체·날개에 무작위로 총알을 맞습니다. 엔진이나 조종석에 맞으면 떨어지기 쉽습니다. 돌아온 비행기의 구멍만 셉니다.',
    prompt: '돌아온 비행기에 구멍이 많은 곳을 보강해야 할까요, 구멍이 없는 곳을 보강해야 할까요?',
    guide: '<p>2차 세계대전 때 수학자 에이브러햄 왈드는 "구멍이 없는 곳"을 보강하라고 했습니다. 그곳에 맞은 비행기는 돌아오지 못했기 때문입니다. 살아남은 것만 보고 판단하는 실수를 생존 편향이라고 합니다. 성공한 사람의 이야기만 듣는 것도 같은 함정입니다.</p>',
    source: wiki('Survivorship_bias'), sourceName: '위키백과(영어)',
    params: {
      inputs: [{name: 'n', label: '출격한 비행기', min: 50, max: 5000, initial: 400}, {name: 'hits', label: '평균 총알 수', min: 1, max: 6, initial: 3},
        {name: 'engine', label: '엔진에 맞으면 떨어질 확률(%)', min: 0, max: 100, initial: 60}, seedInput],
      button: '출격',
      compute: ({n, hits, engine}, random) => planeRaid(n, hits, engine / 100, random),
      render({all, back, returned, sample}, {n}) {
        const sa = all.reduce((s, x) => s + x, 0), sb = back.reduce((s, x) => s + x, 0);
        return {
          metric: n + '대 중 ' + returned + '대 귀환 · 돌아온 비행기의 구멍 ' + fmtNum(sb) + '개 중 엔진 ' + share(back[0], sb) + ' (실제로 맞은 총알 중 엔진 ' + share(all[0], sa) + ')',
          html: planeFig(sample)
            + ZONES.map((z, i) => bars(z + ': 돌아온 비행기 구멍 ' + share(back[i], sb) + ' / 모든 총알 ' + share(all[i], sa), sb ? 100 * back[i] / sb : 0) + '<div class="bar alt" aria-hidden="true"><i style="width:' + (sa ? 100 * all[i] / sa : 0) + '%"></i></div>').join('')
            + '<p>구역마다 위 막대는 돌아온 비행기의 구멍, 아래 막대는 실제로 맞은 모든 총알의 비율입니다. 총알은 네 곳에 고르게(약 25%씩) 맞았지만, 엔진·조종석에 맞은 비행기는 많이 돌아오지 못했습니다.</p>'
        };
      },
      note: ({back, returned}, {n, hits, engine, seed}) => [n + '대 · 총알 ' + hits + ' · 엔진 ' + engine + '% · 번호 ' + seed, '귀환 ' + returned + '대 / 엔진 구멍 ' + back[0] + '개']
    }
  },

  berkson: {
    title: '공부 잘하는 장학생은 운동을 못할까?',
    rule: '공부 점수와 운동 점수가 서로 상관없는 학생들을 만듭니다. 두 점수의 합이 높은 학생만 장학생으로 뽑은 뒤, 장학생끼리 두 점수의 관계를 봅니다.',
    prompt: '전체 학생에게는 관계가 없던 두 점수가, 뽑힌 학생들 안에서는 어떤 관계를 보일까요?',
    guide: '<p>합으로 뽑으면 한쪽 점수가 낮은 학생은 다른 쪽이 아주 높아야 뽑힙니다. 그래서 뽑힌 사람들 안에서는 "하나가 높으면 다른 하나는 낮다"는 가짜 관계가 생깁니다. 병원 환자끼리 두 병의 관계를 보던 의학자 조지프 버크슨이 1946년에 지적했습니다. "잘생긴 배우는 연기를 못한다" 같은 말도 같은 함정일 수 있습니다.</p>',
    source: wiki("Berkson's_paradox"), sourceName: '위키백과(영어)',
    params: {
      inputs: [{name: 'n', label: '학생 수', min: 100, max: 3000, initial: 600}, {name: 'keep', label: '장학생 비율(%)', min: 5, max: 50, initial: 15}, seedInput],
      button: '뽑기',
      compute: ({n, keep}, random) => berksonData(n, keep / 100, random),
      render({pts, sel, rAll, rSel}, {n, keep}) {
        return {
          metric: '전체 학생 상관계수 ' + f2(rAll) + ' · 장학생끼리 상관계수 ' + f2(rSel),
          html: scatter(pts, i => sel[i] ? 'hi' : '', {xLabel: '공부 점수', yLabel: '운동 점수', aria: n + '명의 공부·운동 점수, 위쪽 ' + keep + '% 장학생 표시'})
            + bars('전체 ' + n + '명: ' + f2(rAll) + ' (0에 가까움 = 관계 없음)', 50 + 50 * rAll) + bars('장학생 ' + sel.filter(Boolean).length + '명: ' + f2(rSel) + ' (음수 = 하나가 높으면 다른 하나는 낮음)', 50 + 50 * rSel, true)
            + '<p>진한 점이 장학생입니다. 대각선 경계 위쪽만 남기면 점들이 오른쪽 아래로 기울어진 띠가 됩니다. 상관계수(두 값이 함께 움직이는 정도, −1~1)를 나타낸 막대는 가운데(50%)가 0입니다.</p>'
        };
      },
      note: ({rAll, rSel}, {n, keep, seed}) => [n + '명 · 위쪽 ' + keep + '% · 번호 ' + seed, '전체 ' + f2(rAll) + ' / 장학생 ' + f2(rSel)]
    }
  },

  regression: {
    title: '1등 반이 다음 시험에서 점수가 떨어진 이유는?',
    rule: '시험 점수 = 실력 + 그날의 운이라고 합니다. 같은 학생들이 시험을 두 번 봅니다. 1차 시험 위쪽·아래쪽 학생들의 2차 시험 평균을 봅니다.',
    prompt: '1차에서 가장 잘한 학생들은 2차에서도 그만큼 잘할까요? 가장 못한 학생들은?',
    guide: '<p>1차에서 아주 잘한 학생 중에는 실력뿐 아니라 운이 좋았던 학생이 많습니다. 운은 다시 반복되지 않으니 2차 평균은 가운데(전체 평균) 쪽으로 돌아옵니다. 1886년 프랜시스 골턴이 부모와 자녀의 키에서 발견했습니다. "칭찬하면 다음에 못하고 혼내면 잘한다"는 경험도 이것으로 설명됩니다.</p>',
    source: wiki('Regression_toward_the_mean'), sourceName: '위키백과(영어)',
    params: {
      inputs: [{name: 'n', label: '학생 수', min: 100, max: 3000, initial: 600},
        {name: 'rel', label: '점수에서 실력이 차지하는 몫', kind: 'select', options: [[0.9, '90% (운 10%)'], [0.7, '70% (운 30%)'], [0.5, '50% (운 50%)'], [0.3, '30% (운 70%)']], initial: 0.5},
        {name: 'top', label: '위·아래 무리 크기(%)', min: 5, max: 30, initial: 10}, seedInput],
      button: '시험 두 번 보기',
      compute: ({n, rel, top}, random) => regressionData(n, rel, top / 100, random),
      render({pts, hi, lo, hi1, hi2, lo1, lo2}, {n, rel, top}) {
        return {
          metric: '위쪽 ' + top + '%: 1차 ' + f1(hi1) + ' → 2차 ' + f1(hi2) + '점 · 아래쪽 ' + top + '%: 1차 ' + f1(lo1) + ' → 2차 ' + f1(lo2) + '점 (전체 평균 약 70점)',
          html: scatter(pts, i => hi.has(i) ? 'hi' : lo.has(i) ? 'lo' : '', {xLabel: '1차 시험', yLabel: '2차 시험', domain: [30, 110], diag: true, marks: [[hi1, hi2, '위쪽 무리 평균 (' + f1(hi1) + ', ' + f1(hi2) + ')'], [lo1, lo2, '아래쪽 무리 평균 (' + f1(lo1) + ', ' + f1(lo2) + ')']], aria: n + '명의 1차·2차 점수'})
            + '<p>점선은 "1차와 2차가 같다"는 선입니다. 진한 점(위쪽 무리)은 대부분 점선 아래, 주황 점(아래쪽 무리)은 점선 위에 있습니다. 큰 점은 두 무리의 평균입니다. 이론상 2차 평균은 70 + (1차 평균 − 70) × ' + rel + '이라, 위쪽 무리는 약 ' + f1(70 + (hi1 - 70) * rel) + '점입니다.</p>'
        };
      },
      note: ({hi1, hi2, lo1, lo2}, {rel, top, seed}) => ['실력 ' + Math.round(rel * 100) + '% · 위아래 ' + top + '% · 번호 ' + seed, '위 ' + f1(hi1) + '→' + f1(hi2) + ' / 아래 ' + f1(lo1) + '→' + f1(lo2)]
    }
  },

  coupon: {
    title: '카드 10종을 다 모으려면 몇 봉지를 사야 할까?',
    rule: '과자 한 봉지마다 n종 카드 중 하나가 같은 확률로 들어 있습니다. 모든 종류를 모을 때까지 봉지를 삽니다.',
    prompt: '10종이면 10봉지보다 얼마나 더 사야 할까요? 마지막 한 종에는 몇 봉지가 들까요?',
    guide: '<p>이미 k종을 가졌으면 새 카드가 나올 확률은 (n − k)/n이라, 평균 n/(n − k)봉지를 사야 합니다. 모두 더하면 n × (1 + 1/2 + … + 1/n)봉지입니다. 10종이면 약 29봉지, 마지막 한 종에만 평균 10봉지가 듭니다.</p>',
    source: wiki("Coupon_collector's_problem"), sourceName: '위키백과(영어)',
    params: {
      inputs: [{name: 'n', label: '카드 종류', min: 2, max: 100, initial: 10}, seedInput],
      button: '모으기',
      compute: ({n}, random) => couponRun(n, random),
      render({draws, steps}, {n}) {
        const exp = [[0, 0]]; let s = 0; for (let k = 0; k < n; k++) { s += n / (n - k); exp.push([Math.round(s * 10) / 10, k + 1]); }
        const act = [[0, 0], ...steps.map((d, i) => [d, i + 1])], waits = steps.map((d, i) => d - (i ? steps[i - 1] : 0));
        const rows = n <= 12 ? waits.map((_, i) => i) : [0, 1, 2, n - 3, n - 2, n - 1];
        return {
          metric: n + '종을 모두 모으는 데 ' + draws + '봉지 · 이론 평균 ' + f1(n * harmonic(n)) + '봉지 (마지막 한 종에 ' + waits[n - 1] + '봉지)',
          html: axisChart({series: [{points: act, label: '이번에 모은 종류 수'}, {points: exp, label: '평균적인 모습', dots: false}], xLabel: '산 봉지 수', yLabel: '모은 종류', aria: '봉지 수에 따른 모은 종류 수'})
            + '<table class="tri"><thead><tr><th>몇 번째 새 종류</th><th>걸린 봉지</th><th>이론 평균</th></tr></thead><tbody>' + rows.map(i => '<tr><td>' + (i + 1) + '번째</td><td>' + waits[i] + '</td><td>' + f1(n / (n - i)) + '</td></tr>').join('') + '</tbody></table>'
            + '<p>처음에는 거의 매번 새 카드가 나오지만, 끝으로 갈수록 이미 있는 카드만 계속 나옵니다. 친구와 바꾸면 훨씬 빨라집니다.</p>'
        };
      },
      note: ({draws}, {n, seed}) => [n + '종 · 번호 ' + seed, draws + '봉지 (이론 ' + f1(n * harmonic(n)) + ')'],
      sim: {
        summary: '여러 사람이 모아 보기 (모의실험)',
        payoff: true, unit: '봉지',
        strategies: [{name: '필요한 봉지', trial: (r, v) => couponRun(v.n, r).draws}],
        theory: v => v.n * harmonic(v.n), condition: v => v.n + '종'
      }
    }
  }
};
