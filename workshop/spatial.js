import {solidsList,netFor,section,dot,plus,unit} from './spacegeom.js';
import {drawSpace,hitFace} from './spacepaint.js';
import {sectionPlot} from './sectionplot.js';
const kinds=['tetra','octa','cube','icosa','dodeca'];
const titles=['Tetrahedron','Octahedron','Cube','Icosahedron','Dodecahedron'];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const fmt=v=>Math.abs(v)<.000005?'0':String(+v.toFixed(4));
const glyph={
 play:'M8 5l11 7-11 7Z',pause:'M8 5v14M16 5v14',
 reset:'M3 5v6h6M4 11a8.5 8.5 0 1 1 2 7',
 copy:'M8 8h12v13H8ZM4 16H3V3h12v1',
 expand:'M5 19 19 5M8 5h11v11',back:'M20 12H4M11 5l-7 7 7 7'
};
const icon=k=>`<svg width="17" height="17" viewBox="0 0 24 24" fill="${k==='play'?'currentColor':'none'}" stroke="currentColor" stroke-width="${k==='pause'?3:2}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${glyph[k]}"/></svg>`;
const keys=['corner','face','edge'];
function mountSpace(root,{ko=true,signal,query=new URLSearchParams(),view='inline',choice=2,startMode='cut'}={}){
 const specimens=solidsList(),t=(a,b)=>ko?a:b;
 const reader=view==='reader',full=view==='full';
 let model=kinds.indexOf(query.get('shape'));
 if(model===-1)model=choice;
 const kind=keys.includes(query.get('normal'))?query.get('normal'):'corner';
 const state={ko,mode:query.get('mode')==='net'?'net':startMode,kind,face:0,
  height:clamp(Math.round(+query.get('h')||0),-100,100),
  open:query.has('f')?clamp((+query.get('f')||0)/100,0,1):.64,
  yaw:0,pitch:.54};
 const homeYaw=()=>state.mode==='net'?.53:-.42;
 function resetView(){state.yaw=homeYaw();state.pitch=.54}
 const init=()=>{
  state.solid=specimens[model];state.net=netFor(state.solid);
  state.face=0;resetView()
 };
 init();
 if(query.has('face'))state.face=clamp(Math.round(+query.get('face')||1)-1,0,state.solid.faces.length-1);
 for(const key of ['yaw','pitch'])if(query.has(key)&&Number.isFinite(+query.get(key))){
   state[key]=key==='yaw'?+query.get(key)%(Math.PI*2):clamp(+query.get(key),-1.48,1.5)
 }
 const label=i=>ko?specimens[i].name:titles[i];
 const labs=[t('꼭짓점','Vertex'),t('면의 중심','Face centre'),t('모서리 중점','Edge midpoint')];
 const title=t('정다면체 실험실','Platonic solids');
 root.classList.add('sg-room','sg-'+view);
 root.setAttribute('translate','no');root.setAttribute('aria-label',title);
 root.innerHTML=`${full?`<nav class="sg-breadcrumb"><a href="#/dashboard">${icon('back')}${t('첫 화면','Home')}</a><a class="sg-proof"></a></nav>`:''}
 ${!reader?`<header><div><small>${t('공간 기하','SOLID GEOMETRY')}</small><${full?'h1':'h2'}>${title}</${full?'h1':'h2'}></div>
  ${full?`<button data-act="copy">${icon('copy')}${t('설정 링크 복사','Copy link')}</button>`:`<a class="sg-expand">${t('크게 탐구하기','Open studio')}${icon('expand')}</a>`}</header>`:''}
 <div class="sg-grid"><div class="sg-left">
  <div class="sg-board"><canvas role="img" tabindex="0"></canvas>
   <div class="sg-legend"><span></span><span></span></div>
  </div>
  <div class="sg-metrics">${'<div><small></small><b></b></div>'.repeat(3)}</div>
 </div><div class="sg-params">
  <div class="sg-tabs" role="group" aria-label="${t('탐구 방식','Mode')}">
   <button type="button" data-mode="cut">${t('단면 자르기','Slice')}</button>
   <button type="button" data-mode="net">${t('전개도 펼치기','Unfold')}</button>
  </div>
  <div class="sg-choice"><select aria-label="${t('정다면체 선택','Solid')}">${[0,2,1,4,3].map(i=>`<option value="${i}">${label(i)}</option>`).join('')}</select>
  <button type="button" data-act="reset" aria-label="${t('처음 값과 시점으로','Reset model and camera')}">${icon('reset')}${t('초기화','Reset')}</button></div>
  <div class="sg-plane"><span>${t('중심에서 바라보는 방향','Cut normal points to')}</span>
  <div role="group" aria-label="${t('자르는 평면에 수직인 방향','Unit normal')}">${keys.map((x,i)=>`<button type="button" data-axis="${x}">${labs[i]}</button>`).join('')}</div></div>
  <div class="sg-scrub"><label><span></span><output></output></label>
   <input type="range" step="1" max="100">
   <div class="sg-ticks"></div>
  </div>
  <div class="sg-run">
    <button type="button" data-act="play"></button>
    <button type="button" data-act="speed">1×</button>
    <button type="button" data-act="center"></button>
  </div>
  <p class="sg-hint"></p>
  ${reader?`<a class="sg-expand">${t('크게 탐구하기','Open studio')}${icon('expand')}</a>`:''}
 </div></div>
 ${!reader?`<div class="sg-trial"><div><small>${t('탐구 과제','Try this')}</small><p></p></div><button type="button" data-act="hint" aria-expanded="false">${t('힌트','Hint')}</button>
 <div class="sg-detail" hidden></div></div>`:''}
 ${full?'<section class="sg-plot"></section>':''}`;
 const q=x=>root.querySelector(x),all=x=>Array.from(root.querySelectorAll(x));
 const cv=q('canvas'),slider=q('input'),play=q('[data-act=play]'),select=q('select'),tip=q('.sg-detail');
 const metric=all('.sg-metrics>div'),netMode=()=>state.mode==='net';
 const chart=full?sectionPlot(q('.sg-plot'),t,v=>{stop();slide(v)}):null;
 let hits=[],tick=0,last=0,velocity=1,rate=1,phase=0,grab,copyTimer,won=false;
 const status=(el,v)=>el.setAttribute('aria-pressed',String(v));
 const word=(el,v)=>{if(el.textContent!==String(v))el.textContent=v};
 function readout(lines){
  lines.forEach(([name,v],i)=>{const el=metric[i];word(el.firstElementChild,name);word(el.lastElementChild,v)})
 }
 const route=()=>{
   let href=`#/solids?shape=${kinds[model]}&mode=${state.mode}&normal=${state.kind}&h=${state.height}&f=${Math.round(state.open*100)}`;
   if(netMode()&&state.face)href+='&face='+(state.face+1);
   if(state.yaw!==homeYaw())href+='&yaw='+fmt(state.yaw);
   if(state.pitch!==.54)href+='&pitch='+fmt(state.pitch);
   return href
 };
 function link(){
   const url=route();
   if(full){
    if(!location.hash.startsWith('#/solids')||!root.isConnected)return;
    if(location.hash!==url)history.replaceState(history.state,'',url);
    document.title=label(model)+' | '+title+' | Math Atelier'
   }else q('.sg-expand').href=url
 }
 function camera(){hits=drawSpace(cv,state)||[]}
 function prepareCut(){
   const {edges,vertices,faces}=state.solid;
   const ray=[1,1.1,1.2];
   const best=list=>list.reduce((a,b)=>dot(a,ray)>dot(b,ray)?a:b);
   state.n=state.kind==='corner'?best(vertices):state.kind==='face'?best(faces.map(x=>x.normal)):best(edges.map(e=>unit(plus(vertices[e.i],vertices[e.j]))));
   const heights=vertices.map(p=>dot(p,state.n));
   state.d=(state.height<0?-Math.min(...heights):Math.max(...heights))*state.height/100;
   state.cut=section(state.solid,state.n,state.d)
 }
 const targets=[4,6,3,12,10];
 function challenge(){
  if(reader)return;
  const faces=state.solid.faces;
  const adjacent=state.solid.edges.some(e=>e.faceIds.includes(0)&&e.faceIds.includes(state.face));
  const hit=netMode()?state.face!==0&&adjacent:state.cut.slice.length===targets[model];
  const n=targets[model],task=netMode()?t('접었을 때 1번 면과 모서리를 공유하는 면을 눌러 보세요.','Select a face sharing an edge with face 1 when folded.'):
    t(`단면이 ${n}각형이 되도록 방향과 높이를 조절해 보세요.`,`Find a section with ${n} sides.`);
  word(q('.sg-trial p'),task);
  const hint=netMode()?t(`전개도에서 떨어진 두 면도 접으면 이웃할 수 있어요. 1번 면과 이웃하는 면은 ${faces[0].indices.length}개입니다.`,`Separated faces can meet when folded. Face 1 has ${faces[0].indices.length} neighbours.`):
    [t('모서리 중점 방향으로 중심을 지나게 잘라 보세요.','Try the central cut toward an edge midpoint.'),
     t('면의 중심 방향으로 높이를 0에 맞추세요.','Set height to zero with the face normal.'),
     t('꼭짓점 방향에서 높이를 50%로 올려 보세요.','Cut toward a vertex at 50% height.'),
     t('면의 중심 방향에서 정이십면체의 중심을 지나게 자르세요.','Cut through the centre parallel to a face.'),
     t('면의 중심 방향에서 높이를 0에 맞춰 보세요.','Try the central section parallel to a face.')][model];
  const success=netMode()?t(`맞아요. ${state.face+1}번 면은 1번 면과 한 모서리에서 만나요.`,`Yes. Faces ${state.face+1} and 1 share an edge.`):t(`찾았어요. 단면의 꼭짓점 ${n}개를 정면 그림에서 확인해 보세요.`,`Found it. Count the ${n} vertices in the front view.`);
  if(hit&&!won){tip.hidden=false;won=true}
  if(!hit)won=false;
  root.classList.toggle('sg-success',hit);word(tip,hit?success:netMode()&&state.face!==0?t('이 면은 1번 면과 모서리를 공유하지 않아요. 접어 보며 다시 찾아보세요.','These two faces share no edge. Fold to check.'):hint);
  const btn=q('[data-act=hint]');btn.setAttribute('aria-expanded',String(!tip.hidden));word(btn,tip.hidden?t('힌트','Hint'):t('접기','Hide'))
 }
 function sync(persist=true){
  const flat=netMode(),solid=state.solid;
  prepareCut();
  slider.value=flat?Math.round(state.open*100):state.height;
  slider.style.setProperty('--fill',(flat?+slider.value:(+slider.value+100)/2)+'%');
  const value=slider.value+'%';
  word(q('output'),value);slider.setAttribute('aria-valuetext',value);
  const cut=state.cut;
  if(flat){
   readout([[t('다각형 면','Faces'),solid.faces.length],[t('연결한 모서리','Hinges'),state.net.hinges.size],[t('자른 모서리','Cuts'),solid.edges.length-state.net.hinges.size]]);
   word(q('.sg-hint'),t('펼친 면을 누르면 두 그림에서 같은 면이 주황색으로 표시됩니다. 점선이 접는 선입니다.','Tap a face to match it in both views. Dashed lines are hinges.'))
  }else{
   readout([[t('중심 거리','Distance'),fmt(Math.abs(state.d))],[t('단면 넓이','Area'),fmt(cut.area)],[cut.slice.length===2?t('선분 길이','Length'):t('단면 둘레','Perimeter'),fmt(cut.length)]]);
   word(q('.sg-hint'),t('외접구의 반지름은 1입니다. 선택한 방향에 수직으로 자릅니다. 높이 0%에서 중심을 지납니다.','Cut perpendicular to the chosen direction. Circumradius is 1. Zero height passes through the centre.'))
  }
  word(q('.sg-legend>span:last-child'),flat?t('면 선택','Tap a face'):t('위아래로 자르기','Slide up to cut'));
  const desc=flat?t(`전개도 ${value} 펼침. ${state.face+1}번 면 선택.`,`Net ${value} open. Face ${state.face+1} selected.`):
   t(`단면 꼭짓점 ${cut.slice.length}개. 넓이 ${fmt(cut.area)}`,`${cut.slice.length} vertices. Area ${fmt(cut.area)}`);
  cv.setAttribute('aria-label',label(model)+'. '+desc+' '+t('방향키로 회전합니다.','Use arrow keys to rotate.'));
  camera();chart?.(state);challenge();if(persist)link()
 }
 function playback(){
  status(play,!!tick);
  play.innerHTML=icon(tick?'pause':'play')+(tick?t('멈춤','Pause'):netMode()?t('접고 펼치기','Fold and unfold'):t('자동 자르기','Sweep'));
  const speed=q('[data-act=speed]');speed.textContent=rate+'×';speed.setAttribute('aria-label',t('재생 속도 '+rate+'배','Speed '+rate+'×'))
 }
 function stop(){if(tick){cancelAnimationFrame(tick);tick=0;playback();link()}}
 function draw(){
  const flat=netMode();
  select.value=String(model);
  q('.sg-plane').hidden=flat;
  for(const b of all('[data-mode]'))status(b,b.dataset.mode===state.mode);
  for(const b of all('[data-axis]'))status(b,b.dataset.axis===state.kind);
  const name=flat?t('펼친 정도','Unfolding'):t('자르는 높이','Cut height');
  word(q('.sg-scrub label>span'),name);slider.setAttribute('aria-label',name);slider.min=flat?0:-100;
  const ticks=flat?[t('입체','Solid'),t('전개도','Net')]:[t('아래','Bottom'),t('중심','Centre'),t('위','Top')];
  q('.sg-ticks').innerHTML=ticks.map(x=>`<span>${x}</span>`).join('');
  word(q('[data-act=center]'),flat?t('완전히 펼치기','Flatten'):t('중심 자르기','Centre'));
  word(q('.sg-legend span'),t('끌어서 회전','Drag to rotate'));
  if(full){const a=q('.sg-proof');a.href='/euclid/#p/13/'+(13+model);a.textContent=t('원론 증명 읽기','Read Euclid')+' ↗'}
  if(tip)tip.hidden=true;won=false;
  playback();sync()
 }
 function slide(v,persist=true){
   if(netMode())state.open=clamp(v/100,0,1);
   else state.height=clamp(Math.round(v),-100,100);
   sync(persist)
 }
 function advance(now){
  if(!tick)return;
  if(!cv.isConnected||document.hidden||!cv.offsetWidth){stop();return}
  const dt=Math.min(80,now-last);
  if(dt>=23){
    phase+=velocity*rate*dt/(netMode()?4300:7600);last=now;
    if(phase>=1||phase<=0){phase=clamp(phase,0,1);velocity*=-1}
    const value=.5-.5*Math.cos(phase*Math.PI);
    const v=netMode()?value*100:value*200-100;
    if(netMode()||state.height!==Math.round(v))slide(v,false)
  }
  tick=requestAnimationFrame(advance)
 }
 function toggle(){
  if(tick)return stop();
  const f=netMode()?state.open:(state.height+100)/200;
  phase=Math.acos(1-2*f)/Math.PI;velocity=f>.65?-1:1;
  last=performance.now();tick=requestAnimationFrame(advance);playback()
 }
 play.onclick=toggle;slider.onpointerdown=stop;slider.oninput=()=>{stop();slide(+slider.value)};
 select.onchange=()=>{stop();model=+select.value;init();draw()};
 for(const b of all('[data-axis]'))b.onclick=()=>{stop();state.kind=b.dataset.axis;draw()};
 for(const b of all('[data-mode]'))b.onclick=()=>{
  stop();state.mode=b.dataset.mode;resetView();draw()
 };
 q('[data-act=reset]').onclick=()=>{stop();state.height=0;state.open=.64;state.kind='corner';init();draw()};
 q('[data-act=center]').onclick=()=>{stop();if(netMode())resetView();slide(netMode()?100:0)};
 q('[data-act=speed]').onclick=()=>{rate=rate===1?1.5:rate===1.5?2:rate===2?.5:1;playback()};
 if(tip)q('[data-act=hint]').onclick=()=>{tip.hidden=!tip.hidden;challenge()};
 if(full)q('[data-act=copy]').onclick=async e=>{
   stop();const button=e.currentTarget,old=icon('copy')+t('설정 링크 복사','Copy link');
   link();
   try{await navigator.clipboard.writeText(location.href);button.textContent=t('복사했어요','Copied')}
   catch{window.prompt(t('설정 링크를 복사하세요','Copy the link'),location.href)}
   clearTimeout(copyTimer);copyTimer=setTimeout(()=>button.innerHTML=old,1600)
 };
 cv.onpointerdown=e=>{
   if(grab||e.button!==0)return;
   stop();cv.setPointerCapture(e.pointerId);grab={id:e.pointerId,x:e.clientX,y:e.clientY,yaw:state.yaw,pitch:state.pitch,v:state.height}
 };
 cv.onpointermove=e=>{
   if(e.pointerId!==grab?.id)return;
   const dx=e.clientX-grab.x,dy=e.clientY-grab.y;
   if(!grab.kind){
    if(Math.hypot(dx,dy)<4)return;
    grab.kind=!netMode()&&Math.abs(dy)>1.3*Math.abs(dx)?'cut':'turn'
   }
   if(grab.kind==='cut')slide(grab.v-dy*240/cv.clientHeight,false);
   else{state.yaw=grab.yaw+dx*.012;state.pitch=clamp(grab.pitch-dy*.009,-1.48,1.5);camera()}
 };
 cv.onpointerup=e=>{
   if(e.pointerId!==grab?.id)return;
   if(!grab.kind&&netMode()){
    const r=cv.getBoundingClientRect(),face=hitFace(hits,e.clientX-r.left,e.clientY-r.top);
    if(face>=0){state.face=face;if(tip)tip.hidden=false;sync()}
   }
   grab=null;link()
 };
 cv.onpointercancel=cv.onlostpointercapture=e=>{if(grab?.id===e.pointerId)grab=null};
 cv.onkeydown=e=>{
  if(![' ','Enter','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key))return;
  e.preventDefault();
  if(e.key===' ')return toggle();
  stop();
  if(e.key==='Enter'&&netMode()){state.face=(state.face+1)%state.solid.faces.length;if(tip)tip.hidden=false;sync();return}
  state.yaw+=({ArrowLeft:-1,ArrowRight:1}[e.key]||0)*.16;
  state.pitch=clamp(state.pitch+({ArrowUp:1,ArrowDown:-1}[e.key]||0)*.12,-1.48,1.5);camera();link()
 };
 const ro=new ResizeObserver(camera);ro.observe(cv);
 const io=new IntersectionObserver(([e])=>{if(!e.isIntersecting)stop()});io.observe(cv);
 const hidden=()=>{if(document.hidden)stop()};
 document.addEventListener('visibilitychange',hidden);
 const destroy=()=>{cancelAnimationFrame(tick);tick=0;clearTimeout(copyTimer);ro.disconnect();io.disconnect();document.removeEventListener('visibilitychange',hidden)};
 signal?.addEventListener('abort',destroy,{once:true});
 draw();
 return {stop,destroy}
}
function enterSpace(root,ko,query,signal){
 root.innerHTML='<section></section>';
 mountSpace(root.firstElementChild,{ko,signal,query,view:'full'})
}
export {mountSpace,enterSpace};
