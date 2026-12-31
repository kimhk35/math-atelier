// Use the unit sphere vertices and true polygon faces shared with XIII.18.
window.AtelierPolyhedra=function(host,key,clock,trace){
 const n=+key.split('.')[1],models=window.AtelierShapes;
 if(!models||!/^13\.(13|14|15|16|17|18)$/.test(key)||host.id!=='figure')return;
 const {solids,camera}=models;
 const paper=Array.from(host.children),wrap=document.createElement('section');
 const toggle=document.createElement('div');toggle.className='ec-tabs';
 toggle.innerHTML='<button type="button" aria-pressed="true">증명 도형</button><button type="button" aria-pressed="false">입체로 회전</button>';
 const [plain,spatial]=toggle.children;
 const lab=document.createElement('section'),explore=document.createElement('button');
 explore.type='button';explore.textContent='단면과 전개도';explore.setAttribute('aria-pressed','false');
 toggle.append(explore);lab.hidden=true;
 let workshop;
 trace.close=()=>workshop?.destroy();
 host.prepend(toggle);host.append(wrap);
 host.append(lab);
 wrap.className='ec-space';wrap.hidden=true;
 wrap.innerHTML=`<div class="ec-meta"><b></b><span></span></div>
   <canvas width="1160" height="680" tabindex="0" role="img"></canvas>
   <div class="ec-readout"><span>외접구 반지름 1</span><b></b></div>
   <div class="ec-view"><button type="button" aria-pressed="true">외접구</button><button type="button" aria-pressed="false">숨은 모서리</button><button type="button">처음 시점</button></div>`;
 let which=n===18?0:n-13,solid=solids[which],pitch=22,angle=25,ball=true,xray=false,drag=null;
 const find=s=>wrap.querySelector(s),cv=find('canvas'),g=cv.getContext('2d');
 const [sphere,inside,reset]=find('.ec-view').children;
 const dot=(p,q)=>p.reduce((a,v,i)=>a+v*q[i],0);
 const TAU=2*Math.PI;
 const line=(points,color,width,dash=[],fill)=>{
   g.beginPath();
   for(let i=0;i<points.length;i++)g[i?'lineTo':'moveTo'](...points[i]);
   if(fill){g.closePath();g.fillStyle=fill;g.fill()}
   if(width){g.setLineDash(dash);g.strokeStyle=color;g.lineWidth=width;g.stroke()}
   g.setLineDash([])
 };
 function disk(x,y,r,color,scale=1){
   g.beginPath();g.ellipse(x,y,r,r*scale,0,0,TAU);g.fillStyle=color;g.fill()
 }
 function paint(value){
   angle=360*value-180;
   const {eye,point}=camera(angle,pitch,[290,164],141);
   const pts=solid.vertices.map(point),{faces,edges}=solid;
   const visible=faces.map(face=>dot(face.normal,eye)>.00001);
   const front=e=>e.faceIds.some(i=>visible[i]);
   g.setTransform(2,0,0,2,0,0);g.lineCap=g.lineJoin='round';
   g.clearRect(0,0,580,340);
   const bg=g.createRadialGradient(229,62,24,320,249,380);
   bg.addColorStop(0,'#275c59');bg.addColorStop(1,'#082b31');g.fillStyle=bg;g.fillRect(0,0,580,340);
   for(let x=12;x<580;x+=20)for(let y=10;y<340;y+=20)disk(x,y,.92,'#cffcf729');
   g.save();g.translate(290,312);g.scale(1,.11);
   const floor=g.createRadialGradient(0,0,4,0,0,150);floor.addColorStop(0,'#001517a6');floor.addColorStop(1,'#00151b00');disk(0,0,150,floor);g.restore();
   if(ball){
     const air=g.createRadialGradient(258,112,18,290,164,144);
     air.addColorStop(0,'#b4ffee19');air.addColorStop(.86,'#5be4f01a');air.addColorStop(1,'#a7ffff70');
     disk(290,164,141,air);g.lineWidth=1.5;g.strokeStyle='#aefdedb3';g.stroke();
     for(const lat of [-.5,0,.5]){
       const r=Math.sqrt(1-lat*lat);
       line(Array.from({length:121},(_,i)=>point([r*Math.sin(TAU*i/120),r*Math.cos(TAU*i/120),lat])),'#c7f6e766',1.2,[5,6])
     }
   }
   const lit=camera(angle-47,Math.min(88,pitch+34),[0,0],1).eye;
   for(const [i,face] of faces.entries()){
     if(!visible[i])continue;
     const q=face.indices.map(j=>pts[j]),f=clampLight(dot(face.normal,lit)),z=dot(face.normal,eye);
     const light=24+f*36+z*6;
     const material=g.createLinearGradient(183,30,360,260),a=xray?.49:.96;
     material.addColorStop(0,`hsla(${167+16*z},65%,${light+14}%,${a})`);
     material.addColorStop(1,`hsla(${174+21*z},72%,${light-8}%,${a})`);
     line(q,'#dcfff5',1.4,[],material)
   }
   for(const e of edges){
    if(!front(e)){if(xray)line([pts[e.i],pts[e.j]],'#c7e8ffe0',1.45,[4,6]);continue}
    line([pts[e.i],pts[e.j]],'#082c384d',4);
    line([pts[e.i],pts[e.j]],'#c8fff3',2)
   }
   const edge=edges[solid.marked];
   if(front(edge)||xray)line([pts[edge.i],pts[edge.j]],'#ffcc67',5.7,front(edge)?[]:[6,7]);
   const seen=new Set(edges.filter(front).flatMap(e=>[e.i,e.j]));
   for(const i of seen){
     const [x,y]=pts[i];
     disk(x,y,4.7,'#0a4249');disk(x,y,3.3,edge.i===i||edge.j===i?'#ffd984':'#f8ffff')
   }
   if(ball){
     g.beginPath();g.arc(290,164,138,3.56,4.38);g.strokeStyle='#e6fffa94';g.lineWidth=3;g.stroke()
   }
 }
 function clampLight(v){return Math.max(0,Math.min(1,v))}
 function labels(){
   find('.ec-meta b').textContent=solid.name;
   find('.ec-meta span').textContent=`꼭짓점 ${solid.vertices.length} / 모서리 ${solid.edges.length} / 면 ${solid.faces.length}`;
   find('.ec-readout b').textContent='모서리 길이 ≈ '+solid.exactLength.toFixed(4);
   cv.setAttribute('aria-label',solid.name+' 회전 모형. 손가락으로 끌거나 방향키를 누르세요.')
 }
 labels();
 const start=205/360;
 const player=clock(cv,cv,paint,{initial:start,duration:19600,loop:true,auto:false,title:'입체 회전',mode:'ec-turn'});
 if(n===18){
   const pick=document.createElement('select');pick.setAttribute('aria-label','같은 구에 내접하는 정다면체');
   solids.forEach((m,i)=>pick.add(new Option(m.name,String(i))));
   find('.ec-meta b').replaceChildren(pick);
   pick.onchange=()=>{
     solid=solids[+pick.value];labels();find('.ec-meta b').replaceChildren(pick);player.seek(player.value);pick.focus({preventScroll:true})
   }
 }
 function view(on){
   lab.hidden=true;workshop?.stop();explore.setAttribute('aria-pressed','false');
   document.dispatchEvent(new Event('atelier:hold-proof'));
   for(const el of paper)el.classList.toggle('ec-shelved',on);
   plain.setAttribute('aria-pressed',String(!on));spatial.setAttribute('aria-pressed',String(on));wrap.hidden=!on;
   if(on){trace.pause();if(!matchMedia('(prefers-reduced-motion:reduce)').matches)player.play()}
   else {player.pause();if(trace.value<1)trace.play()}
 }
 plain.onclick=()=>view(false);spatial.onclick=()=>view(true);
 explore.onclick=()=>{
   if(!window.mountAtelierSolids){location.href='/#/solids';return}
   document.dispatchEvent(new Event('atelier:hold-proof'));
   trace.pause();player.pause();
   plain.setAttribute('aria-pressed','false');spatial.setAttribute('aria-pressed','false');explore.setAttribute('aria-pressed','true');
   for(const el of paper)el.classList.add('ec-shelved');
   wrap.hidden=true;lab.hidden=false;
   const index=solids.indexOf(solid);
   if(!workshop||lab.dataset.choice!==String(index)){
    workshop?.destroy();lab.dataset.choice=index;
    workshop=window.mountAtelierSolids(lab,{view:'reader',choice:index})
   }
 };
 sphere.onclick=()=>{ball=!ball;sphere.setAttribute('aria-pressed',String(ball));player.seek(player.value)};
 inside.onclick=()=>{xray=!xray;inside.setAttribute('aria-pressed',String(xray));player.seek(player.value)};
 reset.onclick=()=>{player.pause();pitch=22;player.seek(start)};
 function orient(x,y){player.pause();pitch=Math.max(-89,Math.min(89,y));player.seek((((x+180)%360)+360)%360/360)}
 cv.onpointerdown=e=>{
   if(drag)return;
   player.pause();drag={id:e.pointerId,x:e.clientX,y:e.clientY,angle,pitch};cv.setPointerCapture(e.pointerId)
 };
 cv.onpointermove=e=>{if(drag&&drag.id===e.pointerId)orient(drag.angle+(e.clientX-drag.x)*.68,drag.pitch-(e.clientY-drag.y)*.52)};
 cv.onpointercancel=cv.onpointerup=cv.onlostpointercapture=e=>{if(e.pointerId===drag?.id)drag=null};
 cv.onkeydown=e=>{
   if(!e.key.startsWith('Arrow'))return;e.preventDefault();
   orient(angle+({ArrowRight:8,ArrowLeft:-8}[e.key]||0),pitch+({ArrowUp:6,ArrowDown:-6}[e.key]||0))
 }
};
