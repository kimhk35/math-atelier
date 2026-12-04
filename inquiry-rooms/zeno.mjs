export function zeno(panel, record) {
  panel.innerHTML='<div class="actions"><label for="step">이동 횟수</label><input type="range" min="0" max="16" id="step" value="1"><output for="step"></output></div><div class="actions"><button data-prev>한 단계 전</button><button data-next>한 단계 더</button><button class="primary" data-save>이 단계 기록</button></div><div class="result" aria-live="polite"></div>';
  const input=panel.querySelector('#step');
  const remaining=n=>'1/'+(2**n);
  function draw() {
    const n=Number(input.value), denominator=2**n;
    const travel=n===0?'0':(denominator-1)+'/'+denominator;
    const rest=n===0?'1':remaining(n);
    const x=i=>18+440*(1-2**(-i));
    const marks=Array.from({length:Math.min(n,6)+1},(_,i)=>'<line x1="'+x(i)+'" x2="'+x(i)+'" y1="50" y2="67" stroke="currentColor"/>').join('');
    panel.querySelector('output').textContent=n+'회';
    panel.querySelector('[data-prev]').disabled=n===0;
    panel.querySelector('[data-next]').disabled=n===16;
    panel.querySelector('.result').innerHTML='<figure><svg viewBox="0 0 482 110" class="chart" role="img" aria-label="전체 1미터 중 '+travel+'미터 이동"><path d="M18 58H458" stroke="currentColor" opacity=".35" stroke-width="4"/><path d="M18 58H'+x(n)+'" stroke="currentColor" stroke-width="6"/>'+marks+'<circle fill="currentColor" cx="'+x(n)+'" cy="58" r="6"/><path d="M458 32V71" stroke="currentColor" stroke-dasharray="3 3"/><g font-size="15" fill="currentColor"><text x="18" y="91">출발</text><text x="460" y="91" text-anchor="end">1 m</text></g></svg><figcaption>각 이동은 직전 남은 거리의 절반입니다.</figcaption></figure><p class="metric">남은 거리 '+rest+' m</p><p>지금까지 '+travel+' m를 이동했습니다. 초속 1 m로 움직인다면 걸린 시간은 '+travel+'초입니다.</p>';
    panel.querySelector('[data-save]').onclick=()=>record('절반씩 '+n+'회 이동','이동 '+travel+' m / 남은 거리 '+rest+' m');
  }
  input.oninput=draw;
  panel.querySelector('[data-prev]').onclick=()=>{input.stepDown();draw();};
  panel.querySelector('[data-next]').onclick=()=>{input.stepUp();draw();};
  draw();
}
