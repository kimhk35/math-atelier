import {topics, groups} from './conjecture-topics.mjs';
import {addChallenge} from './challenges.mjs';
import {addRange} from './range.mjs';
import {orbit, partitions, twins, properDivisors} from './model.mjs';
import {setup, numberField, pills} from './common.mjs';

function numberExperiment(topic, label, min, max, step, initial, calculate) {
  return (panel, record) => {
    panel.innerHTML = numberField(label, min, max, step, initial) + '<div class="result" aria-live="polite"></div>';
    const form = panel.querySelector('form');
    const input = form.querySelector('input');
    const display = panel.querySelector('.result');
    function update(save) {
      display.innerHTML = calculate(input.valueAsNumber);
      if (save) record(label.split(' (')[0]+' '+input.value,display.querySelector('.metric').textContent);
    }
    form.onsubmit = event => { event.preventDefault(); update(true); };
    update(false);
    addRange(panel,topic,record);
    addChallenge(panel,topic,record);
  };
}
function chart(values, peak) {
  const w = 520, h = 160, x = i => 42 + i * 465 / Math.max(1, values.length - 1);
  const y = n => 130 - (peak === 1 ? 0 : Math.log2(n) / Math.log2(peak) * 115);
  const points = values.map((n, i) => x(i) + ' ' + y(n)).join(' ');
  return '<figure><svg class="chart" viewBox="0 0 '+w+' '+h+'" role="img" aria-label="각 단계의 수열 값"><path d="M42 12V130H507" fill="none" stroke="currentColor" opacity=".4"/><g fill="currentColor" font-size="13"><text x="36" y="134" text-anchor="end">1</text>' + (peak > 1 ? '<text x="36" y="18" text-anchor="end">' + peak + '</text>' : '') + '<text x="42" y="154">0단계</text>' + (values.length > 1 ? '<text x="507" y="154" text-anchor="end">' + (values.length-1) + '단계</text>' : '') + '</g><polyline points="'+points+'" fill="none" stroke="currentColor" stroke-width="2.7"/><circle cx="42" cy="'+y(values[0])+'" r="4" fill="currentColor"/></svg><figcaption>가로축은 단계입니다. 세로축은 값이 두 배가 될 때마다 같은 높이만큼 올라가는 로그 눈금입니다.</figcaption></figure>';
}
setup(topics, groups, {
  perfect: {
    name:'홀수 완전수', title:'자기 자신을 빼고 약수를 더하면 원래 수가 될까?',
    rule:'자기 자신을 제외한 양의 약수를 진약수라고 합니다. 진약수의 합이 원래 수와 같으면 완전수입니다.',
    prompt:'28과 945의 진약수 합을 비교해 보세요. 홀수의 진약수 합은 언제나 원래 수보다 작을까요?',
    guide:'<p>6과 28은 완전수입니다. 홀수 완전수가 존재하는지는 아직 열린 문제입니다. 구간 비교에서 세로축이 0인 점을 찾아보세요.</p>',
    source:'PerfectNumber', mount:numberExperiment('perfect','검사할 자연수 (1~9999)',1,9999,1,28,n=>{
      const ds=properDivisors(n), sum=ds.reduce((a,b)=>a+b,0);
      const kind=sum===n?'완전수':sum<n?'부족수':'과잉수';
      return '<p class="metric">'+n+'의 진약수 합 '+sum+' / '+kind+'</p><p>'+(ds.length?ds.join(' + ')+' = '+sum:'1에는 진약수가 없어서 합은 0입니다.')+'</p>';
    })
  },
  collatz: {
    name:'콜라츠 추측', title:'어느 수에서 시작해도 1에 닿을까?',
    rule:'짝수는 2로 나누고 홀수는 3을 곱한 뒤 1을 더하세요. 1에 처음 닿을 때까지 수의 변화를 그립니다.',
    prompt:'26과 27에서 출발하면 1까지 걸리는 단계는 얼마나 다를까요?',
    guide:'<p>그래프의 꼭대기와 마지막 점을 찾아보세요. 몇 개의 출발점을 더 확인하면 무엇을 말할 수 있을까요?</p><p>모든 양의 정수에서 1에 닿는다는 명제는 아직 미해결입니다.</p>',
    source:'CollatzProblem', mount:numberExperiment('collatz','출발할 자연수 (1~9999)',1,9999,1,27,n => {
      const values = orbit(n), peak = Math.max(...values), steps = values.length - 1;
      return '<p class="metric">출발 '+n+'　최댓값 '+peak+'　'+steps+'단계</p><p>'+(values.at(-1) === 1 ? steps+'단계 만에 1에 도착했습니다.' : '1000단계까지 계산했습니다.')+'</p>'+chart(values,peak)+'<details><summary>모든 단계의 값 보기</summary><p class="sequence">'+values.join(' → ')+'</p></details>';
    })
  },
  goldbach: {
    name:'골드바흐 추측', title:'짝수를 두 소수의 합으로 몇 가지나 나타낼까?',
    rule:'4 이상의 짝수를 골라 보세요. 합이 그 수가 되는 소수 쌍을 모두 찾습니다. 순서만 바뀐 쌍은 한 번 셉니다.',
    prompt:'짝수가 커지면 가능한 쌍도 매번 늘어날까요? 26과 28을 비교해 보세요.',
    guide:'<p>같은 소수를 두 번 쓰는 경우도 포함합니다. 모든 짝수에서 적어도 한 쌍이 존재하는지는 여전히 열린 질문입니다.</p>',
    source:'GoldbachConjecture', mount:numberExperiment('goldbach','검사할 짝수 (4~500)',4,500,2,26,n => {
      const pairs=partitions(n);
      return '<p class="metric">'+n+'을 만드는 소수 쌍 '+pairs.length+'개</p>'+pills(pairs.map(([a,b])=>a+' + '+b+' = '+n));
    })
  },
  twins: {
    name:'쌍둥이 소수 추측', title:'차이가 2인 소수 쌍은 어디까지 나타날까?',
    rule:'범위의 끝을 정해 보세요. 두 소수가 모두 범위 안에 있고 차이가 2인 쌍을 작은 수부터 모읍니다.',
    prompt:'범위를 30에서 60으로 두 배 늘리면 쌍의 수도 두 배가 될까요?',
    guide:'<p>3과 5처럼 차이가 2인 두 소수를 쌍둥이 소수라고 합니다. 아무리 큰 수를 지나도 이런 쌍이 계속 나타나는지는 아직 밝혀지지 않았습니다.</p>',
    source:'TwinPrimeConjecture', mount:numberExperiment('twins','범위의 끝 (2~2000)',2,2000,1,100,n => {
      const pairs=twins(n);
      return '<p class="metric">2부터 '+n+'까지 총 '+pairs.length+'쌍</p>'+(pairs.length ? pills(pairs.map(([a,b])=>a+' ↔ '+b)) : '<p>이 범위에는 쌍둥이 소수가 없습니다.</p>');
    })
  }
});
