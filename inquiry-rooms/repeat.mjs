// A fixed 32-bit seed reproduces the same classroom sample on each device.
export function seededRandom(seed) {
  let state=seed>>>0;
  return ()=>{
    state=(state+0x6D2B79F5)>>>0;
    let bits=Math.imul(state^(state>>>15),1|state);
    bits^=bits+Math.imul(bits^(bits>>>7),61|bits);
    return ((bits^(bits>>>14))>>>0)/4294967296;
  };
}

export function repeatedSample(count, seed, trial) {
  const random=seededRandom(seed);
  const checkpoints=[];
  let hits=0;
  for(let i=1;i<=count;i++) {
    if(trial(random)) hits++;
    if(i===1 || i===count || i%Math.max(1,Math.floor(count/10))===0) checkpoints.push({i,hits});
  }
  return {hits,checkpoints};
}

export const seedField='<label>재현 번호 (0~999999) <input name="seed" required type="number" min="0" max="999999" step="1" value="2026"></label><small>번호와 조건이 같으면 같은 표본을 다시 얻습니다.</small>';

export function trace(checkpoints, theory) {
  const total=checkpoints.at(-1).i;
  const x=i=>48+425*(i-1)/(total-1||1);
  const y=p=>121-99*p;
  const points=checkpoints.map(({i,hits})=>x(i)+' '+y(hits/i)).join(' ');
  return '<figure class="trace"><svg class="chart" viewBox="0 0 510 152" role="img" aria-label="시행 횟수에 따른 누적 실험 비율과 이론값"><g fill="currentColor" font-size="13"><text x="3" y="26">100%</text><text x="18" y="124">0%</text><text x="48" y="146">1회</text><text x="473" y="146" text-anchor="end">'+total+'회</text></g><path d="M48 22V121H473" fill="none" stroke="currentColor" opacity=".45"/><path d="M48 '+y(theory)+'H473" stroke="var(--alt)" stroke-width="2" stroke-dasharray="6 4"/><polyline points="'+points+'" fill="none" stroke="currentColor" stroke-width="2.5"/>'+checkpoints.map(({i,hits})=>'<circle cx="'+x(i)+'" cy="'+y(hits/i)+'" r="3" fill="currentColor"/>').join('')+'</svg><figcaption>실선은 누적 실험 비율입니다. 점선은 이론값 '+(100*theory).toFixed(1)+'%입니다.</figcaption></figure>';
}
