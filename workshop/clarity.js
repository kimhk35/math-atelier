import {relief} from './relief.js';
/* All placement uses rendered CSS pixels. A label may move in its local coordinate
   system but its point, the scales and interactive handles remain untouched. */
const offsets=new WeakMap(),sizes=new WeakMap(),painted=new WeakSet();
const inside=(x,a,b)=>Math.max(a,Math.min(x,b));
const ns='http://www.w3.org/2000/svg';
let serial=0;
function illuminate(svg){
 if(painted.has(svg))return;
 painted.add(svg);
 const elementary=svg.querySelector('.em-svg-diagram'),plane=svg.matches('.hs-svg');
 if(!elementary&&!plane)return;
 const defs=document.createElementNS(ns,'defs'),gradients=new Map();
 function paint(el,key,a,b,c){
  if(!gradients.has(key)){
   const id='at-light-'+(++serial);
   const gr=document.createElementNS(ns,'linearGradient');
   gr.id=id;gr.setAttribute('x2','38%');gr.setAttribute('y2','100%');
   for(const [pos,color] of [[0,a],[.5,b],[1,c]]){
    const stop=document.createElementNS(ns,'stop');
    stop.setAttribute('offset',pos);stop.setAttribute('stop-color',color);gr.append(stop)
   }
   defs.append(gr);gradients.set(key,id)
  }
  el.setAttribute('fill','url(#'+gradients.get(key)+')')
 }
 const floor=svg.querySelector(':scope>rect:first-of-type');
 if(plane&&floor&&+floor.getAttribute('width')===svg.viewBox.baseVal.width){
  const paper=floor.getAttribute('fill');
  if(paper)paint(floor,'plane','var(--wc-sky)',paper,'var(--wc-bench)')
 }
 if(elementary){
  const palette={
    '#3568b0':['#649de4','#234c9c'],'#087f71':['#2aac9d','#056359'],
    '#d37b35':['#f8af54','#b95a24'],'#7954b9':['#a68ad9','#633caf'],
    '#9bd4c8':['#b7e9de','#79bdb4'],'#bde5d9':['#d8f1e6','#94cbbe'],'#a8dbcf':['#c1f0dd','#83c1b6'],'#f6dfaa':['#ffefc7','#ebc785'],'#d8caf0':['#ebe2ff','#c3a8d9'],'#88cfc1':['#acded3','#6db9ac']
  };
  for(const e of elementary.querySelectorAll('circle[fill],rect[fill],polygon[fill],path[fill]')){
   const c=e.getAttribute('fill')?.toLowerCase(),stops=palette[c];
   if(stops)paint(e,c,stops[0],c,stops[1])
  }
 }
 if(defs.children.length)svg.prepend(defs)
}
function restore(el){
 if(offsets.has(el)){
  const from=offsets.get(el);
  if(from)el.setAttribute('transform',from);else el.removeAttribute('transform');
  offsets.delete(el)
 }
 if(sizes.has(el)){el.style.fontSize=sizes.get(el);sizes.delete(el)}
}
function translate(el,x,y,m){
 if(!m)return;
 const d=m.a*m.d-m.b*m.c;
 if(Math.abs(d)<1e-7)return;
 const dx=((m.d*x-m.c*y)/d).toFixed(2),dy=((m.a*y-m.b*x)/d).toFixed(2);
 const t=el.getAttribute('transform')||'';
 offsets.set(el,t);el.setAttribute('transform',`translate(${dx} ${dy}) ${t}`)
}
function arrange(svg){
 if(!svg?.isConnected||!svg.viewBox?.baseVal.width)return;
 const bounds=svg.getBoundingClientRect();
 if(bounds.width<140||bounds.height<65)return;
 const advanced=svg.id==='graph',elem=svg.closest('.em-picture'),plot=svg.matches('.hs-svg');
 const wave=svg.viewBox.baseVal.width>=890;
 const texts=Array.from(svg.querySelectorAll('text')).filter(t=>t.textContent.trim()&&!t.closest('defs,clipPath,mask,symbol')&&!t.hasAttribute('textLength'));
 if(!texts.length||texts.length>280)return;
 for(const el of texts){
  restore(el);el.removeAttribute('data-wc-thin')
 }
 // Size the diagram annotations together before measuring the line breaks.
 const boxes=texts.map(e=>e.getBoundingClientRect());
 const splitFooter=wave&&svg.querySelector('text[x="610"]');
 const info=texts.map((el,i)=>{
  const b=boxes[i],cs=getComputedStyle(el);
  if(!b.width||!b.height||cs.visibility==='hidden'||+cs.opacity===0)return null;
  const tick=el.matches('.tick')||(advanced&&!el.matches('.label'));
  const str=el.textContent.trim(),val=/^[−+\-]?\d+(?:[.]\d+)?[%°]?$/.test(str);
  const fixed=!!el.closest('[data-drag],.hs-handle')||/rotate|matrix/.test(el.getAttribute('transform')||'');
  const h=advanced?13.3:wave?12.2:elem?12.7:tick?10.9:12;
  let grow=!fixed&&b.height<h&&b.height>3&&b.width<bounds.width*.85&&(!plot||!el.matches('.pl-text,.tick,.axis-name'))?Math.min(1.82,h/b.height):1;
  // Text under a wave shares the last row with a secondary plot.
  const x=Number(el.getAttribute('x')),y=Number(el.getAttribute('y'));
  if(splitFooter&&y>500&&x===35)grow=Math.min(grow,bounds.width*.57/b.width,1.34);
  if(!fixed&&plot&&b.width>bounds.width-16&&el.getAttribute('x')&&str.length>15){
   // Keep full captions readable when a narrow screen cannot fit one line.
   grow=(bounds.width-22)/b.width
  }else if(!fixed)grow=Math.min(grow,(bounds.width-14)/b.width);
  const priority=fixed?0:tick?(str==='O'?1:6):str.length>11?2:el.matches('.axis-name')?4:val?3:5;
  return {el,tick,val,fixed,grow,fs:parseFloat(cs.fontSize),priority}
 }).filter(Boolean);
 for(const {el,grow,fs} of info)if(grow>1.04||grow<1){
  sizes.set(el,el.style.fontSize);el.style.fontSize=(fs*grow).toFixed(2)+'px'
 }
 const positions=info.map(t=>({...t,r:t.el.getBoundingClientRect()})).sort((a,b)=>a.priority-b.priority);
 const used=[],moves=[];
 const graph=advanced&&svg.querySelector(':scope>rect')?.getBoundingClientRect();
 const pad=Math.max(2,Math.min(4,bounds.width/128));
 const gap=(a,b,c,d)=>Math.min(b,d)-Math.max(a,c);
 for(const {el,tick,val,fixed,r} of positions){
  const frame=advanced&&el.closest('[clip-path]')&&graph?.width?graph:bounds;
  const w=r.width,h=r.height,originX=r.left,originY=r.top;
  if(!w||!h||r.right<frame.left-1||r.bottom<frame.top-1||r.left>frame.right+1||r.top>frame.bottom+1)continue;
  let x=inside(originX,frame.left+pad,frame.right-w-pad),y=inside(originY,frame.top+pad,frame.bottom-h-pad);
  if(fixed||w>frame.width-pad*2){used.push(r);continue}
  const near=used.filter(t=>t.right>x-48&&t.left<x+w+48&&t.bottom>y-48&&t.top<y+h+48);
  const overlap=(a,b,t)=>gap(a,a+w,t.left,t.right)>.85&&gap(b,b+h,t.top,t.bottom)>Math.min(t.height,h)*.32;
  const hits=near.filter(t=>overlap(x,y,t));
  // Tick marks still represent their original values. Thin only their numbers.
  if(tick&&hits.length&&el.classList.contains('tick')&&el.textContent.trim()!=='O'){
   el.setAttribute('data-wc-thin','');continue
  }
  if(hits.length){
   const limit=Math.min(40,h*1.6+4);
   let best=Infinity,target;
   const consider=(a,b)=>{
    if(a<frame.left+pad-.1||a+w>frame.right-pad+.1||b<frame.top+pad-.1||b+h>frame.bottom-pad+.1)return;
    const dx=Math.abs(a-x),dy=Math.abs(b-y),cost=dx*(val?2:1.18)+dy;
    if(cost>=best||dx>limit||dy>limit||near.some(t=>overlap(a,b,t)))return;
    best=cost;target=[a,b]
   };
   for(const t of hits){
    consider(x,t.top-h+.6);consider(x,t.bottom-.6);consider(t.left-w-1,y);consider(t.right+1,y)
   }
   if(!target){
    for(let d=4;d<=limit;d+=4){
     consider(x,y-d);consider(x,y+d);consider(x-d,y);consider(x+d,y);
     for(const a of [x-d,x+d])for(const b of [y-d,y+d])consider(a,b)
    }
   }
   if(target)[x,y]=target
  }
  used.push({left:x,right:x+w,top:y,bottom:y+h,width:w,height:h});
  if(Math.abs(x-originX)>.16||Math.abs(y-originY)>.16)moves.push([el,x-originX,y-originY])
 }
 // Read all parent matrices up front to avoid a separate layout pass for each move.
 const matrices=moves.map(([el])=>el.parentElement.getScreenCTM?.());
 moves.forEach(([el,x,y],i)=>translate(el,x,y,matrices[i]))
}
function clarify(root,signal,selector='svg'){
 if(!root)return;
 let scheduled=0;
 const apply=()=>{
  if(!root.isConnected||signal?.aborted)return;
  for(const svg of root.querySelectorAll(selector)){
   if(svg.ownerSVGElement||svg.closest('button, .st-ink, .wk-plot'))continue;
   relief(svg);illuminate(svg);arrange(svg)
  }
 };
 const schedule=()=>{
  if(!scheduled)scheduled=requestAnimationFrame(()=>{scheduled=0;apply()})
 };
 const mo=new MutationObserver(entries=>{
  if(entries.some(r=>r.type==='characterData'||Array.from(r.addedNodes).some(n=>n.nodeName!=='defs')))schedule()
 });
 mo.observe(root,{subtree:true,childList:true,characterData:true});
 const ro=new ResizeObserver(schedule);ro.observe(root);
 document.fonts?.addEventListener('loadingdone',schedule,{signal});
 signal?.addEventListener('abort',()=>{cancelAnimationFrame(scheduled);mo.disconnect();ro.disconnect()},{once:true});
 apply()
}
export {clarify,arrange};
