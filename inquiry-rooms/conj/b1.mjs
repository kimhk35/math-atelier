// 난제 1묶음(목록 1~10번) 주제 내용과 실험 설정.
import {orbit, isPrime, partitions, twins, properDivisors, collatzTree, sieveSteps, lucasLehmer, smallFactorMersenne, fermatNumber, pepin, smallFactorFermat,
  primesBetween, landauList, sophieGermain, cunningham, gapPairs, primesUpTo} from '../model.mjs';
import {challenges} from '../challenges.mjs';
import {axisChart} from '../viz.mjs';
import {arcs, divisorBlocks, numberBoard, treeChart, stairs, pillList, segmentDots, bitRow, barChart} from '../viz-number.mjs';

const mw = page => 'https://mathworld.wolfram.com/' + page + '.html';
const wiki = page => 'https://en.wikipedia.org/wiki/' + page;
const digits = big => big.toString().length;
const short = big => { const s = big.toString(); return s.length <= 24 ? s : s.slice(0, 10) + '…' + s.slice(-6) + ' (' + s.length + '자리)'; };

const sumDiv = n => properDivisors(n).reduce((a, b) => a + b, 0);

export default {
  collatz: {
    title: '어느 수에서 시작해도 1에 닿을까?',
    rule: '짝수는 2로 나누고 홀수는 3을 곱한 뒤 1을 더하세요. 1에 처음 닿을 때까지 수의 변화를 그립니다.',
    prompt: '26과 27에서 출발하면 1까지 걸리는 단계는 얼마나 다를까요?',
    guide: '<p>그래프의 꼭대기와 마지막 점을 찾아보세요. 몇 개의 출발점을 더 확인하면 무엇을 말할 수 있을까요?</p><p>모든 양의 정수에서 1에 닿는다는 명제는 아직 미해결입니다.</p>',
    source: 'https://mathworld.wolfram.com/CollatzProblem.html',
    params: {
      inputs: [
        {name: 'a', label: '출발할 자연수', min: 1, max: 9999, initial: 27},
        {name: 'b', label: '비교할 자연수', hint: '(0이면 비교 안 함)', min: 0, max: 9999, initial: 26}
      ],
      button: '계산하기',
      compute: ({a, b}) => ({A: orbit(a), B: b ? orbit(b) : null}),
      render({A, B}, {a, b}) {
        const series = [{points: A.map((v, i) => [i, v]), label: '출발 ' + a, updown: !B}];
        if (B) series.push({points: B.map((v, i) => [i, v]), label: '출발 ' + b, alt: true});
        const info = s => (s.length - 1) + '단계, 최댓값 ' + Math.max(...s);
        const longest = B ? Math.max(A.length, B.length) : A.length;
        const domain = {x: [0, longest - 1], y: [1, Math.max(...A, ...(B || [1]))]};
        return {
          metric: '출발 ' + a + ': ' + info(A) + (B ? '　|　출발 ' + b + ': ' + info(B) : ''),
          frames: {count: Math.min(longest, 120), label: '한 단계씩 그리기', interval: 40, draw: k => {
            const upto = Math.max(1, Math.round((k + 1) * longest / Math.min(longest, 120)));
            return axisChart({series: series.map(s => ({...s, points: s.points.slice(0, upto)})), xLabel: '단계', yLabel: '값', log: true, domain, aria: '콜라츠 수열 값 변화'});
          }},
          html: (B ? '' : '<p class="muted">주황 선은 값이 오른 단계(홀수 → 3n+1), 청록 선은 내려간 단계(짝수 → n÷2)입니다.</p>')
            + '<details><summary>모든 단계의 값 보기</summary><p class="sequence">' + A.join(' → ') + '</p>' + (B ? '<p class="sequence">' + B.join(' → ') + '</p>' : '') + '</details>'
        };
      },
      note: ({A, B}, {a, b}) => ['출발 ' + a + (B ? ' · 비교 ' + b : ''), (A.length - 1) + '단계' + (B ? ' / ' + (B.length - 1) + '단계' : '')],
      extras: [{summary: '콜라츠 나무: 1에서 거꾸로 펼치기', render: () => {
        const levels = collatzTree(10);
        return treeChart(levels) + '<p>10층까지 ' + levels.flat().length + '개의 수가 있습니다. 같은 층에 있는 수는 1까지 걸리는 단계가 같습니다. 27은 어느 층에 있을까요? (111층)</p>';
      }}],
      range: {bounds: [1, 9999], start: 20, end: 32, step: 1, label: '1까지 걸린 단계', measure: n => orbit(n).length - 1},
      challenge: challenges.collatz
    }
  },

  goldbach: {
    title: '짝수를 두 소수의 합으로 몇 가지나 나타낼까?',
    rule: '4 이상의 짝수를 골라 보세요. 합이 그 수가 되는 소수 쌍을 모두 찾습니다. 순서만 바뀐 쌍은 한 번 셉니다.',
    prompt: '짝수가 커지면 가능한 쌍도 매번 늘어날까요? 26과 28을 비교해 보세요.',
    guide: '<p>같은 소수를 두 번 쓰는 경우도 포함합니다. 모든 짝수에서 적어도 한 쌍이 존재하는지는 여전히 열린 질문입니다.</p>',
    source: 'https://mathworld.wolfram.com/GoldbachConjecture.html',
    params: {
      inputs: [{name: 'n', label: '검사할 짝수', min: 4, max: 500, step: 2, initial: 26}],
      button: '계산하기',
      compute: ({n}) => partitions(n),
      render: (pairs, {n}) => ({
        metric: n + '을 만드는 소수 쌍 ' + pairs.length + '가지',
        html: arcs(n, pairs) + '<details><summary>식으로 보기</summary>' + pillList(pairs.map(([a, b]) => a + ' + ' + b + ' = ' + n)) + '</details>'
      }),
      note: (pairs, {n}) => ['짝수 ' + n, pairs.length + '가지'],
      range: {bounds: [4, 500], start: 4, end: 120, step: 2, label: '두 소수로 나타내는 방법 수', measure: n => partitions(n).length,
        summary: rows => '가장 적은 방법 수 ' + Math.min(...rows.map(r => r.value)) + '가지 — 0가지인 짝수는 아직 아무도 찾지 못했습니다.'},
      challenge: challenges.goldbach
    }
  },

  twins: {
    title: '차이가 2인 소수 쌍은 어디까지 나타날까?',
    rule: '범위의 끝을 정해 보세요. 에라토스테네스의 체로 소수를 걸러 낸 뒤, 차이가 2인 소수 쌍을 표시합니다.',
    prompt: '범위를 30에서 60으로 두 배 늘리면 쌍의 수도 두 배가 될까요?',
    guide: '<p>3과 5처럼 차이가 2인 두 소수를 쌍둥이 소수라고 합니다. 아무리 큰 수를 지나도 이런 쌍이 계속 나타나는지는 아직 밝혀지지 않았습니다.</p><p>체: 2의 배수, 3의 배수, 5의 배수…를 차례로 지우면 남는 수가 소수입니다.</p>',
    source: 'https://mathworld.wolfram.com/TwinPrimeConjecture.html',
    params: {
      inputs: [{name: 'n', label: '범위의 끝', min: 2, max: 2000, initial: 100}],
      button: '체로 거르기',
      compute: ({n}) => ({steps: sieveSteps(n), pairs: twins(n)}),
      render({steps, pairs}, {n}) {
        const twinSet = new Set(pairs.flat());
        const frame = k => {
          const gone = new Set(steps.slice(0, k).flatMap(s => s.removed));
          const done = k >= steps.length;
          const mark = new Map();
          if (done) for (let v = 2; v <= n; v++) if (twinSet.has(v)) mark.set(v, 'twin');
          return numberBoard(n, {gone, mark, current: steps[k - 1]?.p, tip: v => v === 1 ? '소수 아님' : gone.has(v) ? '지워짐(합성수)' : twinSet.has(v) && done ? '쌍둥이 소수' : ''},
            done ? '체가 끝났습니다. 주황 칸이 쌍둥이 소수입니다.' : (k ? steps[k - 1].p + '의 배수를 지웠습니다.' : '처음 상태입니다.'));
        };
        return {
          metric: '2부터 ' + n + '까지 쌍둥이 소수 ' + pairs.length + '쌍',
          frames: {count: steps.length + 1, label: '체 움직임', interval: 650, draw: frame},
          html: '<details><summary>쌍 목록 보기</summary>' + (pairs.length ? pillList(pairs.map(([a, b]) => a + ' ↔ ' + b)) : '<p>이 범위에는 쌍둥이 소수가 없습니다.</p>') + '</details>'
            + '<details><summary>쌍의 수가 늘어나는 계단 그래프</summary>' + stairs(pairs.map(([a, b], i) => [b, i + 1]), '수', '쌍둥이 소수 쌍') + '</details>'
        };
      },
      note: ({pairs}, {n}) => ['범위 끝 ' + n, pairs.length + '쌍'],
      range: {bounds: [2, 2000], start: 10, end: 600, step: 10, label: '범위 끝까지 쌍둥이 소수 쌍 수', measure: n => twins(n).length},
      challenge: challenges.twins
    }
  },

  perfect: {
    title: '자기 자신을 빼고 약수를 더하면 원래 수가 될까?',
    rule: '자기 자신을 제외한 양의 약수를 진약수라고 합니다. 진약수의 합이 원래 수와 같으면 완전수입니다.',
    prompt: '28과 945의 진약수 합을 비교해 보세요. 홀수의 진약수 합은 언제나 원래 수보다 작을까요?',
    guide: '<p>6과 28은 완전수입니다. 홀수 완전수가 존재하는지는 아직 열린 문제입니다. 구간 비교에서 0인 막대를 찾아보세요.</p>',
    source: 'https://mathworld.wolfram.com/PerfectNumber.html',
    params: {
      inputs: [{name: 'n', label: '검사할 자연수', min: 1, max: 9999, initial: 28}],
      button: '계산하기',
      compute: ({n}) => properDivisors(n),
      render(ds, {n}) {
        const sum = ds.reduce((a, b) => a + b, 0), kind = sum === n ? '완전수' : sum < n ? '부족수' : '과잉수';
        return {metric: n + '의 진약수 합 ' + sum + ' / ' + kind,
          html: divisorBlocks(n, ds) + '<p>' + (ds.length ? ds.join(' + ') + ' = ' + sum : '1에는 진약수가 없어서 합은 0입니다.') + '</p>'};
      },
      note: (ds, {n}) => { const s = ds.reduce((a, b) => a + b, 0); return ['자연수 ' + n, '진약수 합 ' + s + ' / ' + (s === n ? '완전수' : s < n ? '부족수' : '과잉수')]; },
      range: {bounds: [1, 9999], start: 1, end: 40, step: 1, kind: 'bars', label: '진약수 합 − 원래 수', measure: n => sumDiv(n) - n,
        summary: rows => { const m = rows.filter(r => r.value === 0); return m.length ? '완전수 ' + m.map(r => r.n).join(', ') : '이 범위에는 완전수가 없습니다.'; }},
      challenge: challenges.perfect
    }
  },

  mersenne: {
    title: '2를 거듭제곱해서 1을 빼면 소수가 될까?',
    rule: '2ᵖ−1 꼴의 수를 메르센 수라고 합니다. 지수 p를 골라 2ᵖ−1이 소수인지 뤼카–레머 판정법으로 검사합니다.',
    prompt: 'p가 소수이면 2ᵖ−1도 언제나 소수일까요? p = 11을 확인해 보세요.',
    guide: '<p>p가 합성수이면 2ᵖ−1도 반드시 합성수입니다. 그래서 소수 p만 살펴보면 됩니다.</p><p>지금까지 알려진 메르센 소수는 52개이고(2024년), 끝없이 많은지는 아무도 모릅니다.</p>',
    source: mw('MersennePrime'),
    params: {
      inputs: [{name: 'p', label: '지수 p', min: 2, max: 127, initial: 13}],
      button: '판정하기',
      compute({p}) {
        const M = (1n << BigInt(p)) - 1n;
        if (!isPrime(p)) return {p, M, prime: false, factor: smallFactorMersenne(p), why: 'p가 합성수'};
        const prime = lucasLehmer(p);
        return {p, M, prime, factor: prime ? null : smallFactorMersenne(p), why: '뤼카–레머 판정'};
      },
      render: ({p, M, prime, factor, why}) => ({
        metric: '2<sup>' + p + '</sup>−1 = ' + short(M) + ' → ' + (prime ? '소수' : '합성수'),
        html: bitRow(p, prime ? 'twin' : 'live') + '<p>' + why + (prime ? '로 소수임을 확인했습니다.' : '로 합성수입니다.') + (factor ? ' 약수 하나: <b>' + factor + '</b> (' + short(M / factor) + ' × ' + factor + ')' : (!prime ? ' 작은 약수는 20만 범위 안에 없어 판정법으로만 확인했습니다.' : '')) + '</p>'
      }),
      note: ({p, prime, factor}) => ['지수 ' + p, prime ? '메르센 소수' : '합성수' + (factor ? ' (약수 ' + factor + ')' : '')],
      range: {bounds: [2, 127], start: 2, end: 61, step: 1, kind: 'bars', label: '메르센 소수이면 1', measure: p => isPrime(p) && lucasLehmer(p) ? 1 : 0,
        summary: rows => '메르센 소수가 되는 지수: ' + (rows.filter(r => r.value).map(r => r.n).join(', ') || '없음')},
      challenge: {claim: 'p가 소수이면 2ᵖ−1도 소수일 것이다.', boundary: 127, min: 2, step: 1, initial: 7, hint: '지수 p를 2부터 차례로 검사합니다.',
        evaluate: p => isPrime(p) && !lucasLehmer(p) ? p + '는 소수지만 2^' + p + '−1 = ' + ((1n << BigInt(p)) - 1n) + ' = ' + smallFactorMersenne(p) + ' × ' + ((1n << BigInt(p)) - 1n) / smallFactorMersenne(p) + '입니다.' : null}
    }
  },

  'fermat-prime': {
    title: '2^(2ⁿ)+1은 언제까지 소수일까?',
    rule: 'Fₙ = 2^(2ⁿ)+1을 페르마 수라고 합니다. n을 골라 Fₙ이 소수인지 페팽 판정법으로 검사하고, 작은 약수가 있으면 찾습니다.',
    prompt: '페르마는 모든 Fₙ이 소수라고 예상했습니다. n = 5에서는 어떻게 될까요?',
    guide: '<p>F₀부터 F₄(3, 5, 17, 257, 65537)는 소수입니다. 1732년 오일러가 F₅ = 641 × 6700417을 찾았습니다.</p><p>F₅부터 F₃₂까지는 모두 합성수로 밝혀졌고, F₄ 다음의 페르마 소수가 있는지는 아직 모릅니다.</p>',
    source: mw('FermatNumber'),
    params: {
      inputs: [{name: 'n', label: 'n', min: 0, max: 11, initial: 5}],
      button: '판정하기',
      compute: ({n}) => { const F = fermatNumber(n), prime = pepin(n); return {n, F, prime, factor: prime ? null : smallFactorFermat(n)}; },
      render: ({n, F, prime, factor}) => ({
        metric: 'F<sub>' + n + '</sub> = ' + short(F) + ' → ' + (prime ? '소수' : '합성수'),
        html: axisChart({series: [{points: Array.from({length: 12}, (_, k) => [k, digits(fermatNumber(k))]), label: '자릿수'}], xLabel: 'n', yLabel: 'Fₙ의 자릿수', log: true, aria: '페르마 수의 자릿수'})
          + '<p>' + (prime ? '페팽 판정법으로 소수임을 확인했습니다.' : '페팽 판정법으로 합성수입니다.' + (factor ? ' 약수 하나: <b>' + factor + '</b> (모든 약수는 k·2<sup>' + (n + 2) + '</sup>+1 꼴입니다.)' : ' 작은 약수는 찾지 못했습니다. 그래도 합성수임은 판정법이 보장합니다.')) + '</p><p class="muted">n이 1 늘 때마다 자릿수가 약 두 배가 됩니다. F₁₁은 617자리입니다.</p>'
      }),
      note: ({n, prime, factor}) => ['F' + n, prime ? '소수' : '합성수' + (factor ? ' (약수 ' + factor + ')' : '')],
      challenge: {claim: '모든 페르마 수 Fₙ은 소수일 것이다. (페르마의 예상)', boundary: 11, min: 0, step: 1, initial: 4, hint: 'n = 0부터 차례로 페팽 판정법을 씁니다.',
        evaluate: n => pepin(n) ? null : 'F' + n + ' = ' + short(fermatNumber(n)) + '은 합성수입니다' + (smallFactorFermat(n) ? ' (약수 ' + smallFactorFermat(n) + ')' : '') + '.'}
    }
  },

  legendre: {
    title: '이웃한 두 제곱수 사이에는 늘 소수가 있을까?',
    rule: 'n²과 (n+1)² 사이에 있는 소수를 모두 찾아 수직선에 표시합니다.',
    prompt: 'n이 커질수록 두 제곱수 사이의 소수는 늘어날까요, 줄어들까요? 가장 적은 경우는 몇 개일까요?',
    guide: '<p>르장드르는 n²과 (n+1)² 사이에 소수가 적어도 하나 있다고 예상했습니다. 아직 증명되지 않았습니다.</p><p>n과 2n 사이에는 소수가 늘 있다는 것(베르트랑 공준)은 증명되어 있습니다. 두 명제를 비교해 보세요.</p>',
    source: mw('LegendresConjecture'),
    params: {
      inputs: [{name: 'n', label: 'n', min: 1, max: 300, initial: 5}],
      button: '찾기',
      compute: ({n}) => primesBetween(n * n, (n + 1) * (n + 1)),
      render: (ps, {n}) => ({metric: n * n + '과 ' + (n + 1) ** 2 + ' 사이 소수 ' + ps.length + '개',
        html: segmentDots(n * n, (n + 1) * (n + 1), ps, {caption: '양 끝은 이웃한 두 제곱수, 주황 점이 그 사이의 소수입니다.'}) + (ps.length <= 40 ? pillList(ps) : '')}),
      note: (ps, {n}) => [n + '² ~ ' + (n + 1) + '²', '소수 ' + ps.length + '개'],
      range: {bounds: [1, 300], start: 1, end: 60, step: 1, label: '두 제곱수 사이 소수 개수', measure: n => primesBetween(n * n, (n + 1) * (n + 1)).length,
        summary: rows => { const m = rows.reduce((a, b) => (b.value < a.value ? b : a)); return '가장 적은 경우 ' + m.value + '개 (n = ' + m.n + ') — 0개인 n은 아직 발견되지 않았습니다.'; }}
    }
  },

  'landau-n2': {
    title: 'n²+1 꼴의 소수는 끝없이 나올까?',
    rule: 'n을 1부터 차례로 늘리며 n²+1이 소수인 경우를 찾습니다. 수 판에서 주황 칸이 그런 n입니다.',
    prompt: '1부터 100까지의 n 중 n²+1이 소수인 경우는 몇 개일까요? 그런 n은 어떤 특징이 있을까요?',
    guide: '<p>1912년 란다우가 정리한 네 문제 중 하나로, 아직 풀리지 않았습니다.</p><p>n이 1보다 큰 홀수이면 n²+1은 짝수라서 소수가 될 수 없습니다.</p>',
    source: wiki('Landau%27s_problems'),
    params: {
      inputs: [{name: 'N', label: 'n의 끝', min: 10, max: 2000, initial: 100}],
      button: '찾기',
      compute: ({N}) => landauList(N),
      render: (list, {N}) => {
        const mark = new Map(list.map(n => [n, 'twin']));
        return {metric: '1부터 ' + N + '까지 ' + list.length + '개의 n에서 n²+1이 소수',
          html: numberBoard(N, {mark, gone: new Set(), tip: n => (n * n + 1) + (mark.has(n) ? ' 소수' : ' 합성수')}, '칸의 수는 n입니다. 주황 칸은 n²+1이 소수인 n입니다.')
            + '<details><summary>개수가 늘어나는 계단 그래프</summary>' + stairs(list.map((n, i) => [n, i + 1]), 'n', '찾은 개수') + '</details>'};
      },
      note: (list, {N}) => ['n ≤ ' + N, list.length + '개'],
      challenge: {claim: 'n이 짝수이면 n²+1은 소수일 것이다.', boundary: 2000, min: 2, step: 2, initial: 6, hint: '짝수 n만 차례로 검사합니다.',
        evaluate: n => isPrime(n * n + 1) ? null : n + '² + 1 = ' + (n * n + 1) + '은 합성수입니다.'}
    }
  },

  'sophie-germain': {
    title: 'p와 2p+1이 둘 다 소수인 쌍은 끝없이 있을까?',
    rule: '소수 p에 대해 2p+1도 소수이면 p를 소피 제르맹 소수라고 합니다. 범위 안에서 찾아보고, 2p+1을 계속 반복하는 사슬도 만들어 봅니다.',
    prompt: '소피 제르맹 소수는 범위를 넓힐수록 드물어질까요? 2에서 시작한 사슬은 몇 번 이어질까요?',
    guide: '<p>소피 제르맹은 이런 소수를 이용해 페르마의 마지막 정리의 한 경우를 연구했습니다(1820년대). 이런 소수가 끝없이 많은지는 아직 모릅니다.</p>',
    source: mw('SophieGermainPrime'),
    params: {
      inputs: [{name: 'N', label: '범위의 끝', min: 10, max: 20000, initial: 200}, {name: 'start', label: '사슬 시작 소수', min: 2, max: 10000, initial: 2}],
      button: '찾기',
      compute: ({N, start}) => ({list: sophieGermain(N), chain: cunningham(start), primes: primesUpTo(N).length}),
      render: ({list, chain, primes}, {N, start}) => {
        const mark = new Map(); for (const p of list) { mark.set(p, 'twin'); }
        return {metric: N + '까지 소수 ' + primes + '개 중 소피 제르맹 소수 ' + list.length + '개',
          html: numberBoard(N, {mark, tip: n => mark.has(n) ? '2×' + n + '+1 = ' + (2 * n + 1) + ' 소수' : ''}, '주황 칸이 소피 제르맹 소수 p입니다.')
            + '<h3>2p+1 사슬</h3><p>' + (chain.length ? chain.join(' → ') + (chain.length < 20 ? ' → ' + (2 * chain.at(-1) + 1) + '(합성수)' : '') : start + '은 소수가 아니어서 사슬을 시작할 수 없습니다.') + '</p><p class="muted">사슬 길이 ' + chain.length + '</p>'};
      },
      note: ({list, chain}, {N, start}) => ['범위 ' + N + ' · 사슬 시작 ' + start, list.length + '개 / 사슬 ' + chain.length],
      range: {bounds: [10, 20000], start: 100, end: 6000, step: 100, label: '범위 끝까지 소피 제르맹 소수 개수', measure: N => sophieGermain(N).length}
    }
  },

  polignac: {
    title: '이웃한 소수의 차이가 4, 6, 8…인 쌍도 끝없이 있을까?',
    rule: '이웃한 두 소수의 차이(간격)를 모두 세어 봅니다. 고른 간격 k인 쌍이 범위 안에 몇 개인지 확인합니다.',
    prompt: '간격 2와 간격 4, 간격 6 가운데 어느 쌍이 가장 많이 나올까요? 범위를 늘리면 순위가 바뀔까요?',
    guide: '<p>폴리냐크(1849)는 모든 짝수 k에 대해 간격이 k인 이웃 소수 쌍이 끝없이 많다고 예상했습니다. k = 2이면 쌍둥이 소수 추측입니다.</p><p>2013년 장이탕은 간격이 7천만 이하인 쌍이 끝없이 많음을 증명했고, 이후 그 한계가 246까지 줄었습니다.</p>',
    source: wiki('Polignac%27s_conjecture'),
    params: {
      inputs: [{name: 'k', label: '간격 k', min: 2, max: 40, step: 2, initial: 6}, {name: 'N', label: '범위의 끝', min: 100, max: 200000, step: 100, initial: 1000}],
      button: '세기',
      compute: ({k, N}) => {
        const ps = primesUpTo(N), counts = new Map();
        for (let i = 1; i < ps.length; i++) { const g = ps[i] - ps[i - 1]; counts.set(g, (counts.get(g) || 0) + 1); }
        return {pairs: gapPairs(N, k), counts};
      },
      render: ({pairs, counts}, {k, N}) => {
        const rows = []; for (let g = 2; g <= 40; g += 2) rows.push({n: g, value: counts.get(g) || 0});
        return {metric: N + '까지 간격 ' + k + '인 이웃 소수 쌍 ' + pairs.length + '개',
          html: barChart(rows, '쌍의 개수', {highlight: k, caption: '가로축은 간격 2, 4, …, 40, 세로축은 그런 이웃 소수 쌍의 개수입니다. 주황 막대가 고른 간격 ' + k + '입니다.'}) + '<details><summary>간격 ' + k + '인 쌍 목록</summary>' + (pairs.length ? pillList(pairs.slice(0, 120).map(([a, b]) => a + '→' + b)) + (pairs.length > 120 ? '<p>처음 120개만 보입니다.</p>' : '') : '<p>없습니다.</p>') + '</details>'
            + '<details><summary>개수가 늘어나는 계단 그래프</summary>' + stairs(pairs.map(([a, b], i) => [b, i + 1]), '수', '간격 ' + k + ' 쌍') + '</details>'};
      },
      note: ({pairs}, {k, N}) => ['간격 ' + k + ' · 범위 ' + N, pairs.length + '쌍']
    }
  }
};
