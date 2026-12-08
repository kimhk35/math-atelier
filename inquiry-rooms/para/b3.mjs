// 역설 3묶음(목록 21~30번, 제논 제외): 벤포드·세 죄수·엘리베이터·콩도르세·투표 방식·앨라배마·브라에스·죄수의 딜레마·아킬레스.
import {benfordP, benfordData, prisonerSample, prisonerTrial, prisonerTheory, elevatorState, elevatorTrial, elevatorTheory1,
  pairwise, condorcetWinner, randomElectionCycle, votingWinners, runoff, instantRunoff, hamilton, webster, apportionScan,
  braessEq, PD_STRATS, pdGame, pdTournament, achillesStages} from '../model.mjs';
import {pct, fmtNum, esc} from '../lab-core.mjs';
import {bars} from '../common.mjs';
import {fig} from '../viz-prob.mjs';
import {axisChart} from '../viz.mjs';
import {seededRandom} from '../repeat.mjs';
import {seedInput} from './b1.mjs';

const T = (x, y, s, cls = 'tk', anchor = 'start') => '<text class="' + cls + '" x="' + x + '" y="' + y + '" text-anchor="' + anchor + '">' + esc(s) + '</text>';
const wiki = name => 'https://en.wikipedia.org/wiki/' + name;
const f1 = x => x.toFixed(1), f2 = x => x.toFixed(2);
const share = (a, b) => b ? pct(a / b) : '—';
// 죄수의 딜레마 대회 결과를 실제 순위대로 읽어 주는 설명
function pdVerdict(t, order) {
  const rank = k => order.indexOf(k) + 1, mostWins = [...t.keys].sort((x, y) => t.wins[y] - t.wins[x])[0];
  return '이번 대회 1위는 「' + PD_STRATS[order[0]].name + '」, 맞대응은 ' + rank('tft') + '위, 「늘 배신」은 ' + rank('alld') + '위입니다. '
    + '맞대결에서 가장 많이 이긴 전략은 「' + PD_STRATS[mostWins].name + '」입니다. 이기는 횟수와 총점은 다릅니다. 협력하는 전략끼리 만나면 둘 다 점수를 많이 모으기 때문입니다. '
    + '이 대회는 전략이 여섯 개뿐이라, 액설로드 대회(1차 14개, 2차 60여 개)와 순위가 다를 수 있습니다. 실수 확률을 올리면 협력이 자주 깨져 순위가 크게 흔들립니다. 재현 번호를 바꿔 가며 확인해 보세요.';
}
const arrow = (x1, y1, x2, y2, cls = 'arw', cut = 0) => {
  const L = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / L, uy = (y2 - y1) / L, sx = x1 + ux * cut, sy = y1 + uy * cut, ex = x2 - ux * cut, ey = y2 - uy * cut, a = Math.atan2(uy, ux);
  const head = [a + 2.6, a - 2.6].map(t => (ex + 11 * Math.cos(t)).toFixed(1) + ' ' + (ey + 11 * Math.sin(t)).toFixed(1));
  return '<path class="' + cls + '" d="M' + sx.toFixed(1) + ' ' + sy.toFixed(1) + 'L' + ex.toFixed(1) + ' ' + ey.toFixed(1) + 'M' + head[0] + 'L' + ex.toFixed(1) + ' ' + ey.toFixed(1) + 'L' + head[1] + '"/>';
};
const guessNote = (guess, label, value) => guess ? '<p class="callout">내 예상: <b>' + esc(guess) + '</b> → ' + label + ' <b>' + value + '</b></p>' : '';

// 벤포드: 첫 자리 수 막대(실험)와 이론 눈금
const BENFORD_KINDS = [['pow2', '2의 거듭제곱 (2, 4, 8, 16, …)'], ['fib', '피보나치 수 (1, 1, 2, 3, 5, …)'], ['growth', '해마다 불어나는 마을 인구'], ['mult', '무작위 수 네 개를 곱한 값'], ['uniform', '1~999에서 고르게 뽑은 수']];
function benfordFig(counts, n) {
  const L = 40, B = 210, Tp = 14, w = 52, max = Math.max(.35, ...counts.slice(1).map(c => c / n));
  const Y = v => B - v * (B - Tp) / max;
  let body = '<path class="axis" d="M' + L + ' ' + Tp + 'V' + B + 'H' + (L + 9 * w + 8) + '"/>';
  for (let d = 1; d <= 9; d++) {
    const x = L + 6 + (d - 1) * w, r = counts[d] / n, t = benfordP(d);
    body += '<rect class="bf" x="' + x + '" y="' + Y(r).toFixed(1) + '" width="' + (w - 14) + '" height="' + (B - Y(r)).toFixed(1) + '" data-tip="첫 자리 ' + d + ': ' + fmtNum(counts[d]) + '개 (' + pct(r) + ') · 벤포드 ' + pct(t) + '"/>'
      + '<path class="hline" d="M' + (x - 4) + ' ' + Y(t).toFixed(1) + 'H' + (x + w - 10) + '"/>' + T(x + (w - 14) / 2, B + 17, String(d), 'tk', 'middle');
  }
  body += '<g class="tick">' + T(L - 5, Tp + 5, pct(max), '', 'end') + T(L - 5, B + 4, '0%', '', 'end') + '</g>' + T(L + 9 * w - 30, B + 34, '첫 자리 수', 'muted-t', 'end');
  return fig(520, B + 42, '첫 자리 수 1~9의 비율', body, '막대가 실험에서 센 비율, 붉은 점선이 벤포드 법칙의 값 log₁₀(1 + 1/d)입니다. 막대에 마우스를 올리면 개수가 보입니다.');
}

// 세 죄수: 처음 40번. 칸 세 개(A·B·C) 중 진한 칸이 사면된 사람, 붉은 테두리가 간수가 이름을 댄 사람
function prisonerStrip(first) {
  const L = 22, c = 12, h = 15; let body = ['A', 'B', 'C'].map((s, i) => T(L - 6, 16 + i * h + 10, s, 'tk sm', 'end')).join('');
  first.forEach((t, j) => {
    let g = '<g class="fam' + (t.said === 1 ? '' : ' out') + '">';
    for (let i = 0; i < 3; i++) g += '<rect class="' + (t.pardon === i ? 'g-win' : 'g-lose') + '" x="' + (L + j * c) + '" y="' + (16 + i * h) + '" width="' + (c - 2) + '" height="' + (h - 2) + '"/>';
    g += '<rect class="nx" x="' + (L + j * c - .5) + '" y="' + (16 + t.said * h - .5) + '" width="' + (c - 1) + '" height="' + (h - 1) + '" data-tip="' + (j + 1) + '번째: ' + 'ABC'[t.pardon] + ' 사면, 간수는 「' + 'ABC'[t.said] + ' 처형」"/></g>';
    body += g;
  });
  return fig(L + first.length * c + 4, 16 + 3 * h + 4, '처음 ' + first.length + '번의 결과', body, '세로 한 줄이 한 번입니다. 진한 칸이 사면된 사람, 붉은 테두리가 간수가 「처형된다」고 말한 사람입니다. 간수가 C라고 말한 경우는 흐리게 뺐습니다.');
}

// 엘리베이터: 건물 단면과 처음 시행의 엘리베이터 위치
function buildingFig(N, f, phases) {
  const top = 14, H = 250, h = H / (N - 1), Y = fl => top + (N - fl) * h, k = phases.length, sw = Math.min(30, 300 / k), L = 120;
  let body = '<rect class="above" x="' + L + '" y="' + top + '" width="' + (k * sw) + '" height="' + (Y(f) - top).toFixed(1) + '"/>';
  for (let fl = 1; fl <= N; fl++) if (fl === 1 || fl === N || fl === f || N <= 20 || fl % 5 === 0) body += '<path class="' + (fl === f ? 'flr me' : 'flr') + '" d="M' + (L - 8) + ' ' + Y(fl).toFixed(1) + 'H' + (L + k * sw + 8) + '"/>' + T(L - 14, Y(fl) + 4, fl + '층', fl === f ? 'win' : 'muted-t', 'end');
  phases.forEach((s, i) => {
    const st = elevatorState(N, s), x = L + i * sw + 3, y = Y(st.pos);
    body += '<rect class="elv" x="' + x + '" y="' + (y - 8).toFixed(1) + '" width="' + (sw - 6) + '" height="16" rx="3" data-tip="' + (i + 1) + '번 엘리베이터: ' + f1(st.pos) + '층, ' + (st.up ? '올라가는 중' : '내려가는 중') + '"/>' + T(x + (sw - 6) / 2, y + 4, st.up ? '▲' : '▼', 'tk on', 'middle');
  });
  const tx = L + k * sw + 40;
  body += T(tx, Y(f) - 30, '이 구간에 있는 엘리베이터는', 'muted-t') + T(tx, Y(f) - 12, '내려오면서 나를 만납니다', 'muted-t') + T(tx, Y(f) + 22, '나(' + f + '층)', 'win');
  return fig(520, H + top + 14, N + '층 건물과 엘리베이터 ' + k + '대', body, '색칠한 구간은 내 층보다 위입니다. 엘리베이터는 한 바퀴 도는 시간의 ' + pct((N - f) / (N - 1)) + '를 이 구간에서 보내기 때문에, 처음 만나는 엘리베이터는 내려오는 것일 때가 많습니다.');
}

// 콩도르세: 세 후보 맞대결 고리
function duelTriangle(win, cands, winner) {
  const pos = {A: [260, 34], B: [440, 230], C: [80, 230]}; let body = '';
  for (const [x, y] of [['A', 'B'], ['B', 'C'], ['C', 'A']]) {
    const a = win[x][y], b = win[y][x], [p, q] = a >= b ? [pos[x], pos[y]] : [pos[y], pos[x]], mx = (pos[x][0] + pos[y][0]) / 2, my = (pos[x][1] + pos[y][1]) / 2;
    body += a === b ? '<path class="arw off" d="M' + pos[x][0] + ' ' + pos[x][1] + 'L' + pos[y][0] + ' ' + pos[y][1] + '"/>' : arrow(p[0], p[1], q[0], q[1], 'arw hi', 34);
    const lab = a === b ? x + '·' + y + ' 비김 ' + a + ':' + b : (a > b ? x : y) + '가 ' + (a > b ? y : x) + '를 ' + Math.max(a, b) + ':' + Math.min(a, b);
    body += T(mx + (mx > 260 ? 14 : mx < 260 ? -14 : 0), my + (my > 200 ? 26 : 0), lab, 'tk', mx > 260 ? 'start' : mx < 260 ? 'end' : 'middle');
  }
  for (const k of cands) body += '<rect class="die' + (k === winner ? ' hi' : '') + '" x="' + (pos[k][0] - 30) + '" y="' + (pos[k][1] - 20) + '" width="60" height="40" rx="8"/>' + T(pos[k][0], pos[k][1] + 6, '후보 ' + k, 'tk st', 'middle');
  return fig(520, 270, '세 후보의 맞대결 결과', body, '화살표는 "맞대결에서 이긴다"를 뜻합니다. 화살표가 한 바퀴 돌면 모두를 이기는 후보가 없습니다.');
}

// 투표 묶음 표
const ballotTable = (ballots, caption) => '<table class="tri"><caption>' + caption + '</caption><thead><tr><th>순위</th>' + ballots.map(b => '<th>' + fmtNum(b.n) + '명</th>').join('') + '</tr></thead><tbody>'
  + [...ballots[0].order].map((_, i) => '<tr><td>' + (i + 1) + '위</td>' + ballots.map(b => '<td>' + b.order[i] + '</td>').join('') + '</tr>').join('') + '</tbody></table>';

// 브라에스 도로망
function roadFig(eq, open, c) {
  const S = [110, 140], A = [260, 40], Bn = [260, 240], E = [410, 140], N = eq.flow.reduce((a, b) => a + b, 0) || 1;
  const fSA = eq.flow[0] + eq.flow[2], fBE = eq.flow[1] + eq.flow[2], fAE = eq.flow[0], fSB = eq.flow[1], fAB = eq.flow[2];
  const road = (p, q, flow, label, dash, at) => { const w = (1.5 + 9 * flow / N).toFixed(1);
    return '<path class="road' + (dash ? ' off' : '') + '" style="stroke-width:' + w + '" d="M' + p[0] + ' ' + p[1] + 'L' + q[0] + ' ' + q[1] + '"><title>' + esc(label) + '</title></path>'
      + T(at[0], at[1], label, 'muted-t', at[2]); };
  let body = road(S, A, fSA, fmtNum(fSA) + '대 · ' + f1(fSA / 100) + '분 (차/100)', false, [170, 66, 'end']) + road(A, E, fAE, fmtNum(fAE) + '대 · 45분', false, [350, 66, 'start'])
    + road(S, Bn, fSB, fmtNum(fSB) + '대 · 45분', false, [170, 222, 'end']) + road(Bn, E, fBE, fmtNum(fBE) + '대 · ' + f1(fBE / 100) + '분 (차/100)', false, [350, 222, 'start'])
    + road(A, Bn, fAB, open ? '지름길 ' + fmtNum(fAB) + '대 · ' + c + '분' : '지름길 (막힘)', !open, [272, 144, 'start']);
  for (const [p, s] of [[S, '출발'], [A, '가'], [Bn, '나'], [E, '도착']]) body += '<circle class="stop" cx="' + p[0] + '" cy="' + p[1] + '" r="18"/>' + T(p[0], p[1] + 5, s, 'tk st', 'middle');
  return fig(520, 280, '도로망과 차량 흐름', body, '선이 굵을수록 차가 많습니다. 「차/100」 도로는 차가 많을수록 느려지고, 45분 도로는 늘 45분입니다.');
}

// 죄수의 딜레마: 처음 60판의 수
function moveStrip(ma, mb, la, lb) {
  const m = Math.min(60, ma.length), c = 8, L = 110; let body = T(L - 8, 22, la, 'tk sm', 'end') + T(L - 8, 40, lb, 'tk sm', 'end');
  for (let i = 0; i < m; i++) for (const [row, mv] of [[0, ma[i]], [1, mb[i]]]) body += '<rect class="mv ' + mv + '" x="' + (L + i * c) + '" y="' + (12 + row * 18) + '" width="' + (c - 1) + '" height="14" data-tip="' + (i + 1) + '판: ' + (row ? lb : la) + ' ' + (mv === 'C' ? '협력' : '배신') + '"/>';
  return fig(L + m * c + 6, 52, '처음 ' + m + '판의 선택', body, '칸 하나가 한 판입니다. 보라 칸이 협력, 주황 칸이 배신입니다.');
}
const PD_OPTS = Object.entries(PD_STRATS).map(([k, s]) => [k, s.name]);

export default {
  benford: {
    title: '세상의 숫자는 왜 1로 시작하는 것이 많을까?',
    rule: '여러 종류의 수를 많이 모아, 맨 앞자리 수가 1~9 중 무엇인지 셉니다.',
    prompt: '첫 자리가 1인 수와 9인 수는 비슷하게 많을까요? 수를 만드는 방법에 따라 달라질까요?',
    guide: '<p>곱하고 불어나며 자릿수가 여러 번 바뀌는 수들은 첫 자리가 d일 비율이 log₁₀(1 + 1/d)에 가깝습니다. 1은 약 30.1%, 9는 약 4.6%입니다. 1881년 사이먼 뉴컴이 로그표 앞쪽 페이지만 닳은 것을 보고 처음 알아챘고, 1938년 프랭크 벤포드가 여러 자료로 확인했습니다. 회계 부정 조사에도 쓰입니다. 하지만 1~999에서 고르게 뽑은 수처럼 범위가 정해진 수는 따르지 않습니다.</p>',
    source: wiki("Benford's_law"), sourceName: '위키백과(영어)',
    params: {
      inputs: [{name: 'kind', label: '수 만드는 방법', kind: 'select', options: BENFORD_KINDS, initial: 'pow2'}, {name: 'n', label: '모을 수의 개수', min: 20, max: 20000, initial: 1000}, seedInput],
      button: '세어 보기',
      compute: ({kind, n}, random) => benfordData(kind, n, random),
      render({counts, sample}, {kind, n}) {
        const dev = Array.from({length: 9}, (_, i) => Math.abs(counts[i + 1] / n - benfordP(i + 1))).reduce((a, b) => a + b, 0) / 2;
        return {
          metric: n + '개 중 첫 자리 1: ' + fmtNum(counts[1]) + '개 (' + pct(counts[1] / n) + ') · 9: ' + fmtNum(counts[9]) + '개 (' + pct(counts[9] / n) + ') · 벤포드 예상 30.1% / 4.6%',
          html: '<p class="muted">처음 몇 개: ' + sample.slice(0, 14).map(esc).join(', ') + ' …</p>' + benfordFig(counts, n)
            + '<p>벤포드 값과 어긋난 정도(막대와 점선 차이를 모두 더한 것의 절반): <b>' + pct(dev) + '</b>. ' + (dev < .03 ? '벤포드 법칙에 잘 맞습니다.' : kind === 'uniform' ? '고르게 뽑은 수는 1~9가 거의 같은 비율입니다. 벤포드 법칙을 따르지 않습니다.' : '아직 차이가 있습니다. 개수를 늘려 보세요.') + '</p>'
        };
      },
      note: ({counts}, {kind, n, seed}) => [BENFORD_KINDS.find(k => k[0] === kind)[1].split(' (')[0] + ' · ' + n + '개 · 번호 ' + seed, '첫 자리 1 ' + pct(counts[1] / n)],
      extras: [{summary: '다섯 방법을 한 번에 비교하기', render: v => {
        const rows = BENFORD_KINDS.map(([k, name]) => { const c = benfordData(k, 3000, seededRandom(v.seed)).counts; return '<tr><td class="lt">' + esc(name) + '</td>' + [1, 2, 5, 9].map(d => '<td>' + pct(c[d] / 3000) + '</td>').join('') + '</tr>'; }).join('');
        return '<table class="tri"><caption>각 3000개에서 첫 자리 비율</caption><thead><tr><th>방법</th><th>1</th><th>2</th><th>5</th><th>9</th></tr></thead><tbody>' + rows
          + '<tr class="hi"><td class="lt">벤포드 법칙</td>' + [1, 2, 5, 9].map(d => '<td>' + pct(benfordP(d)) + '</td>').join('') + '</tr></tbody></table>';
      }}]
    }
  },

  'three-prisoners': {
    title: '간수가 한 사람의 처형을 알려 주면, 내 사면 확률이 올라갈까?',
    rule: '죄수 A, B, C 중 한 명이 무작위로 사면됩니다. A가 간수에게 "B와 C 중 처형될 사람 한 명만 알려 달라"고 하자, 간수가 "B는 처형된다"고 말합니다.',
    prompt: '이제 A와 C 둘 중 한 명이 사면되니, A의 사면 확률은 1/2이 되었을까요?',
    guide: '<p>A가 사면되는 경우에도 간수는 B나 C 중 한 명의 이름을 댈 수 있으므로, 이름을 들어도 A의 확률은 1/3 그대로입니다. 대신 이름이 불리지 않은 C의 확률이 2/3로 올라갑니다. 몬티 홀 문제와 같은 짜임입니다. 1959년 마틴 가드너가 소개했습니다. 간수가 A 사면 때 늘 "B"라고 말하는 버릇이 있으면 답이 달라집니다.</p>',
    source: wiki('Three_Prisoners_problem'), sourceName: '위키백과(영어)',
    params: {
      inputs: [{name: 'q', label: 'A가 사면일 때 간수의 버릇', kind: 'select', options: [[0.5, 'B·C 중 반반으로 고름'], [1, '늘 B라고 말함'], [0, '늘 C라고 말함']], initial: 0.5},
        {name: 'guess', label: '내 예상(A의 확률)', kind: 'select', options: [['', '아직 모름'], ['1/3', '1/3'], ['1/2', '1/2']], initial: ''},
        {name: 'n', label: '반복 횟수', min: 30, max: 100000, initial: 3000}, seedInput],
      button: '여러 번 해 보기',
      compute: ({n, q}, random) => prisonerSample(n, q, random),
      render({saidB, aB, cB, first}, {q, guess}) {
        const th = prisonerTheory(q);
        return {
          metric: '간수가 「B 처형」이라 말한 ' + fmtNum(saidB) + '번 중 A 사면 ' + fmtNum(aB) + '번 (' + share(aB, saidB) + ') · C 사면 ' + fmtNum(cB) + '번 (' + share(cB, saidB) + ') · 이론 A ' + pct(th.a) + ', C ' + pct(th.c),
          html: guessNote(guess, '실험 결과 A의 사면 비율', share(aB, saidB)) + prisonerStrip(first)
            + bars('A 사면 ' + share(aB, saidB), saidB ? 100 * aB / saidB : 0) + bars('C 사면 ' + share(cB, saidB), saidB ? 100 * cB / saidB : 0, true)
            + '<table class="tri"><caption>세 경우를 1/3씩 놓고 따져 보기</caption><thead><tr><th>사면된 사람</th><th>간수가 「B」라고 할 확률</th><th>함께 일어날 확률</th></tr></thead><tbody>'
            + '<tr><td>A</td><td>' + q + '</td><td>1/3 × ' + q + ' = ' + f2(q / 3) + '</td></tr><tr><td>B</td><td>0 (B 이름은 못 댐)</td><td>0</td></tr><tr><td>C</td><td>1 (B만 댈 수 있음)</td><td>1/3 = 0.33</td></tr></tbody></table>'
            + '<p>「B」라는 말을 들은 경우만 남기면 A : C = ' + f2(q / 3) + ' : 0.33입니다. 그래서 A의 확률은 ' + pct(th.a) + '입니다.</p>'
        };
      },
      note: ({saidB, aB}, {q, n, seed}) => ['버릇 ' + q + ' · ' + n + '번 · 번호 ' + seed, 'A 사면 ' + share(aB, saidB)],
      sim: {
        summary: '간수 말을 듣고 A와 이름 안 불린 사람 비교하기 (모의실험)',
        intro: '매번 간수가 이름 댄 사람을 빼고, A와 남은 한 사람 중 누가 사면되는지 셉니다.',
        strategies: [{name: 'A 사면', trial: (r, v) => prisonerTrial(v.q, r).pardon === 0}, {name: '이름 안 불린 쪽 사면', trial: (r, v) => { const t = prisonerTrial(v.q, r); return t.pardon === 3 - t.said; }}],
        theory: () => 1 / 3, condition: v => '버릇 ' + v.q
      }
    }
  },

  elevator: {
    title: '낮은 층에서 기다리면 엘리베이터는 왜 늘 내려오는 것만 올까?',
    rule: '엘리베이터가 1층과 꼭대기 층 사이를 쉬지 않고 오르내립니다. 내가 아무 때나 승강장에 와서 처음 도착하는 엘리베이터가 올라가는 중인지 내려가는 중인지 셉니다.',
    prompt: '2층에서 기다릴 때 처음 오는 엘리베이터가 내려가는 것일 확률은 1/2일까요? 엘리베이터가 많아지면 어떻게 될까요?',
    guide: '<p>엘리베이터가 내 층보다 위에 있는 시간이 훨씬 길기 때문에, 낮은 층에서는 내려오는 엘리베이터를 먼저 만날 때가 많습니다. 1940년대 물리학자 조지 가모프(2층 연구실)와 모리츠 스턴(꼭대기 층 연구실)이 서로 반대로 불평한 데서 이름이 붙었습니다. 엘리베이터가 많아지면 확률이 1/2에 다가간다는 것은 1969년 도널드 커누스가 밝혔습니다.</p>',
    source: wiki('Elevator_paradox'), sourceName: '위키백과(영어)',
    params: {
      inputs: [{name: 'N', label: '건물 층수', min: 5, max: 40, initial: 15}, {name: 'f', label: '내가 기다리는 층', min: 2, max: 39, initial: 2},
        {name: 'k', label: '엘리베이터 수', min: 1, max: 10, initial: 1}, {name: 'n', label: '기다리는 횟수', min: 50, max: 50000, initial: 2000}, seedInput],
      button: '기다려 보기',
      compute({N, f, k, n}, random) { const fl = Math.min(f, N - 1); let down = 0, first = null; for (let i = 0; i < n; i++) { const t = elevatorTrial(N, fl, k, random); if (!first) first = t; if (t.down) down++; } return {down, first, fl}; },
      render({down, first, fl}, {N, k, n}) {
        const th = k === 1 ? elevatorTheory1(N, fl) : null;
        return {
          metric: N + '층 건물 ' + fl + '층에서 ' + fmtNum(n) + '번 중 내려오는 엘리베이터가 먼저 ' + fmtNum(down) + '번 (' + pct(down / n) + ')' + (th != null ? ' · 이론 (' + N + '−' + fl + ')/(' + N + '−1) = ' + pct(th) : ''),
          html: buildingFig(N, fl, first.phases) + bars('내려오는 것이 먼저 ' + pct(down / n), 100 * down / n) + bars('올라가는 것이 먼저 ' + pct(1 - down / n), 100 * (1 - down / n), true)
            + '<p>' + (k === 1 ? '엘리베이터가 한 대면 정확히 (꼭대기 − 내 층)/(꼭대기 − 1)입니다. ' : '엘리베이터가 ' + k + '대면 한 대일 때보다 1/2에 가까워집니다. ') + (fl > N / 2 ? '높은 층에서는 거꾸로 올라오는 엘리베이터가 먼저 옵니다.' : '층을 꼭대기 쪽으로 옮겨 보세요.') + '</p>'
        };
      },
      note: ({down, fl}, {N, k, n, seed}) => [N + '층 중 ' + fl + '층 · ' + k + '대 · 번호 ' + seed, '내려옴 먼저 ' + pct(down / n)],
      sim: {
        summary: '아주 많이 기다려 보기 (모의실험)',
        strategies: [{name: '내려오는 것이 먼저', trial: (r, v) => elevatorTrial(v.N, Math.min(v.f, v.N - 1), v.k, r).down}],
        theory: v => v.k === 1 ? elevatorTheory1(v.N, Math.min(v.f, v.N - 1)) : null, condition: v => v.N + '층 중 ' + Math.min(v.f, v.N - 1) + '층 · ' + v.k + '대'
      },
      extras: [{summary: '엘리베이터 수를 1~10대로 늘려 보기', render: v => {
        const r = seededRandom(v.seed), fl = Math.min(v.f, v.N - 1), pts = [];
        for (let k = 1; k <= 10; k++) { let d = 0; for (let i = 0; i < 3000; i++) if (elevatorTrial(v.N, fl, k, r).down) d++; pts.push([k, 100 * d / 3000]); }
        return axisChart({series: [{points: pts, label: '내려오는 것이 먼저(%)'}], xLabel: '엘리베이터 수', yLabel: '비율(%)', hline: {y: 50, label: '1/2'}, domain: {x: [1, 10], y: [0, 100]}, aria: '엘리베이터 수에 따른 비율'})
          + '<p>대수마다 3000번씩 기다렸습니다. 많아질수록 점선 50%에 다가갑니다.</p>';
      }}]
    }
  },

  condorcet: {
    title: '다수결로 정했는데 1등이 없을 수 있을까?',
    rule: '유권자 세 무리가 후보 A, B, C에 순위를 매깁니다. 두 후보씩 맞대결하면 누가 과반을 얻는지 셉니다.',
    prompt: 'A가 B를 이기고 B가 C를 이기면, A가 C도 이길까요?',
    guide: '<p>한 사람 한 사람은 순위가 분명한데, 다수의 선호는 가위바위보처럼 돌 수 있습니다. 1785년 프랑스의 수학자 콩도르세 후작이 밝혔습니다. 이런 순환이 있으면 "맞대결을 어떤 순서로 붙이느냐"에 따라 누구든 우승시킬 수 있습니다. 1951년 케네스 애로는 공정해 보이는 조건을 모두 만족하는 투표 방법이 없음을 증명했습니다.</p>',
    source: wiki('Condorcet_paradox'), sourceName: '위키백과(영어)',
    params: {
      inputs: [{name: 'g1', label: 'A>B>C 표', min: 0, max: 1000, initial: 40}, {name: 'g2', label: 'B>C>A 표', min: 0, max: 1000, initial: 35}, {name: 'g3', label: 'C>A>B 표', min: 0, max: 1000, initial: 25},
        {name: 'voters', label: '무작위 선거의 유권자 수', min: 3, max: 1001, initial: 101}, seedInput],
      live: true,
      compute({g1, g2, g3}) { const ballots = [{order: 'ABC', n: g1}, {order: 'BCA', n: g2}, {order: 'CAB', n: g3}]; return {ballots, win: pairwise(ballots, ['A', 'B', 'C']), winner: condorcetWinner(ballots, ['A', 'B', 'C'])}; },
      render({ballots, win, winner}, {g1, g2, g3}) {
        const tot = g1 + g2 + g3, half = tot / 2;
        return {
          metric: winner ? '후보 ' + winner + '가 모든 맞대결에서 이깁니다 (콩도르세 승자)' : '맞대결이 한 바퀴 돕니다 — 모두를 이기는 후보가 없습니다',
          html: ballotTable(ballots, '세 무리의 순위표 (모두 ' + fmtNum(tot) + '명)') + duelTriangle(win, ['A', 'B', 'C'], winner)
            + '<p>' + (winner ? '어느 한 무리가 절반(' + f1(half) + '명) 이상이면 순환이 깨집니다.' : '세 무리 모두 절반(' + f1(half) + '명)보다 적으면 늘 순환합니다. 한 무리를 절반 넘게 늘려 보세요.') + '</p>'
        };
      },
      note: ({winner}, {g1, g2, g3}) => [g1 + ' / ' + g2 + ' / ' + g3 + '명', winner ? winner + ' 승' : '순환'],
      sim: {
        summary: '모두가 무작위로 순위를 매기면 순환이 얼마나 자주 생길까 (모의실험)',
        intro: '유권자마다 여섯 가지 순위 중 하나를 무작위로 고르고, 콩도르세 승자가 없는 선거를 셉니다. 유권자가 아주 많으면 약 8.8%입니다.',
        strategies: [{name: '순환이 생긴 선거', trial: (r, v) => randomElectionCycle(v.voters, r)}],
        theory: () => null, condition: v => '유권자 ' + v.voters + '명'
      }
    }
  },

  'voting-methods': {
    title: '같은 투표용지인데 세는 방법만 바꾸면 당선자가 바뀔까?',
    rule: '유권자 55명이 후보 다섯 명(A~E)에게 1위부터 5위까지 순위를 매겼습니다. 같은 투표용지를 다섯 가지 방법으로 셉니다.',
    prompt: '1위 표를 가장 많이 받은 사람이 당선되는 것이 당연할까요? 다른 방법으로 세면 누가 될까요?',
    guide: '<p>최다득표는 1위 표만 봅니다. 결선투표는 1·2위끼리 다시 겨룹니다. 차례로 탈락은 1위 표가 가장 적은 후보를 하나씩 빼며 표를 옮깁니다. 보르다 점수는 순위마다 4·3·2·1·0점을 줍니다. 콩도르세 방식은 모든 후보와의 맞대결에서 이기는 후보를 뽑습니다. 이 예시에서는 다섯 방법의 당선자가 모두 다릅니다. 1951년 애로의 불가능성 정리는 어떤 방법에도 약점이 있음을 보였습니다.</p>',
    source: wiki('Comparison_of_electoral_systems'), sourceName: '위키백과(영어)',
    params: {
      inputs: [{name: 'v1', label: 'A>D>E>C>B 표', min: 0, max: 100, initial: 18}, {name: 'v2', label: 'B>E>D>C>A 표', min: 0, max: 100, initial: 12}, {name: 'v3', label: 'C>B>E>D>A 표', min: 0, max: 100, initial: 10},
        {name: 'v4', label: 'D>C>E>B>A 표', min: 0, max: 100, initial: 9}, {name: 'v5', label: 'E>B>D>C>A 표', min: 0, max: 100, initial: 4}, {name: 'v6', label: 'E>C>D>B>A 표', min: 0, max: 100, initial: 2}],
      live: true,
      compute(v) {
        const ballots = ['ADECB', 'BEDCA', 'CBEDA', 'DCEBA', 'EBDCA', 'ECDBA'].map((order, i) => ({order, n: v['v' + (i + 1)]})).filter(b => b.n > 0), C = ['A', 'B', 'C', 'D', 'E'];
        if (!ballots.length) return {empty: true};
        return {ballots, w: votingWinners(ballots, C), ro: runoff(ballots, C), irv: instantRunoff(ballots, C)};
      },
      render(res) {
        if (res.empty) return {metric: '표가 하나도 없습니다. 표 수를 넣어 보세요.', html: ''};
        const {ballots, w, ro, irv} = res, names = [['plurality', '최다득표 (1위 표만)'], ['runoff', '결선투표 (' + ro.pair.join('·') + ' ' + ro.votes.join(':') + ')'], ['irv', '차례로 탈락 (' + irv.rounds.length + '라운드)'], ['borda', '보르다 점수'], ['condorcet', '콩도르세 (맞대결 모두 승)']];
        const distinct = new Set(names.map(([k]) => w[k] || '없음')).size, maxB = Math.max(...Object.values(w.scores.b));
        return {
          metric: '세는 방법 다섯 가지 → 서로 다른 당선자 ' + distinct + '명',
          html: ballotTable(ballots, '투표용지 묶음 (모두 ' + ballots.reduce((a, b) => a + b.n, 0) + '명)')
            + '<table class="tri"><caption>방법마다 당선자</caption><thead><tr><th>방법</th><th>당선자</th></tr></thead><tbody>' + names.map(([k, s]) => '<tr><td class="lt">' + esc(s) + '</td><td class="hi">' + (w[k] || '없음') + '</td></tr>').join('') + '</tbody></table>'
            + '<h3>보르다 점수</h3>' + Object.entries(w.scores.b).map(([c, s]) => bars(c + ': ' + s + '점 (1위 표 ' + w.scores.p[c] + ')', maxB ? 100 * s / maxB : 0, c !== w.borda)).join('')
            + '<p>차례로 탈락의 라운드: ' + irv.rounds.map((r, i) => (i + 1) + '라운드 ' + Object.entries(r).map(([c, n]) => c + n).join(' ')).join(' → ') + '</p>'
        };
      },
      note: res => res.empty ? ['표 없음', '—'] : ['다섯 방법', [res.w.plurality, res.w.runoff, res.w.irv, res.w.borda, res.w.condorcet || '-'].join(' / ')]
    }
  },

  alabama: {
    title: '의석을 한 자리 늘렸더니 오히려 한 자리를 잃을 수 있을까?',
    rule: '인구에 비례해 의석을 나눕니다. 해밀턴 방법은 각 주의 몫(인구 × 전체 의석 ÷ 전체 인구)의 정수 부분을 먼저 주고, 남은 의석을 소수 부분이 큰 순서로 줍니다.',
    prompt: '전체 의석이 늘면 모든 주의 의석이 같거나 늘어야 하지 않을까요?',
    guide: '<p>의석이 늘면 몫이 모두 같은 비율로 커지지만, 큰 주의 소수 부분이 더 빨리 커져 작은 주를 앞지를 수 있습니다. 1880년 미국 하원 의석을 299석에서 300석으로 늘리자 앨라배마주가 8석에서 7석으로 줄어드는 계산이 나와 이름이 붙었습니다. 나눗수 방법(웹스터 방법 등)에서는 이런 일이 생기지 않습니다. 대신 다른 약점이 있어, 완벽한 배분법은 없습니다(발린스키·영 정리, 1982).</p>',
    source: wiki('Apportionment_paradox'), sourceName: '위키백과(영어)',
    params: {
      inputs: [{name: 'p1', label: '가 주 인구', min: 0, max: 100000, initial: 5300}, {name: 'p2', label: '나 주 인구', min: 0, max: 100000, initial: 3200}, {name: 'p3', label: '다 주 인구', min: 0, max: 100000, initial: 1100}, {name: 'p4', label: '라 주 인구', min: 0, max: 100000, initial: 400},
        {name: 'H', label: '전체 의석', min: 2, max: 60, initial: 10}, {name: 'method', label: '나누는 방법', kind: 'select', options: [['hamilton', '해밀턴 (최대 나머지)'], ['webster', '웹스터 (나눗수, 반올림)']], initial: 'hamilton'}],
      live: true,
      compute({p1, p2, p3, p4, H, method}) {
        const pops = [p1, p2, p3, p4]; if (!pops.some(p => p > 0)) return {empty: true};
        const f = method === 'webster' ? webster : hamilton, h0 = Math.max(2, H - 4), h1 = Math.min(61, H + 8);
        return {pops, a: f(pops, H), b: f(pops, H + 1), scan: apportionScan(pops, method, h0, h1), h0, all: apportionScan(pops, method, 2, 61).drops};
      },
      render(res, {H, method}) {
        if (res.empty) return {metric: '인구를 넣어 보세요.', html: ''};
        const S = ['가', '나', '다', '라'], {a, b, scan, h0, all} = res, lost = S.filter((_, i) => b.seats[i] < a.seats[i]);
        const dropSet = new Set(scan.drops.map(d => d.H + ',' + d.state));
        return {
          metric: H + '석 → ' + (H + 1) + '석: ' + (lost.length ? lost.join('·') + ' 주가 한 자리를 잃습니다 (앨라배마 역설)' : '줄어든 주가 없습니다') + ' · 2~61석 사이 역설 ' + all.length + '번',
          html: '<table class="tri"><caption>' + H + '석과 ' + (H + 1) + '석의 배분</caption><thead><tr><th>주</th><th>인구</th><th>몫(' + H + '석)</th><th>의석</th><th>몫(' + (H + 1) + '석)</th><th>의석</th></tr></thead><tbody>'
            + S.map((s, i) => '<tr' + (b.seats[i] < a.seats[i] ? ' class="on"' : '') + '><td>' + s + '</td><td>' + fmtNum(res.pops[i]) + '</td><td>' + f2(a.quota[i]) + '</td><td>' + a.seats[i] + '</td><td>' + f2(b.quota[i]) + '</td><td' + (b.seats[i] < a.seats[i] ? ' class="drop"' : '') + '>' + b.seats[i] + '</td></tr>').join('') + '</tbody></table>'
            + '<table class="tri"><caption>전체 의석을 하나씩 늘릴 때 (붉은 칸: 한 자리 잃음)</caption><thead><tr><th>전체</th>' + S.map(s => '<th>' + s + '</th>').join('') + '</tr></thead><tbody>'
            + scan.rows.map((row, i) => '<tr' + (h0 + i === H ? ' class="on"' : '') + '><td>' + (h0 + i) + '석</td>' + row.map((x, j) => '<td' + (dropSet.has((h0 + i) + ',' + j) ? ' class="drop"' : '') + '>' + x + '</td>').join('') + '</tr>').join('') + '</tbody></table>'
            + '<p>' + (method === 'webster' ? '웹스터 방법은 의석을 한 자리씩 「인구 ÷ (지금 의석 × 2 + 1)」이 가장 큰 주에 주기 때문에, 의석이 늘 때 줄어드는 주가 없습니다.' : '해밀턴 방법은 몫의 소수 부분 순위가 의석 수에 따라 뒤바뀌어 역설이 생깁니다. 방법을 웹스터로 바꿔 보세요.') + '</p>'
        };
      },
      note: (res, {H, method}) => res.empty ? ['인구 없음', '—'] : [(method === 'webster' ? '웹스터' : '해밀턴') + ' · ' + H + '→' + (H + 1) + '석', '역설 ' + res.all.length + '번']
    }
  },

  braess: {
    title: '도로를 하나 더 놓았더니 모두 더 늦게 도착할 수 있을까?',
    rule: '운전자들이 출발에서 도착까지 가장 빠른 길을 고릅니다. 출발→가, 나→도착 도로는 차가 x대면 x/100분 걸리고, 가→도착, 출발→나 도로는 늘 45분입니다. 가에서 나로 가는 지름길을 열거나 닫아 봅니다.',
    prompt: '지름길을 열면 운전자들의 평균 시간이 줄어들까요?',
    guide: '<p>모두가 자기에게 가장 빠른 길을 고르면, 아무도 길을 바꿀 이유가 없는 상태(균형)에 이릅니다. 지름길이 생기면 모두가 「출발→가→나→도착」을 택해 혼잡한 도로 두 개를 다 지나게 되고, 지름길이 없을 때보다 늦어집니다. 1968년 수학자 디트리히 브라에스가 밝혔고, 서울 청계천 고가도로를 없앤 뒤 교통이 오히려 나아진 사례로도 자주 이야기됩니다.</p>',
    source: wiki("Braess's_paradox"), sourceName: '위키백과(영어)',
    params: {
      inputs: [{name: 'N', label: '운전자 수', min: 100, max: 8000, initial: 4000}, {name: 'open', label: '지름길(가→나)', kind: 'select', options: [['open', '열기'], ['closed', '닫기']], initial: 'open'},
        {name: 'c', label: '지름길 걸리는 시간(분)', min: 0, max: 45, initial: 0}],
      live: true,
      compute: ({N, open, c}) => ({on: braessEq(N, true, c), off: braessEq(N, false, c)}),
      render({on, off}, {N, open, c}) {
        const cur = open === 'open' ? on : off, worse = on.avg > off.avg + 1e-9;
        const pts = o => { const p = []; for (let n = 200; n <= 8000; n += 200) p.push([n, braessEq(n, o, c).avg]); return p; };
        return {
          metric: '평균 ' + f1(cur.avg) + '분 · 지름길 없으면 ' + f1(off.avg) + '분, 있으면 ' + f1(on.avg) + '분' + (worse ? ' → 길을 늘렸더니 ' + f1(on.avg - off.avg) + '분 더 걸림' : ''),
          html: roadFig(cur, open === 'open', c)
            + bars('지름길 없음: ' + f1(off.avg) + '분', 100 * off.avg / Math.max(on.avg, off.avg)) + bars('지름길 있음: ' + f1(on.avg) + '분', 100 * on.avg / Math.max(on.avg, off.avg), true)
            + axisChart({series: [{points: pts(false), label: '지름길 없음', dots: false}, {points: pts(true), label: '지름길 있음', dots: false}], xLabel: '운전자 수', yLabel: '평균 시간(분)', aria: '운전자 수에 따른 평균 시간'})
            + '<p>' + (worse ? '운전자가 ' + fmtNum(N) + '명일 때는 지름길이 모두를 늦게 만듭니다. ' : '이 조건에서는 지름길이 도움이 됩니다. ') + '그래프에서 두 선이 엇갈리는 곳을 찾아보세요. 운전자가 적으면 지름길이 빠르고, 많으면 오히려 느립니다.</p>'
        };
      },
      note: ({on, off}, {N, c}) => [N + '명 · 지름길 ' + c + '분', '없음 ' + f1(off.avg) + ' / 있음 ' + f1(on.avg) + '분']
    }
  },

  'prisoners-dilemma': {
    title: '서로 믿으면 둘 다 좋은데, 왜 배신하게 될까?',
    rule: '두 사람이 매 판 협력이나 배신을 동시에 고릅니다. 둘 다 협력하면 3점씩, 둘 다 배신하면 1점씩, 한 사람만 배신하면 배신한 쪽 5점·당한 쪽 0점입니다. 같은 상대와 여러 판을 합니다.',
    prompt: '한 판만 보면 상대가 무엇을 하든 배신이 이득입니다. 여러 판을 하면 어떤 전략이 가장 많은 점수를 모을까요?',
    guide: '<p>각자 가장 이득인 선택(배신)을 하면 둘 다 협력했을 때보다 나빠집니다. 1950년 메릴 플러드와 멜빈 드레셔가 실험했고 앨버트 터커가 이름을 붙였습니다. 1980년 로버트 액설로드가 연 전략 대회에서는 「처음엔 협력, 그다음엔 상대가 지난 판에 한 대로」 하는 맞대응 전략이 우승했습니다. 맞대응은 한 상대도 이기지 못하지만 총점은 높습니다.</p>',
    source: wiki("Prisoner's_dilemma"), sourceName: '위키백과(영어)',
    params: {
      inputs: [{name: 'a', label: '내 전략', kind: 'select', options: PD_OPTS, initial: 'tft'}, {name: 'b', label: '상대 전략', kind: 'select', options: PD_OPTS, initial: 'alld'},
        {name: 'rounds', label: '판 수', min: 1, max: 500, initial: 50}, {name: 'noise', label: '실수 확률(%)', min: 0, max: 30, initial: 0}, seedInput],
      button: '겨루기',
      compute: ({a, b, rounds, noise}, random) => pdGame(a, b, rounds, noise / 100, random),
      render({ma, mb, sa, sb}, {a, b, rounds}) {
        const na = PD_STRATS[a].name, nb = PD_STRATS[b].name, cc = ma.filter((x, i) => x === 'C' && mb[i] === 'C').length, mx = Math.max(sa, sb, 1);
        return {
          metric: '나(' + na + ') ' + sa + '점 · 상대(' + nb + ') ' + sb + '점 · 둘 다 협력한 판 ' + cc + '/' + rounds,
          html: moveStrip(ma, mb, '나', '상대') + bars('나 ' + sa + '점 (판당 ' + f2(sa / rounds) + ')', 100 * sa / mx) + bars('상대 ' + sb + '점 (판당 ' + f2(sb / rounds) + ')', 100 * sb / mx, true)
            + '<p>둘 다 늘 협력했다면 각자 ' + 3 * rounds + '점, 둘 다 늘 배신했다면 각자 ' + rounds + '점입니다. ' + (sa > sb ? '이번에는 내가 이겼습니다.' : sa < sb ? '이번에는 상대가 이겼습니다.' : '비겼습니다.') + ' 아래 「대회」를 열어 전략들의 총점을 비교해 보세요.</p>'
        };
      },
      note: ({sa, sb}, {a, b, rounds, noise, seed}) => [PD_STRATS[a].name + ' 대 ' + PD_STRATS[b].name + ' · ' + rounds + '판 · 실수 ' + noise + '% · 번호 ' + seed, sa + ' : ' + sb],
      extras: [{summary: '모든 전략끼리 겨루는 대회 열기 (액설로드 대회)', render: v => {
        const t = pdTournament(v.rounds, v.noise / 100, seededRandom(v.seed)), order = [...t.keys].sort((x, y) => t.total[y] - t.total[x]), mx = t.total[order[0]] || 1;
        return '<p>여섯 전략이 서로 한 번씩, 자기 자신과도 한 번 ' + v.rounds + '판씩 겨룬 총점입니다(실수 ' + v.noise + '%).</p>'
          + '<table class="tri"><thead><tr><th>순위</th><th>전략</th><th>총점</th><th>이긴 대결</th></tr></thead><tbody>' + order.map((k, i) => '<tr' + (k === 'tft' ? ' class="on"' : '') + '><td>' + (i + 1) + '</td><td class="lt">' + PD_STRATS[k].name + '</td><td>' + fmtNum(t.total[k]) + '</td><td>' + t.wins[k] + '</td></tr>').join('') + '</tbody></table>'
          + order.map(k => bars(PD_STRATS[k].name + ' ' + fmtNum(t.total[k]), 100 * t.total[k] / mx, k === 'alld')).join('')
          + '<p>' + pdVerdict(t, order) + '</p>';
      }}],
      sim: {
        summary: '10판 대결을 아주 많이 해서 평균 점수 보기 (모의실험)',
        payoff: true, unit: '점',
        strategies: [{name: '내 10판 점수', trial: (r, v) => pdGame(v.a, v.b, 10, v.noise / 100, r).sa}, {name: '상대 10판 점수', trial: (r, v) => pdGame(v.a, v.b, 10, v.noise / 100, r).sb}],
        condition: v => PD_STRATS[v.a].name + ' 대 ' + PD_STRATS[v.b].name
      }
    }
  },

  achilles: {
    title: '가장 빠른 아킬레스가 거북을 영원히 못 따라잡을까?',
    rule: '아킬레스(초속 10 m)가 앞서 출발한 거북을 쫓습니다. 아킬레스가 거북이 있던 곳에 닿을 때마다 거북은 조금 더 앞으로 가 있습니다. 이 따라잡기 단계를 하나씩 늘려 봅니다.',
    prompt: '따라잡기 단계는 끝없이 이어지는데, 그렇다면 아킬레스는 거북을 결코 따라잡지 못할까요?',
    guide: '<p>기원전 5세기 엘레아의 제논이 낸 역설입니다. 단계는 끝없이 많지만, 단계마다 걸리는 시간이 같은 비율로 줄어들어 그 합(등비급수)은 유한합니다. 앞선 거리 d, 속도 v와 w라면 d/(v − w)초 뒤에 따라잡습니다. 무한히 많은 수를 더해도 유한한 값이 될 수 있다는 생각은 17세기 이후 극한 개념으로 정리되었습니다.</p>',
    source: 'https://plato.stanford.edu/entries/paradox-zeno/', sourceName: '스탠퍼드 철학백과',
    params: {
      inputs: [{name: 'k', label: '따라잡기 단계', kind: 'range', min: 0, max: 20, initial: 3}, {name: 'ratio', label: '아킬레스가 거북보다 빠른 정도', kind: 'select', options: [[2, '2배'], [10, '10배'], [100, '100배']], initial: 10},
        {name: 'd', label: '거북이 앞선 거리(m)', min: 1, max: 1000, initial: 100}],
      live: true,
      compute: ({k, ratio, d}) => achillesStages(d, 10, ratio, k),
      render({stages, catchT, catchX}, {k, ratio, d}) {
        const last = stages.at(-1) || {t: 0, pa: 0, pt: d, gap: d}, W = 520, L = 20, R = 500, X = x => L + x * (R - L) / (catchX * 1.08);
        let body = '<path class="trk" d="M' + L + ' 60H' + R + '"/>' + '<path class="hline" d="M' + X(catchX).toFixed(1) + ' 30V90"/>' + T(X(catchX), 112, '만나는 곳 ' + f1(catchX) + ' m', 'muted-t', 'end') + '<path class="flr" d="M' + L + ' 20V68M' + X(d).toFixed(1) + ' 20V68"/>' + T(L, 14, '아킬레스 출발 0 m', 'muted-t') + T(X(d), 14, '거북 출발 ' + d + ' m', 'muted-t', 'end');
        stages.forEach((s, i) => { body += '<circle class="stg" cx="' + X(s.pa).toFixed(1) + '" cy="60" r="' + Math.max(1.5, 5 - i * .3) + '" data-tip="' + (i + 1) + '단계: ' + f2(s.t) + '초, ' + f2(s.pa) + ' m"/>'; });
        body += '<circle class="ach" cx="' + X(last.pa).toFixed(1) + '" cy="44" r="8"/>' + T(X(last.pa), 30, '아킬레스', 'tk sm', 'middle') + '<circle class="tor" cx="' + X(last.pt).toFixed(1) + '" cy="76" r="8"/>' + T(X(last.pt), 98, '거북', 'tk sm', 'middle');
        const tEnd = catchT * 1.3, vt = 10 / ratio, sp = stages.map(s => [s.t, s.pa]);
        const gapTxt = last.gap >= .01 ? f2(last.gap) + ' m' : last.gap.toExponential(1) + ' m';
        return {
          metric: k + '단계 뒤 ' + (k ? f2(last.t) : '0') + '초, 남은 거리 ' + gapTxt + ' · ' + f2(catchT) + '초에 ' + f1(catchX) + ' m 지점에서 따라잡음',
          html: fig(W, 120, '아킬레스와 거북의 위치', body, '작은 점이 각 단계에서 아킬레스가 닿은 곳(= 직전 단계의 거북 자리)입니다. 점들은 만나는 곳 앞에 끝없이 촘촘해지지만 그 선을 넘지 않습니다.')
            + axisChart({series: [{points: [[0, 0], ...sp, [catchT, catchX], [tEnd, 10 * tEnd]], label: '아킬레스'}, {points: [[0, d], [tEnd, d + vt * tEnd]], label: '거북', dots: false}], xLabel: '시간(초)', yLabel: '위치(m)', aria: '시간에 따른 두 선수의 위치'})
            + '<table class="tri"><thead><tr><th>단계</th><th>이 단계 시간</th><th>누적 시간</th><th>남은 거리</th></tr></thead><tbody>' + stages.slice(0, 8).map((s, i) => '<tr><td>' + (i + 1) + '</td><td>' + (s.t - (i ? stages[i - 1].t : 0)).toPrecision(3) + '초</td><td>' + s.t.toPrecision(6) + '초</td><td>' + s.gap.toPrecision(3) + ' m</td></tr>').join('') + '</tbody></table>'
            + '<p>단계 시간은 매번 1/' + ratio + '로 줄어듭니다. 끝없이 더해도 ' + f2(d / 10) + ' × (1 + 1/' + ratio + ' + 1/' + ratio + '² + …) = ' + f2(catchT) + '초를 넘지 않습니다. 그래프에서 두 선은 그 시각에 만납니다.</p>'
        };
      },
      note: ({catchT}, {k, ratio, d}) => [d + ' m 앞 · ' + ratio + '배 · ' + k + '단계', '따라잡는 시간 ' + f2(catchT) + '초']
    }
  }
};
