// The lesson owns its state. Both the compact slider and playback operate
// the actual input, even when a redraw has replaced the form.
function mobileControl(root,plot,signal,ko){
 const host=root.querySelector('#controls');
 if(!host||!plot||plot.closest('.st-board'))return;
 const box=document.createElement('div'),t=(a,b)=>ko?a:b;
 box.className='wc-hand';box.hidden=true;
 box.innerHTML=`<div class="wc-field"><select aria-label="${t('바꿀 값 선택','Select parameter')}"></select><span></span><output></output></div>
 <div class="wc-track"><button type="button" aria-label="${t('한 칸 줄이기','Decrease one step')}">−</button><input type="range"><button type="button" aria-label="${t('한 칸 늘리기','Increase one step')}">+</button></div>
 <div class="wc-player">
  <button type="button" data-sweep="play"></button>
  <button type="button" data-sweep="speed">1×</button>
  <button type="button" data-sweep="back"><svg aria-hidden="true" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 4v6h6M4 10a8.1 8.1 0 1 1 1.5 7"/></svg><b></b></button>
 </div>`;
 const range=box.querySelector('input'),pick=box.querySelector('select'),number=box.querySelector('output'),name=box.querySelector('span');
 const [less,more,play,speed,back]=box.querySelectorAll('button');
 let index=0,layout='',raf=0,changing=false,previousKey='',tick=0,last=0,rate=1,travel=0,sign=1,limit=0,from=0;
 const starts=new Map();
 const inputs=()=>[...host.querySelectorAll('input[type=range]')].filter(el=>!el.closest('details:not([open]),[hidden],.st-pen-settings,.sv-predict')&&Number(el.min)<Number(el.max||100));
 function describe(el,i){
  const label=el.labels?.[0]||el.closest('label');
  const title=label?.querySelector('span')||label;
  let str=el.getAttribute('aria-label')||'';
  if(!str&&title){
   const copy=title.cloneNode(true);
   copy.querySelectorAll('output,button,input,select,.katex-html,small').forEach(x=>x.remove());
   str=copy.textContent
  }
  return str.replace(/\s+/g,' ').replace(/ 슬라이더$| slider$/i,'').trim()||el.dataset.key||t('조건 ','Value ')+(i+1)
 }
 const inputKey=(el,i)=>el.dataset.emRange||el.dataset.key||el.id||el.name||'n'+i;
 function drawButton(){
  const run=!!tick;
  play.setAttribute('aria-pressed',String(run));
  play.innerHTML=`<svg aria-hidden="true" width="14" height="14" viewBox="0 0 16 16" fill="currentColor"><path d="${run?'M3 2h4v12H3zM10 2h4v12h-4z':'M3 1 15 8 3 15Z'}"/></svg>${run?t('멈춤','Pause'):t('자동 변화','Animate')}`;
  speed.textContent=rate+'×';speed.setAttribute('aria-label',t('변화 속도 '+rate+'배','Speed '+rate+'×'))
 }
 function stop(){if(tick){cancelAnimationFrame(tick);tick=0;drawButton()}}
 function sync(){
  if(signal.aborted||!plot.isConnected)return;
  const list=inputs();
  if(!list.length){box.hidden=true;stop();return}
  if(!box.isConnected)plot.after(box);
  if(index>=list.length)index=0;
  for(const [i,el] of list.entries()){
   const k=inputKey(el,i);
   if(!starts.has(k))starts.set(k,el.value)
  }
  const fields=list.map(describe),key=JSON.stringify(fields);
  if(key!==layout){
   pick.replaceChildren(...fields.map((s,i)=>new Option(s,String(i))));
   layout=key
  }
  box.hidden=false;
  const el=list[index],title=fields[index],field=inputKey(el,index);
  if(field!==previousKey){stop();previousKey=field}
  name.hidden=fields.length>1;pick.hidden=!name.hidden;
  if(name.textContent!==title)name.textContent=title;
  pick.value=index;
  range.setAttribute('aria-label',title);
  range.min=el.min;range.max=el.max;range.step=el.step;range.value=el.value;
  range.disabled=play.disabled=el.disabled;
  const text=el.getAttribute('aria-valuetext')||el.value;
  number.value=text.length<=16?text:el.value;
  range.setAttribute('aria-valuetext',text);
  const min=Number(el.min),max=Number(el.max||100);
  less.disabled=el.disabled||+el.value<=min;
  more.disabled=el.disabled||+el.value>=max;
  const start=starts.get(field);
  back.disabled=el.disabled||+start<min||+start>max||(!tick&&el.value===start);
  const reset=t('시작값 ','Start ')+start;
  if(back.lastElementChild.textContent!==reset)back.lastElementChild.textContent=reset;
  back.title=t('시작값으로 돌아가기','Restore initial value')+' '+start;
  range.style.setProperty('--pct',100*(+el.value-min)/(max-min)+'%')
 }
 const schedule=()=>{if(!raf&&!signal.aborted)raf=requestAnimationFrame(()=>{raf=0;sync()})};
 function apply(commit=false){
   const el=inputs()[index];if(!el||el.disabled||inputKey(el,index)!==previousKey)return;
   changing=true;
   try{
    el.value=range.value;
    el.dispatchEvent(new Event(commit?'change':'input',{bubbles:true}))
   }finally{changing=false}
   schedule()
 }
 let requested;
 function move(before,commit=false){
   const target=range.value;
   if(tick&&requested===target){range.value=before;return}
   requested=target;
   if(before!==target){
    apply();
    // A quadratic's leading coefficient cannot be zero. Skip a rejected
    // zero in the direction of travel while retaining legal zeroes.
    if(+target===0&&+range.min<0&&+range.max>0&&range.step!=='any'){
     const actual=inputs()[index];
     if(actual&&inputKey(actual,index)===previousKey&&+actual.value!==0){
      range.stepUp(+before>0?-1:1);
      if(range.value!==actual.value)apply()
     }
    }
   }
   if(commit)apply(true)
 }
 function set(v,commit=false){
   const before=range.value;
   range.value=v;
   move(before,commit)
 }
 // One round trip from the current position, with reflections at the two
 // limits. Integer controls only dispatch events on actual step changes.
 function advance(time){
   if(!tick)return;
   if(signal.aborted||document.hidden||!box.isConnected||box.hidden){stop();return}
   const el=inputs()[index];
   if(!el||el.disabled||inputKey(el,index)!==previousKey||+el.min!==+range.min||el.max!==range.max){stop();return}
   const lo=Number(el.min),span=Number(el.max||100)-lo;
   if(span<=0){stop();return}
   if(time-last>=50){
    travel+=Math.min(time-last,180)*rate/limit;
    last=time;
    if(travel>=2){stop();set(from,true);return}
    const phase=((from-lo)/span+sign*travel+2)%2;
    set(lo+span*(phase<=1?phase:2-phase))
   }
   if(tick)tick=requestAnimationFrame(advance)
 }
 function haltNative(){
   const active=host.querySelector('[data-do=play][aria-pressed=true],.hs-actions [data-do=play]');
   if(active&&(/❚|멈추|정지|pause|stop/i.test(active.textContent)||active.getAttribute('aria-pressed')==='true'))active.click();
   const native=plot.parentElement?.querySelector('.wf-tools button[aria-pressed=true],.cw-inline-controls button[aria-pressed=true]');
   if(native&&/멈추|정지|pause|stop/i.test(native.textContent))native.click()
 }
 play.onclick=()=>{
   if(tick){stop();apply(true);return}
   haltNative();sync();
   const lo=+range.min,hi=Number(range.max||100),step=Number(range.step||1);
   if(hi<=lo||box.hidden||range.disabled)return;
   from=+range.value;requested=range.value;travel=0;last=performance.now();
   sign=from<(hi+lo)/2?1:-1;
   limit=Math.min(5600,Math.max(1150,(hi-lo)/(step||.01)*410));
   tick=requestAnimationFrame(advance);drawButton();schedule()
 };
 speed.onclick=()=>{rate=rate===1?1.5:rate===1.5?2:rate===2?.5:1;drawButton()};
 back.onclick=()=>{stop();haltNative();set(starts.get(previousKey),true)};
 pick.onchange=()=>{stop();index=+pick.value;sync()};
 range.oninput=()=>{stop();apply()};range.onchange=()=>apply(true);
 for(const [button,dir] of [[less,-1],[more,1]])button.onclick=()=>{
  stop();const before=range.value;
  if(range.step==='any')range.value=+range.value+dir*(Number(range.max||100)-Number(range.min))/100;
  else range.stepUp(dir);
  move(before,true)
 };
 function follow(e){
  if(changing||box.contains(e.target))return;
  const id=e.target.type==='range'?inputs().indexOf(e.target):-1;
  if(id>=0)index=id;
  if(e.isTrusted&&(e.type==='input'||e.type==='click'))stop();
  schedule()
 }
 for(const evt of ['input','change','click','pointerup'])root.addEventListener(evt,follow,{signal});
 root.addEventListener('pointerdown',e=>{if(!e.target.closest('[data-sweep]'))stop()},{signal,capture:true});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()},{signal});
 const mo=new MutationObserver(schedule);
 mo.observe(host,{childList:true,subtree:true,attributes:true,attributeFilter:['min','max','value','disabled','hidden','aria-valuetext']});
 const io=new IntersectionObserver(([e])=>{if(!e.isIntersecting)stop()},{rootMargin:'180px'});
 drawButton();sync();io.observe(box);
 signal.addEventListener('abort',()=>{stop();mo.disconnect();io.disconnect();cancelAnimationFrame(raf);box.remove()},{once:true})
}
export {mobileControl};
