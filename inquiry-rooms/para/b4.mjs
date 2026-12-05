// 역설 4묶음(목록 31~40번): 날아가는 화살·힐베르트 호텔·갈릴레오·0.999…·그란디·리만 재배열·책 쌓기·고무줄 개미·가브리엘의 나팔·코흐 눈송이.
import {ARROW_MOTION, arrowRows, cantorPair, hilbertRooms, galileoCount, GALILEO_F, pointNineBeat, grandi, riemannGreedy, riemannPattern, altHarmonic,
  bookStack, booksFor, antRope, gabriel, kochPoints, kochStats, harmonic} from '../model.mjs';
import {fmtNum, esc} from '../lab-core.mjs';
import {fig} from '../viz-prob.mjs';
import {axisChart} from '../viz.mjs';

const T = (x, y, s, cls = 'tk', anchor = 'start') => '<text class="' + cls + '" x="' + x + '" y="' + y + '" text-anchor="' + anchor + '">' + esc(s) + '</text>';
const f2 = x => x.toFixed(2), f4 = x => x.toFixed(4);
const sci = x => Math.abs(x) >= 1e6 || (x !== 0 && Math.abs(x) < 1e-3) ? x.toExponential(2).replace(/e\+?(-?\d+)/, ' × 10^$1') : fmtNum(Math.round(x * 1e4) / 1e4);
const thin = (pts, max = 300) => { const st = Math.max(1, Math.ceil(pts.length / max)); return pts.filter((_, i) => i % st === 0 || i === pts.length - 1); };
const table = (head, rows) => '<table class="tri"><thead><tr>' + head.map(h => '<th>' + h + '</th>').join('') + '</tr></thead><tbody>' + rows.map(r => '<tr' + (r.on ? ' class="on"' : '') + '>' + r.map(c => '<td>' + c + '</td>').join('') + '</tr>').join('') + '</tbody></table>';
function duration(sec) {
  if (!Number.isFinite(sec)) return '끝없음';
  const u = [[31557600, '년'], [86400, '일'], [3600, '시간'], [60, '분']];
  for (const [s, n] of u) if (sec >= s) { const q = sec / s; return (q >= 1e6 ? sci(q) : fmtNum(Math.round(q * 10) / 10)) + n; }
  return f2(sec) + '초';
}

// 날아가는 화살: 사진 다섯 장(시간 간격 Δt마다). 사진 한 장 안의 화살은 멈춰 있다.
function filmStrip(motion, t0, dt) {
  const M = ARROW_MOTION[motion], xs = [0, 1, 2, 3, 4].map(j => M.x(t0 + j * dt)), lo = xs[0], span = (xs[4] - xs[0]) || 1, fw = 100, L = 10;
  let body = '';
  xs.forEach((x, j) => {
    const fx = L + j * fw, px = fx + 34 + (x - lo) / span * 48;
    body += '<rect class="film" x="' + fx + '" y="16" width="' + (fw - 6) + '" height="64" rx="4"/>' + '<path class="flr" d="M' + (fx + 8) + ' 66H' + (fx + fw - 14) + '"/>'
      + '<path class="shaft" d="M' + (px - 24).toFixed(1) + ' 48H' + px.toFixed(1) + 'M' + (px - 7).toFixed(1) + ' 42L' + px.toFixed(1) + ' 48L' + (px - 7).toFixed(1) + ' 54"/>'
      + T(fx + (fw - 6) / 2, 98, j ? 't₀ + ' + j + 'Δt' : 't₀', 'tk sm', 'middle');
  });
  return fig(L * 2 + 5 * fw - 6, 106, '시간 간격마다 찍은 사진 다섯 장', body, '사진 한 장은 한 순간입니다. 그 안에서 화살은 움직이지 않습니다. 그래도 사진과 사진 사이에는 화살이 자리를 옮깁니다(사진 속 거리는 그 구간을 확대한 것).');
}

// 힐베르트 호텔: 방 60개
function hotelFig(R) {
  const cols = 12, w = 40, h = 34, L = 8;
  let body = '';
  for (let r = 1; r < R.length; r++) {
    const g = R[r], x = L + ((r - 1) % cols) * w, y = 8 + Math.floor((r - 1) / cols) * (h + 6);
    const cls = !g ? 'room' : g.kind === 'old' ? 'room old' : 'room new', tip = !g ? '빈 방' : g.kind === 'old' ? '원래 ' + g.from + '번 방 손님' : '새 손님 (버스 ' + g.bus + ', ' + g.seat + '번 자리)';
    body += '<rect class="' + cls + '" x="' + x + '" y="' + y + '" width="' + (w - 4) + '" height="' + h + '" rx="3" data-tip="' + r + '번 방: ' + tip + '"/>'
      + T(x + 4, y + 11, String(r), g?.kind === 'new' ? 'rn on' : 'rn') + (g ? T(x + (w - 4) / 2, y + 28, g.kind === 'old' ? '' + g.from : (g.bus > 1 ? g.bus + '·' : '') + g.seat, 'tk sm' + (g.kind === 'new' ? ' on' : ''), 'middle') : '');
  }
  return fig(L * 2 + cols * w, 8 + 5 * (h + 6), '1번부터 60번 방까지의 손님', body, '연한 칸은 원래 손님(가운데 숫자는 원래 방 번호), 진한 칸은 새 손님(가운데 숫자는 버스·자리 번호)입니다. 왼쪽 위 작은 숫자가 방 번호입니다.');
}

// 갈릴레오: 위 줄 자연수와 아래 수직선의 짝
const GAL = {squares: '제곱수 (1, 4, 9, …)', cubes: '세제곱수 (1, 8, 27, …)', evens: '짝수 (2, 4, 6, …)', primes: '소수 (2, 3, 5, …)'};
const galName = kind => GAL[kind].split(' ')[0];
function pairFig(kind) {
  const n = 10, vals = [];
  if (kind === 'primes') { for (let x = 2; vals.length < n; x++) if (galileoCount('primes', x) > vals.length) vals.push(x); } else for (let i = 1; i <= n; i++) vals.push(GALILEO_F[kind](i));
  const L = 24, R = 496, lo = vals[0], max = vals.at(-1), X = v => L + (v - lo) / (max - lo) * (R - L), W = (R - L) / (n - 1), crowd = kind === 'squares' || kind === 'cubes' ? 2 : 0;
  let body = '<path class="axis" d="M' + L + ' 120H' + R + '"/>';
  vals.forEach((v, i) => {
    const tx = L + i * W;
    body += '<path class="pair" d="M' + tx.toFixed(1) + ' 38L' + X(v).toFixed(1) + ' 115"/><circle class="ach" cx="' + tx.toFixed(1) + '" cy="30" r="9"/>' + T(tx, 34, String(i + 1), 'tk sm on', 'middle')
      + '<circle class="tor" cx="' + X(v).toFixed(1) + '" cy="120" r="4"/>' + (i && i < crowd ? '' : T(X(v), 138, String(v), 'tk sm', 'middle'));
  });
  body += T(L - 12, 14, '자연수 1, 2, 3, …', 'muted-t') + T(R, 158, galName(kind) + '를 수직선(' + lo + ' ~ ' + max + ')에 놓은 자리', 'muted-t', 'end');
  return fig(520, 164, '자연수와 짝지은 ' + galName(kind), body, '위의 자연수 하나하나에 아래 수 하나가 줄로 이어집니다. 남는 쪽도 겹치는 쪽도 없습니다. 아래 수직선에서는 짝지은 수 사이가 점점 벌어집니다.');
}

// 0.999…: 10배씩 확대한 수직선
function zoomFig(k) {
  const rows = Math.min(k, 5), L = 40, R = 490;
  let body = '';
  for (let j = 0; j < rows; j++) {
    const y = 28 + j * 36, left = j ? '0.' + '9'.repeat(j) : '0', mid = '0.' + '9'.repeat(j + 1), mx = L + .9 * (R - L);
    body += '<path class="axis" d="M' + L + ' ' + y + 'H' + R + '"/><path class="flr" d="M' + L + ' ' + (y - 6) + 'V' + (y + 6) + 'M' + R + ' ' + (y - 6) + 'V' + (y + 6) + '"/>'
      + '<circle class="ach" cx="' + mx + '" cy="' + y + '" r="5"/>' + T(L, y - 10, left, 'muted-t') + T(mx - 8, y - 10, mid, 'tk sm', 'end') + T(R, y - 10, '1', 'muted-t', 'end') + (j ? T(4, y + 4, '×10', 'muted-t') : '');
  }
  return fig(520, 20 + rows * 36, '1에 다가가는 수직선을 10배씩 확대', body, '한 줄 내려갈 때마다 진한 점과 1 사이를 10배로 확대했습니다. 9를 하나 더 쓸 때마다 남은 틈은 1/10이 되고, 9를 끝없이 쓰면 남는 틈이 없습니다.' + (k > 5 ? ' (그림은 다섯 줄까지만)' : ''));
}

// 책 쌓기
function booksFig(n) {
  const {off} = bookStack(n), U = 150, Tx = 170, bh = Math.max(4, Math.min(16, 220 / n)), top = 14, base = top + n * bh;
  let body = '<rect class="tbl" x="4" y="' + base + '" width="' + (Tx - 4) + '" height="14"/>' + '<path class="hline" d="M' + Tx + ' 8V' + (base + 20) + 'M' + (Tx + U) + ' 8V' + (base + 20) + '"/>';
  off.forEach((r, i) => { const x = Tx + (r - 1) * U, y = base - (i + 1) * bh; body += '<rect class="book' + (i % 2 ? ' b2' : '') + '" x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + U + '" height="' + (bh - 1).toFixed(1) + '" data-tip="아래에서 ' + (i + 1) + '번째 책: 탁자 끝보다 ' + f4(r) + '권 길이 나감"/>'; });
  body += T(Tx - 4, base + 32, '탁자 끝', 'muted-t', 'end') + T(Tx + U + 4, base + 32, '탁자 끝에서 책 한 권 길이', 'muted-t');
  return fig(520, base + 38, n + '권 쌓기', body, '맨 위 책부터 차례로, 위에 놓인 책들의 무게중심이 바로 아래 책의 끝에 오도록 내밀었습니다. 붉은 점선 두 개 사이가 책 한 권 길이입니다.');
}

// 고무줄 개미: 다섯 시각의 고무줄과 개미 위치
function ropeFig(L0, s, Tm, frac) {
  const Lmax = L0 + s * Tm, W = 460, Lx = 44;
  let body = '';
  [0, .25, .5, .75, 1].forEach((q, i) => {
    const t = q * Tm, Lt = L0 + s * t, w = Math.max(6, W * Lt / Lmax), y = 20 + i * 30, f = Math.min(1, frac(t));
    body += '<path class="rope" d="M' + Lx + ' ' + y + 'H' + (Lx + w).toFixed(1) + '"/><circle class="tor" cx="' + (Lx + w * f).toFixed(1) + '" cy="' + y + '" r="5" data-tip="' + duration(t) + ': 고무줄 ' + sci(Lt) + ' m 중 ' + (100 * f).toFixed(1) + '% 지점"/>' + T(Lx - 6, y + 4, (100 * q) + '%', 'muted-t', 'end');
  });
  return fig(520, 162, '고무줄 길이와 개미 위치', body, '위에서부터 끝에 닿는 시간의 0%, 25%, 50%, 75%, 100% 시각입니다. 고무줄 길이는 마지막 길이에 맞춰 줄였고, 점이 개미입니다. 점에 마우스를 올리면 시각과 위치가 보입니다.');
}

// 가브리엘의 나팔 옆모습 (x = 1 ~ 12까지만 그림)
function hornFig(a) {
  const xe = Math.min(a, 12), L = 30, U = 38, cy = 90, R = 60, X = x => L + (x - 1) * U, up = [], dn = [];
  for (let i = 0; i <= 80; i++) { const x = 1 + (xe - 1) * i / 80; up.push(X(x).toFixed(1) + ' ' + (cy - R / x).toFixed(1)); dn.push(X(x).toFixed(1) + ' ' + (cy + R / x).toFixed(1)); }
  let body = '<path class="horn" d="M' + up.join('L') + 'L' + dn.reverse().join('L') + 'Z"/>' + '<ellipse class="horn-end" cx="' + L + '" cy="' + cy + '" rx="10" ry="' + R + '"/>' + '<path class="axis zero" d="M' + L + ' ' + cy + 'H' + (X(xe) + 10) + '"/>';
  body += T(L, 172, 'x = 1', 'muted-t', 'middle') + T(X(xe), 172, 'x = ' + fmtNum(xe), 'muted-t', 'middle') + (a > 12 ? T(X(xe) - 30, cy - 14, '… x = ' + fmtNum(a) + '까지', 'muted-t', 'end') : '');
  return fig(520, 180, 'y = 1/x를 x축으로 돌린 나팔', body, '반지름이 1/x인 나팔입니다. 길이가 ' + fmtNum(a) + '이면 오른쪽 끝 반지름은 ' + sci(1 / a) + '입니다.' + (a > 12 ? ' 그림은 x = 12까지만 그렸습니다.' : ''));
}

// 코흐 눈송이 (무게중심을 그림 가운데에)
function kochFig(n) {
  const d = Math.min(n, 5), S = 260, c = Math.sqrt(3) / 6, pt = ([x, y]) => (260 + (x - .5) * S).toFixed(1) + ' ' + (165 + (y + c) * S).toFixed(1);
  const path = 'M' + kochPoints(d).map(pt).join('L') + 'Z', tri = 'M' + kochPoints(0).map(pt).join('L');
  return fig(520, 330, n + '단계 코흐 눈송이', '<path class="koch" d="' + path + '"/><path class="tri-in" d="' + tri + '"/>', '점선이 처음 정삼각형입니다. 한 단계마다 모든 변의 가운데 1/3에 바깥으로 작은 정삼각형을 붙입니다.' + (n > 5 ? ' 그림은 5단계까지만 그렸습니다(6단계부터는 화면에서 차이가 보이지 않습니다).' : ''));
}

export default {
  arrow: {
    title: '날아가는 화살은 어느 순간에도 멈춰 있을까?',
    rule: '화살의 위치를 시간 간격 Δt마다 사진처럼 찍습니다. Δt를 1초, 0.1초, 0.01초, …로 줄여 가며 그 사이에 움직인 거리 Δx와 평균 속도 Δx/Δt를 봅니다.',
    prompt: '한 순간에는 화살이 움직이지 않는데, 순간들을 모으면 어떻게 날아갈 수 있을까요? Δt를 줄이면 평균 속도는 어떻게 될까요?',
    guide: '<p>제논의 세 번째 역설입니다. 「한 순간에 화살은 제 길이만큼의 자리에 있다 → 그 순간에는 움직이지 않는다 → 모든 순간에 멈춰 있으니 화살은 날지 않는다」. 오늘날의 답은 <b>순간 속도</b>입니다. 한 순간에는 거리도 시간도 0이지만, 간격을 줄여 가며 Δx/Δt가 다가가는 값(극한)을 그 순간의 속도로 정합니다. 미분이 바로 이 생각입니다.</p>',
    source: 'https://plato.stanford.edu/entries/paradox-zeno/', sourceName: '스탠퍼드 철학백과',
    params: {
      inputs: [{name: 'motion', label: '화살의 움직임', kind: 'select', options: Object.entries(ARROW_MOTION).map(([k, m]) => [k, m.name]), initial: 'accel'},
        {name: 't0', label: '보는 시각 t₀(초)', kind: 'range', min: 0, max: 5, initial: 2}, {name: 'k', label: '간격 줄이기: Δt = 10^−k초의 k', kind: 'range', min: 0, max: 8, initial: 2}],
      live: true,
      compute: ({motion, t0, k}) => arrowRows(motion, t0, k),
      render({rows, v, x0}, {motion, t0, k}) {
        const last = rows.at(-1), M = ARROW_MOTION[motion], te = t0 + 1.3, curve = [];
        for (let i = 0; i <= 60; i++) { const t = te * i / 60; curve.push([t, M.x(t)]); }
        return {
          metric: 'Δt = ' + sci(last.dt) + '초 동안 Δx = ' + sci(last.dx) + ' m · 평균 속도 ' + f4(last.avg) + ' m/s → 순간 속도 ' + v + ' m/s',
          html: filmStrip(motion, t0, last.dt)
            + axisChart({series: [{points: curve, label: '위치 x(t)', dots: false}, {points: [[t0, x0], [t0 + rows[0].dt, M.x(t0 + rows[0].dt)]], label: 'Δt = 1초 동안의 평균 기울기'}], xLabel: '시간(초)', yLabel: '위치(m)', aria: '시간에 따른 화살의 위치'})
            + table(['k', 'Δt(초)', 'Δx(m)', 'Δx/Δt(m/s)'], rows.map(r => [r.j, sci(r.dt), sci(r.dx), r.avg.toPrecision(9)]))
            + '<p>' + (motion === 'uniform' ? '고르게 나는 화살은 Δt가 얼마든 평균 속도가 10 m/s로 같습니다.' : 'Δt를 줄일수록 평균 속도가 ' + v + ' m/s에 다가갑니다. 이 다가가는 값이 t₀ = ' + t0 + '초의 순간 속도입니다.') + ' Δt를 아예 0으로 하면 Δx도 0이 되어 0/0이 됩니다. 「한 순간에는 멈춰 있다」는 말은 이 0/0을 0으로 읽은 것입니다.</p>'
        };
      },
      note: ({rows, v}, {motion, t0}) => [ARROW_MOTION[motion].name + ' · t₀ = ' + t0 + '초 · Δt = ' + sci(rows.at(-1).dt), '평균 속도 ' + f4(rows.at(-1).avg) + ' → ' + v + ' m/s']
    }
  },

  'hilbert-hotel': {
    title: '방이 꽉 찬 무한 호텔에 손님을 더 받을 수 있을까?',
    rule: '방이 1번, 2번, 3번, … 끝없이 있는 호텔이 모두 차 있습니다. 새 손님이 오면 지배인은 원래 손님들을 규칙에 따라 옮겨 빈 방을 만듭니다. 손님이 오는 방식을 골라 보세요.',
    prompt: '꽉 찬 호텔에 손님 한 명, 열 명, 끝없이 많은 손님이 탄 버스, 그런 버스가 끝없이 많이 와도 모두 방을 줄 수 있을까요?',
    guide: '<p>다비트 힐베르트가 1924년 강연에서 든 예입니다. 무한 집합은 자기 일부와 하나씩 짝지을 수 있습니다(n번 → n+1번). 그래서 「꽉 찼다」와 「더 들어갈 수 없다」가 무한에서는 같은 말이 아닙니다. 버스가 끝없이 와도 (버스, 자리) 쌍을 대각선 순서로 세면 모두 방을 받습니다. 그러나 실수처럼 셀 수 없는 무한(칸토어의 대각선)은 이 호텔에 다 들어갈 수 없습니다.</p>',
    source: 'https://en.wikipedia.org/wiki/Hilbert%27s_paradox_of_the_Grand_Hotel', sourceName: '위키백과 (영문)',
    params: {
      inputs: [{name: 'event', label: '오는 손님', kind: 'select', options: [['one', '한 명'], ['k', 'k명'], ['bus', '끝없이 많은 손님이 탄 버스 1대'], ['buses', '그런 버스가 끝없이 많이']], initial: 'one'},
        {name: 'k', label: 'k명일 때 손님 수', min: 1, max: 60, initial: 10}],
      live: true,
      compute: ({event, k}) => ({R: hilbertRooms(event, k, 60)}),
      render({R}, {event, k}) {
        const rule = {one: '원래 n번 방 손님 → n+1번 방. 비는 1번 방에 새 손님.', k: '원래 n번 방 손님 → n+' + k + '번 방. 비는 1~' + k + '번 방에 새 손님.', bus: '원래 n번 방 손님 → 2n번(짝수) 방. 버스 s번 자리 손님 → 2s−1번(홀수) 방.', buses: '원래 손님을 「0번 버스」로 보고, b번 버스 s번 자리 손님을 (b + s)가 작은 쌍부터 대각선 순서로 1, 2, 3, …번 방에 넣습니다.'}[event];
        const empty = R.slice(1).filter(g => !g).length, nNew = R.slice(1).filter(g => g?.kind === 'new').length;
        return {
          metric: '1~60번 방 가운데 빈 방 ' + empty + '개 · 새 손님 ' + nNew + '명 · 원래 손님 ' + (60 - empty - nNew) + '명',
          html: '<p class="callout">옮기는 규칙: ' + rule + '</p>' + hotelFig(R)
            + '<p>어느 손님도 방을 잃지 않고, 두 사람이 한 방을 쓰지도 않습니다. 원래 손님은 모두 「다음 방」이 있어서 옮길 곳이 늘 있습니다. 유한한 호텔이었다면 맨 끝 방 손님이 갈 곳이 없었을 것입니다.</p>'
        };
      },
      note: (_, {event, k}) => [{one: '한 명', k: k + '명', bus: '버스 1대', buses: '버스 끝없이'}[event] + ' 도착', '빈 방 없이 모두 배정'],
      extras: [{summary: '버스가 끝없이 올 때 방 번호표 보기 (대각선 순서)', render: () => {
        const rows = []; for (let b = 0; b < 7; b++) { const r = [b ? b + '번 버스' : '원래 손님']; for (let s = 0; s < 7; s++) r.push(cantorPair(b, s)); rows.push(r); }
        return '<p>칸의 수가 그 손님의 새 방 번호입니다. 오른쪽 위에서 왼쪽 아래로 비스듬한 줄을 차례로 채우면 모든 칸이 언젠가 번호를 받습니다.</p>' + table(['', '1번 자리', '2', '3', '4', '5', '6', '7'], rows);
      }}]
    }
  },

  galileo: {
    title: '제곱수는 자연수보다 적을까, 같을까?',
    rule: '1부터 N까지 수에서 제곱수(또는 다른 수)가 몇 개인지 세어 비율을 봅니다. 그리고 자연수 n과 n²을 하나씩 짝지어 봅니다.',
    prompt: 'N을 키우면 제곱수의 비율은 0에 다가갑니다. 그런데 모든 자연수는 제곱수 하나와 짝이 됩니다. 어느 쪽이 더 많을까요?',
    guide: '<p>갈릴레오가 1638년 『새로운 두 과학』에서 지적했습니다. 그는 「같다, 많다, 적다는 무한에는 쓸 수 없다」고 결론 내렸습니다. 250년 뒤 칸토어는 「하나씩 남김없이 짝지을 수 있으면 크기(기수)가 같다」고 정했습니다. 이 기준으로 자연수·짝수·제곱수·소수는 모두 같은 크기입니다. 비율(밀도)과 개수(기수)는 서로 다른 질문입니다.</p>',
    source: 'https://en.wikipedia.org/wiki/Galileo%27s_paradox', sourceName: '위키백과 (영문)',
    params: {
      inputs: [{name: 'kind', label: '셀 수', kind: 'select', options: Object.entries(GAL), initial: 'squares'}, {name: 'N', label: '1부터 N까지', min: 10, max: 1000000, initial: 10000}],
      live: true,
      compute: ({kind, N}) => ({c: galileoCount(kind, N)}),
      render({c}, {kind, N}) {
        const pts = []; for (let j = 1; 10 ** j <= N; j++) pts.push([j, galileoCount(kind, 10 ** j) / 10 ** j]);
        if (pts.at(-1)[0] !== Math.log10(N)) pts.push([Math.log10(N), c / N]);
        return {
          metric: '1~' + fmtNum(N) + '에 ' + galName(kind) + ' ' + fmtNum(c) + '개 · 비율 ' + (100 * c / N).toFixed(3) + '%',
          html: pairFig(kind)
            + axisChart({series: [{points: pts, label: galName(kind) + '의 비율'}], xLabel: 'N = 10^x', yLabel: '1~N 가운데 비율', domain: {x: [1, Math.max(2, pts.at(-1)[0])], y: [0, .6]}, aria: 'N에 따른 비율'})
            + '<p>' + (kind === 'evens' ? '짝수는 비율이 늘 절반입니다.' : '비율은 N이 커질수록 0에 가까워집니다.') + ' 그래도 위 그림처럼 1번째, 2번째, 3번째, …로 자연수와 하나씩 짝을 지을 수 있어서, 칸토어의 기준으로는 자연수와 개수가 같습니다.</p>'
        };
      },
      note: ({c}, {kind, N}) => [galName(kind) + ' · N = ' + fmtNum(N), fmtNum(c) + '개 (' + (100 * c / N).toFixed(3) + '%)']
    }
  },

  'point-nine': {
    title: '0.999…는 1보다 조금 작을까, 1과 같을까?',
    rule: '0.9, 0.99, 0.999, …처럼 9를 늘려 1과의 차이를 봅니다. 그리고 1과 0.999… 사이에 들어갈 수를 직접 적어 봅니다.',
    prompt: '1과 0.999… 사이에 끼울 수 있는 수가 있을까요? 없다면 둘은 같은 수일까요?',
    guide: '<p>0.999…는 「9를 끝없이 쓴 수」, 곧 0.9, 0.99, 0.999, …가 다가가는 값(극한)을 뜻합니다. 차이 1 − 0.99…9는 10⁻ᵏ이라 어떤 양수보다도 작아지므로 극한은 1입니다. 다른 증명도 있습니다: 1/3 = 0.333…의 양쪽에 3을 곱하면 1 = 0.999…, x = 0.999…라 하면 10x − x = 9이므로 x = 1. 서로 다른 두 실수 사이에는 늘 다른 수(예: 두 수의 평균)가 있다는 사실과도 맞습니다.</p>',
    source: 'https://en.wikipedia.org/wiki/0.999...', sourceName: '위키백과 (영문)',
    params: {
      inputs: [{name: 'k', label: '9를 몇 개 쓸까', kind: 'range', min: 1, max: 15, initial: 3}, {name: 'between', label: '1과 0.999… 사이에 끼울 수', kind: 'text', initial: '0.99995', max: 60}],
      live: true,
      compute: ({between}) => ({b: pointNineBeat(between)}),
      render({b}, {k, between}) {
        const nines = '0.' + '9'.repeat(k), gap = '0.' + '0'.repeat(k - 1) + '1';
        const verdict = !b.ok ? '「' + esc(between) + '」은 소수로 읽을 수 없습니다. 0.9999처럼 적어 보세요.'
          : b.ge1 ? esc(between) + '은(는) 1보다 작지 않습니다. 1보다 작은 수를 적어 보세요.'
            : esc(between) + '은(는) 0.' + '9'.repeat(b.k) + '(9가 ' + b.k + '개)보다 작습니다. 0.999…는 9가 끝없이 이어지므로 이미 그보다 큽니다. <b>사이에 끼울 수 없습니다.</b>';
        return {
          metric: '1 − ' + nines + ' = ' + gap + ' (= 10^−' + k + ')',
          html: zoomFig(k) + '<p class="callout">' + verdict + '</p>'
            + table(['생각', '계산'], [['1/3의 세 배', '1/3 = 0.333… → 3 × 0.333… = 0.999… = 3 × 1/3 = 1'], ['열 배 빼기', 'x = 0.999… → 10x = 9.999… → 10x − x = 9 → x = 1'], ['틈의 크기', '1 − 0.99…9(9가 k개) = 10⁻ᵏ → 어떤 양수보다도 작아짐 → 틈은 0']])
            + '<p>9를 ' + k + '개 쓰면 아직 ' + gap + '만큼 모자랍니다. 그러나 0.999…는 「어느 k에서 멈춘 수」가 아니라 이 수들이 다가가는 값이므로 차이가 남지 않습니다.</p>'
        };
      },
      note: ({b}, {k, between}) => ['9를 ' + k + '개, 끼울 수 「' + String(between).slice(0, 20) + '」', b.ok && !b.ge1 ? '9가 ' + b.k + '개면 이미 더 큼' : '—']
    }
  },

  grandi: {
    title: '1 − 1 + 1 − 1 + …의 합은 0일까, 1일까, 1/2일까?',
    rule: '1과 −1을 번갈아 끝없이 더합니다. 괄호를 묶는 방법을 바꿔 보고, 부분합과 그 평균을 그래프로 봅니다.',
    prompt: '괄호를 어떻게 묶느냐에 따라 0도 되고 1도 되는 것 같습니다. 이 급수의 「합」은 무엇이라고 해야 할까요?',
    guide: '<p>1703년 그란디가 다룬 급수입니다. 부분합이 1, 0, 1, 0, …으로 한 값에 다가가지 않으므로 보통 뜻의 합은 <b>없습니다</b>(발산). 끝없는 합에서는 괄호를 마음대로 묶을 수 없습니다. 다만 부분합의 평균(체사로 합)이나, 1 − x + x² − … = 1/(1 + x)에서 x를 1에 다가가게 하는 방법(아벨 합)으로는 1/2이라는 값을 줄 수 있습니다. 합을 어떻게 정의하느냐가 답을 정합니다.</p>',
    source: 'https://en.wikipedia.org/wiki/Grandi%27s_series', sourceName: '위키백과 (영문)',
    params: {
      inputs: [{name: 'n', label: '더한 항 수', kind: 'range', min: 2, max: 60, initial: 12}, {name: 'x', label: '아벨 합의 x (1 − x + x² − …)', kind: 'range', min: 0, max: .99, step: .01, initial: .9}],
      live: true,
      compute: ({n}) => grandi(n),
      render({S, C}, {n, x}) {
        const terms = '1 ' + Array.from({length: Math.min(n, 12) - 1}, (_, i) => i % 2 ? '+ 1' : '− 1').join(' ') + (n > 12 ? ' …' : '');
        let ab = 0; for (let i = 0; i < 3000; i++) ab += (-x) ** i;
        return {
          metric: n + '항까지 부분합 ' + S.at(-1) + ' · 부분합 평균 ' + f4(C.at(-1)) + ' · x = ' + x + '일 때 1/(1+x) = ' + f4(1 / (1 + x)),
          html: table(['묶는 방법', '모양', '나오는 값'], [['둘씩 앞에서', '(1 − 1) + (1 − 1) + …', '0 + 0 + … = 0'], ['첫 항 빼고 둘씩', '1 + (−1 + 1) + (−1 + 1) + …', '1 + 0 + … = 1'], ['S로 놓기', 'S = 1 − (1 − 1 + 1 − …) = 1 − S', 'S = 1/2']])
            + '<p class="callout">더한 항: ' + terms + '</p>'
            + axisChart({series: [{points: S.map((s, i) => [i + 1, s]), label: '부분합'}, {points: C.map((c, i) => [i + 1, c]), label: '부분합의 평균', dots: false}], xLabel: '항 수', yLabel: '값', hline: {y: .5, label: '1/2'}, domain: {x: [1, n], y: [0, 1]}, aria: '그란디 급수의 부분합'})
            + '<p>부분합은 1과 0을 오가며 멈추지 않습니다. 그 평균은 1/2에 다가갑니다. 아벨 방법으로 x = ' + x + '이면 1 − x + x² − … = ' + f4(ab) + ' = 1/(1+x)이고, x가 1에 다가가면 1/2이 됩니다. 묶는 방법마다 답이 다른 것은 「끝없는 합에서도 괄호를 옮겨도 된다」는 생각이 틀렸기 때문입니다.</p>'
        };
      },
      note: ({S, C}, {n}) => [n + '항', '부분합 ' + S.at(-1) + ' · 평균 ' + f4(C.at(-1))]
    }
  },

  'riemann-rearrange': {
    title: '같은 수들을 순서만 바꿔 더하면 합이 달라질까?',
    rule: '1 − 1/2 + 1/3 − 1/4 + …의 합은 약 0.693(ln 2)입니다. 이 항들을 하나도 빼거나 더하지 않고 순서만 바꿉니다: 합이 목표보다 작으면 아직 안 쓴 양수 항을, 크면 음수 항을 씁니다.',
    prompt: '덧셈은 순서를 바꿔도 결과가 같다고 배웠습니다. 끝없이 많은 수를 더할 때도 그럴까요?',
    guide: '<p>리만의 재배열 정리(1854년 무렵)입니다. 양수 항만 더해도 무한대, 음수 항만 더해도 −무한대로 가는 급수(조건수렴)는 순서를 바꾸면 <b>어떤 실수든</b> 합으로 만들 수 있고, 발산하게도 할 수 있습니다. 반면 각 항의 절댓값의 합이 유한한 급수(절대수렴)는 순서를 바꿔도 합이 같습니다. 유한한 덧셈의 교환법칙이 무한에서는 그대로 통하지 않는 예입니다.</p>',
    source: 'https://en.wikipedia.org/wiki/Riemann_series_theorem', sourceName: '위키백과 (영문)',
    params: {
      inputs: [{name: 'target', label: '만들고 싶은 합', min: -2, max: 3, step: .1, initial: 1.5}, {name: 'n', label: '쓸 항 수', min: 10, max: 20000, initial: 300}],
      button: '순서 바꿔 더하기',
      compute: ({target, n}) => ({g: riemannGreedy(target, n), o: altHarmonic(n)}),
      render({g, o}, {target, n}) {
        const first = g.terms.map((d, i) => (d > 0 ? (i ? ' + ' : '') + (d === 1 ? '1' : '1/' + d) : ' − 1/' + -d)).join('') + ' …';
        return {
          metric: n + '항: 순서 바꾼 합 ' + g.S.at(-1).toFixed(5) + ' (목표 ' + target + ') · 원래 순서 합 ' + o.at(-1).toFixed(5),
          html: '<p class="callout">바꾼 순서: ' + first + '</p>'
            + axisChart({series: [{points: thin(g.S.map((s, i) => [i + 1, s])), label: '순서 바꾼 부분합', dots: false}, {points: thin(o.map((s, i) => [i + 1, s])), label: '원래 순서', dots: false}], xLabel: '항 수', yLabel: '부분합', hline: {y: target, label: '목표 ' + target}, aria: '두 순서의 부분합'})
            + '<p>양수 항 ' + fmtNum(g.used.pos) + '개, 음수 항 ' + fmtNum(g.used.neg) + '개를 썼습니다. 양수 항(1, 1/3, 1/5, …)만 더해도 끝없이 커지고 음수 항만 더해도 끝없이 작아지므로, 어떤 목표든 넘었다 돌아오기를 계속할 수 있습니다. 항이 점점 작아지니 흔들림도 0으로 줄어 목표값에 다가갑니다.</p>'
        };
      },
      note: ({g}, {target, n}) => ['목표 ' + target + ' · ' + n + '항', '합 ' + g.S.at(-1).toFixed(5)],
      extras: [{summary: '양수 a개, 음수 b개씩 번갈아 더하면? (규칙 있는 재배열)', render: () => {
        const rows = [[1, 1], [2, 1], [1, 2], [3, 1], [1, 4], [4, 1]].map(([a, b]) => { const S = riemannPattern(a, b, 6000); return [a, b, S.at(-1).toFixed(5), (Math.log(2) + Math.log(a / b) / 2).toFixed(5)]; });
        return '<p>양수 항 a개 다음 음수 항 b개를 되풀이해 6000번 묶음까지 더했습니다. 이론값은 ln 2 + ½ ln(a/b)입니다. 양수 하나·음수 넷이면 합이 0이 됩니다.</p>' + table(['양수 a', '음수 b', '실험 합', '이론값'], rows);
      }}]
    }
  },

  'book-stack': {
    title: '책을 쌓아 탁자 밖으로 얼마나 멀리 내밀 수 있을까?',
    rule: '같은 책 n권을 탁자 끝에 쌓아, 떨어지지 않는 한에서 맨 위 책을 최대한 멀리 내밉니다. 위에서 k번째 책은 바로 아래 책보다 책 길이의 1/(2k)만큼 더 내밀 수 있습니다.',
    prompt: '책을 충분히 많이 쌓으면 맨 위 책이 탁자에서 완전히 벗어날 수 있을까요? 책 두 권 길이, 열 권 길이도 가능할까요?',
    guide: '<p>내민 길이는 ½(1 + 1/2 + 1/3 + … + 1/n), 곧 조화수 Hₙ의 절반입니다. 조화급수는 끝없이 커지므로(14세기 오렘이 증명) 책만 충분하면 <b>얼마든지</b> 멀리 내밀 수 있습니다. 다만 아주 느립니다. 한 권 길이는 4권, 두 권 길이는 31권, 세 권 길이는 227권이 필요합니다. 「끝없이 커지지만 아주 천천히」라는 조화급수의 성질을 손으로 만질 수 있는 예입니다.</p>',
    source: 'https://en.wikipedia.org/wiki/Block-stacking_problem', sourceName: '위키백과 (영문)',
    params: {
      inputs: [{name: 'n', label: '책 수', kind: 'range', min: 1, max: 40, initial: 4}],
      live: true,
      compute: ({n}) => bookStack(n),
      render({over}, {n}) {
        const pts = []; for (let i = 1; i <= 40; i++) pts.push([i, harmonic(i) / 2]);
        return {
          metric: n + '권: 맨 위 책이 탁자 끝에서 ' + f4(over) + '권 길이만큼 나감' + (over > 1 ? ' · 탁자를 완전히 벗어남' : ''),
          html: booksFig(n)
            + axisChart({series: [{points: pts.slice(0, n), label: '지금까지 쌓은 책'}, {points: pts, label: '40권까지', dots: false}], xLabel: '책 수', yLabel: '내민 길이(권)', hline: {y: 1, label: '한 권 길이'}, aria: '책 수에 따른 내민 길이'})
            + table(['내밀고 싶은 길이', '필요한 책 수'], [1, 2, 3, 4, 5].map(L => [L + '권 길이', fmtNum(booksFor(L)) + '권']).concat([['10권 길이', '약 ' + sci(Math.round(Math.exp(20 - .5772156649))) + '권']]))
            + '<p>내민 길이는 ½(1 + 1/2 + … + 1/' + n + ') = ' + f4(over) + '입니다. 이 합은 한계 없이 커지지만, 길이를 하나 늘릴 때마다 필요한 책이 약 7.4배(e²배)씩 늘어납니다.</p>'
        };
      },
      note: ({over}, {n}) => [n + '권', f4(over) + '권 길이 내밂']
    }
  },

  'ant-rope': {
    title: '계속 늘어나는 고무줄 끝까지 개미가 갈 수 있을까?',
    rule: '길이 L₀ m인 고무줄의 한쪽 끝에서 개미가 초속 v m로 기어갑니다. 고무줄은 1초마다 s m씩 고르게 늘어나고, 개미도 함께 끌려갑니다.',
    prompt: '고무줄이 개미보다 훨씬 빨리 늘어나도 개미는 언젠가 반대쪽 끝에 닿을까요?',
    guide: '<p>개미가 간 거리를 「전체 고무줄의 몇 %」로 보면, 고무줄이 늘어나도 그 비율은 줄지 않습니다. 짧은 시간 dt 동안 늘어나는 비율은 v·dt/(L₀ + st)이고, 그 합 (v/s)·ln(1 + st/L₀)은 조화급수처럼 끝없이 커지므로 언젠가 1(=100%)에 닿습니다. 걸리는 시간은 (L₀/s)(e^(s/v) − 1)초입니다. 고무줄 1 km가 초당 1 km 늘고 개미가 초속 1 cm라면 10의 4만 제곱 년도 넘게 걸립니다. 그래도 유한합니다.</p>',
    source: 'https://en.wikipedia.org/wiki/Ant_on_a_rubber_rope', sourceName: '위키백과 (영문)',
    params: {
      inputs: [{name: 'L0', label: '처음 길이 L₀', min: 1, max: 100, initial: 4, unit: 'm'}, {name: 's', label: '1초마다 늘어나는 길이 s', min: 0, max: 20, step: .5, initial: 4, unit: 'm'}, {name: 'v', label: '개미 속도 v', min: .5, max: 10, step: .5, initial: 1, unit: 'm/초'}],
      button: '개미 출발',
      compute: ({L0, s, v}) => antRope(L0, s, v),
      render({T: Tm, frac}, {L0, s, v}) {
        const pts = [], rope = []; for (let i = 0; i <= 80; i++) { const t = Tm * i / 80; pts.push([t, Math.min(1, frac(t)) * (L0 + s * t)]); rope.push([t, L0 + s * t]); }
        return {
          metric: '끝에 닿는 시간 ' + sci(Tm) + '초' + (Tm >= 60 ? ' (' + duration(Tm) + ')' : '') + ' · 그때 고무줄 ' + sci(L0 + s * Tm) + ' m',
          html: ropeFig(L0, s, Tm, frac)
            + axisChart({series: [{points: rope, label: '고무줄 끝', dots: false}, {points: pts, label: '개미 위치', dots: false}], xLabel: '시간(초)', yLabel: '위치(m)', aria: '시간에 따른 개미와 고무줄 끝'})
            + '<p>' + (s ? '고무줄은 1초에 ' + s + ' m 늘어 개미(초속 ' + v + ' m)보다 ' + (s / v).toFixed(1) + '배 빠르지만, 개미가 간 몫은 줄지 않고 조금씩 쌓입니다. 시간은 (L₀/s)(e^(s/v) − 1)이라 s/v가 1 커질 때마다 약 2.7배(e배)로 늘어납니다.' : '고무줄이 늘지 않으면 L₀/v초면 됩니다.') + '</p>'
        };
      },
      note: ({T: Tm}, {L0, s, v}) => ['L₀ ' + L0 + ' m · 늘어남 ' + s + ' m/초 · 개미 ' + v + ' m/초', duration(Tm)]
    }
  },

  'gabriel-horn': {
    title: '페인트로 채울 수는 있는데 겉을 칠할 수는 없는 나팔?',
    rule: 'y = 1/x (x ≥ 1)의 그래프를 x축으로 한 바퀴 돌려 나팔을 만듭니다. 나팔 길이 a를 늘리며 안을 채우는 부피와 겉넓이를 계산합니다.',
    prompt: '나팔을 끝없이 길게 하면 부피와 겉넓이는 각각 어떻게 될까요? 안을 페인트로 채울 수 있다면 겉도 칠할 수 있지 않을까요?',
    guide: '<p>토리첼리가 1643년에 발견해 당시 학자들을 놀라게 한 도형입니다. 부피는 π(1 − 1/a)라 a가 끝없이 커져도 π를 넘지 않습니다. 겉넓이는 2π·ln a보다 커서 끝없이 커집니다. 「π만큼의 페인트로 안을 채우면 안쪽 면은 다 칠해진 것 아닌가?」라는 역설은, 수학의 페인트는 두께가 0인 막으로 칠할 수 있지만 실제 페인트는 분자 크기의 두께가 있어서 좁아지는 끝으로 들어갈 수 없다는 점에서 풀립니다.</p>',
    source: 'https://en.wikipedia.org/wiki/Gabriel%27s_horn', sourceName: '위키백과 (영문)',
    params: {
      inputs: [{name: 'a', label: '나팔 길이 a', kind: 'select', options: [[2, '2'], [10, '10'], [100, '100'], [1000, '1,000'], [1000000, '100만'], [1e12, '1조']], initial: 10}],
      live: true,
      compute: ({a}) => gabriel(a),
      render({V, A, lowA}, {a}) {
        const pv = [], pa = []; for (let j = 0; j <= 48; j++) { const g = gabriel(10 ** (j / 4)); pv.push([j / 4, g.V]); pa.push([j / 4, g.A]); }
        return {
          metric: '부피 ' + f4(V) + ' (π의 ' + (100 * V / Math.PI).toFixed(4) + '%) · 겉넓이 ' + f2(A),
          html: hornFig(a)
            + axisChart({series: [{points: pa, label: '겉넓이', dots: false}, {points: pv, label: '부피', dots: false}], xLabel: '나팔 길이 a = 10^x', yLabel: '부피와 겉넓이', hline: {y: Math.PI, label: 'π'}, aria: '나팔 길이에 따른 부피와 겉넓이'})
            + table(['', '식', '길이 ' + fmtNum(a)], [['부피', 'π(1 − 1/a)', f4(V)], ['겉넓이', '2π∫₁ᵃ (1/x)√(1 + 1/x⁴) dx', f2(A)], ['겉넓이의 아래쪽 한계', '2π ln a', f2(lowA)]])
            + '<p>길이를 10배 할 때마다 부피는 거의 그대로(π에 다가감)인데, 겉넓이는 약 2π ln 10 ≈ 14.5씩 늘어납니다. 반지름이 1/x로 줄어드는 빠르기가 부피(반지름의 제곱에 비례)는 유한하게 만들지만, 겉넓이(반지름에 비례)는 유한하게 만들지 못합니다.</p>'
        };
      },
      note: ({V, A}, {a}) => ['나팔 길이 ' + fmtNum(a), '부피 ' + f4(V) + ' · 겉넓이 ' + f2(A)]
    }
  },

  koch: {
    title: '둘레는 끝없이 길어지는데 넓이는 유한한 눈송이?',
    rule: '정삼각형에서 시작해, 모든 변을 세 등분하고 가운데 1/3 위에 바깥으로 작은 정삼각형을 붙입니다. 이 단계를 되풀이하며 변의 수, 둘레, 넓이를 봅니다.',
    prompt: '단계를 끝없이 되풀이하면 둘레와 넓이는 각각 어떻게 될까요? 둘레가 끝없이 긴 도형이 종이 한 장 안에 들어갈 수 있을까요?',
    guide: '<p>헬게 폰 코흐가 1904년에 발표한 곡선입니다. 한 단계마다 변의 수는 4배, 변 길이는 1/3이 되어 둘레는 4/3배씩 늘어 끝없이 길어집니다. 넓이는 처음 삼각형의 1 + 1/3 + 4/27 + …로 늘지만 이 등비급수의 합은 8/5배에서 멈춥니다. 어느 점에서도 매끈한 접선이 없는 곡선이며, 차원이 1과 2 사이(log 4 / log 3 ≈ 1.26)인 프랙털의 대표 예입니다.</p>',
    source: 'https://en.wikipedia.org/wiki/Koch_snowflake', sourceName: '위키백과 (영문)',
    params: {
      inputs: [{name: 'n', label: '단계', kind: 'range', min: 0, max: 7, initial: 2}],
      live: true,
      compute: ({n}) => kochStats(n),
      render({sides, perim, area}, {n}) {
        const rows = []; for (let i = 0; i <= 7; i++) { const s = kochStats(i); rows.push(Object.assign([i, fmtNum(s.sides), f4(s.perim), f4(s.area)], {on: i === n})); }
        const pp = rows.map((_, i) => [i, kochStats(i).perim]), pa = rows.map((_, i) => [i, kochStats(i).area]);
        return {
          metric: n + '단계: 변 ' + fmtNum(sides) + '개 · 둘레 ' + f4(perim) + ' (처음의 ' + f2(perim / 3) + '배) · 넓이 처음의 ' + f4(area) + '배',
          html: kochFig(n)
            + axisChart({series: [{points: pp, label: '둘레(처음 변 길이 1)'}, {points: pa, label: '넓이(처음 삼각형 = 1)'}], xLabel: '단계', yLabel: '둘레와 넓이', hline: {y: 1.6, label: '넓이 한계 8/5'}, aria: '단계에 따른 둘레와 넓이'})
            + table(['단계', '변의 수', '둘레', '넓이(배)'], rows)
            + '<p>둘레는 한 단계마다 4/3배라 30단계면 약 ' + fmtNum(Math.round(kochStats(30).perim)) + '이 됩니다. 넓이는 1.6배에 다가갈 뿐 넘지 않습니다. 눈송이 전체는 처음 삼각형을 둘러싼 원 안에 늘 들어 있습니다.</p>'
        };
      },
      note: ({perim, area}, {n}) => [n + '단계', '둘레 ' + f4(perim) + ' · 넓이 ' + f4(area) + '배']
    }
  }
};
