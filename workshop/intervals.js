/* Each row shows the two half-perimeters on one shared number line.
   Rebase the visible rows to reveal differences smaller than a pixel. */
const endpoints=n=>[n*Math.sin(Math.PI/n),n*Math.tan(Math.PI/n)];
function intervals(target,records,selected,ko){
 const t=(k,e)=>ko?k:e;
 target.hidden=records.length<2;
 if(target.hidden){target.replaceChildren();return}
 const ordered=[...records].sort((a,b)=>a-b);
 const from=+target.dataset.start||0;
 const first=ordered.includes(from)&&ordered.indexOf(from)<ordered.length-1?from:ordered[0];
 const chosen=ordered.filter(n=>n>=first);
 const [min,max]=endpoints(first);
 const p=x=>3+(x-min)/(max-min)*94;
 const v=p(Math.PI);
 target.innerHTML=`<div class="wk-interval-title"><b>${t('π가 들어 있는 구간','Intervals containing π')}</b><label>${t('시작 변의 수','Start at')} <select data-intervals>${ordered.slice(0,-1).map(n=>`<option value="${n}" ${n===first?'selected':''}>${n}</option>`).join('')}</select></label></div>
 <p>${t('모든 막대는 같은 눈금을 씁니다. 시작 변의 수를 키워 짧은 막대를 확대해 보세요.','The bars share one scale. Choose a higher starting value to magnify the shorter bars.')}</p>
 <div class="wk-rulers" style="--pi:${v}%">
 <div class="wk-ticks"><b>n</b><div><span>${t('내접','Inside')}</span><b>π</b><span>${t('외접','Outside')}</span></div><b>${t('두 값의 차이','Gap')}</b></div>
 ${chosen.map(n=>{
  const [l,u]=endpoints(n);
  return `<button type="button" class="wk-ticks" data-wk="v${n}" aria-pressed="${n===selected}" title="${l.toFixed(7)} < π < ${u.toFixed(7)}"><b>${n}</b><div><i style="left:${p(l)}%;right:${100-v}%"></i><i style="left:${v}%;right:${100-p(u)}%"></i></div><span>${(u-l).toFixed(7)}</span></button>`
 }).join('')}</div>`;
}
export {intervals};
// Both constructions use a unit circle. The outer area and half-perimeter coincide.
function methods(target,n,ko){
 const t=(k,e)=>ko?k:e;
 const h=Math.PI/n,L=n*Math.sin(h),A=L*Math.cos(h),U=n*Math.tan(h);
 const p=x=>2+(x-A)/(U-A)*96;
 const v=p(Math.PI);
 const row=(label,x)=>`<div class="wk-ticks"><b>${label}</b><span>${x.toFixed(7)}</span><div><i style="left:${p(x)}%;right:${100-v}%"></i><i style="left:${v}%;right:${100-p(U)}%"></i></div><span>${U.toFixed(7)}</span></div>`;
 target.innerHTML=`<h2>${t('둘레와 넓이로 구한 π의 범위','Perimeters and areas')}　n = ${n}</h2>
 <div class="wk-methods" style="--pi:${v}%">
 <div class="wk-ticks"><b></b><b>${t('내접','Inside')}</b><div><b>π</b></div><b>${t('외접','Outside')}</b></div>
 ${row(t('둘레 ÷ 2','Perim. ÷ 2'),L)}${row(t('넓이','Area'),A)}</div>
 <p>${t('두 줄은 같은 눈금입니다. 중심과 각 꼭짓점을 이어 삼각형으로 나누어 보세요. 외접 다각형은 각 삼각형의 높이가 1이어서 넓이가 둘레의 절반과 같습니다. 내접 다각형은 높이가 1보다 작아 넓이로 구한 값이 더 작습니다.','The two rows use one scale. Join each vertex to the centre. Each triangle of the outer polygon has height 1 so the total area equals half its perimeter. In the inner polygon the height is less than 1 so its area gives a lower estimate.')}</p>`;
}
export {methods};
