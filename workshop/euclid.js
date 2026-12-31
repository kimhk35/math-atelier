/* Continuously draw the actual SVG geometry. No frames are stored. */
window.AtelierCompass=(()=>{
 'use strict';
 const $=(el,sel)=>el.querySelector(sel),all=(el,sel)=>Array.from(el.querySelectorAll(sel));
 const NS='http://www.w3.org/2000/svg',reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const clamp=x=>Math.min(1,Math.max(0,x)),ease=x=>(1-Math.cos(Math.PI*clamp(x)))/2;
 const attr=(el,obj)=>{for(const k in obj)el.setAttribute(k,obj[k])};
 const players=new Map();
 let frame=0,readingSpeed=1;
 const visible=new IntersectionObserver(list=>{
   for(const it of list){
     const lane=players.get(it.target);
     if(lane){lane.shown=it.isIntersecting;lane.last=0}
   }
   wake()
 });
 function clean(){
   for(const [el,lane] of players)if(!el.isConnected){
     visible.unobserve(el);players.delete(el);lane.close?.()
   }
 }
 new MutationObserver(clean).observe(document.body,{childList:true,subtree:true});
 function wake(){if(!frame&&!document.hidden&&players.size)frame=requestAnimationFrame(tick)}
 function tick(now){
   frame=0;
   if(document.hidden)return;
   const dialog=document.querySelector('#figure-dialog[open]');
   for(const [el,lane] of players){
     if(!lane.playing||!lane.shown||dialog&&!dialog.contains(el)){lane.last=0;continue}
     const dt=lane.last?Math.min(100,now-lane.last):0;
     lane.last=now;
     if(dt)lane.advance(dt);
     if(lane.playing)wake()
   }
 }
 document.addEventListener('visibilitychange',wake);
 document.addEventListener('close',wake,true);
 reduce.addEventListener('change',()=>{if(reduce.matches)for(const p of players.values())p.pause()});
 function clock(host,anchor,render,{duration=6000,loop=false,auto=true,title='도형 그리기',initial=0,mode='',onManual}={}){
   const bar=document.createElement('div');
   bar.className='ec-bar '+mode;
   bar.role='group';bar.setAttribute('aria-label',title);
   bar.innerHTML=`<button type="button" data-ec="play"></button>
     <input type="range" min="0" max="1000" step="1" aria-label="${title} 진행률">
     <button type="button" data-ec="replay" aria-label="처음부터 재생"><svg aria-hidden="true" viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="M4 4v6h6M4 10a8 8 0 1 1 1 7"/></svg></button>
     <button type="button" data-ec="speed"></button>`;
   anchor.after(bar);
   const btn=$(bar,'[data-ec=play]'),range=$(bar,'input'),speed=$(bar,'[data-ec=speed]');
   let progress=reduce.matches&&mode!=='ec-params'?1:initial,rate=mode==='ec-proof'?readingSpeed:1;
   const lane={
     playing:auto&&!reduce.matches,shown:false,last:0,
     advance(dt){
       let t=progress+dt*rate/duration;
       if(t>=1){if(loop)t%=1;else lane.pause()}
       paint(t)
     },
     play(){if(progress>=1)paint(0);lane.playing=true;lane.last=0;state();wake()},
     pause(){lane.playing=false;lane.last=0;state()},
     seek(t){paint(t)},
     get value(){return progress},
     get rate(){return rate}
   };
   function state(){
     const pause=lane.playing;
     btn.innerHTML=`<svg aria-hidden="true" width="15" height="15" viewBox="0 0 16 16" fill="currentColor"><path d="${pause?'M3 2h4v12H3zM10 2h4v12h-4z':'M3 1 15 8 3 15Z'}"/></svg>${pause?'멈춤':progress===1?'다시':'재생'}`;
     btn.setAttribute('aria-label',title+(pause?' 멈춤':progress===1?' 다시 재생':' 재생'));
     btn.setAttribute('aria-pressed',String(pause));
     speed.textContent=rate+'×';speed.setAttribute('aria-label','재생 속도 '+rate+'배')
   }
   function paint(t){
     progress=clamp(t);
     const v=Math.round(progress*1000);
     range.value=v;range.style.setProperty('--done',v/10+'%');
     range.setAttribute('aria-valuetext',Math.round(progress*100)+'%');
     render(progress);
     if(!lane.playing)state()
   }
   btn.onclick=()=>{onManual?.();if(lane.playing)lane.pause();else lane.play()};
   $(bar,'[data-ec=replay]').onclick=()=>{onManual?.();paint(0);lane.play()};
   speed.onclick=()=>{
     rate=rate===1?1.5:rate===1.5?2:rate===2?.5:1;
     if(mode==='ec-proof')readingSpeed=rate;
     state()
   };
   range.onpointerdown=()=>{onManual?.();lane.pause()};
   range.oninput=()=>{onManual?.();lane.pause();paint(+range.value/1000)};
   players.set(host,lane);visible.observe(host);
   state();paint(progress);return lane
 }
 function home(host){
   const exhibit=host.closest('.exhibit'),caption=$(exhibit,'#hero-caption'),tabs=all(exhibit,'[data-hero]');
   caption.setAttribute("aria-live","off");
   host.innerHTML=`<svg class="ec-desk" viewBox="0 0 520 312" role="img" aria-label="길이가 같은 선분과 두 원으로 정삼각형 ABC를 그리는 과정">
   <defs>
    <radialGradient id="ec-glow"><stop stop-color="#488774" stop-opacity=".62"/><stop offset="1" stop-color="#488774" stop-opacity="0"/></radialGradient>
    <linearGradient id="ec-fill" x1="0" x2=".4" y1="0" y2="1"><stop stop-color="#ffe7af" stop-opacity=".76"/><stop offset="1" stop-color="#eeab58" stop-opacity=".28"/></linearGradient>
    <radialGradient id="ec-bolt" cx=".28" cy=".21" r=".8"><stop stop-color="#fffdf5"/><stop offset=".38" stop-color="#ffe6aa"/><stop offset=".81" stop-color="#cc8744"/><stop offset="1" stop-color="#96552b"/></radialGradient>
    <pattern id="ec-grid" width="26" height="26" patternUnits="userSpaceOnUse"><path d="M0 26V0H26" stroke="#d8f6ec" opacity=".13" fill="none"/></pattern>
   </defs>
   <rect y="6" width="520" height="300" rx="15" fill="url(#ec-grid)"/>
   <ellipse cx="260" cy="152" rx="260" ry="154" fill="url(#ec-glow)"/>
   <g stroke-linejoin="round" stroke-linecap="round" fill="none">
    <path data-base stroke="#ffde98" stroke-width="4"/>
    <circle data-a stroke="#9df9dd" stroke-width="2.5" fill="#68edbc" fill-opacity=".055"/>
    <circle data-b stroke="#ffdb9b" stroke-width="2.5" fill="#ffdd97" fill-opacity=".05"/>
    <path data-face fill="url(#ec-fill)"/>
    <path data-edge stroke="#fff3cc" stroke-width="4"/>
    <path data-ticks stroke="#fff8e6" stroke-width="3"/>
    <g data-c><circle r="15" stroke="#fff4d0" opacity=".45"/><circle r="5.3" fill="#ffe997" stroke="#fff" stroke-width="2"/><text y="-17">C</text></g>
    <g data-pivot><circle r="5.5" fill="#aaffd9" stroke="#fff" stroke-width="2"/><text x="-15" y="29">A</text></g>
    <g data-end><circle r="15" stroke="#ffdf9e" stroke-width="1.7" stroke-dasharray="3 4"/><circle r="7" fill="#ffda94" stroke="#fff" stroke-width="2"/><text x="16" y="31">B</text></g>
    <g data-tool>
     <path data-span stroke="#fff7de" stroke-width="1.7" stroke-dasharray="4 6" opacity=".7"/>
     <use href="#ec-arms" x="2" y="5" stroke="#02251f" stroke-opacity=".45" stroke-width="10"/>
     <defs><path id="ec-arms"/></defs><use href="#ec-arms" stroke="#1d3e3c" stroke-width="10"/>
     <use href="#ec-arms" stroke="#e3b779" stroke-width="7"/>
     <use href="#ec-arms" x="-1" y="-1.5" stroke="#fff1d4" stroke-width="2.4"/>
     <g data-hinge><rect x="-4" y="-19" width="8" height="18" rx="3" fill="#ddb16e"/><circle r="10" fill="url(#ec-bolt)" stroke="#88572c" stroke-width="1.5"/><path d="M-3 -2L3 2" stroke="#8b613c" stroke-width="2"/></g>
    </g>
    <g data-pen><circle r="11" stroke="#fff5c6" stroke-width="1.6" fill="#ffb943" fill-opacity=".37"/><circle r="4" fill="white"/></g>
    <circle data-grip r="36" fill="transparent" pointer-events="all"/>
   </g></svg>`;
   const get=name=>$(host,'[data-'+name+']'),at=(n,x,y)=>attr(get(n),{transform:`translate(${x} ${y})`});
   const tabText=['두 점 A와 B를 선분으로 잇습니다.','A에 컴퍼스를 놓고 B를 지나는 원을 그립니다.','같은 간격으로 B에서 A를 지나는 원을 그립니다.','두 원이 만나는 위쪽 점을 C로 정합니다.','AC와 BC는 모두 AB와 길이가 같습니다.'];
   const controls=document.createElement('div');
   controls.className='ec-measure';
   controls.innerHTML=`<div><label for="ec-side">선분 AB</label><output for="ec-side"></output><span></span></div>
    <div><input id="ec-side" type="range" min="2" max="5.5" step=".1" value="5"><button type="button"></button></div>`;
   host.after(controls);
   const side=$(controls,'input'),flip=$(controls,'button'),handle=get('grip');
   const Y=156,C=260;
   let last=-1,A,B,R,H,dir=1;
   function resize(){
     const length=+side.value;
     R=length*24;A=C-R/2;B=C+R/2;H=Y-dir*Math.sqrt(3)*R/2;
     at('pivot',A,Y);at('end',B,Y);at('grip',B,Y);at('c',C,H);
     attr($(get('c'),'text'),{y:dir===1?-18:33});
     attr(get('face'),{d:`M${A} ${Y}L${C} ${H} ${B} ${Y}Z`});
     const m=(Y+H)/2;
     attr(get('ticks'),{d:`M${C} ${Y-7}v14M${(A+C)/2-6} ${m-3.5*dir}l12 ${7*dir}M${(B+C)/2-6} ${m+3.5*dir}l12 ${-7*dir}`});
     tabText[3]='두 원이 만나는 '+(dir===1?'위쪽':'아래쪽')+' 점을 C로 정합니다.';
     tabText[4]=`AB = AC = BC = ${length}입니다. 점 B를 좌우로 끌어 보세요.`;
     $(controls,'output').value=length;
     $(controls,'span').textContent='넓이 ≈ '+(length*length*Math.sqrt(3)/4).toFixed(3);
     flip.textContent=dir===1?'아래 교점으로':'위 교점으로';
     last=-1
   }
   resize();
   const draw=t=>{
     const phase=t<.115?0:t<.37?1:t<.625?2:t<.705?3:4;
     if(phase!==last){
       last=phase;caption.textContent=tabText[phase];
       tabs.forEach((b,i)=>{
         const on=i===[0,1,1,2,3][phase];b.classList.toggle('active',on);b.setAttribute('aria-pressed',String(on))
       })
     }
     const u=ease(t/.115),a=ease((t-.115)/.255),b=ease((t-.37)/.255),c=ease((t-.625)/.065);
     const v=ease((t-.705)/.092),w=ease((t-.797)/.092);
     attr(get('base'),{d:`M${A} ${Y}H${A+R*u}`});
     attr(get('end'),{opacity:clamp(u*6)});
     for(const [n,x,p,rot] of [['a',A,a,0],['b',B,b,180]]){
       attr(get(n),{cx:x,cy:Y,r:R,transform:`rotate(${rot} ${x} ${Y})`,'stroke-dasharray':`${2*Math.PI*R*p} 900`,opacity:clamp(p*9)*(1-.36*w),'fill-opacity':.07*p})
     }
     const ex=A+(C-A)*v,ey=Y+(H-Y)*v,fx=C+(B-C)*w,fy=H+(Y-H)*w;
     attr(get('edge'),{opacity:+(v>0),d:`M${A} ${Y} L${ex} ${ey}`+(w?` L${fx} ${fy}`:'')});
     attr(get('face'),{opacity:w});attr(get('ticks'),{opacity:ease((t-.889)/.045)});
     attr(get('c'),{opacity:c});
     const compass=phase===1||phase===2,px=phase===1?A:B,angle=phase===1?2*Math.PI*a:Math.PI+2*Math.PI*b;
     const x=px+R*Math.cos(angle),y=Y+R*Math.sin(angle),hx=(x+px)/2+5,hy=(y+Y)/2-41;
     const p=phase===1?a:b;
     attr(get('tool'),{opacity:compass?clamp(Math.min(p,1-p)*35):0});
     if(compass){
       attr(get('span'),{d:`M${px} ${Y}L${x} ${y}`});
       attr($(host,'#ec-arms'),{d:`M${px} ${Y}L${hx} ${hy} ${x} ${y}`});at('hinge',hx,hy)
     }
     const pos=phase===0?[A+R*u,Y]:compass?[x,y]:w===0?[ex,ey]:[fx,fy];
     at('pen',...pos);attr(get('pen'),{opacity:phase===3||w===1?0:1})
   };
   const p=clock(host,host,draw,{duration:11900,loop:true,title:'정삼각형 작도',mode:'ec-hero'});
   function adjust(){p.pause();resize();p.seek(1)}
   side.oninput=adjust;
   side.onpointerdown=()=>p.pause();
   flip.onclick=()=>{
     dir*=-1;resize();p.pause();
     if(reduce.matches)p.seek(1);
     else{p.seek(.625);p.play()}
   };
   let drag;
   const cursor=e=>new DOMPoint(e.clientX,e.clientY).matrixTransform(handle.ownerSVGElement.getScreenCTM().inverse()).x;
   handle.onpointerdown=e=>{
     if(drag||e.button!==0)return;
     handle.setPointerCapture(e.pointerId);
     drag={id:e.pointerId,x:cursor(e),start:+side.value};adjust()
   };
   handle.onpointermove=e=>{
     if(drag?.id!==e.pointerId)return;
     side.value=drag.start+(cursor(e)-drag.x)/12;adjust()
   };
   handle.onpointerup=handle.onpointercancel=handle.onlostpointercapture=e=>{if(drag?.id===e.pointerId)drag=null};
   tabs.forEach((b,i)=>b.onclick=()=>{p.seek([0,.115,.625,.705][i]);p.play()})
 }
 // Keep the nib in the same model coordinates as each geometric case.
 function proof(host,key){
   const svg=$(host,'svg');
   if(!svg||!host.matches('#figure,#figure-dialog .geom-mount,[data-surface]'))return;
   const board=host.hasAttribute('data-surface');
   if(board&&host.nextElementSibling?.classList.contains('ec-bar'))host.nextElementSibling.remove();
   const geometry=all(svg,'g>path,g>polygon,g>circle,g>line').filter(el=>el.getAttribute('stroke')&&el.getAttribute('stroke')!=='none'&&el.getTotalLength()>.01);
   if(!geometry.length)return;
   const accent=geometry.filter(s=>s.getAttribute('stroke')==='#A4482D'||s.getAttribute('fill')==='#A4482D');
   let path=accent.length?accent:geometry;
   if(key==='1.1'&&geometry.length>=5&&!accent.length){
     path=[geometry[0],geometry[3],geometry[4],geometry[1],geometry[2]]
   }
   let total=0;
   const parts=path.map(el=>{
     const length=el.getTotalLength(),g=el.parentNode;
     const k=g.transform.baseVal.numberOfItems>1?g.transform.baseVal.getItem(1).matrix.a:1;
     const cost=24+Math.pow(length*k,.84);
     total+=cost;
     return {el,g,k,length,cost,start:total-cost,last:-1}
   });
   const overlay=document.createElementNS(NS,'g');
   attr(overlay,{'aria-hidden':'true',class:'ec-ink','pointer-events':'none'});
   overlay.innerHTML='<path fill="none" stroke="#b46329" stroke-dasharray="6 5" opacity=".9"/><circle fill="#ffad50" stroke="white"/><circle fill="#ffb245" fill-opacity=".25" stroke="#c26a22"/><circle fill="#bf5320" stroke="white"/>';
   const [radius,center,halo,nib]=overlay.children;
   let ink,last;
   function paint(t){
     let active;
     for(const part of parts){
       const v=clamp((total*t-part.start)/part.cost);
       if(v!==part.last){
         part.last=v;
         part.el.classList.toggle('ec-pending',v<.999999)
       }
       if(!active&&v<.999999)active=part
     }
     if(!active){overlay.remove();last=null;return}
     const {el,g,k,length}=active;
     if(active!==last){
       last=active;
       ink?.remove();ink=el.cloneNode(false);ink.removeAttribute('class');
       attr(ink,{fill:'none',stroke:accent.length?'#b5441f':'#127669','stroke-width':3.5/k,'stroke-linecap':'round','stroke-dasharray':length+' '+(length+2)});
       overlay.prepend(ink);g.append(overlay)
     }
     const d=length*active.last,point=el.getPointAtLength(d);
     attr(ink,{'stroke-dashoffset':length-d});
     const ring=el.localName==='circle'&&el.r.baseVal.value*k>9;
     radius.style.display=center.style.display=ring?'':'none';
     if(ring){
       const x=el.cx.baseVal.value,y=el.cy.baseVal.value;
       attr(radius,{d:`M${x} ${y}L${point.x} ${point.y}`,'stroke-width':1.9/k,'stroke-dasharray':`${6/k} ${5/k}`});
       attr(center,{cx:x,cy:y,r:4/k,'stroke-width':1.8/k})
     }
     for(const [node,r] of [[halo,11],[nib,5.1]])attr(node,{cx:point.x,cy:point.y,r:r/k,'stroke-width':1.8/k})
   }
   const manual=()=>document.dispatchEvent(new Event('atelier:hold-proof'));
   const lane=clock(svg,board?host:host.lastElementChild,paint,{
     title:'도형 그리기',mode:'ec-proof',duration:Math.min(4450,2100+total*1.65),onManual:manual
   });
   window.AtelierPolyhedra?.(host,key,clock,lane);
   if(board)host.onpointerdown=()=>{lane.pause();lane.seek(1)}
 }
 function control(action){
   for(const [node,p] of players)if(node.matches('#figure svg,#figure-dialog svg')){
     if(action==='pause')p.pause();
     else p.play()
   }
 }
 function widget(board,spec){
   const wrap=board.closest('.labw-main');
   const input=$(wrap,spec.drag?`input[data-control="${spec.drag.x}"]`:'input[type=range][data-control]');
   if(!input)return;
   const side=document.createElement('div');
   side.className='ec-model';
   board.before(side);side.append(board);
   const min=+input.min,max=+input.max,span=max-min;
   if(span<=0)return;
   const rotation=spec.drag&&span>=359;
   // The model keeps its own rounding and unit constraints.
   let scripted=false;
   function original(){const f=clamp((+input.value-min)/span);return rotation?f:Math.acos(1-2*f)/(Math.PI*2)}
   function show(t){
     if(scripted)return;
     const v=input.value;
     input.value=min+span*(rotation?t:ease(t<.5?t*2:2-t*2));
     if(v!==input.value){
       scripted=true;
       try{input.dispatchEvent(new Event('input',{bubbles:true}))}finally{scripted=false}
     }
   }
   const label=spec.controls.find(c=>c.key===input.dataset.control).label;
   const p=clock(board,board,show,{initial:original(),duration:rotation?15000:11000,loop:true,auto:false,title:label+' 변화',mode:'ec-params'});
   const sync=()=>{if(scripted)return;scripted=true;p.pause();p.seek(original());scripted=false};
   input.oninput=sync;
   wrap.addEventListener('pointerdown',e=>{if(!e.target.closest('.ec-bar'))p.pause()},true);
   wrap.addEventListener('pointerup',e=>{if(board.contains(e.target))sync()});
   $(wrap,'.labw-reset')?.addEventListener('click',sync);
   wrap.addEventListener('input',e=>{if(!scripted&&e.target!==input&&!e.target.closest('.ec-bar'))p.pause()});
   const bar=board.nextElementSibling;
   const title=document.createElement('span');title.textContent=label;bar.before(title)
 }
 function stroke(g,kind){
   if(reduce.matches)return;
   const el=all(g,kind==='line'?'.cx-line':'.cx-circle').at(-1);
   if(!el)return;
   const length=el.getTotalLength();
   el.animate([{strokeDasharray:`0 ${length+2}`},{strokeDasharray:`${length} ${length+2}`}],{duration:kind==='line'?480:940,easing:'ease-in-out'})
 }
 return {home,proof,control,widget,stroke,get speed(){return readingSpeed}}
})();
