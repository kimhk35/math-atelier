import {orbit, partitions, twins, properDivisors, intervalCounts} from './model.mjs';

const sumDivisors = n => properDivisors(n).reduce((sum, d) => sum + d, 0);
const options = {
  collatz: {bounds:[1,9999], start:20, end:32, step:1, label:'1까지 걸린 단계', measure:n=>orbit(n).length-1},
  goldbach: {bounds:[4,500], start:20, end:50, step:2, label:'두 소수로 나타내는 방법 수', measure:n=>partitions(n).length},
  twins: {bounds:[2,2000], start:2, end:40, step:1, label:'상한까지의 누적 쌍 수', measure:n=>twins(n).length},
  perfect: {bounds:[1,9999], start:1, end:31, step:1, label:'진약수의 합에서 원래 수를 뺀 값', measure:n=>sumDivisors(n)-n}
};

export function addRange(panel, topic, record) {
  const config = options[topic];
  if (!config) return;
  const box = document.createElement('details');
  box.className = 'range-box';
  box.innerHTML = '<summary>범위를 정해 한눈에 비교하기</summary><p>최대 60개의 값을 비교합니다. 그래프 아래에서 각 입력의 정확한 값도 볼 수 있습니다.</p><form class="actions"><label>시작 <input name="start" type="number" required></label><label>끝 <input name="end" type="number" required></label><button>범위 비교</button></form><div class="scan-output" aria-live="polite"></div>';
  panel.append(box);
  const form = box.querySelector('form');
  const out = box.querySelector('.scan-output');
  for (const input of form.querySelectorAll('input')) {
    [input.min,input.max]=config.bounds;
    input.step=config.step;
    input.value=config[input.name];
  }
  const integer = n=>Number.isInteger(n) ? String(n) : n.toFixed(1);
  function scan(save) {
    const start=form.elements.start.valueAsNumber, end=form.elements.end.valueAsNumber;
    if(end<start || (end-start)/config.step>=60) {
      out.textContent='시작값부터 끝값까지 순서대로 최대 60개를 고르세요.';
      return;
    }
    const rows=intervalCounts(start,end,config.step,config.measure);
    const values=rows.map(r=>r.value);
    const low=Math.min(0,...values), high=Math.max(0,...values);
    const left=52,right=490,top=18,bottom=138;
    const x=i=>rows.length===1?(left+right)/2:left+i*(right-left)/(rows.length-1);
    const y=v=>bottom-(v-low)*(bottom-top)/(high-low||1);
    const points=rows.map((r,i)=>x(i)+' '+y(r.value)).join(' ');
    const best=rows.reduce((a,b)=>a.value>=b.value?a:b);
    const condition=start+'부터 '+end+'까지 '+rows.length+'개';
    let summary='최댓값 '+best.value+' (입력 '+best.n+')';
    if(topic==='perfect') {
      const matches=rows.filter(r=>r.value===0);
      summary=matches.length?'완전수 '+matches.map(r=>r.n).join(' / '):'이 범위에는 완전수가 없습니다.';
    }
    out.innerHTML='<p class="metric">'+condition+' 검사</p><p>'+summary+'</p><figure><svg viewBox="0 0 520 168" class="chart" role="img" aria-label="'+config.label+' 변화"><path fill="none" stroke="currentColor" opacity=".5" d="M'+left+' '+top+'V'+bottom+' M'+left+' '+y(0)+'H'+right+'"/><polyline fill="none" stroke="currentColor" stroke-width="2" points="'+points+'"/>'+rows.map((r,i)=>'<circle fill="currentColor" cx="'+x(i)+'" cy="'+y(r.value)+'" r="3"/>').join('')+'<g font-size="14" fill="currentColor"><text x="47" y="'+(y(high)+5)+'" text-anchor="end">'+integer(high)+'</text>'+(low===high?'':'<text x="47" y="'+(y(low)+5)+'" text-anchor="end">'+integer(low)+'</text>')+'<text x="'+x(0)+'" y="162" text-anchor="middle">'+start+'</text>'+(end===start?'':'<text x="'+right+'" y="162" text-anchor="middle">'+end+'</text>')+'</g></svg><figcaption>가로축은 입력한 수입니다. 세로축은 '+config.label+'입니다.</figcaption></figure><details><summary>정확한 값 표로 보기</summary><div class="scroll-table"><table><thead><tr><th>입력</th><th>'+config.label+'</th></tr></thead><tbody>'+rows.map(r=>'<tr><td>'+r.n+'</td><td>'+r.value+'</td></tr>').join('')+'</tbody></table></div></details>';
    if(save) record(condition,config.label+' | '+summary);
  }
  box.addEventListener('toggle',()=>{if(box.open && !out.hasChildNodes()) scan(false);});
  form.onsubmit=e=>{e.preventDefault();scan(true);};
}
