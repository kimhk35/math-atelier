import {sphereScene} from './sections.js';
import {defaults,render} from '../lab-chunks/hs-core.js';
import {questions} from './questions.js';
// A reference stays within its lesson. Never copy editable controls or a student's notes.
let copyNumber=0;
const el=(tag,cls,text)=>{
 const node=document.createElement(tag);node.className=cls;if(text!==undefined)node.textContent=text;return node;
};
const button=(cls,label,fn)=>{
 const node=el('button',cls,label);node.type='button';node.addEventListener('click',fn);return node;
};
function graphCopy(source){
 if(source.tagName.toLowerCase()==='canvas'){
  const img=el('img','ln-still');img.alt='';
  img.src=source.toDataURL('image/png');
  return img;
 }
 const svg=source.cloneNode(true),prefix='ln'+(++copyNumber)+'-';
 // Keep fragment references local so a redraw in the original does not affect a frozen graph.
 const ids=new Map();
 for(const e of [svg,...svg.querySelectorAll('[id]')])if(e.id){ids.set(e.id,prefix+e.id);e.id=prefix+e.id}
 for(const n of [svg,...svg.querySelectorAll('*')]){
  for(const a of Array.from(n.attributes)){
   if(/^on|^tabindex$|^aria-(?:controls|labelledby|describedby)$|^data-/.test(a.name)){n.removeAttribute(a.name);continue}
   if(a.value.includes('#')){
    const val=a.value.replace(/url\(['"]?#([^'")]+)['"]?\)/g,(match,id)=>ids.has(id)?`url(#${ids.get(id)})`:match);
    a.value=a.localName==='href'&&ids.has(val.slice(1))?'#'+ids.get(val.slice(1)):val;
   }
  }
 }
 svg.querySelectorAll('.pl-hint').forEach(node=>node.remove());
 svg.setAttribute('aria-hidden','true');
 svg.classList.add('ln-still');
 return svg;
}
function readText(node,skip){
 if(!node)return '';
 const copy=node.cloneNode(true);
 if(skip)copy.querySelectorAll(skip).forEach(n=>n.remove());
 copy.querySelectorAll('[role=img][aria-label]').forEach(n=>n.replaceWith(n.getAttribute('aria-label')));
 return copy.textContent.replace(/\s+/g,' ').trim();
}
function readRows(ctx,ko){
 const rows=[],keys=new Map();
 const add=(group,label,value)=>{
  if(!value||!label)return;
  const key=group+label,count=keys.get(key)||0;
  rows.push({id:key+':'+count,group,label,value});keys.set(key,count+1);
 };
 for(const cell of ctx.metrics.children){
  add(0,readText(cell.querySelector('small')),readText(cell.querySelector('strong')));
 }
 for(const line of ctx.controls.querySelectorAll('.lab-control,.lab-check')){
  const check=line.querySelector('input[type=checkbox]');
  const value=check?(check.checked?(ko?'켬':'On'):(ko?'끔':'Off')):readText(line.querySelector('output,option:checked,button[aria-pressed=true]'));
  add(1,readText(line.querySelector(':scope > span')||line,'output,select,input,.hs-seg'),value);
 }
 return rows;
}
function rowsFor(before,after){
 const left=new Map(before.map(r=>[r.id,r])),right=new Map(after.map(r=>[r.id,r]));
 return [...before,...after.filter(r=>!left.has(r.id))].map(r=>{
  const a=left.get(r.id)?.value,b=right.get(r.id)?.value;
  return {...r,a:a??'—',b:b??'—',changed:a!==b};
 });
}
function change(a,b){
 const n=v=>v?.replace(/−/g,'-').match(/^([+-]?(?:\d+\.?\d*|\.\d+))(%|°|cm|mm|m|cm²|m²|cm³|m³)?$/);
 const l=n(a),r=n(b);
 if(!l||!r||l[2]!==r[2])return '';
 const d=Number((+r[1]- +l[1]).toPrecision(10));
 return d&&Number.isFinite(d)?(d>0?'+':'−')+Math.abs(d)+(r[2]==='%'?'%p':r[2]||''):'';
}
function tripod(y,p){
 const yaw=y*Math.PI/180,pitch=p*Math.PI/180,a=Math.cos(yaw),b=Math.sin(yaw),c=Math.cos(pitch),d=Math.sin(pitch);
 const axes=[[-b,a*d,a*c,'x','#e98758'],[a,b*d,b*c,'y','#3ab6a2'],[0,-c,d,'z','#679be8']];
 const body=axes.sort((i,j)=>i[2]-j[2]).map(([x,y,z,k,t])=>{
  if(Math.hypot(x,y)<.17)return `<circle r="4.2" fill="${t}" stroke="var(--at-surface)" stroke-width="1.5"/>`;
  return `<path d="M0 0L${x*16} ${y*16}" stroke="${t}" stroke-width="2.8" stroke-linecap="round"/><text x="${x*24}" y="${y*24+4}" fill="currentColor" text-anchor="middle" font-weight="700" font-size="13">${k}</text>`;
 }).join('');
 return `<svg aria-hidden="true" viewBox="-33 -33 66 66" width="48" height="48"><circle r="32" fill="var(--at-surface)" stroke="var(--at-line)"/>${body}</svg>`;
}
function addViews(ctx,inst,toolbar,ko){
 if(!inst?.setView)return ()=>{};
 const t=(k,e)=>ko?k:e;
 const bar=el('div','ln-camera'),status=el('span','ln-bearing'),gizmo=el('span','ln-gizmo');
 bar.setAttribute('role','group');bar.setAttribute('aria-label',t('공간 시점','Viewing angle'));
 let turning=false,visible=true,frame=0,prev=0;
 const look=[
  [t('정면','Front'),0,0],[t('옆면','Side'),90,0],[t('위에서','Top'),0,90],[t('처음 시점','Original'),null,null]
 ];
 const preset=look.map(([title,yaw,pitch])=>button('ln-view',title,()=>{stop();inst.setView(yaw,pitch);sync()}));
 const play=button('ln-spin',t('자동 회전','Rotate'),()=>turning?stop():start());
 const norm=x=>(Math.round(x)%360+360)%360;
 function sync(){
  const { _yaw:y,_pitch:p }=inst.state;
  bar.hidden=!ctx.stage.classList.contains('hs-stage-3d');
  if(bar.hidden){stop();return}
  const text=t('방향 ','Yaw ')+norm(y)+'°  '+t('고도 ','Pitch ')+Math.round(p)+'°';
  if(status.textContent!==text){status.textContent=text;gizmo.innerHTML=tripod(y,p)}
  for(let i=0;i<3;i++)preset[i].setAttribute('aria-pressed',String(look[i][1]===norm(y)&&look[i][2]===Math.round(p)));
 }
 function tick(now){
  if(!turning||ctx.signal.aborted)return;
  if(!document.hidden&&visible&&!bar.hidden){
   if(now-prev>=48){
    const dt=prev?Math.min(100,now-prev):50;prev=now;
    inst.setView((inst.state._yaw+dt*.021)%360,inst.state._pitch);
   }
  }else prev=0;
  frame=requestAnimationFrame(tick);
 }
 function start(){
  if(turnedOff())return;
  if(Math.abs(inst.state._pitch)>=89)inst.setView(inst.state._yaw,30);
  turning=true;prev=0;play.setAttribute('aria-pressed','true');
  play.textContent=t('회전 정지','Stop');frame=requestAnimationFrame(tick);
 }
 function turnedOff(){return ctx.signal.aborted||bar.hidden}
 function stop(){
  if(!turning)return;
  turning=false;cancelAnimationFrame(frame);
  play.textContent=t('자동 회전','Rotate');play.setAttribute('aria-pressed','false');
 }
 play.setAttribute('aria-pressed','false');bar.append(...preset,play,status,gizmo);toolbar.append(bar);
 const viewChanges=new MutationObserver(sync);
 viewChanges.observe(ctx.stage,{attributes:true,attributeFilter:['class'],childList:true});
 const observer=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting});
 observer.observe(ctx.stage);sync();
 ctx.stage.addEventListener('pointerdown',stop,{signal:ctx.signal});
 document.addEventListener('visibilitychange',()=>{prev=0},{signal:ctx.signal});
 ctx.signal.addEventListener('abort',()=>{stop();observer.disconnect();viewChanges.disconnect()},{once:true});
 return stop;
}
function attachLens(lab,ctx,inst,ko,localize=String,launch=false){
 const panel=ctx.stage.closest('.st-panel'),toolbar=panel?.querySelector('.st-toolbar');
 const row=toolbar?.querySelector('.st-toolrow');
 if(!row||!ctx.metrics||!ctx.controls||ctx.signal.aborted||toolbar.querySelector('.ln-pin'))return;
 const getGraph=()=>ctx.stage.querySelector(':scope > svg,:scope > canvas')||ctx.stage.querySelector('svg.hs-svg,canvas,table.stem-table');
 if(!getGraph())return;
 const t=(k,e)=>ko?k:e,stop=addViews(ctx,inst,toolbar,ko);
 toolbar.classList.add('ln-tools');
 let ref=null,dialog=null,raf=0,lastUpdate=0;
 const pin=button('ln-pin',t('기준 고정','Pin view'),()=>ref?release():capture());
 pin.setAttribute('aria-pressed','false');pin.title=t('지금 그림을 고정한 뒤 다른 조건과 비교','Pin the diagram to compare after a change');
 row.append(pin);
 if(questions[lab.id]&&inst?.example){
  const demo=button('ln-example',t('비교 문제','Try a pair'),()=>open(questions[lab.id]));
  demo.setAttribute('aria-haspopup','dialog');
  row.append(demo);
 }

 const shelf=el('div','ln-shelf'),tile=el('div','ln-tile'),info=el('div','ln-info'),memo=el('strong','ln-memo');
 const compare=button('ln-inspect',t('두 장면 비교','Compare'),open);
 const repin=button('ln-repin',t('기준 바꾸기','Replace A'),capture);
 const group=el('div','ln-group');group.append(compare,repin);
 tile.inert=true;tile.setAttribute('aria-hidden','true');
 info.append(el('span','',t('A  기준 그림','A  Pinned view')),memo);shelf.append(tile,info,group);shelf.hidden=true;
 toolbar.after(shelf);
 function refresh(){
  raf=0;lastUpdate=performance.now();
  if(!ref||ctx.signal.aborted)return;
  const changed=rowsFor(ref.rows,readRows(ctx,ko)).filter(r=>r.changed);
  const current=changed.find(r=>r.group===1)||changed[0];
  const next=current?`${current.label}   ${current.a} → ${current.b}`:t('값이나 시점을 바꿔 보세요.','Change a value or the viewing angle.');
  if(memo.textContent!==next)memo.textContent=next;
 }
 const queue=()=>{
  if(!ref||raf)return;
  raf=requestAnimationFrame(function update(now){
   if(now-lastUpdate<110){raf=requestAnimationFrame(update);return}
   refresh();
  });
 };
 const updates=new MutationObserver(queue);
 function snapshot(){
  try{
   const graph=getGraph();if(!graph)throw Error();
   return {graph:graphCopy(graph),rows:readRows(ctx,ko)};
  }catch{
   ctx.notice?.(t('그림을 다 그린 뒤 다시 눌러 주세요.','Please try again after the diagram loads.'));
   return null;
  }
 }
 function capture(){
  stop();
  const current=snapshot();if(!current)return;
  ref=current;
  pin.textContent=t('고정 해제','Unpin');pin.setAttribute('aria-pressed','true');
  tile.replaceChildren(ref.graph);shelf.hidden=false;
  updates.observe(ctx.metrics,{childList:true,subtree:true,characterData:true});
  updates.observe(ctx.controls,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['aria-pressed']});
  refresh();
 }
 function release(){
  ref=null;
  updates.disconnect();cancelAnimationFrame(raf);raf=0;
  tile.replaceChildren();shelf.hidden=true;
  pin.textContent=t('기준 고정','Pin view');pin.setAttribute('aria-pressed','false');
 }
 ctx.controls.addEventListener('input',queue,{signal:ctx.signal});
  function sample(preset){
  const {graph,data,params}=inst.example(preset),box=el('div','');
  box.innerHTML=graph;
  if(!ko)box.querySelectorAll("text").forEach(o=>{if(/[가-힣]/.test(o.textContent))o.textContent=localize(o.textContent)});
  const asRows=(list,group)=>list.map(([label,val],index)=>{
   const value=typeof val==='boolean'?(val?t('켬','On'):t('끔','Off')):String(val);
   return {id:group+':'+index+label,label:ko?label:localize(label),group,value:ko?value:localize(value)};
  });
  return {graph:graphCopy(box.querySelector('svg')),rows:[...asRows(params,1),...asRows(data,0)]};
 }
 function open(task){
  if(!Array.isArray(task))task=null;
  if(!(task||ref)||dialog)return;
  stop();
  const first=task?sample(task[0]):ref,now=task?sample(task[1]):snapshot();if(!now)return;
  const modal=dialog=el('dialog','ln-dialog');
  const title=el('h2','',task?t('비교 문제','Compare and explain'):t('두 장면 비교','Compare two views'));title.id='ln-title';modal.setAttribute('aria-labelledby',title.id);
  const head=el('header','ln-head'),close=button('ln-close',t('닫기','Close'),()=>modal.close());
  const toggle=button('ln-toggle',t('겹쳐 보기','Wipe view'),()=>{
   const active=pair.classList.toggle('ln-wipe');range.hidden=!active;
   toggle.setAttribute('aria-pressed',String(active));toggle.textContent=active?t('나란히 보기','Side by side'):t('겹쳐 보기','Wipe view');
  });
  toggle.setAttribute('aria-pressed','false');
  head.append(title,toggle,close);
  const pair=el('div','ln-pair');
  for(const [label,img] of [[task?t('그림 A','View A'):t('A  기준','A  Pinned'),graphCopy(first.graph)],[task?t('그림 B','View B'):t('B  현재','B  Current'),now.graph]]){
   const frame=el('div','ln-image');frame.inert=true;frame.append(img);
   const fig=el('figure','ln-figure');fig.append(el('figcaption','',label),frame);pair.append(fig);
  }
  const range=el('label','ln-range'),slider=el('input','');
  slider.type='range';slider.min='0';slider.max='100';slider.value='50';slider.setAttribute('aria-label',t('두 그림의 경계 위치','Divider position'));
  slider.oninput=()=>pair.style.setProperty('--split',slider.value+'%');
  range.append(el('span','','A'),slider,el('span','','B'));range.hidden=true;
  const notes={
   'geo-sphere-section':t('높이의 부호만 바꾸면 어떤 길이와 넓이가 그대로인가요?','Which lengths and areas stay the same if only the sign of the height changes?'),
   'geo-conic-section':t('기울기를 그대로 두고 평면을 꼭짓점까지 옮기면 어떤 단면이 되나요?','Keep the tilt fixed. What happens at the apex?'),
   'geo-conic-sections':t('두 각이 같은 경우에 높이가 0이면 어떻게 달라지나요?','With equal angles what changes at zero height?')
  };
  if(task){
   const challenge=el('p','ln-challenge',task[ko?2:4]);
   challenge.id='ln-question';modal.setAttribute('aria-describedby',challenge.id);
   const reason=el('details','ln-solution');
   reason.append(el('summary','',t('풀이 보기','Show reasoning')),el('p','',task[ko?3:5]));
   modal.append(head,challenge,pair,range,reason);
  }
  else modal.append(head,pair,range,el('p','ln-prompt',notes[lab.id]||t('무엇을 바꿨나요? 그대로 남은 값이나 모양도 찾아보세요.','What changed? Look for a value or a shape that stayed the same.')));
  const rows=rowsFor(first.rows,now.rows);
  for(const group of [1,0]){
   const list=rows.filter(r=>r.group===group);if(!list.length)continue;
   const table=el('table','ln-table'),tr=table.createTHead().insertRow();
   for(const label of [group?t('조절 조건','Settings'):t('관찰값','Readings'),task?'A':t('A 기준','A Pinned'),task?'B':t('B 현재','B Current'),t('변화량','B − A')])tr.append(el('th','',label));
   const body=table.createTBody();
   for(const r of list){
    const line=body.insertRow();if(r.changed)line.className='ln-changed';
    line.append(el('th','',r.label),el('td','',r.a),el('td','',r.b),el('td','',r.changed?change(r.a,r.b)||t('변경','Changed'):t('같음','Same')));
   }
   modal.append(table);
  }
  modal.addEventListener('close',()=>{modal.remove();if(dialog===modal)dialog=null},{once:true});
  modal.addEventListener('click',e=>{
   if(e.target!==modal)return;
   const box=modal.getBoundingClientRect();
   if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)modal.close();
  });
  document.body.append(modal);modal.showModal();
  if(task&&launch){
   modal.addEventListener('close',()=>{
    if(ctx.signal.aborted)return;
    if(location.hash==='#/lab/'+lab.id+'?compare=1')history.replaceState(history.state,'','#/lab/'+lab.id);
    launch=false;
   },{once:true});
  }
 }
 if(launch&&questions[lab.id]&&inst?.example)open(questions[lab.id]);
 ctx.signal.addEventListener('abort',()=>{dialog?.close();dialog?.remove();release()},{once:true});
}

const groups=[
 ['단면','Sections','geo-sphere-section geo-conic-section geo-tetra-section geo-conic-sections geo-cylinder-cut m1-sphere-volume geo-sphere-eq'],
 ['입체도형','Solids','m1-polyhedra m1-cube-nets revolution geo-hyperboloid lab-mobius job-orthographic cube-rotations'],
 ['공간좌표','Coordinates','geo-bisector-plane geo-space-coord geo-shortest-surface geo-space-point geo-lidar geo-sphere-diameter geo-skew-distance geo-point-plane'],
 ['벡터와 각','Vectors and angles','geo-space-lines geo-three-perp geo-projection geo-dihedral geo-octa-relations geo-space-dot geo-space-line geo-plane-eq geo-plane-angle'],
 ['부피와 경우의 수','Volume and counting','alg-square-sum m1-prism-volume pst-binomial-cube pst-binomial-lab job-pool-fill calc-volume-slice calc2-disk-volume cm1-cube-diff puz-pyraminx']
];
function comparisonPage(root,HS,ko,query,signal){
 const t=(k,e)=>ko?k:e;
 const items=groups.flatMap((g,i)=>g[2].split(' ').map(id=>({id,group:i+1,label:g[ko?0:1]})));
 const all=[t('전체','All'),...groups.map(g=>g[ko?0:1])];
 let active=Number(query.get('group'))||0;
 if(!all[active])active=0;
 const section=el('section','ln-library');section.translate=false;
 const heading=el('div','ln-intro'),text=el('div','ln-intro-copy');
 const home=el('a','ln-home',t('← 처음으로','← Home'));home.href='#/dashboard';
 text.append(home,el('h1','',t('두 그림으로 푸는 수학','Maths in pairs')),el('p','',t('문제를 고르면 그림 두 장이 열립니다. 무엇이 달라졌는지 예상한 다음 겹쳐 보고 풀이를 확인하세요.','Choose a question. Predict what changes between the two views. Move the divider to check and uncover the reasoning.')));
 const preview=el('div','ln-preview');
 preview.innerHTML=`<svg viewBox="0 0 560 310" aria-hidden="true">${sphereScene(.6,'pairHeader',ko,-.55,.43,true)}</svg>`;
 heading.append(text,preview);
 const filters=el('div','ln-filters'),search=el('input','ln-search'),status=el('div','ln-count'),grid=el('div','ln-grid');
 search.type='search';search.placeholder=t('개념이나 문제로 찾기','Find a topic or question');search.setAttribute('aria-label',search.placeholder);search.value=query.get('q')||'';
 filters.setAttribute('role','group');filters.setAttribute('aria-label',t('주제','Topic'));
 status.setAttribute('role','status');
 const buttons=all.map((label,i)=>button('ln-tab',label,()=>{active=i;show(true)}));
 filters.append(...buttons,search);section.append(heading,filters,status,grid);root.replaceChildren(section);
 const cards=new Map();
 const draw=async entry=>{
  const id=entry.dataset.lesson;
  try{
   await HS.ensure([id]);if(signal.aborted||!entry.isConnected)return;
   const spec=HS.specOf(id);
   const holder=entry.querySelector('.ln-illustration');
   for(const preset of questions[id].slice(0,2)){
    const s=Object.assign(defaults(spec),preset);spec.derive?.(s);
    const tmp=el('div','');tmp.innerHTML=render(spec,s,true).svg('');
    const scene=graphCopy(tmp.firstElementChild);
    scene.querySelectorAll('text').forEach(n=>n.remove());
    holder.append(scene);
   }
  }catch{entry.querySelector('.ln-illustration').hidden=true}
 };
 const io=new IntersectionObserver(entries=>{
  for(const x of entries)if(x.isIntersecting){io.unobserve(x.target);void draw(x.target)}
 },{rootMargin:'150px'});
 signal.addEventListener('abort',()=>io.disconnect(),{once:true});
 for(const [i,item] of items.entries()){
  const {id,label}=item,spec=HS.LABS.find(l=>l.id===id);
  const prompt=questions[id][ko?2:4],name=ko?spec.title:spec.en?.title||HS.loc(spec).title;
  const card=el('a','ln-card');card.href='#/lab/'+id+'?compare=1';card.dataset.lesson=id;
  const picture=el('div','ln-illustration');picture.setAttribute('aria-hidden','true');
  const details=el('div','ln-details');
  const index=el('span','ln-index',String(i+1).padStart(2,'0')+'   '+label);
  details.append(index,el('h2','',prompt),el('span','ln-source',name+' ↗'));
  card.append(picture,details);grid.append(card);io.observe(card);
  cards.set(card,{group:item.group,keywords:[name,prompt,label,...(ko?spec.tags||[]:[])].join('').toLowerCase().replace(/\s/g,'')});
 }
 function show(update){
  buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(active===i)));
  const term=search.value.trim().toLowerCase().replace(/\s/g,'');
  let count=0;
  for(const [card,{group,keywords}] of cards){
   card.hidden=!!((active&&group!==active)||!keywords.includes(term));
   if(!card.hidden)count++;
  }
  status.textContent=count?t('비교 문제 '+count+'개',count+' / '+items.length):t('다른 검색어나 주제를 선택해 보세요.','Try a different topic or search term.');
  if(update){
   const q=new URLSearchParams();
   if(active)q.set('group',active);if(search.value.trim())q.set('q',search.value.trim());
   history.replaceState(history.state,'','#/compare'+(q.size?'?'+q:''));
  }
 }
 search.oninput=()=>show(true);show(false);
}

export {attachLens,comparisonPage};


