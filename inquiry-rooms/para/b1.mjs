// 역설 1묶음(목록 1~10번) 주제 내용과 실험 설정.
import {playDoors, sameBirthday, matchesMyBirthday, birthdayTrial, birthdayClass, groups} from '../model.mjs';
import {pct} from '../lab-core.mjs';
import {bars} from '../common.mjs';
import {probTree, birthdayCircle, curveWithPoint, mosaic, halvingSquare} from '../viz-prob.mjs';

export const seedInput = {name: 'seed', label: '재현 번호', min: 0, max: 999999, initial: 2026, hint: '(같은 번호면 같은 결과)'};

// 몬티 홀 한 판 (문 3개 또는 100개)
function montyGame(host, record, {doors}) {
  const box = host.querySelector('.monty');
  let prize, pick, open, other, final;
  const start = () => { prize = Math.floor(Math.random() * doors); pick = null; open = []; other = null; final = null; draw(); };
  function draw() {
    const stage = pick === null ? 'pick' : final === null ? 'decide' : 'done';
    const msg = stage === 'pick' ? '상품이 있다고 생각하는 문을 하나 고르세요.'
      : stage === 'decide' ? '진행자가 빈 문 ' + open.length + '개를 열었습니다. 닫힌 문은 내 문(' + (pick + 1) + '번)과 ' + (other + 1) + '번뿐입니다. 바꿀까요?'
      : (final === prize ? '상품을 찾았습니다!' : '이번에는 빈 문입니다.') + ' 상품은 ' + (prize + 1) + '번 문에 있었습니다.';
    const openSet = new Set(open);
    const door = d => {
      const desc = stage === 'done' ? (d === prize ? '상품' : '빈 문') : openSet.has(d) ? '열림' : d === pick ? '내 선택' : '';
      return '<button type="button" data-door="' + d + '" ' + (stage === 'pick' ? '' : 'disabled') + ' class="' + [d === (final ?? pick) ? 'chosen' : '', openSet.has(d) ? 'opened' : '', stage === 'done' && d === prize ? 'prize' : ''].join(' ') + '" aria-label="' + (d + 1) + '번 문 ' + desc + '"><span>' + (d + 1) + '</span>' + (doors <= 3 ? '<small>' + (desc || '닫힌 문') + '</small>' : '') + '</button>';
    };
    const tree = stage === 'done' ? probTree('처음 선택', doors === 3
      ? [{label: '상품 문을 고름', p: '1/3', leaf: '바꾸면 실패', win: false}, {label: '빈 문 ①을 고름', p: '1/3', leaf: '바꾸면 성공', win: true}, {label: '빈 문 ②를 고름', p: '1/3', leaf: '바꾸면 성공', win: true}]
      : [{label: '상품 문을 고름', p: '1/100', leaf: '바꾸면 실패', win: false}, {label: '빈 문을 고름 (99가지)', p: '99/100', leaf: '바꾸면 성공', win: true}],
    {hi: pick === prize ? 0 : doors === 3 ? 1 + [0, 1, 2].filter(d => d !== prize).indexOf(pick) : 1, leafTitle: '바꾸는 전략의 결과'}) : '';
    box.innerHTML = '<p role="status">' + msg + '</p><div class="doors' + (doors > 3 ? ' many' : '') + '">' + Array.from({length: doors}, (_, d) => door(d)).join('') + '</div><div class="actions">'
      + (stage === 'decide' ? '<button type="button" data-move="stay">그대로 유지</button><button type="button" class="primary" data-move="switch">' + (other + 1) + '번으로 변경</button>' : stage === 'done' ? '<button type="button" class="primary" data-restart>다시 한 판</button>' : '') + '</div>' + tree;
    box.querySelectorAll('[data-door]').forEach(b => b.onclick = () => { pick = Number(b.dataset.door); ({open, other} = playDoors(prize, pick, doors)); draw(); box.querySelector('[data-move]')?.focus(); });
    box.querySelectorAll('[data-move]').forEach(b => b.onclick = () => {
      final = b.dataset.move === 'stay' ? pick : other;
      record('문 ' + doors + '개 · 첫 선택 ' + (pick + 1) + '번', (final === pick ? '유지' : '변경') + ' / 상품 ' + (prize + 1) + '번 / ' + (final === prize ? '성공' : '실패'));
      draw(); box.querySelector('[data-restart]')?.focus();
    });
    box.querySelector('[data-restart]')?.addEventListener('click', start);
  }
  start();
}

const roll = (r, d) => Math.floor(r() * d);

export default {
  monty: {
    title: '빈 문이 열리면 선택을 바꿀까?',
    rule: '문 중 한 곳에 상품이 있습니다. 상품 위치를 아는 진행자는 내가 고르지 않은 빈 문을 열어, 닫힌 문이 내 문과 다른 문 하나만 남게 한 뒤 바꿀 기회를 줍니다.',
    prompt: '진행자가 문을 열면 처음 고른 문에 상품이 있을 확률도 달라질까요?',
    guide: '<p>한 판을 직접 해 본 뒤 유지와 변경을 1000판씩 비교해 보세요. 문 100개로 바꾸면 무엇이 더 분명해질까요?</p><a href="/#/lab/lab-monty-hall">특별관 몬티 홀 활동</a>',
    source: 'https://mathworld.wolfram.com/MontyHallProblem.html',
    params: {
      inputs: [{name: 'doors', label: '문 개수', kind: 'select', options: [[3, '문 3개'], [100, '문 100개']], initial: 3}],
      live: true,
      compute: v => v,
      render: () => ({html: '<div class="monty"></div>', bind: (host, record, v) => montyGame(host, record, v)}),
      sim: {
        summary: '같은 조건에서 두 전략 비교하기',
        intro: '각 판마다 상품과 첫 선택을 새로 정하고, 유지와 변경 두 전략을 따로 실험합니다.',
        strategies: [
          {name: '유지 성공', trial: (r, v) => roll(r, v.doors) === roll(r, v.doors)},
          {name: '변경 성공', trial: (r, v) => roll(r, v.doors) !== roll(r, v.doors)}
        ],
        theory: v => 1 / v.doors,
        condition: v => '문 ' + v.doors + '개',
        explain: v => '처음부터 상품을 골랐을 때만 유지가 이깁니다. 이론상 유지는 1/' + v.doors + ', 변경은 ' + (v.doors - 1) + '/' + v.doors + '입니다.'
      }
    }
  },

  birthday: {
    title: '우리 반에 생일이 같은 두 사람이 있을까?',
    rule: '윤년을 제외한 365일에 생일이 같은 확률로 분포하며 각 사람의 생일은 서로 독립이라고 가정합니다.',
    prompt: '내 생일과 같은 친구를 찾는 경우와 반에서 임의의 두 사람을 고르는 경우는 어떻게 다를까요?',
    guide: '<p>먼저 23명으로 실험하세요. 다음에는 인원을 한 명씩 줄여 이론값이 절반 아래로 내려가는 지점을 찾아보세요.</p><a href="/#/lab/lab-birthday">특별관 생일 문제 활동</a>',
    source: 'https://mathworld.wolfram.com/BirthdayProblem.html',
    params: {
      inputs: [{name: 'n', label: '학급 인원', min: 2, max: 60, initial: 23}, {name: 'guess', label: '내가 예상한 확률(%)', min: 0, max: 100, step: 0.1, initial: 10}, seedInput],
      button: '한 반 만들어 보기',
      compute: ({n}, random) => birthdayClass(n, random),
      render: ({days, pairs}, {n, guess}) => ({
        metric: '이 반에서는 생일이 같은 쌍이 ' + (pairs.length ? pairs.length + '개 있습니다' : '없습니다'),
        html: birthdayCircle(days, pairs) + bars('내 예상 ' + guess + '%', guess) + bars('이론값 ' + pct(sameBirthday(n)), 100 * sameBirthday(n), true)
          + '<details><summary>인원에 따른 확률 곡선</summary>' + curveWithPoint(sameBirthday, 2, 60, n, {xLabel: '인원', yLabel: '같은 생일 쌍이 있을 확률'}) + '</details>'
          + '<details><summary>내 생일을 기준으로 하면?</summary>' + bars('누구든 한 쌍이 같을 확률 ' + pct(sameBirthday(n)), 100 * sameBirthday(n)) + bars('나와 같은 생일인 친구가 있을 확률 ' + pct(matchesMyBirthday(n)), 100 * matchesMyBirthday(n), true) + '<p>내 생일과는 친구 ' + (n - 1) + '명만 비교합니다. 누구든 한 쌍을 찾을 때는 반 전체 ' + n * (n - 1) / 2 + '쌍을 살핍니다.</p></details>'
      }),
      note: ({pairs}, {n, guess, seed}) => ['학급 ' + n + '명 · 번호 ' + seed + ' · 예상 ' + guess + '%', '같은 생일 쌍 ' + pairs.length + '개 / 이론 ' + pct(sameBirthday(n))],
      sim: {
        summary: '학급을 많이 만들어 보기 (모의실험)',
        strategies: [{name: '생일이 겹친 학급', trial: (r, v) => birthdayTrial(v.n, r)}],
        theory: v => sameBirthday(v.n),
        condition: v => '학급 ' + v.n + '명'
      }
    }
  },

  simpson: {
    title: '두 난도에서 모두 앞선 팀이 전체에서는 뒤질까?',
    rule: '두 팀이 각각 200문제를 풉니다. 쉬운 문제 정답률은 A팀 90%, B팀 80%이고 어려운 문제는 A팀 60%, B팀 50%입니다. 문제 배분만 바꾸어 보세요.',
    prompt: '문제를 한데 모았을 때 순위가 뒤집힌다면 어느 팀에 어려운 문제가 더 많이 배정됐을까요?',
    guide: '<p>넓이 그림에서 칸의 폭이 문제 수입니다. 진한 넓이가 맞힌 문제 수예요. 정답률의 단순 평균과 어떻게 다른지 살펴보세요.</p>',
    source: 'https://mathworld.wolfram.com/SimpsonsParadox.html',
    params: {
      inputs: [{name: 'easy', label: 'A팀의 쉬운 문제 수', kind: 'range', min: 10, max: 190, step: 10, initial: 20},
        {name: 'guess', label: '전체 정답률 예상', kind: 'select', options: [['', '아직 모름'], ['A', 'A팀 우세'], ['B', 'B팀 우세'], ['=', '동률']], initial: ''}],
      live: true,
      compute: ({easy}) => groups(easy),
      render([easyRow, hardRow], {easy, guess}) {
        const a = easyRow[0] + hardRow[0], b = easyRow[2] + hardRow[2], win = a > b ? 'A' : a < b ? 'B' : '=';
        const cols = [{label: 'A팀', parts: [{label: '쉬움', size: easy, rate: .9}, {label: '어려움', size: 200 - easy, rate: .6}]},
          {label: 'B팀', parts: [{label: '쉬움', size: 200 - easy, rate: .8}, {label: '어려움', size: easy, rate: .5}]}];
        return {
          metric: (win === 'A' ? '전체는 A팀이 앞섭니다' : win === 'B' ? '전체는 B팀이 앞섭니다 — 순위가 뒤집혔습니다!' : '전체 정답률이 같습니다') + (guess ? (guess === win ? ' · 예상 적중' : ' · 예상과 다름') : ''),
          html: mosaic(cols, {sizeLabel: '문제', rateLabel: '정답률'}) + '<table><caption>맞힌 문제 수 / 푼 문제 수</caption><thead><tr><th>난도</th><th>A팀</th><th>B팀</th></tr></thead><tbody><tr><th scope="row">쉬움</th><td>' + easyRow[0] + ' / ' + easyRow[1] + '</td><td>' + easyRow[2] + ' / ' + easyRow[3] + '</td></tr><tr><th scope="row">어려움</th><td>' + hardRow[0] + ' / ' + hardRow[1] + '</td><td>' + hardRow[2] + ' / ' + hardRow[3] + '</td></tr><tr><th scope="row">전체</th><td>' + a + ' / 200 (' + pct(a / 200) + ')</td><td>' + b + ' / 200 (' + pct(b / 200) + ')</td></tr></tbody></table><p>A팀의 쉬운 문제 수를 100으로 바꾸어 두 팀의 구성을 같게 해 보세요.</p>'
        };
      },
      note: ([e, h], {easy, guess}) => ['A팀 쉬운 문제 ' + easy + '개' + (guess ? ' / 예상 ' + guess : ''), 'A팀 ' + pct((e[0] + h[0]) / 200) + ' / B팀 ' + pct((e[2] + h[2]) / 200)]
    }
  },

  zeno: {
    title: '절반씩 끝없이 나누면 1미터를 가는 데 얼마나 걸릴까?',
    rule: '1미터 앞에 도착점이 있습니다. 남은 거리의 절반씩 이동하면서 각 단계의 위치와 시간을 확인해 보세요.',
    prompt: '남은 거리가 처음으로 1센티미터보다 작아지는 단계는 언제일까요?',
    guide: '<p>남은 거리는 n단계에서 1/2ⁿ m입니다. 유한한 단계에서는 늘 거리가 남습니다. 초속 1 m일 때 각 이동 시간의 합은 단계가 늘어날수록 1초에 가까워집니다.</p>',
    source: 'https://plato.stanford.edu/entries/paradox-zeno/', sourceName: '스탠퍼드 철학백과',
    params: {
      inputs: [{name: 'k', label: '이동 횟수', kind: 'range', min: 0, max: 30, initial: 3},
        {name: 'zoom', label: '확대경', kind: 'select', options: [[1, '전체 보기'], [10, '도착점 10배'], [100, '도착점 100배']], initial: 1}],
      live: true,
      compute: ({k}) => ({k, rest: 2 ** -k}),
      render({k, rest}, {zoom}) {
        const den = 2 ** k, travel = k === 0 ? '0' : (den - 1) + '/' + den, cm = rest * 100;
        return {metric: '남은 거리 ' + (k ? '1/' + den : '1') + ' m = ' + (cm >= 0.01 ? cm.toFixed(2) + ' cm' : cm.toExponential(1) + ' cm'),
          html: halvingSquare(k, zoom) + '<p>지금까지 ' + travel + ' m를 이동했습니다. 초속 1 m라면 걸린 시간은 ' + travel + '초입니다.' + (cm < 1 ? ' <b>남은 거리가 1 cm보다 작습니다.</b>' : '') + '</p>'};
      },
      note: ({k}) => ['절반씩 ' + k + '회 이동', '남은 거리 1/' + 2 ** k + ' m']
    }
  }
};
