import {icon,button,number,values,init} from './model.js';
const labels=(id,ko)=>{
 const t=(a,b)=>ko?a:b;
 const guide=['guides',t('보조선','Guides')],front=['front',t('단면 정면','Face-on')];
 const p=(v,k,e)=>['to'+v,t(k,e)];
 return {
  sphere:[t('위아래로 단면 이동   ↔  좌우로 회전','Drag vertically to cut or sideways to rotate'),p(0,'중심 자르기','Centre'),['mirror',t('반대편','Flip')],front,['open',t('조각 붙이기','Join')]],
  squares:[t('좌우로 끌어 직각변의 길이를 바꿔 보세요','Drag horizontally to resize a leg'),p(1,'a = 1','a = 1'),p(3,'a = 3','a = 3'),p(4,'a = 4','a = 4'),guide],
  bounds:[t('좌우로 끌어 변의 수를 바꿔 보세요','Drag horizontally to change the side count'),p(4,'4각형','4 sides'),['double','× 2'],['zoom',t('한 변 확대','Detail')],['angle',t('기울이기','Tilt')]],
  intersections:[t('그래프를 눌러 수평선을 옮겨 보세요','Touch the graph to move the line'),p(-1,'k = −1','k = −1'),p(0,'k = 0','k = 0'),p(4,'k = 4','k = 4'),guide],
  slice:[t('위아래로 단면 이동   ↔  좌우로 회전','Drag vertically to slice or sideways to rotate'),p(6,'0.6','0.6'),p(15,'1.5','1.5'),p(24,'2.4','2.4'),front],
  fraction:[t('좌우로 끌어 아래 띠를 나눠 보세요','Drag horizontally to subdivide the lower strip'),...[1,2,4,6].map(n=>['to'+n,'× '+n])],
  area:[t('막대를 누르거나 직사각형을 옆으로 늘려 보세요','Tap a bar or drag the rectangle sideways'),p(2,'2 × 8','2 × 8'),p(5,'5 × 5','5 × 5'),p(8,'8 × 2','8 × 2'),guide],
  mean:[t('원하는 높이를 눌러 마지막 막대를 바꿔 보세요','Tap at any height to move the last bar'),...[6,9,14,24].map(n=>['to'+n,String(n)])],
  dice:[t('표에서 한 칸을 눌러 같은 합을 찾아보세요','Tap a cell to highlight matching totals'),['roll',t('주사위 굴리기','Roll dice')],p(2,'합 2','2'),p(7,'합 7','7'),p(12,'합 12','12')],
  waves:[t('원 위를 돌리거나 그래프 위를 짚어 보세요','Trace the circle or slide along the graph'),...[0,90,180,270].map(n=>['to'+n,n+'°'])],
  slope:[t('곡선 위를 눌러 두 번째 점을 옮겨 보세요','Touch the graph to move the second point'),p(-5,'−0.5','−0.5'),p(0,'h = 0','h = 0'),p(5,'0.5','0.5'),guide],
  shear:[t('윗변을 좌우로 밀어 보세요','Drag the upper edge sideways'),p(-10,'k = −1','k = −1'),p(0,'k = 0','k = 0'),p(10,'k = 1','k = 1'),guide]
 }[id]
};
function controls(ko){
 const t=(k,e)=>ko?k:e;
 return `<div class="wk-touch"><span id="wk-gesture"></span><div class="wf-options"><button type="button" data-present aria-label="${t('크게 보기','Enlarge')}">${icon('expand')}<span>${t('크게 보기','Enlarge')}</span></button><a data-open>${t('상세 실험','Full lab')}${icon('arrow')}</a></div></div>
 <div class="wk-console">
 <div class="wk-below">
  <div class="wk-scrub">
   <div class="wk-read"><label for="wk-live-slider" data-control></label><output for="wk-live-slider" data-amount></output></div>
   <div class="wk-bars">${button('minus',t('값 줄이기','Decrease'),'minus','')}<input id="wk-live-slider" data-slider type="range">${button('add',t('값 늘리기','Increase'),'add','')}</div>
  </div>
  ${button('play',t('실험 시작','Run experiment'),'play',t('실험 시작','Run'),'wk-primary')}
 </div>
 <div class="wk-tools"><div data-switches></div>${button('pin',t('현재 값 고정','Pin current value'),'save',t('기준 고정','Pin'))}</div>
 <div class="wk-reference" hidden></div></div>`
}
function operate(root,a,s,ko,draw,signal){
 const t=(k,e)=>ko?k:e,find=sel=>root.querySelector(sel),btn=k=>find(`[data-wk="${k}"]`);
 const frame=find('.wk-plot'),slider=find('[data-slider]'),play=btn('play'),info=find('.wk-reference'),tray=find('[data-switches]');
 const id=a.id,ball=id==='sphere',cube=id==='slice',solid=ball||cube,pi=id==='bounds',dice=id==='dice';
 const [guide,...links]=labels(id,ko);
 let drag=null,pin=null,timer=0,direction=solid?-1:1,pending=false,face=false;
 const speed=ball?70:id==='waves'?90:pi?940:Math.max(165,Math.min(750,5000*a.step/(a.max-a.min)));
 const floor=a.min,ceil=a.max;
 const snap=v=>Math.max(floor,Math.min(ceil,Number((Math.round(v/a.step)*a.step).toFixed(4))));
 s.live=true;
 if(dice){s.tosses=Array(11).fill(0);s.trials=0}
 root.dataset.current=id;
 frame.setAttribute('aria-describedby','wk-gesture');
 frame.setAttribute('aria-keyshortcuts','ArrowLeft ArrowRight ArrowUp ArrowDown Space');
 frame.classList.toggle('wk-free',solid||['mean','intersections','waves','dice'].includes(id));
 find('#wk-gesture').innerHTML=icon('move')+guide;
 slider.min=floor;slider.max=pi?Math.max(96,s.v):ceil;slider.step=a.step;
 slider.setAttribute('aria-label',a.control);
 tray.innerHTML=links.map(([key,title])=>button(key,title)).join('');
 info.hidden=true;info.replaceChildren();
 function label(node,value,ico){
   if(node.getAttribute('aria-label')!==value||!node.hasChildNodes()){
    node.innerHTML=(ico?icon(ico):'')+value;
    node.title=value;node.setAttribute('aria-label',value)
   }
 }
 function playState(){
  const txt=timer?t('일시 정지','Pause'):pending?t('이어 하기','Resume'):t('실험 시작','Run');
  label(play,txt,timer?'pause':'play');
  play.setAttribute('aria-pressed',String(!!timer));
  root.classList.toggle('is-running',!!timer);
 }
 function showReference(){
  info.hidden=pin===null;
  label(btn('pin'),pin===null?t('기준 고정','Pin'):t('고정 해제','Unpin'),pin===null?'save':'tick');
  btn('pin').setAttribute('aria-pressed',String(pin!==null));
  if(pin===null)return;
  const row=(v,first)=>{
   const vals=values(id,v,ko);
   return `<div class="wk-reading"><span>${first?t('기준','Pinned'):t('현재','Now')}</span>
    <b>${number(id,v)}</b>${vals.map(([,x])=>`<span>${x}</span>`).join('')}</div>`
  };
  const fields=values(id,pin,ko).map(([name])=>`<span>${name}</span>`).join('');
  info.innerHTML=`<div class="wk-reading wk-columns"><span></span><span>${t('입력','Input')}</span>${fields}</div>${row(pin,true)}${row(s.v,false)}`;
 }
 function refresh(){
  btn('minus').disabled=s.v<=floor;btn('add').disabled=s.v>=ceil;
  for(const [key] of links){
   const b=btn(key);
   if(key.startsWith('to'))b.setAttribute('aria-pressed',String(s.v===+key.slice(2)));
   if(key==='mirror')b.disabled=s.v===0;
   if(key==='double')b.disabled=s.v*2>ceil;
   if(key==='front'){
    label(b,face?t('입체 보기','3D view'):t('단면 정면','Face-on'));
    b.setAttribute('aria-pressed',String(face))
   }
   if(key==='open'){
    label(b,s.open?t('조각 붙이기','Join'):t('조각 떼기','Split'));
    b.setAttribute('aria-pressed',String(!s.open))
   }
   if(['zoom','angle','guides'].includes(key))b.setAttribute('aria-pressed',String(!!s[key]))
  }
  showReference()
 }
 function stop(pause=false){
  if(timer){clearInterval(timer);timer=0}
  pending=pause;playState()
 }
 function set(v,fast=false){s.v=snap(v);draw(fast)}
 function update(v){stop();delete s.pair;set(v)}
 function advance(){
  if(pi){set(s.v*2>ceil?4:s.v*2,true);return}
  if(s.v>=ceil)direction=-1;
  if(s.v<=floor)direction=1;
  set(s.v+direction*a.step,true)
 }
 function toggle(){
  if(timer){stop(true);draw();return}
  delete s.pair;
  timer=setInterval(advance,speed);playState();advance()
 }
 play.onclick=toggle;
 slider.oninput=()=>{stop();delete s.pair;set(+slider.value,true)};
 slider.onchange=()=>draw();
 btn('minus').onclick=()=>update(s.v-a.step);
 btn('add').onclick=()=>update(s.v+a.step);
 btn('pin').onclick=()=>{pin=pin===null?s.v:null;draw()};
 function roll(n){
  if(!dice)return;
  stop();delete s.pair;
  if(!n){s.trials=0;s.tosses.fill(0);draw();return}
  for(let i=0;i<n;i++){
   const x=1+Math.floor(Math.random()*6),y=1+Math.floor(Math.random()*6);
   s.tosses[x+y-2]++;s.trials++;
   if(n===1){s.pair=[x,y];s.v=x+y}
  }
  draw()
 }
 function view(on){
  face=on;
  const base=init(a);
  Object.assign(s,on?{pitch:ball?Math.PI/2:Math.asin(1/Math.sqrt(3)),yaw:Math.PI/4,roll:0}:{yaw:base.yaw,pitch:base.pitch,roll:base.roll});
  if(on&&ball)s.open=true
 }
 tray.onclick=e=>{
  const key=e.target.closest('button')?.dataset.wk;
  if(!key)return;
  stop();delete s.pair;
  if(key.startsWith('to'))return set(+key.slice(2));
  if(key==='mirror')return set(-s.v);
  if(key==='double')return set(s.v*2);
  if(key==='front')view(!face);
  if(key==='open'){if(face)view(false);s.open=!s.open}
  if(key==='angle')s.angle=1-s.angle;
  if(['zoom','guides'].includes(key))s[key]=!s[key];
  if(key==='roll')return roll(1);
  draw()
 };
 const pos=e=>{
  const r=frame.getBoundingClientRect();
  return [(e.clientX-r.left)*660/r.width,(e.clientY-r.top)*380/r.height]
 };
 function move(e){
   if(!drag||e.pointerId!==drag.pointer)return;
   const [x,y]=pos(e),dx=x-drag.x,dy=y-drag.y;
   if(solid){
    if(drag.bar)return set((190-y)/27,true);
    if(!drag.axis){
     if(Math.hypot(dx,dy)<4)return;
     drag.axis=Math.abs(dx)>Math.abs(dy)?'turn':'cut'
    }
    if(drag.axis==='cut')return set(drag.v-dy*(ceil-floor)/267,true);
    if(face){view(false);drag.yaw=s.yaw;drag.roll=s.roll}
    s.yaw=drag.yaw+dx*.012;
    if(ball)s.roll=Math.max(-.68,Math.min(.68,drag.roll+dx*.004));
    draw(true);return
   }
   if(id==='waves'){
    if(drag.circle){
     const deg=(Math.atan2(187-y,x-154)*180/Math.PI+360)%360;
     return set(deg,true)
    }
    return set((x-304)*360/306,true)
   }
   if(id==='mean')return set((321-y)/11.2,true);
   if(id==='intersections')return set((268-y)/24,true);
   if(id==='slope')return set((x-347)/18.3,true);
   if(id==='area'&&drag.chart)return set(1+(x-425)/25,true);
   if(dice){
     if(x>389)return set((x-411)/21+2,true);
     const n=Math.min(6,Math.max(1,Math.round((x-98)/50)+1)),m=Math.min(6,Math.max(1,Math.round((y-79)/50)+1));
     s.pair=[n,m];return set(n+m,true)
   }
   const extent=pi?Math.max(32,drag.v):ceil-floor;
   return set(drag.v+dx*extent/(id==='shear'?194:372),true)
 }
 frame.addEventListener('pointerdown',e=>{
   if(drag||e.button!==0)return;
   stop();delete s.pair;
   const [x,y]=pos(e);
   drag={x,y,v:s.v,yaw:s.yaw,roll:s.roll,pointer:e.pointerId,bar:ball&&x<=111,chart:x>397,circle:x<286};
   frame.setPointerCapture(e.pointerId);
   move(e)
 },{signal});
 frame.addEventListener('pointermove',move,{signal});
 frame.addEventListener('pointerup',e=>{
   if(!drag||e.pointerId!==drag.pointer||!solid||drag.bar||drag.axis)return;
   const [x,y]=pos(e);
   if(x>468){view(!face);draw();return}
   if(ball){
    const local=(188-y)*Math.cos(s.roll)+(x-296)*Math.sin(s.roll);
    set(local/(28*Math.max(.65,Math.cos(s.pitch))),true)
   }else set(15+(188-y)/11,true)
 },{signal});
 frame.addEventListener('lostpointercapture',e=>{
  if(!drag||drag.pointer!==e.pointerId)return;
  drag=null;draw()
 },{signal});
 frame.addEventListener('keydown',e=>{
  if(e.code==='Space'||e.key==='Enter'){e.preventDefault();if(!e.repeat)toggle();return}
  if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;
  e.preventDefault();stop();
  const d=['ArrowRight','ArrowUp'].includes(e.key)?1:-1;
  if(solid&&['ArrowLeft','ArrowRight'].includes(e.key)){
   if(face)view(false);
   s.yaw+=.19*d;
   if(ball)s.roll=Math.max(-.68,Math.min(.68,s.roll+.08*d));
   draw()
  }else update(s.v+a.step*d)
 },{signal});
 const pause=()=>{if(timer){stop(true);draw()}};
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()},{signal});
 document.addEventListener('keydown',e=>{if(e.key==='Escape')pause()},{signal});
 const observer=new IntersectionObserver(rows=>{if(!rows[0].isIntersecting)pause()});
 observer.observe(root);
 signal.addEventListener('abort',()=>{clearInterval(timer);observer.disconnect()},{once:true});
 playState();
 return {refresh,pause,roll,get pinned(){return pin},choose(v,fast){stop();delete s.pair;set(v,fast)},reveal(v){if(solid)view(true);update(v)}}
}
export {controls,operate};
