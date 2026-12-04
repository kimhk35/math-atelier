import {orbit, partitions, properDivisors, isPrime} from './model.mjs';

export const challenges = {
  collatz: {
    claim:'출발 수를 1 늘리면 1까지 걸리는 단계도 줄지 않을 것이다.',
    boundary:9998, min:1, step:1, initial:30, hint:'연속한 두 출발 수에서 걸린 단계를 비교하세요.',
    evaluate(n) {
      const a=orbit(n).length-1, b=orbit(n+1).length-1;
      return b<a ? n+'에서 '+a+'단계이지만 '+(n+1)+'에서는 '+b+'단계입니다.' : null;
    }
  },
  goldbach: {
    claim:'짝수를 2 늘리면 두 소수의 합으로 나타내는 방법 수도 줄지 않을 것이다.',
    boundary:498, min:4, step:2, initial:30, hint:'각 짝수와 그다음 짝수를 비교합니다. 소수의 순서만 바뀐 경우는 한 번 셉니다.',
    evaluate(n) {
      const a=partitions(n).length, b=partitions(n+2).length;
      return b<a ? n+'은 '+a+'가지이지만 '+(n+2)+'는 '+b+'가지입니다.' : null;
    }
  },
  twins: {
    claim:'p가 3보다 크고 p와 p+2가 모두 소수이면 p+6도 소수일 것이다.',
    boundary:1994, min:5, step:1, initial:35, hint:'검사 범위는 첫 수 p에 적용됩니다. 두 수가 모두 소수인 경우만 명제의 조건을 만족합니다.',
    evaluate(n) {
      return isPrime(n)&&isPrime(n+2)&&!isPrime(n+6)
        ? n+'과 '+(n+2)+'는 소수이지만 '+(n+6)+'은 합성수입니다.' : null;
    }
  },
  perfect: {
    claim:'모든 홀수의 진약수 합은 그 수보다 작을 것이다.',
    boundary:9999, min:1, step:2, initial:99, hint:'99까지 먼저 살펴보고 범위를 999까지 넓혀 보세요.',
    evaluate(n) {
      const sum=properDivisors(n).reduce((total,d)=>total+d,0);
      return sum>=n ? n+'의 진약수 합은 '+sum+'입니다.' : null;
    }
  }
};

export function firstWitness(rule, limit) {
  let checked=0;
  for(let n=rule.min;n<=limit;n+=rule.step) {
    checked++;
    const reason=rule.evaluate(n);
    if(reason) return {checked, n, reason};
  }
  return {checked,n:null,reason:null};
}

export function addChallenge(panel, topic, record) {
  const rule=challenges[topic];
  const box=document.createElement('details');
  box.className='range-box challenge';
  box.innerHTML='<summary>반례 수사실</summary><h3>이 예상은 항상 맞을까?</h3><p class="claim"></p><p class="hint"></p><form><label>검사할 첫 수의 상한 <input type="number" required name="limit"></label><fieldset><legend>내 예상</legend><label><input type="radio" required name="prediction" value="yes"> 반례가 있을 것이다</label><label><input type="radio" name="prediction" value="no"> 이 범위에서는 없을 것이다</label></fieldset><button class="primary">작은 수부터 검사</button></form><div class="verdict" aria-live="polite"></div>';
  panel.append(box);
  box.querySelector('.claim').textContent=rule.claim;
  box.querySelector('.hint').textContent=rule.hint;
  const form=box.querySelector('form');
  const limit=form.elements.limit;
  Object.assign(limit,{min:rule.min,max:rule.boundary,value:rule.initial,step:1});
  form.onsubmit=event=>{
    event.preventDefault();
    const result=firstWitness(rule,limit.valueAsNumber);
    const hit=result.n!==null;
    const agreed=(form.elements.prediction.value==='yes')===hit;
    const answer=hit ? '첫 반례 '+result.n+' / '+result.reason : '지정한 범위에서 반례를 찾지 못했습니다.';
    const verdict=box.querySelector('.verdict');
    const title=document.createElement('h3');
    title.textContent=agreed?'예상과 일치합니다.':'예상과 다른 결과입니다.';
    const evidence=document.createElement('p');
    evidence.textContent=answer;
    const explanation=document.createElement('p');
    explanation.textContent=hit?'한 사례만으로도 위 예상의 항상이라는 조건이 깨집니다. 이 예상과 원래 난제가 각각 무엇을 묻는지 비교해 보세요.':'검사한 범위를 넘어선 수에 대해서는 아직 결론을 내릴 수 없습니다.';
    verdict.replaceChildren(title,evidence,explanation);
    record('반례 검사 '+rule.min+'~'+limit.value+' / 예상 '+(form.elements.prediction.value==='yes'?'있음':'없음'),answer);
  };
}
