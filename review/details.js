const ko=()=>globalThis.document?.documentElement?.lang!=='en';
const fmt=(x,d=4)=>String(+x.toFixed(d)).replace('-','−');
const word=(a,b)=>ko()?a:b;
const text=(x,y,v,size=17,colour='ink',anchor='middle')=>`<text x="${x}" y="${y}" text-anchor="${anchor}" font-size="${size}" font-weight="620" fill="var(--pl-${colour})" style="font-variant-numeric:tabular-nums">${v}</text>`;
function variance({D,m},s){
 const X=x=>52+(x-2)*28;
 const line=(x,y,u,v,c,w,d='')=>`<path d="M${x} ${y}L${u} ${v}" stroke="var(--pl-${c})" stroke-width="${w}" ${d}/>`;
 let html=`<rect x="16" y="12" width="608" height="415" rx="18" fill="var(--pl-b)" fill-opacity=".045"/>`;
 html+=text(62,45,word('점수','Score'),17)+text(X(m),45,word('평균 ','Mean ')+m,18,'e');
 html+=text(435,45,word('편차','Deviation'),17)+text(550,45,s.sq?word('편차²','Square'):word('거리','Distance'),17);
 for(let x=2;x<=13;x++)html+=line(X(x),62,X(x),384,'grid',1)+text(X(x),410,x,16,'muted');
 html+=line(X(m),55,X(m),386,'e',2.1,'stroke-dasharray="6 4"');
 D.forEach((x,i)=>{
   const y=83+40*i,a=x-m,d=Math.abs(a),c=a<0?'b':a>0?'a':'muted',len=6.65*d;
   html+=line(X(m),y,X(x),y,c,3.5);
   html+=`<circle cx="${X(x)}" cy="${y}" r="12" fill="var(--pl-${c})" stroke="var(--pl-paper)" stroke-width="2"/>`+text(X(x),y+5,x,14,'paper');
   html+=text(436,y+6,(a>0?'+':'')+fmt(a),18,c);
   if(s.sq&&d>0)html+=`<rect x="${505-len/2}" y="${y-len/2}" width="${len}" height="${len}" fill="var(--pl-${c})" stroke="var(--pl-${c})" stroke-width=".8" fill-opacity=".58"/>`;
   html+=text(606,y+6,fmt(s.sq?d*d:d),18,'ink','end');
 });
 return html;
}
function gapLimit(a,b,n){
 return 1.96*Math.sqrt(Math.max(0,(a+b-(a-b)**2)/n));
}
function survey(sp){
 sp.params[1].max=s=>+(1-s.p1).toFixed(2)>0.6?0.6:+(1-s.p1).toFixed(2);
 sp.formula='d = A − B     SE = √((A + B − d²)/n)';
 sp.obs=['점은 한 표본에서 얻은 지지율 차이입니다.','가로선이 0에 닿으면 이 자료만으로는 우열을 단정하기 어렵습니다.','두 지지율이 같다면 표본 수가 커질수록 구간은 좁아집니다.'];
 sp.one=s=>{
   let a=0,b=0;
   for(let j=0;j<s.n;j++){const x=Math.random();if(x<s.p1)a++;else if(x<s.p1+s.p2)b++}
   return [a/s.n,b/s.n];
 };
 sp.draw=(s,g)=>{
   const rows=s.polls.map(([a,b])=>[a-b,gapLimit(a,b,s.n)]);
   const span=Math.max(.15,Math.ceil(10*Math.max(Math.abs(s.p1-s.p2),...rows.map(([d,e])=>Math.abs(d)+e)))/10);
   const X=d=>312+230*d/span, pct=x=>fmt(x*100,1);
   let o=text(65,32,word('B 우세','B leads'),16,'b')+text(312,32,word('차이 없음','No gap'),16)+text(549,32,word('A 우세','A leads'),16,'a');
   for(let n=-2;n<=2;n++){const x=X(n*span/2);o+=`<path d="M${x} 50V385" stroke="var(--pl-${n?'grid':'axis'})" stroke-width="${n?1:2}"/>`+text(x,412,pct(n*span/2)+'%p',16,'muted')}
   rows.forEach(([d,e],i)=>{
     const y=58+(i+.5)*318/rows.length,c=Math.abs(d)<=e?'muted':d>0?'a':'b';
     o+=text(33,y+5,i+1,14,'muted')+`<path d="M${X(d-e)} ${y}H${X(d+e)}" stroke="var(--pl-${c})" stroke-width="5" stroke-linecap="round"/><circle cx="${X(d)}" cy="${y}" r="6.5" fill="var(--pl-${c})" stroke="var(--pl-paper)" stroke-width="2"/>`+text(594,y+5,pct(d),15,c);
   });
   if(!rows.length)o+=text(320,215,word('조사를 실행해 보세요','Start a poll'),20);
   g.L.grid.push(o);
 };
 sp.metrics=s=>{
   if(!s.polls.length)return [['마지막 조사','—']];
   const [a,b]=s.polls.at(-1),d=a-b,e=gapLimit(a,b,s.n);
   return [['마지막 조사',`A ${fmt(a*100,1)}%  B ${fmt(b*100,1)}%`],['격차의 오차 한계',`±${fmt(e*100,2)}%p`],['격차의 95% 구간',`${fmt(100*(d-e),2)} ~ ${fmt(100*(d+e),2)}%p`],['판정',Math.abs(d)<=e?'오차 범위 내 접전':'차이가 오차 범위를 넘음','key']];
 };
}
function enhance(sp,meta){
 switch(sp.id){
   case 'alg-geo-seq':sp.formula='aₙ = arⁿ⁻¹    r ≠ 1 → Sₙ = a(rⁿ − 1)/(r − 1)    r = 1 → Sₙ = na';return;
   case 'job-rate-table':sp.formula='기본 요금 + 추가 요금 × max(0, ⌈(주차 시간 − 기본 시간) ÷ 추가 단위⌉)';return;
   case 'his-sir':sp.obs[0]='이 모형에서 I가 양수일 때 R₀ × S > 1이면 I가 증가합니다.';return;
   case 'lab-random-walk':{
     sp.formula='E[D²] = n    √E[D²] = √n';
     sp.obs=['한 걸음마다 각 방향의 확률이 같아서 위치의 기댓값은 출발점입니다.','거리를 각각 제곱하고 평균을 구한 다음 제곱근을 씌워 보세요. 거리를 그대로 평균한 값과 같을까요?','점선은 거리 D의 이론값 √E[D²]를 나타냅니다. 실험 결과는 실행할 때마다 달라질 수 있습니다.'];
     sp.metrics=s=>{
       const ds=s.walks.map(w=>{const [x,y]=w.at(-1);return s.dim===1?Math.abs(x):Math.hypot(x,y)});
       const mean=fn=>ds.length?ds.reduce((t,d)=>t+fn(d),0)/ds.length:0;
       return [['걸음 수 n',String(s.steps)],['평균 거리',fmt(mean(x=>x),2)],['실험 제곱평균제곱근',fmt(Math.sqrt(mean(x=>x*x)),2)],['이론값 √n',fmt(Math.sqrt(s.steps),2),'key']];
     };
     break;
   }
   case 'm3-variance':{
     const base=sp.st;
     sp.params[0].options.push(['c','다 모둠']);
     sp.st=k=>k==='c'?{D:[6,7,8,8,8,9,9,9],m:8,v:1}:base(k);
     sp.draw=(s,g)=>g.L.grid.push(variance(sp.st(s.g),s));
     sp.metrics=s=>{const {m,v,D}=sp.st(s.g);return [['평균',fmt(m)],['편차 제곱의 합',fmt(D.length*v)],['분산',fmt(v),'key'],['표준편차',fmt(Math.sqrt(v))]]};
     break;
   }
   case 'geo-rect-hyperbola':sp.params[1].label='시계 방향 회전각 (°)';sp.formula='xy = k를 시계 방향으로 45° 회전 → x² − y² = 2k';break;
   case 'par-friendship':sp.obs[0]='친구 수가 모두 같지 않으면 명단을 합쳐 센 평균이 더 큽니다.';break;
   case 'pst-close-race':survey(sp);break;
   default:return;
 }
 if(meta)sp.desc=meta.desc;
}
export {enhance,gapLimit};
