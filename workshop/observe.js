import {curve,section} from './curves.js';
import {tasks} from './challenges.js';
import {icon,number,scaled,values} from './model.js';
const key='atelier:tasks:v1:';
function earned(id){try{return Number(localStorage.getItem(key+id))&7}catch{return 0}}
const count=n=>(n&1)+((n>>1)&1)+((n>>2)&1);
function stamp(card,n){
 const badge=card.querySelector('[data-earned]');
 badge.hidden=!n;badge.textContent=(n===7?'✓ ':'')+count(n)+'/3';
}
function observe(root,a,s,ko,bench,signal,requested,card,route){
 const t=(k,e)=>ko?k:e,steps=tasks(a.id,ko),sphere=a.id==='sphere',dice=a.id==='dice';
 const q=x=>root.querySelector(x),one=(n,txt)=>`<button type="button" data-pane="${n}" aria-pressed="false">${txt}</button>`;
 let done=earned(a.id),step=steps.findIndex((_,i)=>!(done&(1<<i))),tab='chart',last='',pointer=null,graph,passed=false;
 if(step===-1)step=0;
 if(requested>=1&&requested<=3&&Number.isInteger(requested)){step=requested-1;tab='task'}
 if(requested==='section'&&sphere)tab='section';
 root.innerHTML=`<div class="wf-tabs" role="group" aria-label="${t('탐구 방식','Investigation mode')}">
 ${one('chart',icon('plot')+t('실시간 그래프','Graph'))}
 ${sphere?one('section',t('단면 원리','Geometry')):''}
 ${one('task',t('도전','Challenge')+' <b></b>')}</div>
 <div class="wf-observation">
  <div class="wf-stat"><span></span><b></b></div>
  <div class="wf-graph" role="slider" tabindex="0"></div>
  <div class="wf-notes"><b></b><span></span></div>
  <div class="wf-roll" ${dice?'':'hidden'}><span></span><button type="button" data-repeat="100">+100</button><button type="button" data-repeat="1000">+1000</button><button type="button" data-repeat="0" aria-label="${t('시행 횟수 초기화','Reset trials')}">${icon('reset')}</button></div>
 </div>
 <div class="wf-task" hidden><div class="wf-order"><div>${steps.map((_,i)=>`<button type="button" data-step="${i}" aria-label="${t('도전 ','Challenge ')+(i+1)}">${i+1}</button>`).join('')}</div><button type="button" data-copytask>${icon('link')}<span></span></button></div>
 <h2></h2><p class="wf-now"></p><div class="wf-response" role="status"></div>
 <div class="wf-check"><button type="button" data-help>${t('힌트','Hint')}</button><button type="button" class="wk-primary" data-check></button></div></div>`;
 const canvas=q('.wf-graph'),which=q('[data-pane=task] b'),result=q('.wf-response'),check=q('[data-check]'),hint=q('[data-help]');
 const current=()=>a.control+' = '+number(a.id,s.v);
 const greet=t('내 값 확인','Check my value'),help=t('힌트','Hint');
 function updateDone(){
  which.textContent=count(done)+'/3';
  stamp(card,done);
  root.querySelectorAll('[data-step]').forEach((b,i)=>{
   b.setAttribute('aria-pressed',String(i===step));
   b.classList.toggle('wf-solved',!!(done&(1<<i)));
   b.textContent=String(i+1)+(done&(1<<i)?' ✓':'')
  })
 }
 function startTask(){
  passed=false;updateDone();
  q('.wf-task h2').textContent=steps[step].question;
  check.textContent=greet;
  hint.hidden=false;hint.setAttribute('aria-pressed','false');hint.textContent=help;
  q('[data-copytask] span').textContent=t('문제 링크','Copy task');
  result.textContent='';result.className='wf-response'
 }
 function render(force=false){
  const k=[tab,s.v,bench.pinned,s.trials,step].join('/');
  if(!force&&k===last)return;
  last=k;
  if(tab==='task'){
   const item=steps[step];
   const fields=values(a.id,s.v,ko),pick={sphere:1,squares:2,intersections:1,slice:1,area:2,bounds:2,fraction:2,dice:2,mean:2,waves:2,slope:2,shear:2}[a.id];
   const [name,val]=fields[pick];
   q('.wf-now').textContent=current()+'　'+name+' '+val;
   if(passed&&!item.test(s.v))startTask();
   if(result.classList.contains('again')){result.textContent='';result.className='wf-response'}
   return
  }
  const sectionOn=tab==='section';
  graph=sectionOn?section(s,ko):curve(a,s,ko,bench.pinned);
  const pair=(node,value)=>{
   const [primary,secondary]=String(value).split(' / ');
   if(graph.second&&secondary){
    const accent=document.createElement('i');
    accent.textContent=secondary;
    node.replaceChildren(primary+' / ',accent)
   }else node.textContent=value
  };
  pair(q('.wf-stat span'),graph.title);
  pair(q('.wf-stat b'),graph.selected);
  q('.wf-stat').classList.toggle('wf-duo',!!graph.second);
  canvas.innerHTML=graph.drawing;
  canvas.classList.toggle('wf-vertical',sectionOn);
  canvas.setAttribute('aria-valuemin',scaled(a.id)?a.min/10:a.min);
  canvas.setAttribute('aria-valuemax',scaled(a.id)?a.max/10:a.max);
  canvas.setAttribute('aria-valuenow',scaled(a.id)?s.v/10:s.v);
  canvas.setAttribute('aria-valuetext',current()+' '+graph.title+' '+graph.selected);
  canvas.setAttribute('aria-orientation',sectionOn?'vertical':'horizontal');
  canvas.setAttribute('aria-label',a.control);
  canvas.title=sectionOn?t('단면을 위아래로 끌어 보세요','Drag the cut vertically'):t('그래프에서 원하는 값을 누르세요','Click or drag to change the value');
  q('.wf-notes b').textContent=graph.foot;
  q('.wf-notes span').textContent=graph.formula;
  if(dice){
   q('.wf-roll span').textContent=t('시행 ','Trials ')+graph.total+t('회','')+(graph.total?'  /  '+t('적중 ','Hits ')+s.tosses[s.v-2]:'');
   q('[data-repeat="0"]').disabled=!graph.total
  }
 }
 function switchTo(target,notify=true){
  if(target==='task')bench.pause();
  tab=target;
  root.dataset.view=tab;
  root.querySelectorAll('[data-pane]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.pane===tab)));
  q('.wf-task').hidden=tab!=='task';q('.wf-observation').hidden=tab==='task';
  if(tab==='task')startTask();
  render(true);if(notify)route()
 }
 const link=()=>tab==='task'?'&task='+(step+1):tab==='section'?'&view=section':'';
 q('.wf-tabs').onclick=e=>{
  const b=e.target.closest('[data-pane]');
  if(b&&b.dataset.pane!==tab)switchTo(b.dataset.pane)
 };
 q('.wf-order>div').onclick=e=>{
  const b=e.target.closest('[data-step]');
  if(!b)return;
  step=+b.dataset.step;switchTo('task')
 };
 hint.onclick=()=>{
  const active=hint.getAttribute('aria-pressed')!=='true';
  hint.setAttribute('aria-pressed',String(active));hint.textContent=active?t('힌트 닫기','Hide hint'):help;
  result.className='wf-response';result.textContent=active?steps[step].hint:''
 };
 check.onclick=()=>{
  bench.pause();
  if(passed){
   if(done===7){switchTo('chart');return}
   step=steps.findIndex((_,i)=>!(done&(1<<i)));switchTo('task');return
  }
  const task=steps[step];
  passed=task.test(s.v);
  if(passed){
   done|=1<<step;
   try{localStorage.setItem(key+a.id,String(done))}catch{}
   updateDone();result.className='wf-response solved';
   result.textContent=t('성공! ','Correct! ')+task.explain;
   check.textContent=done===7?t('그래프로 돌아가기','Back to graph'):t('다음 도전','Next challenge');
   hint.hidden=true
  }else{
   result.textContent=t('조금 더 바꿔 보세요. ','Try adjusting the value. ')+task.hint;
   result.className='wf-response again';hint.setAttribute('aria-pressed','false');hint.textContent=help
  }
 };
 q('[data-copytask]').onclick=async ()=>{
  const url=new URL(location.href);
  url.hash='/dashboard?idea='+a.id+'&task='+(step+1);
  try{
   await navigator.clipboard.writeText(url.href);
   if(!signal.aborted)q('[data-copytask] span').textContent=t('복사 완료','Copied')
  }catch{window.prompt(t('문제 주소를 복사하세요','Copy this task link'),url.href)}
 };
 q('.wf-roll').onclick=e=>{
  const b=e.target.closest('[data-repeat]');
  if(b)bench.roll(+b.dataset.repeat)
 };
 const select=(e,fast)=>{
  const r=canvas.getBoundingClientRect();
  bench.choose(graph.pick((e.clientX-r.left)*440/r.width,(e.clientY-r.top)*164/r.height),fast)
 };
 canvas.onpointerdown=e=>{
  if(pointer!==null||e.button!==0)return;
  pointer=e.pointerId;canvas.setPointerCapture(pointer);select(e,true)
 };
 canvas.onpointermove=e=>{if(pointer===e.pointerId)select(e,true)};
 canvas.onpointerup=e=>{
  if(pointer!==e.pointerId)return;
  pointer=null;select(e,false)
 };
 canvas.onlostpointercapture=()=>{if(pointer!==null){pointer=null;bench.choose(s.v,false)}};
 canvas.onkeydown=e=>{
  const change={ArrowLeft:-1,ArrowDown:-1,ArrowRight:1,ArrowUp:1,PageUp:10,PageDown:-10}[e.key];
  if(!change&&!['Home','End'].includes(e.key))return;
  e.preventDefault();bench.choose(change?s.v+change*a.step:e.key==='Home'?a.min:a.max,false)
 };
 updateDone();switchTo(tab,false);
 return {render,link,open:switchTo,get view(){return tab}}
}
export {observe,stamp,earned};
