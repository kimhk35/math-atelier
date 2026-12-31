import {mobileControl} from './mobile.js';
import {clarify} from "./clarity.js";
import {icon,options} from './model.js';
function layout({stage,signal},ko,lab,instance){
 const root=stage?.closest('#content');
 if(!root)return;
 const q=x=>root.querySelector(x),title=q('.v3-labbar'),toolbar=q('.v3-labtools');
 if(!title||!toolbar||title.classList.contains('wk-compact'))return;
 const t=(a,b)=>ko?a:b;
 title.classList.add('wk-compact');
 const tools=document.createElement('details');tools.className='wk-menu';
 tools.innerHTML=`<summary>${icon('tools')}<span>${t('도구','Tools')}</span></summary>`;
 toolbar.before(tools);tools.append(toolbar);
 const close=()=>tools.open=false;
 document.addEventListener('pointerdown',e=>{if(!tools.contains(e.target))close()},{signal});
 document.addEventListener('focusin',e=>{if(!tools.contains(e.target))close()},{signal});
 document.addEventListener('keydown',e=>{if(tools.open&&e.key==='Escape'){close();tools.firstElementChild.focus()}},{signal});
 toolbar.addEventListener('click',e=>{if(e.target.closest('button'))close()},{signal});
 const prompt=q('.sv-start'),question=q('.sv-start>div>p'),intro=q('.v3-lead'),meta=q('.v3-meta');
 if(prompt&&question){
  const about=document.createElement('details');about.className='wk-about';
  about.innerHTML=`<summary><b>${t('탐구 질문','Investigate')}</b></summary>`;
  title.after(about);about.firstElementChild.append(question);about.append(prompt);
  const into=prompt.firstElementChild;
  if(meta)into.prepend(meta);if(intro)into.append(intro)
 }
 const panel=stage.closest('.stage-panel');
 if(!panel)return;
 if(stage.matches(".cw-stage,.wf-stage")){
  const tools=panel.querySelector(".cw-inline-controls,.wf-tools");
  if(tools?.parentNode===stage.parentNode)tools.before(stage);
 }
 const wrap=stage.closest('.st-plot-wrap')||stage;
 for(const w of ['.em-picture-help','.em-toolbar','.st-toolbar']){
  const a=panel.querySelector(':scope>'+w);
  if(a&&wrap.parentNode===panel)wrap.after(a)
 }
 const related=options(ko).find(r=>r.lab===lab.id);
 if(related){
  const where=panel.querySelector('.stage-head');
  if(where){
   const link=document.createElement('a');
   link.className='wk-again';
   link.href='#/studio/'+related.id;
   link.textContent=related.title+' ↗';where.append(link);
   if(lab.id==='pi-estimation'){
    const sync=()=>{link.href='#/studio/bounds?n='+(instance?.state?.n||6)};
    sync();
    link.textContent=t('둘레로 π 구하기 ↗','Use perimeters ↗');
    const onUpdate=new MutationObserver(sync);
    onUpdate.observe(stage,{childList:true});
    signal.addEventListener('abort',()=>onUpdate.disconnect(),{once:true})
   }
  }
 }
 if(["cm2-avg-speed","cm1-remainder","m3-zero-product"].includes(lab.id))stage.classList.add("wc-scale");
 const results=q('#metrics');
 if(results){
  const measure=()=>{
   for(const el of results.querySelectorAll(':scope>div>strong')){
    const text=el.textContent.trim();
    el.parentElement.classList.toggle('wc-wide-value',text.length>14&&/[0-9]/.test(text))
   }
  };
  const metricWatch=new MutationObserver(measure);
  metricWatch.observe(results,{childList:true,characterData:true,subtree:true});
  signal.addEventListener('abort',()=>metricWatch.disconnect(),{once:true});measure()
 }
 clarify(stage,signal);
 mobileControl(root,wrap,signal,ko);
}
export {layout};
