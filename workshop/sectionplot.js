import {volumeProfile} from './spacegeom.js';
function sectionPlot(box,t,jump){
 const text=(el,s)=>{if(el.textContent!==s)el.textContent=s};
 const unit=x=>String(+x.toFixed(4));
 box.innerHTML=`<div class="sg-plot-head"><div><strong>${t('단면 넓이를 쌓으면','From area to volume')}</strong>
 <p>${t('그래프를 좌우로 끌어 보세요. 주황색 부분의 넓이는 자른 평면 아래의 부피입니다.','Drag the graph. The orange area measures the volume below the plane.')}</p></div>
 <button type="button" aria-pressed="false"></button></div>
 <div class="sg-plot-inner">
 <div class="sg-area"><div><small>${t('단면 넓이','Section area')}</small><b></b><span></span></div>
 <div class="sg-curve" tabindex="0" role="slider" aria-label="${t('단면 그래프에서 평면 위치 바꾸기','Slide the section plane')}" aria-valuemin="-100" aria-valuemax="100">
 <svg viewBox="0 0 500 110" preserveAspectRatio="none" aria-hidden="true">
 <path d="M0 10H500M0 35H500M0 60H500M0 85H500" fill="none" stroke="var(--sg-line)" vector-effect="non-scaling-stroke"/>
 <path class="sg-base" fill="var(--sg-wash)"/>
 <path class="sg-integral" fill="#ffa033" fill-opacity=".55"/>
 <path class="sg-zero" fill="none" stroke="var(--sg-muted)" stroke-dasharray="4 5" vector-effect="non-scaling-stroke"/>
 <path class="sg-line" fill="none" stroke="var(--sg-blue)" stroke-width="2.5" vector-effect="non-scaling-stroke"/></svg>
 <i hidden></i><em><s></s></em></div>
 <div class="sg-axis"><span></span><span>0</span><span></span></div>
 <small>${t('중심을 기준으로 한 평면의 위치','Plane position relative to the centre')}</small>
 </div>
 <div class="sg-amount"><small>${t('아래쪽 부피의 비율','Volume fraction below')}</small>
 <strong></strong><div><i></i></div><p></p><p></p></div></div>`;
 const q=s=>box.querySelector(s),line=q('.sg-line'),path=q('.sg-integral'),fill=q('.sg-base');
 const needle=q('em'),dot=q('s'),cursor=q('.sg-curve'),pin=q('button'),mark=q('.sg-curve i');
 const score=q('.sg-amount strong'),amt=q('.sg-amount i'),labels=box.querySelectorAll('.sg-axis span');
 let profile,at,height=0,reference=null,shape,kind,grip;
 const ux=z=>(z-profile.lo)/(profile.hi-profile.lo),uy=a=>1-a/profile.peak;
 const point=(z,a)=>`${500*ux(z)} ${10+100*uy(a)}`;
 function trace(until){
   let d='M'+point(profile.lo,profile.pieces[0].value(0));
   for(const p of profile.pieces){
    if(until<=p.x)break;
    const z=Math.min(until,p.y),u=(z-p.x)/p.width;
    d+='Q'+point((p.x+z)/2,p.value(0)+p.b*u/2)+' '+point(z,p.value(u))
   }
   return d
 }
 function baseline(){
  pin.setAttribute('aria-pressed',String(!!reference));
  text(pin,reference?t('기준선 지우기','Remove line'):t('기준선 추가','Mark position'));
  mark.hidden=!reference;
  if(reference)mark.style.left=ux(reference.z)*100+'%';
  const delta=reference?at.cut.area-reference.a:0;
  text(q('.sg-area span'),reference?t('넓이 차이 ','Change ')+(delta>1e-5?'+':'')+unit(delta):'')
 }
 pin.onclick=()=>{jump(height);reference=reference?null:{z:at.d,a:at.cut.area};baseline()};
 function plot(s){
   box.hidden=s.mode!=='cut';if(box.hidden)return;
   at=s;height=s.height;
   if(s.solid!==shape||s.kind!==kind){
    shape=s.solid;kind=s.kind;reference=null;
    profile=volumeProfile(shape,s.n);
    const d=trace(profile.hi);
    line.setAttribute('d',d);fill.setAttribute('d',d+'L500 110H0Z');
    q('.sg-zero').setAttribute('d','M'+500*ux(0)+' 0V110');
    labels[0].textContent=unit(profile.lo);labels[2].textContent='+'+unit(profile.hi);
    labels[1].style.left=100*ux(0)+'%'
   }
   const z=s.d,a=s.cut.area,vol=profile.below(z),pct=100*vol/profile.total;
   path.setAttribute('d',trace(z)+'L'+point(z,0)+'H0Z');
   needle.style.left=100*ux(z)+'%';
   dot.style.top=(10+100*uy(a))/1.1+'%';
   text(q('.sg-area b'),unit(a));text(score,pct.toFixed(1)+'%');amt.style.width=pct+'%';
   text(q('.sg-amount p'),t('아래쪽 부피 ','Below ')+unit(vol)+' / '+unit(profile.total));
   text(q('.sg-amount p:last-child'),t('평면 위치 ','Position ')+unit(z));
   cursor.setAttribute('aria-valuenow',s.height);
   cursor.setAttribute('aria-valuetext',t(`위치 ${unit(z)}. 넓이 ${unit(a)}. 아래쪽 부피 ${pct.toFixed(1)}%.`,`Position ${unit(z)}. Area ${unit(a)}. Volume below ${pct.toFixed(1)}%.`));
   baseline()
 }
 function input(e){
   const r=cursor.getBoundingClientRect();
   const z=profile.lo+(profile.hi-profile.lo)*(e.clientX-r.left)/r.width;
   jump(100*z/(z<0?-profile.lo:profile.hi))
 }
 cursor.onpointerdown=e=>{
  if(grip!=null||e.button!==0)return;
  cursor.setPointerCapture(e.pointerId);grip=e.pointerId;input(e)
 };
 cursor.onpointermove=e=>{if(grip===e.pointerId)input(e)};
 cursor.onpointerup=cursor.onpointercancel=cursor.onlostpointercapture=e=>{if(grip===e.pointerId)grip=null};
 cursor.onkeydown=e=>{
  const v=({ArrowLeft:height-1,ArrowRight:height+1,ArrowUp:height+1,ArrowDown:height-1,Home:-100,End:100})[e.key];
  if(typeof v==='number'){e.preventDefault();jump(v)}
 };
 return plot
}
export {sectionPlot};

