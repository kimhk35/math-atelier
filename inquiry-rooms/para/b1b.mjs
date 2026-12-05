// 역설 1묶음 나머지(목록 4~10번): 두 아이·베르트랑 상자·베르트랑 현·상트페테르부르크·두 봉투·잠자는 공주·기저율.
import {TWO_CHILD_THEORY, twoChildFamily, twoChildCond, twoChildSample, twoChildExact, BOXES, boxDraw, boxSample,
  CHORD_THEORY, randomChord, stPeteGame, stPeteExpect, envelopeGame, sleepingBeauty, baseRate, ppvAfter} from '../model.mjs';
import {pct, fmtNum, esc} from '../lab-core.mjs';
import {bars} from '../common.mjs';
import {fig, probTree} from '../viz-prob.mjs';
import {axisChart} from '../viz.mjs';
import {seededRandom} from '../repeat.mjs';
import {seedInput} from './b1.mjs';

const T = (x, y, s, cls = 'tk', anchor = 'start') => '<text class="' + cls + '" x="' + x + '" y="' + y + '" text-anchor="' + anchor + '">' + esc(s) + '</text>';
const wiki = name => 'https://en.wikipedia.org/wiki/' + name;
const DAYS = '월화수목금토일';
const won = n => fmtNum(Math.round(n)) + '원';

// ---- 두 아이: 같은 확률의 경우를 모두 늘어놓은 표 ----
function casesGrid(kind) {
  const kids = kind === 'tuesday' ? [true, false].flatMap(boy => [...DAYS].map((d, day) => ({boy, day, name: (boy ? '아' : '딸') + d}))) : [{boy: true, day: 1, name: '아들'}, {boy: false, day: 1, name: '딸'}];
  const tue = kind === 'tuesday', n = kids.length, c = tue ? 24 : 80, L = tue ? 52 : 70, Tp = tue ? 62 : 44;
  let body = T(L, 14, '둘째 →', 'muted-t') + T(4, Tp - 6, '첫째 ↓', 'muted-t');
  if (tue) body += T(L + 3.5 * c, 36, '아들 (요일)', 'tk', 'middle') + T(L + 10.5 * c, 36, '딸 (요일)', 'tk', 'middle') + '<path class="axis" d="M' + (L + 7 * c - 1) + ' 26V' + (Tp + n * c) + 'M' + L + ' ' + (Tp + 7 * c - 1) + 'H' + (L + n * c) + '"/>';
  kids.forEach((k, i) => { body += T(L + i * c + c / 2, Tp - 6, tue ? DAYS[k.day] : k.name, 'tk', 'middle') + T(L - 6, Tp + i * c + c / 2 + 5, k.name, 'tk', 'end'); });
  kids.forEach((a, i) => kids.forEach((b, j) => {
    const keep = twoChildCond(kind, [a, b]), bb = keep && a.boy && b.boy;
    body += '<rect class="cs' + (bb ? ' bb' : keep ? ' k' : '') + '" x="' + (L + j * c) + '" y="' + (Tp + i * c) + '" width="' + (c - 2) + '" height="' + (c - 2) + '" data-tip="첫째 ' + a.name + ' · 둘째 ' + b.name + (keep ? (bb ? ' → 조건 맞음, 둘 다 아들' : ' → 조건 맞음') : ' → 조건에 안 맞아 빼기') + '"/>';
  }));
  const ex = twoChildExact(kind), k2 = kind === 'tuesday' ? ex : {kept: ex.kept / 49, both: ex.both / 49, total: 4};
  const W = L + n * c + 10, H = Tp + n * c + 10;
  return fig(W, H, '같은 확률의 경우 ' + k2.total + '가지 중 조건에 맞는 ' + k2.kept + '가지, 둘 다 아들 ' + k2.both + '가지', body,
    '칸 하나가 같은 확률의 경우입니다. 연한 칸이 조건에 맞는 경우(' + k2.kept + '칸), 진한 칸이 그중 둘 다 아들(' + k2.both + '칸)입니다. 회색 칸은 조건에 안 맞아 뺍니다.');
}
function familyStrip(fams, kind) {
  const per = 16, w = 32, h = 30;
  let body = '';
  fams.forEach((f, i) => {
    const x = 6 + (i % per) * w, y = 6 + Math.floor(i / per) * (h + 8), keep = twoChildCond(kind, f);
    body += '<g class="fam' + (keep ? '' : ' out') + '" data-tip="' + (i + 1) + '번 가정: ' + f.map(c => (c.boy ? '아들' : '딸') + '(' + DAYS[c.day] + ')').join(', ') + (keep ? '' : ' — 조건에 안 맞음') + '">'
      + f.map((c, j) => '<rect class="kid ' + (c.boy ? 'b' : 'g') + '" x="' + (x + j * 14) + '" y="' + y + '" width="13" height="' + h + '" rx="2"/>' + (kind === 'tuesday' ? T(x + j * 14 + 6.5, y + h / 2 + 5, DAYS[c.day], 'tk on', 'middle') : '')).join('') + '</g>';
  });
  return fig(per * w + 12, Math.ceil(fams.length / per) * (h + 8) + 6, '무작위로 만든 가정 ' + fams.length + '곳', body, '막대 두 개가 한 가정(왼쪽 첫째, 오른쪽 둘째)입니다. 진한 색이 아들, 주황이 딸입니다. 흐린 가정은 조건에 맞지 않아 뺀 가정입니다.');
}

// ---- 베르트랑 상자 그림 ----
function boxesFig(first) {
  let body = '';
  BOXES.forEach((b, i) => {
    const x = 20 + i * 170;
    body += '<rect class="bx" x="' + x + '" y="10" width="140" height="70" rx="8"/>' + T(x + 70, 100, ['금금 상자', '은은 상자', '금은 상자'][i], 'tk', 'middle')
      + b.map((c, j) => '<circle class="coin ' + (c === '금' ? 'g' : 's') + '" cx="' + (x + 42 + j * 56) + '" cy="45" r="20"/>' + T(x + 42 + j * 56, 50, c, 'tk sm', 'middle')).join('');
  });
  body += T(10, 132, '처음 ' + first.length + '번 꺼낸 결과 (위: 꺼낸 동전, 아래: 남은 동전)', 'muted-t');
  first.forEach((d, i) => {
    const x = 18 + (i % 20) * 25, y = 150 + Math.floor(i / 20) * 58, use = d.drawn === '금';
    body += '<g class="fam' + (use ? '' : ' out') + '" data-tip="' + (i + 1) + '번째: ' + ['금금', '은은', '금은'][d.box] + ' 상자에서 ' + d.drawn + '화' + (use ? ', 남은 동전 ' + d.other + '화' : ' — 금화가 아니어서 빼기') + '">'
      + '<circle class="coin ' + (d.drawn === '금' ? 'g' : 's') + '" cx="' + x + '" cy="' + y + '" r="9"/><circle class="coin ' + (d.other === '금' ? 'g' : 's') + '" cx="' + x + '" cy="' + (y + 22) + '" r="9"/></g>';
  });
  return fig(530, 150 + Math.ceil(first.length / 20) * 58, '세 상자와 처음 ' + first.length + '번 꺼낸 동전', body, '흐린 칸은 은화를 꺼내서 이 질문에서 빠지는 경우입니다.');
}

// ---- 베르트랑 현 그림: 왼쪽 현, 오른쪽 현의 가운데 점 ----
function chordFig(chords, k) {
  const R = 110, A = [130, 128], B = [392, 128], P = (c, v) => (c[0] + v[0] * R).toFixed(1) + ' ' + (c[1] - v[1] * R).toFixed(1);
  const tri = [0, 1, 2].map(i => [Math.cos(Math.PI / 2 + i * 2 * Math.PI / 3), Math.sin(Math.PI / 2 + i * 2 * Math.PI / 3)]);
  let body = '<circle class="ring" cx="' + A[0] + '" cy="' + A[1] + '" r="' + R + '"/><path class="tri-in" d="M' + tri.map(v => P(A, v)).join('L') + 'Z"/>'
    + '<circle class="ring" cx="' + B[0] + '" cy="' + B[1] + '" r="' + R + '"/><circle class="tri-in" cx="' + B[0] + '" cy="' + B[1] + '" r="' + R / 2 + '"/>';
  let long = 0;
  for (let i = 0; i < k; i++) {
    const c = chords[i]; if (c.long) long++;
    body += '<line class="chd' + (c.long ? ' l' : '') + '" x1="' + P(A, c.p).split(' ')[0] + '" y1="' + P(A, c.p).split(' ')[1] + '" x2="' + P(A, c.q).split(' ')[0] + '" y2="' + P(A, c.q).split(' ')[1] + '"/>';
    const [mx, my] = P(B, c.m).split(' ');
    body += '<circle class="md' + (c.long ? ' l' : '') + '" cx="' + mx + '" cy="' + my + '" r="2.4"/>';
  }
  body += T(A[0], 256, '현 ' + k + '개 · 긴 현 ' + long + '개', 'tk', 'middle') + T(B[0], 256, '현의 가운데 점', 'tk', 'middle');
  return fig(520, 266, '무작위 현 ' + k + '개 중 정삼각형 한 변보다 긴 현 ' + long + '개', body,
    '점선 정삼각형의 한 변보다 긴 현이 진한 선입니다. 오른쪽은 각 현의 가운데 점으로, 가운데 점이 반지름 절반의 점선 원 안에 있으면 긴 현입니다.');
}

// ---- 잠자는 공주: 실험마다 동전과 깨어난 횟수 ----
function wakeFig(flips, wakes) {
  const w = 12.5;
  let body = T(4, 14, '동전', 'muted-t') + T(4, 46, '깨어남', 'muted-t');
  flips.forEach((h, i) => {
    const x = 60 + i * w;
    body += '<g data-tip="' + (i + 1) + '번째 실험: ' + (h ? '앞면 → 1번' : '뒷면 → ' + wakes + '번') + ' 깨어남"><circle class="wk' + (h ? '' : ' t') + '" cx="' + x + '" cy="10" r="5"/>'
      + Array.from({length: h ? 1 : wakes}, (_, j) => '<rect class="wk' + (h ? '' : ' t') + '" x="' + (x - 4) + '" y="' + (32 + j * 10) + '" width="8" height="8" rx="2"/>').join('') + '</g>';
  });
  return fig(60 + flips.length * w + 8, 44 + wakes * 10, '처음 ' + flips.length + '번의 실험에서 동전과 깨어난 횟수', body, '위의 동그라미가 동전(진한 색 앞면, 주황 뒷면), 아래 네모 하나가 한 번 깨어난 순간입니다.');
}

// ---- 기저율: 사람 한 명 = 한 칸 ----
function peopleGrid(pop, {tp, fn, fp}) {
  const cols = pop > 1000 ? 100 : 50, cell = pop > 1000 ? 5 : 10, rows = Math.ceil(pop / cols);
  const cuts = [[tp, 'c-tp', '환자 · 양성'], [fn, 'c-fn', '환자 · 음성'], [fp, 'c-fp', '건강 · 양성'], [pop - tp - fn - fp, 'c-tn', '건강 · 음성']];
  const cat = i => { let s = 0; for (const c of cuts) { s += c[0]; if (i < s) return c; } return cuts[3]; };
  let body = '';
  if (pop <= 1000) for (let i = 0; i < pop; i++) { const c = cat(i); body += '<rect class="cl ' + c[1] + '" x="' + (i % cols) * cell + '" y="' + Math.floor(i / cols) * cell + '" width="' + (cell - 1) + '" height="' + (cell - 1) + '" data-tip="' + c[2] + ' (' + c[0] + '명)"/>'; }
  else for (let r = 0; r < rows; r++) { let c0 = 0; while (c0 < cols && r * cols + c0 < pop) { const c = cat(r * cols + c0); let c1 = c0; while (c1 + 1 < cols && cat(r * cols + c1 + 1) === c) c1++; body += '<rect class="cl ' + c[1] + '" x="' + c0 * cell + '" y="' + r * cell + '" width="' + (c1 - c0 + 1) * cell + '" height="' + cell + '" data-tip="' + c[2] + ' (' + c[0] + '명)"/>'; c0 = c1 + 1; } }
  return fig(cols * cell, rows * cell, pop + '명을 네 무리로 나눈 그림', body, '칸 하나가 한 사람입니다. 진한 초록 = 환자인데 양성, 연한 초록 = 환자인데 음성(놓침), 주황 = 건강한데 양성(잘못 경보), 옅은 칸 = 건강하고 음성입니다.');
}

export default {
  'two-child': {
    title: '아이 둘 중 적어도 한 명이 아들이면, 둘 다 아들일 확률은?',
    rule: '아이가 둘인 가정을 무작위로 만듭니다. 아들·딸은 반반, 태어난 요일은 7가지가 같은 확률입니다. 주어진 정보에 맞는 가정만 남겨 둘 다 아들인 비율을 셉니다.',
    prompt: '"적어도 한 명은 아들"과 "첫째가 아들"은 같은 정보일까요? "화요일에 태어난 아들"처럼 상관없어 보이는 정보가 답을 바꿀까요?',
    guide: '<p>표에서 회색 칸을 지우고 남은 칸만 세어 보세요. 정보가 구체적일수록 "둘 다 아들"인 가정이 그 정보를 만족할 기회가 두 번이라는 점이 드러납니다.</p>',
    source: wiki('Boy_or_girl_paradox'), sourceName: '위키백과(영어)',
    params: {
      inputs: [{name: 'kind', label: '알려 준 정보', kind: 'select', options: [['any', '적어도 한 명은 아들'], ['older', '첫째가 아들'], ['tuesday', '화요일에 태어난 아들이 적어도 한 명']], initial: 'any'},
        {name: 'guess', label: '내 예상', kind: 'select', options: [['', '아직 모름'], ['1/2', '1/2'], ['1/3', '1/3'], ['etc', '그 밖의 값']], initial: ''}, seedInput],
      button: '가정 80곳 만들기',
      compute: ({kind}, random) => twoChildSample(kind, 80, random),
      render({fams, kept, both}, {kind, guess}) {
        const th = TWO_CHILD_THEORY[kind], frac = {any: '1/3', older: '1/2', tuesday: '13/27'}[kind];
        return {
          metric: '조건에 맞는 가정 ' + kept + '곳 중 둘 다 아들 ' + both + '곳 (' + (kept ? pct(both / kept) : '—') + ') · 이론값 ' + frac + ' = ' + pct(th) + (guess ? (guess === frac || (guess === 'etc' && kind === 'tuesday') ? ' · 예상 적중' : ' · 예상과 다름') : ''),
          html: casesGrid(kind) + familyStrip(fams, kind)
            + '<p>' + {any: '아들·아들, 아들·딸, 딸·아들 세 경우가 남고 그중 하나만 둘 다 아들입니다.', older: '첫째가 정해지면 둘째만 남습니다. 둘째가 아들일 확률은 그대로 1/2입니다.', tuesday: '196칸 중 27칸이 남고, 그중 13칸이 둘 다 아들입니다. 정보가 구체적일수록 답은 1/2에 가까워집니다.'}[kind] + '</p>'
        };
      },
      note: ({kept, both}, {kind, seed}) => [{any: '적어도 한 명 아들', older: '첫째가 아들', tuesday: '화요일생 아들'}[kind] + ' · 번호 ' + seed, kept + '곳 중 둘 다 아들 ' + both + '곳'],
      sim: {
        summary: '가정을 아주 많이 만들어 보기 (모의실험)',
        intro: '조건에 맞는 가정이 나올 때까지 새로 만들어, 맞는 가정만 셉니다.',
        strategies: [{name: '둘 다 아들', trial: (r, v) => { let f; do f = twoChildFamily(r); while (!twoChildCond(v.kind, f)); return f[0].boy && f[1].boy; }}],
        theory: v => TWO_CHILD_THEORY[v.kind],
        condition: v => ({any: '적어도 한 명 아들', older: '첫째가 아들', tuesday: '화요일생 아들'}[v.kind])
      }
    }
  },

  'bertrand-box': {
    title: '꺼낸 동전이 금화면, 상자의 다른 동전도 금화일 확률은?',
    rule: '금화 둘, 은화 둘, 금화와 은화가 하나씩 든 상자 세 개가 있습니다. 상자 하나를 고르고 안을 보지 않고 동전 하나를 꺼냈더니 금화였습니다.',
    prompt: '은은 상자는 빠졌으니 남은 상자는 둘, 그러면 1/2일까요?',
    guide: '<p>상자가 아니라 <b>금화</b>를 세어 보세요. 꺼낼 수 있는 금화는 셋이고, 그중 둘이 금금 상자에 있습니다. 1889년 베르트랑이 "상자를 세는 실수"를 보이려고 낸 문제로, 몬티 홀 문제의 할아버지뻘입니다.</p>',
    source: wiki("Bertrand's_box_paradox"), sourceName: '위키백과(영어)',
    params: {
      inputs: [{name: 'guess', label: '내 예상', kind: 'select', options: [['', '아직 모름'], ['1/2', '1/2'], ['2/3', '2/3']], initial: ''}, seedInput],
      button: '40번 꺼내 보기',
      compute: (v, random) => boxSample(40, random),
      render({gold, both, byBox, first}, {guess}) {
        return {
          metric: '금화가 나온 ' + gold + '번 중 다른 동전도 금화 ' + both + '번 (' + (gold ? pct(both / gold) : '—') + ') · 이론값 2/3' + (guess ? (guess === '2/3' ? ' · 예상 적중' : ' · 예상과 다름') : ''),
          html: boxesFig(first)
            + probTree('금화를 꺼냄', [{label: '금금 상자의 금화 ①', p: '1/3', leaf: '남은 것도 금', win: true}, {label: '금금 상자의 금화 ②', p: '1/3', leaf: '남은 것도 금', win: true}, {label: '금은 상자의 금화', p: '1/3', leaf: '남은 것은 은', win: false}], {leafTitle: '남은 동전'}).replace('굵게 표시된 가지가 이번 판에서 지나간 길입니다.', '금화가 나오는 세 경우는 확률이 같고, 그중 두 경우에서 남은 동전도 금화입니다.')
            + '<p>금화가 나온 횟수를 상자별로 세면 금금 상자 ' + byBox[0] + '번, 금은 상자 ' + byBox[2] + '번입니다. 금금 상자는 금화를 꺼낼 기회가 두 배입니다.</p>'
        };
      },
      note: ({gold, both}, {seed}) => ['40번 꺼냄 · 번호 ' + seed, '금화 ' + gold + '번 중 다른 쪽도 금 ' + both + '번'],
      sim: {
        summary: '아주 많이 꺼내 보기 (모의실험)',
        intro: '금화가 나올 때까지 다시 꺼내고, 금화가 나온 경우만 셉니다.',
        strategies: [{name: '다른 쪽도 금화', trial: r => { let d; do d = boxDraw(r); while (d.drawn !== '금'); return d.other === '금'; }}],
        theory: () => 2 / 3
      }
    }
  },

  'bertrand-chord': {
    title: '원에 현을 "아무렇게나" 그으면, 긴 현일 확률은?',
    rule: '원 안 정삼각형의 한 변보다 긴 현을 "긴 현"이라고 합니다. 현을 고르는 세 가지 방법으로 각각 현을 그어 긴 현의 비율을 셉니다.',
    prompt: '세 방법 모두 "무작위"인데 답이 같을까요? 다르다면 어느 것이 진짜 정답일까요?',
    guide: '<p>① 원 위의 두 점을 고르기 → 1/3, ② 반지름 위 한 점을 골라 수직인 현 → 1/2, ③ 원 안 한 점을 가운데로 하는 현 → 1/4. 1889년 베르트랑은 "무작위"라는 말이 방법을 정하기 전까지는 뜻이 없다는 것을 이 예로 보였습니다.</p>',
    source: wiki('Bertrand_paradox_(probability)'), sourceName: '위키백과(영어)',
    params: {
      inputs: [{name: 'method', label: '현을 고르는 방법', kind: 'select', options: [['ends', '① 원 위 두 점 잇기'], ['radius', '② 반지름 위 한 점에서 수직'], ['mid', '③ 원 안 한 점이 가운데']], initial: 'ends'},
        {name: 'n', label: '현의 개수', min: 10, max: 1000, initial: 200}, seedInput],
      button: '현 긋기',
      compute: ({method, n}, random) => Array.from({length: n}, () => randomChord(method, random)),
      render(chords, {method, n}) {
        const long = chords.filter(c => c.long).length, th = CHORD_THEORY[method];
        return {
          metric: '현 ' + n + '개 중 긴 현 ' + long + '개 (' + pct(long / n) + ') · 이 방법의 이론값 ' + {ends: '1/3', radius: '1/2', mid: '1/4'}[method],
          frames: {count: 41, label: '현을 긋는 과정', interval: 60, draw: k => chordFig(chords, Math.round(n * k / 40))},
          html: bars('이번 실험 ' + pct(long / n), 100 * long / n) + bars('이론값 ' + pct(th), 100 * th, true)
            + '<p>' + {ends: '한 끝을 고정하면, 다른 끝이 원의 1/3 호(삼각형 맞은편) 위에 올 때만 긴 현입니다.', radius: '가운데 점이 반지름의 안쪽 절반에 있을 때 긴 현이라, 길이로 1/2입니다.', mid: '가운데 점이 반지름 절반인 원 안에 있어야 하므로, 넓이로 (1/2)² = 1/4입니다.'}[method] + ' 오른쪽 그림에서 가운데 점이 퍼진 모습을 세 방법끼리 비교해 보세요.</p>'
        };
      },
      note: (chords, {method, n, seed}) => [{ends: '두 점 잇기', radius: '반지름 위 점', mid: '가운데 점'}[method] + ' · 현 ' + n + '개 · 번호 ' + seed, '긴 현 ' + pct(chords.filter(c => c.long).length / n)],
      extras: [{summary: '세 방법을 같은 횟수로 한 번에 비교하기', render: v => {
        const r = seededRandom((v.seed ?? 2026) >>> 0);
        return ['ends', 'radius', 'mid'].map((m, i) => { let long = 0; for (let k = 0; k < 3000; k++) if (randomChord(m, r).long) long++; return bars(['① 두 점 잇기', '② 반지름 위 점', '③ 가운데 점'][i] + ' — 3000개 중 ' + pct(long / 3000) + ' (이론 ' + pct(CHORD_THEORY[m]) + ')', 100 * long / 3000, i % 2 === 1); }).join('')
          + '<p>같은 "무작위 현"인데 답이 세 가지입니다. 무작위로 고른다는 말에는 <b>무엇을 고르게 고르는지</b>가 꼭 들어 있어야 합니다.</p>';
      }}],
      sim: {
        summary: '현을 아주 많이 그어 보기 (모의실험)',
        strategies: [{name: '긴 현', trial: (r, v) => randomChord(v.method, r).long}],
        theory: v => CHORD_THEORY[v.method],
        condition: v => ({ends: '두 점 잇기', radius: '반지름 위 점', mid: '가운데 점'}[v.method])
      }
    }
  },

  'st-petersburg': {
    title: '기댓값이 무한대인 게임, 참가비로 얼마를 내겠어요?',
    rule: '동전을 앞면이 나올 때까지 던집니다. 처음 앞면이 k번째에 나오면 2ᵏ원을 받습니다(1번째 2원, 2번째 4원, 3번째 8원 …). 같은 게임을 여러 판 해 평균 상금을 봅니다.',
    prompt: '기댓값은 1 + 1 + 1 + … 로 끝이 없습니다. 그렇다면 참가비 1만 원도 아깝지 않을까요? 평균 상금은 판 수가 늘면 어떻게 될까요?',
    guide: '<p>아래 표에서 "평균에 보탠 몫"을 보세요. 2원·4원·8원… 결과마다 평균에 약 1원씩 보탭니다. 판이 많아질수록 드물고 큰 상금이 가끔 나와 평균이 계단처럼 뛰어오릅니다. 1738년 다니엘 베르누이는 돈의 "쓸모"가 금액만큼 늘지 않는다는 생각(효용)으로 이 역설을 설명했습니다. 은행 돈에 한도를 두면 기댓값도 작아집니다.</p>',
    source: wiki('St._Petersburg_paradox'), sourceName: '위키백과(영어)',
    params: {
      inputs: [{name: 'games', label: '판 수', min: 10, max: 100000, initial: 1000},
        {name: 'cap', label: '은행이 가진 돈', kind: 'select', options: [[0, '한도 없음'], [1000000, '100만 원'], [1000000000, '10억 원']], initial: 0},
        {name: 'fee', label: '내가 내겠다는 참가비(원)', min: 0, max: 1000000, initial: 20}, seedInput],
      button: '게임하기',
      compute({games, cap}, random) {
        const c = cap || Infinity, cnt = new Map(), pts = []; let sum = 0, max = 0;
        const every = Math.max(1, Math.floor(games / 200));
        for (let i = 1; i <= games; i++) { const x = stPeteGame(random, c); sum += x; if (x > max) max = x; cnt.set(x, (cnt.get(x) || 0) + 1); if (i === 1 || i === games || i % every === 0) pts.push([i, sum / i]); }
        return {mean: sum / games, max, cnt, pts};
      },
      render({mean, max, cnt, pts}, {games, cap, fee}) {
        const rows = [...cnt.entries()].sort((a, b) => a[0] - b[0]).slice(0, 14);
        const ex = cap ? stPeteExpect(cap) : Infinity;
        return {
          metric: games + '판 평균 상금 ' + won(mean) + ' · 가장 큰 상금 ' + won(max) + ' · 참가비 ' + won(fee) + '보다 ' + (mean > fee ? '평균이 큽니다' : '평균이 작습니다'),
          html: axisChart({series: [{points: pts, label: '누적 평균 상금'}], xLabel: '판 수', yLabel: '평균 상금(원)', hline: {y: fee, label: '내 참가비 ' + won(fee)}, aria: '판 수에 따른 평균 상금'})
            + '<table class="tri"><thead><tr><th>상금</th><th>나온 횟수</th><th>기대 횟수</th><th>평균에 보탠 몫</th></tr></thead><tbody>'
            + rows.map(([x, c]) => '<tr><td>' + won(x) + '</td><td>' + fmtNum(c) + '</td><td>' + (cap && x === cap ? '—' : fmtNum(Math.round(games / x * 10) / 10)) + '</td><td>' + won(c * x / games) + '</td></tr>').join('') + '</tbody></table>'
            + '<p>' + (cap ? '은행 돈이 ' + won(cap) + '이면 기댓값은 약 ' + won(ex) + '뿐입니다. 한도를 넘는 상금은 줄 수 없기 때문입니다.' : '이론상 기댓값은 끝이 없지만, 판 수가 n이면 평균은 대략 log₂n원 정도로 아주 느리게 자랍니다(판 수를 두 배로 늘려야 약 1원 오름). ' + fmtNum(games) + '판이면 대개 ' + won(Math.log2(games)) + ' 안팎입니다.') + '</p>'
        };
      },
      note: ({mean, max}, {games, cap, fee, seed}) => [games + '판 · 한도 ' + (cap ? won(cap) : '없음') + ' · 참가비 ' + won(fee) + ' · 번호 ' + seed, '평균 ' + won(mean) + ' / 최대 ' + won(max)],
      sim: {
        summary: '같은 판 수를 다시 해 보기 (모의실험)',
        intro: '번호를 바꿔 가며 평균 상금이 얼마나 들쭉날쭉한지 보세요.',
        payoff: true, unit: '원',
        strategies: [{name: '상금', trial: (r, v) => stPeteGame(r, v.cap || Infinity)}],
        theory: v => v.cap ? stPeteExpect(v.cap) : null,
        condition: v => '한도 ' + (v.cap ? won(v.cap) : '없음')
      }
    }
  },

  'two-envelopes': {
    title: '봉투를 바꾸면 늘 이득일까?',
    rule: '봉투 두 개 중 하나에는 x만 원, 다른 하나에는 2x만 원이 들어 있습니다. 하나를 받아 열어 본 뒤 바꿀 수 있습니다. 세 가지 전략으로 여러 판을 해 평균을 비교합니다.',
    prompt: '"내 봉투가 A원이면 다른 봉투는 A/2 또는 2A, 평균 1.25A니까 바꾸자!" 이 추론대로라면 바꾼 뒤에도 또 바꿔야 합니다. 어디가 틀렸을까요?',
    guide: '<p>"반반"이라는 가정이 틀린 곳입니다. A가 클수록 내가 큰 봉투를 들었을 가능성이 높아서, A를 보고 나면 확률이 반반이 아닙니다. 그래서 "늘 바꾸기"와 "그대로"는 평균이 같고, A가 작을 때만 바꾸는 전략은 실제로 이득입니다.</p>',
    source: wiki('Two_envelopes_problem'), sourceName: '위키백과(영어)',
    params: {
      inputs: [{name: 'maxX', label: 'x의 최댓값(만 원)', min: 1, max: 100, initial: 10},
        {name: 'thr', label: '이 금액보다 적으면 바꾸기(만 원)', min: 1, max: 200, initial: 10},
        {name: 'games', label: '판 수', min: 10, max: 100000, initial: 1000}, seedInput],
      button: '게임하기',
      compute({maxX, thr, games}, random) {
        let keep = 0, sw = 0, th = 0; const first = [];
        for (let i = 0; i < games; i++) { const g = envelopeGame(random, maxX); if (i < 8) first.push(g); keep += g.mine; sw += g.other; th += g.mine < thr ? g.other : g.mine; }
        return {keep: keep / games, sw: sw / games, th: th / games, first};
      },
      render({keep, sw, th, first}, {maxX, thr, games}) {
        const m = Math.max(keep, sw, th), A = first[0].mine, ex = 1.5 * (maxX + 1) / 2;
        return {
          metric: games + '판 평균 — 그대로 ' + keep.toFixed(2) + ' · 늘 바꾸기 ' + sw.toFixed(2) + ' · ' + thr + '만 원 미만이면 바꾸기 ' + th.toFixed(2) + ' (만 원)',
          html: '<div class="callout"><b>그럴듯한 추론</b>: 내 봉투가 ' + A + '만 원이면 다른 봉투는 ' + A / 2 + '만 원 또는 ' + 2 * A + '만 원. 반반이라면 평균 ' + (1.25 * A).toFixed(2) + '만 원이니 바꿔야 한다?'
            + (A === 2 * maxX || A % 2 === 1 ? ' — 그런데 이번에는 ' + (A % 2 === 1 ? A + '이 홀수라 다른 봉투는 반드시 ' + 2 * A + '만 원입니다.' : A + '만 원은 가장 큰 금액이라 다른 봉투는 반드시 ' + A / 2 + '만 원입니다.') : '') + '</div>'
            + bars('그대로 평균 ' + keep.toFixed(2) + '만 원', 100 * keep / m) + bars('늘 바꾸기 평균 ' + sw.toFixed(2) + '만 원', 100 * sw / m, true) + bars(thr + '만 원 미만이면 바꾸기 평균 ' + th.toFixed(2) + '만 원', 100 * th / m)
            + '<table class="tri"><thead><tr><th>판</th><th>내 봉투</th><th>다른 봉투</th><th>기준 전략</th></tr></thead><tbody>' + first.map((g, i) => '<tr><td>' + (i + 1) + '</td><td>' + g.mine + '</td><td>' + g.other + '</td><td>' + (g.mine < thr ? '바꿈 → ' + g.other : '그대로 → ' + g.mine) + '</td></tr>').join('') + '</tbody></table>'
            + '<p>이론상 "그대로"와 "늘 바꾸기"의 평균은 모두 ' + ex.toFixed(2) + '만 원으로 같습니다. 기준을 1보다 크고 ' + 2 * maxX + ' 이하로 두면 기준 전략이 더 낫습니다.</p>'
        };
      },
      note: ({keep, sw, th}, {maxX, thr, games, seed}) => ['x ≤ ' + maxX + ' · 기준 ' + thr + ' · ' + games + '판 · 번호 ' + seed, '그대로 ' + keep.toFixed(2) + ' / 바꾸기 ' + sw.toFixed(2) + ' / 기준 ' + th.toFixed(2)],
      sim: {
        summary: '두 전략의 평균이 어떻게 모이는지 보기 (모의실험)',
        payoff: true, unit: '만 원',
        strategies: [{name: '그대로', trial: (r, v) => envelopeGame(r, v.maxX).mine}, {name: '늘 바꾸기', trial: (r, v) => envelopeGame(r, v.maxX).other}],
        theory: v => 1.5 * (v.maxX + 1) / 2,
        condition: v => 'x ≤ ' + v.maxX
      }
    }
  },

  'sleeping-beauty': {
    title: '잠에서 깬 공주는 동전이 앞면일 확률을 얼마라고 말해야 할까?',
    rule: '공주를 재우고 동전을 던집니다. 앞면이면 월요일에 한 번 깨우고, 뒷면이면 여러 번 깨웁니다. 깨울 때마다 그 전에 깼던 기억은 지웁니다. 깨어난 공주는 "동전이 앞면일 확률은?"이라는 질문을 받습니다.',
    prompt: '동전은 공정하니 1/2일까요? 아니면 깨어나는 순간의 대부분이 뒷면 쪽이니 더 작을까요?',
    guide: '<p>무엇을 세느냐에 따라 답이 갈립니다. <b>실험</b>을 세면 앞면은 1/2, <b>깨어난 순간</b>을 세면 1/(1 + 깨우는 횟수)입니다. 철학자들은 지금도 어느 쪽이 "공주의 믿음"인지 논쟁합니다(1/2파, 1/3파). 아래 내기 표처럼 깨어날 때마다 내기를 한다면 계산은 분명해집니다.</p>',
    source: wiki('Sleeping_Beauty_problem'), sourceName: '위키백과(영어)',
    params: {
      inputs: [{name: 'wakes', label: '뒷면일 때 깨우는 횟수', min: 1, max: 10, initial: 2},
        {name: 'n', label: '실험 횟수', min: 10, max: 100000, initial: 1000}, seedInput],
      button: '실험하기',
      compute: ({n, wakes}, random) => sleepingBeauty(n, wakes, random),
      render({flips, heads, wH, wT, n}, {wakes}) {
        const a = heads / n, b = wH / (wH + wT), betA = (heads * 1000 - (n - heads) * 1000) / n, betB = (wH * 1000 - wT * 1000) / n;
        return {
          metric: '실험 기준 앞면 ' + pct(a) + ' · 깨어난 순간 기준 앞면 ' + pct(b) + ' (이론 1/2과 1/' + (1 + wakes) + ')',
          html: wakeFig(flips, wakes) + bars('실험 ' + n + '번 중 앞면 ' + heads + '번 (' + pct(a) + ')', 100 * a) + bars('깨어난 ' + (wH + wT) + '번 중 앞면일 때 ' + wH + '번 (' + pct(b) + ')', 100 * b, true)
            + '<table class="tri"><caption>"앞면"에 1000원을 건다면 실험 한 번당 평균</caption><thead><tr><th>언제 거나</th><th>평균 이익</th></tr></thead><tbody><tr><td>실험마다 한 번</td><td>' + won(betA) + '</td></tr><tr><td>깨어날 때마다</td><td>' + won(betB) + '</td></tr></tbody></table>'
        };
      },
      note: ({heads, wH, wT, n}, {wakes, seed}) => ['뒷면이면 ' + wakes + '번 깨움 · 실험 ' + n + '번 · 번호 ' + seed, '실험 기준 ' + pct(heads / n) + ' / 깨어남 기준 ' + pct(wH / (wH + wT))],
      sim: {
        summary: '깨어난 순간을 무작위로 골라 보기 (모의실험)',
        intro: '모든 깨어난 순간 가운데 하나를 고르게 뽑아 그때 동전이 앞면인지 봅니다. 아래 두 번째 줄은 실험 하나를 뽑는 경우입니다.',
        strategies: [{name: '깨어난 순간에 앞면', trial: (r, v) => { for (;;) { const h = r() < .5; if (h ? r() < 1 / v.wakes : true) return h; } }}, {name: '실험에서 앞면', trial: r => r() < .5}],
        theory: v => 1 / (1 + v.wakes),
        condition: v => '뒷면이면 ' + v.wakes + '번'
      }
    }
  },

  'base-rate': {
    title: '99% 정확한 검사에서 양성이면, 정말 병에 걸렸을까?',
    rule: '어떤 병의 유병률(전체 중 환자 비율), 검사의 민감도(환자를 양성으로 잡는 비율), 특이도(건강한 사람을 음성으로 맞히는 비율)를 정하면 사람들을 네 무리로 나눌 수 있습니다.',
    prompt: '유병률 1%, 민감도·특이도 99%인 검사에서 양성이 나왔습니다. 실제로 환자일 확률은 99%일까요?',
    guide: '<p>확률 대신 "1000명 중 몇 명"으로 세어 보세요(자연 빈도). 환자 10명 중 거의 모두가 양성이지만, 건강한 990명의 1%인 약 10명도 양성입니다. 그래서 양성 20명 중 환자는 10명, 50%뿐입니다. 드문 병일수록 잘못된 경보가 진짜 환자만큼 많아집니다.</p>',
    source: wiki('Base_rate_fallacy'), sourceName: '위키백과(영어)',
    params: {
      inputs: [{name: 'prev', label: '유병률(%)', min: 0.1, max: 50, step: 0.1, initial: 1},
        {name: 'sens', label: '민감도(%)', min: 50, max: 100, step: 0.1, initial: 99},
        {name: 'spec', label: '특이도(%)', min: 50, max: 99.9, step: 0.1, initial: 99},
        {name: 'pop', label: '사람 수', kind: 'select', options: [[1000, '1000명'], [10000, '10000명']], initial: 1000},
        {name: 'guess', label: '양성일 때 환자일 확률 예상(%)', min: 0, max: 100, initial: 99}],
      live: true,
      compute: ({pop, prev, sens, spec}) => baseRate(pop, prev / 100, sens / 100, spec / 100),
      render(r, {pop, prev, sens, spec, guess}) {
        const curve = []; const xMax = Math.max(20, prev); for (let i = 0; i <= 60; i++) { const p = 0.1 * Math.pow(xMax / 0.1, i / 60); curve.push([Math.round(p * 100) / 100, Math.round(1000 * ppvAfter(p / 100, sens / 100, spec / 100)) / 10]); }
        return {
          metric: '양성 ' + (r.tp + r.fp) + '명 중 실제 환자 ' + r.tp + '명 → ' + pct(r.ppv) + ' · 내 예상 ' + guess + '%',
          html: peopleGrid(pop, r)
            + '<table class="tri"><thead><tr><th></th><th>양성</th><th>음성</th><th>합</th></tr></thead><tbody><tr><th>환자</th><td>' + r.tp + '</td><td>' + r.fn + '</td><td>' + r.sick + '</td></tr><tr><th>건강</th><td>' + r.fp + '</td><td>' + r.tn + '</td><td>' + (pop - r.sick) + '</td></tr><tr><th>합</th><td>' + (r.tp + r.fp) + '</td><td>' + (r.fn + r.tn) + '</td><td>' + pop + '</td></tr></tbody></table>'
            + '<h3>유병률에 따라 달라지는 "양성이면 환자일 확률"</h3>'
            + axisChart({series: [{points: curve, label: '양성이면 환자일 확률(%)'}, {points: [[prev, Math.round(1000 * r.exact) / 10]], label: '지금 고른 유병률', noLine: true}], xLabel: '유병률(%)', yLabel: '양성이면 환자일 확률(%)', domain: {x: [0, xMax], y: [0, 100]}, aria: '유병률에 따른 양성 예측도'})
        };
      },
      note: (r, {prev, sens, spec, guess}) => ['유병률 ' + prev + '% · 민감도 ' + sens + '% · 특이도 ' + spec + '% · 예상 ' + guess + '%', '양성 중 환자 ' + pct(r.ppv)],
      extras: [{summary: '양성이 두 번, 세 번 연속 나오면?', render: v => [1, 2, 3].map(t => bars(t + '번 연속 양성 → 환자일 확률 ' + pct(ppvAfter(v.prev / 100, v.sens / 100, v.spec / 100, t)), 100 * ppvAfter(v.prev / 100, v.sens / 100, v.spec / 100, t), t % 2 === 0)).join('')
        + '<p>두 번째 검사는 "양성인 사람들" 중에서 다시 고르는 것이라, 이번에는 처음 검사 결과가 새 유병률 역할을 합니다(검사 결과가 서로 독립이라고 가정). 그래서 선별 검사 뒤에 확진 검사를 한 번 더 합니다.</p>'}],
      sim: {
        summary: '양성인 사람을 무작위로 골라 보기 (모의실험)',
        intro: '사람을 한 명씩 뽑아 검사하고, 양성인 사람만 남겨 실제 환자인지 봅니다.',
        strategies: [{name: '양성 중 환자', trial: (r, v) => { for (let i = 0; i < 1e6; i++) { const s = r() < v.prev / 100, pos = s ? r() < v.sens / 100 : r() >= v.spec / 100; if (pos) return s; } return false; }}],
        theory: v => ppvAfter(v.prev / 100, v.sens / 100, v.spec / 100),
        condition: v => '유병률 ' + v.prev + '%'
      }
    }
  }
};
