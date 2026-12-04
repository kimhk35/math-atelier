// 난제 1묶음(목록 1~10번) 주제 내용과 실험 설정.
import {orbit, isPrime, partitions, twins, properDivisors, collatzTree, sieveSteps} from '../model.mjs';
import {challenges} from '../challenges.mjs';
import {axisChart} from '../viz.mjs';
import {arcs, divisorBlocks, numberBoard, treeChart, stairs, pillList} from '../viz-number.mjs';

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
  }
};
