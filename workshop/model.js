import {activities,transfer} from '../gallery/studio.js';
import {graphic,values,fmt} from './diagrams.js';
import {sphere} from './sphere.js';
const names={
 prev:'M15 5l-7 7 7 7',next:'M9 5l7 7-7 7',back:'M19 12H4m7-7-7 7 7 7',arrow:'M4 12h16m-7-7 7 7-7 7',reset:'M4 10a8 8 0 1 1 1 7M4 4v6h6',play:'M7 4l13 8-13 8Z',pause:'M9 5v14M15 5v14',expand:'M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5',link:'M14 5l1-1a4 4 0 0 1 6 6l-4 4a4 4 0 0 1-6 0m-1 5-1 1a4 4 0 0 1-6-6l4-4a4 4 0 0 1 6 0',download:'M12 3v12m5-5-5 5-5-5M4 17v4h16v-4',add:'M5 12h14M12 5v14',minus:'M5 12h14',tools:'M4 7h16M4 17h16M9 4v6m6 4v6',move:'M3 12h18M6 9l-3 3 3 3m12-6 3 3-3 3M12 3v18M9 6l3-3 3 3m-6 12 3 3 3-3',plot:'M3 20h18M4 3v17M5 16q4-14 8-7t8-5',chev:'M6 9l6 6 6-6',list:'M4 5h16M4 12h16M4 19h16',save:'M5 4h14v17l-7-5-7 5Z',tick:'M4 13l5 5 11-12'
}
const icon=n=>`<svg class="wk-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${names[n]}"/></svg>`;
const button=(id,title,ico='',txt=title,cls='')=>`<button type="button" data-wk="${id}" aria-label="${title}" title="${title}" class="${cls}">${ico?icon(ico):''}${txt}</button>`;
const presets={sphere:[-5,-3,0,3,5],bounds:[4,6,12,24,48,96,192,384],squares:[1,3,5,8],intersections:[-1,0,1,4,9],slice:[5,10,15,20,25],fraction:[1,2,3,4,6],area:[1,3,5,7,9],mean:[6,9,14,19,24],dice:[2,4,7,10,12],waves:[0,30,90,150,180,270,360],slope:[-10,-1,0,1,10],shear:[-10,-5,0,5,10]};
const targets={
 bounds:['변의 수를 두 배로 늘리면 두 추정값의 차이는 어떻게 될까요?','How does doubling the side count change the gap?','반지름이 1인 원에서 안쪽 둘레의 절반은 n sin(π/n)이고 바깥쪽은 n tan(π/n)입니다. 각각 π보다 작고 큽니다. 6에서 시작해 두 배씩 늘리면 두 값 모두 π로 다가갑니다.','On a unit circle the half-perimeters are n sin(π/n) and n tan(π/n). They bound π from below and above. Double n repeatedly to watch them converge.'],
 sphere:['구의 중심에서 같은 거리만큼 위아래로 잘라 보세요.','Compare opposite slice heights.','구의 반지름은 5입니다. 단면의 반지름 r과 높이 d는 r² + d² = 25를 만족합니다. d의 부호만 바꾸면 넓이는 같습니다.','The sphere has radius 5. The section radius r and signed height d satisfy r² + d² = 25. Opposite heights give the same area.'],
 squares:['두 작은 정사각형의 넓이를 합쳐 보세요.','Compare the areas of the three squares.','두 직각변의 길이는 a와 4입니다. 두 정사각형의 넓이를 더하면 빗변 위 정사각형의 넓이 c²가 됩니다.','The legs are a and 4. The two smaller squares have a combined area equal to c².'],
 intersections:['교점이 두 개에서 한 개가 되는 경계를 찾아보세요.','Find the height where two intersections become one.','수평선 y = k와 포물선 y = x²이 만나는 점의 x좌표는 x² = k의 실근입니다. k가 음수인 경우도 살펴보세요.','The x-coordinates are real roots of x² = k. Check what happens when k drops below zero.'],
 slice:['정육면체를 자르면 언제 정육각형이 될까요?','When does the section become a regular hexagon?','한 변의 길이가 1인 정육면체에서 x + y + z = 1.5인 평면은 여섯 모서리의 중점을 지납니다. 단면을 정면에서 확인하세요.','In the unit cube the plane x + y + z = 1.5 meets six edges at their midpoints. Check it face-on.'],
 fraction:['두 띠에서 색칠한 부분의 끝을 맞춰 보세요.','Compare the ends of the shaded strips.','전체의 크기는 같습니다. 분자와 분모에 같은 자연수를 곱해도 칠한 길이는 바뀌지 않습니다.','Both strips are the same length. Multiplying numerator and denominator by the same positive integer preserves the shaded fraction.'],
 area:['둘레가 20일 때 넓이가 가장 큰 직사각형을 만드세요.','Maximise the area at perimeter 20.','가로가 x일 때 세로는 10 − x입니다. 넓이 x(10 − x) = 25 − (x − 5)²은 x = 5일 때 가장 큽니다.','Area is x(10 − x) = 25 − (x − 5)² with a maximum at x = 5.'],
 mean:['마지막 값만 크게 바꿔 보세요. 어떤 선이 움직이나요?','Change only the last value. Which line moves?','마지막 값을 5 늘릴 때마다 평균은 1 늘어납니다. 이 범위에서 크기순으로 세 번째인 값은 항상 5입니다.','An increase of 5 in the last value adds 1 to the mean. The third value in this range stays at 5.'],
 dice:['두 주사위의 합이 같은 칸을 찾아보세요.','Find pairs of dice with the same total.','두 주사위가 공정하고 서로 독립이면 36개 칸의 확률이 같습니다. 합이 7인 칸은 6개이므로 확률은 1/6입니다.','Two independent fair dice have 36 equally likely outcomes. Six give 7 so its probability is 1/6.'],
 waves:['한 바퀴에서 높이가 같은 두 점을 찾아보세요.','Find two angles at the same height.','단위원 위 점의 세로 좌표가 사인값입니다. 점이 회전할 때 이 높이를 각도에 따라 이으면 사인 곡선이 됩니다.','The vertical coordinate on the unit circle is the sine. Plot that height against the angle to draw the sine curve.'],
 slope:['두 점이 가까워질 때 기울기 변화를 보세요.','Watch the slope as the points come together.','h가 0이 아닐 때 할선의 기울기는 ((1+h)² − 1)/h = 2 + h입니다. h = 0에서는 극한으로 구한 접선 기울기 2가 표시됩니다.','For nonzero h the slope is ((1+h)² − 1)/h = 2 + h. At zero the tangent slope is the limiting value 2.'],
 shear:['윗변을 좌우로 밀며 넓이를 비교하세요.','Slide the top edge and compare areas.','평행사변형이 기울어져도 밑변과 높이는 1입니다. 이 밀기 변환의 행렬식도 항상 1입니다.','The base and perpendicular height remain 1. This shear transformation has determinant 1.']
};
const scaled=id=>['slice','shear','slope'].includes(id);
const number=(id,v)=>scaled(id)?(v/10).toFixed(1):String(v)+(id==='waves'?'°':'');
const options=ko=>activities(ko).map(a=>a.id==='bounds'?{...a,min:3,max:3072,start:4}:a.id==='sphere'?{...a,step:.1}:a);
function init(a,v){
 const ang=a.id==='sphere';
 return {id:a.id,v:v==null||!Number.isFinite(+v)?a.start:Math.min(a.max,Math.max(a.min,fmt(Math.round(+v/a.step)*a.step,4))),yaw:ang?.36:-.38,pitch:ang?.49:.47,roll:ang?.23:0,angle:0,open:true,layer:'both',zoom:false,guides:true}
}
const spatial=id=>id==='sphere'||id==='slice';
const place=(id,v,full)=>`#/${full?'studio/'+id+'?':'dashboard?idea='+id+'&'}n=${v}`;
function picture(frame,a,s,ko,fast=false){
 const val=values(a.id,s.v,ko);
 frame.setAttribute('aria-label',a.title+'  '+val.map(([k,v])=>k+' '+v).join(' / '));
 if(a.id==='sphere'){
  let cn=frame.querySelector('canvas');
  if(!cn){cn=document.createElement('canvas');cn.setAttribute('aria-hidden','true');frame.replaceChildren(cn)}
  sphere(cn,s,fast,ko)
 }else frame.innerHTML=graphic(a.id,s,ko);
 return val
}
function quiz(el,a,ko,reveal){
 const t=(a,b)=>ko?a:b;
 const follow=transfer(a.id,ko);
 el.innerHTML=`<div class="wk-qtext"><span>${t('먼저 예측해 보세요','Make a prediction')}</span><h2>${a.question}</h2></div><div class="wk-opts" role="group" aria-label="${t('정답 선택','Pick an answer')}">${a.choices.map((x,i)=>`<button type="button" data-choice="${i}" aria-pressed="false">${x}</button>`).join('')}</div><div class="wk-reason" role="status" hidden></div>`;
 const res=el.lastElementChild;
 el.querySelectorAll('[data-choice]').forEach((btn,i)=>btn.onclick=()=>{
   const ok=i===a.right;
   el.querySelectorAll('[data-choice]').forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));
   res.hidden=false;
   res.innerHTML=`<b>${ok?t('맞았어요.','Correct.'):t('다시 살펴보세요.','Look again.')}</b> ${a.why}<details><summary>${follow[0]}</summary><p>${follow[1]}</p></details>`;
   reveal(a.reveal)
 })
}
function pointer(frame,a,s,update,stop,signal){
 let drag=null;
 const limit=(x,l,u)=>Math.max(l,Math.min(x,u));
 const step=(v)=>limit(fmt(Math.round(v/a.step)*a.step,4),a.min,a.max);
 function move(e){
   if(!drag||drag.p!==e.pointerId)return;
   const x=e.clientX-drag.x,y=e.clientY-drag.y;
   if(spatial(a.id)){
    s.pitch=limit(drag.pitch+y*.012,-Math.PI/2,Math.PI/2);s.yaw=drag.yaw+x*.012;
    if(a.id==='sphere')s.roll=limit(drag.roll+x*.005,-.67,.67);
   }else {
    const span=a.id==='bounds'?Math.max(30,drag.v):a.max-a.min;
    s.v=step(drag.v+span*x/Math.max(150,frame.clientWidth*.66));
   }
   update(true);
 }
 frame.addEventListener('pointerdown',e=>{
    if(e.button!==0||drag)return;
    stop();drag={p:e.pointerId,x:e.clientX,y:e.clientY,...s};frame.setPointerCapture(e.pointerId);
 },{signal});
 frame.addEventListener('pointermove',move,{signal});
 frame.addEventListener('lostpointercapture',()=>{drag=null;update()},{signal});
 frame.addEventListener('keydown',e=>{
   if(!['ArrowRight','ArrowLeft','ArrowDown','ArrowUp'].includes(e.key))return;
   e.preventDefault();stop();
   const d=['ArrowRight','ArrowUp'].includes(e.key)?1:-1;
   if(spatial(a.id)){
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){s.yaw+=d*.16;if(a.id==='sphere')s.roll=limit(s.roll+d*.08,-.67,.67)}
    else s.pitch=limit(s.pitch+d*.14,-Math.PI/2,Math.PI/2);
   }else s.v=step(s.v+d*a.step);
   update()
 },{signal});
}
export {icon,button,options,targets,presets,number,scaled,init,spatial,place,picture,quiz,pointer,fmt,values};
