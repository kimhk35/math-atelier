// Keep the plot and the current parameter together. Reuse the experiment's
// own event handlers. Some models replace the controls after every input.
function mobileControl(root,plot,signal,ko){
 const host=root.querySelector('#controls');
 if(!host||!plot||plot.closest('.st-board'))return;
 const media=matchMedia('(max-width:860px)');
 const box=document.createElement('div');
 box.className='wc-hand';box.hidden=true;
 box.innerHTML=`<div><select aria-label="${ko?'바꿀 값 선택':'Select parameter'}"></select><span></span><output></output></div>
 <div><button type="button" aria-label="${ko?'한 칸 줄이기':'Decrease one step'}">−</button><input type="range"><button type="button" aria-label="${ko?'한 칸 늘리기':'Increase one step'}">+</button></div>`;
 const range=box.querySelector('input'),pick=box.querySelector('select'),number=box.querySelector('output'),name=box.querySelector('span');
 const [less,more]=box.querySelectorAll('button');
 let index=0,layout='',raf=0,shown=false,changing=false;
 function inputs(){
  return [...host.querySelectorAll('input[type=range]')].filter(el=>!el.closest('details:not([open]),[hidden],.st-pen-settings,.sv-predict')&&Number(el.min)<Number(el.max||100))
 }
 function describe(el,i){
  const label=el.labels?.[0]||el.closest('label');
  const title=label?.querySelector('span')||label;
  let str=el.getAttribute('aria-label')||'';
  if(!str&&title){
   const copy=title.cloneNode(true);
   copy.querySelectorAll('output,button,input,select,.katex-html,small').forEach(x=>x.remove());
   str=copy.textContent
  }
  return str.replace(/\s+/g,' ').replace(/ 슬라이더$| slider$/i,'').trim()||el.dataset.key||(ko?'조건 ':'Value ')+(i+1)
 }
 function sync(){
  if(signal.aborted||!media.matches||!plot.isConnected)return;
  const list=inputs();
  if(!list.length){box.hidden=true;return}
  if(!box.isConnected)plot.after(box);
  if(index>=list.length)index=0;
  const fields=list.map(describe),key=JSON.stringify(fields);
  if(key!==layout){
   pick.replaceChildren(...fields.map((s,i)=>new Option(s,String(i))));
   layout=key
  }
  box.hidden=false;
  const el=list[index],title=fields[index];
  name.hidden=fields.length>1;pick.hidden=!name.hidden;
  if(name.textContent!==title)name.textContent=title;
  pick.value=index;
  range.setAttribute('aria-label',title);
  range.min=el.min;range.max=el.max;range.step=el.step;range.value=el.value;
  range.disabled=el.disabled;
  const text=el.getAttribute('aria-valuetext')||el.value;
  number.value=text.length<=16?text:el.value;
  range.setAttribute('aria-valuetext',text);
  less.disabled=el.disabled||+el.value<=Number(el.min);
  more.disabled=el.disabled||+el.value>=Number(el.max||100);
  range.style.setProperty('--pct',100*(+el.value-Number(el.min))/(Number(el.max||100)-Number(el.min))+'%')
 }
 const schedule=()=>{if(!raf&&media.matches)raf=requestAnimationFrame(()=>{raf=0;sync()})};
 function apply(commit=false){
   const el=inputs()[index];if(!el||el.disabled)return;
   changing=true;
   try{
    el.value=range.value;
    if(!commit)el.dispatchEvent(new Event('input',{bubbles:true}));
    else el.dispatchEvent(new Event('change',{bubbles:true}))
   }finally{changing=false}
   schedule()
 }
 pick.onchange=()=>{index=+pick.value;sync()};
 range.oninput=()=>apply();range.onchange=()=>apply(true);
 for(const [button,dir] of [[less,-1],[more,1]])button.onclick=()=>{
  if(range.step==='any')range.value=+range.value+dir*(Number(range.max||100)-Number(range.min))/100;
  else range.stepUp(dir);
  apply();apply(true)
 };
 function follow(e){
  if(changing||!media.matches||box.contains(e.target))return;
  const id=e.target.type==='range'?inputs().indexOf(e.target):-1;
  if(id>=0)index=id;
  schedule()
 }
 for(const evt of ['input','change','click','pointerup'])root.addEventListener(evt,follow,{signal});
 const mo=new MutationObserver(schedule);
 function resize(){
  if(media.matches&&!shown){
   shown=true;sync();mo.observe(host,{childList:true,subtree:true,attributes:true,attributeFilter:['min','max','value','disabled','hidden','aria-valuetext']})
  }else if(!media.matches){mo.disconnect();shown=false;box.remove()}
 }
 media.addEventListener('change',resize,{signal});resize();
 signal.addEventListener('abort',()=>{mo.disconnect();cancelAnimationFrame(raf);box.remove()},{once:true})
}
export {mobileControl};
