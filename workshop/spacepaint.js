import {dot,plus,minus,unit,cross,mean,axis,times,extent,TAU,fold} from './spacegeom.js';
// All main and inset projections share the same unit sphere coordinates.
function drawSpace(cv,s){
 const g=cv.getContext('2d'),w=cv.clientWidth,h=cv.clientHeight,ratio=Math.min(3,Math.max(1.5,devicePixelRatio||1));
 if(!w||!h)return;
 const px=Math.round(w*ratio),py=Math.round(h*ratio);
 if(cv.width!==px||cv.height!==py){cv.width=px;cv.height=py}
 g.setTransform(px/w,0,0,py/h,0,0);
 g.lineJoin='round';g.lineCap='round';g.textAlign='center';g.textBaseline='middle';
 const small=w<530,scale=Math.max(.9,Math.min(1.4,w/510));
 const {solid,cut,net,open,n,d,ko}=s,flat=s.mode==='net',metal='#ffb456';
 const boundary=w*(small?.672:.697),cx=boundary/2,cy=h*.49,rx=(w+boundary)/2,ry=h*.5;
 const inset=Math.min((w-boundary)*.39,h*.29);
 const text=(x,y,v,size=13,color='#cae6fa',bold=600)=>{
  g.font=`${bold} ${size}px Pretendard, "Noto Sans KR", system-ui, sans-serif`;
  g.fillStyle=color;g.fillText(v,x,y)
 };
 const line=(pts,color,width=1,fill=null,dash=[],close=!!fill)=>{
  if(!pts.length)return;
  g.beginPath();
  pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));
  if(close)g.closePath();
  if(fill){g.fillStyle=fill;g.fill()}
  if(width){g.setLineDash(dash);g.strokeStyle=color;g.lineWidth=width;g.stroke();g.setLineDash([])}
 };
 const disk=(x,y,r,c,k=1)=>{
  g.fillStyle=c;g.beginPath();g.ellipse(x,y,r,k*r,0,0,TAU);g.fill()
 };
 function bead(p,r,color){
  const [x,y]=p;
  const gloss=g.createRadialGradient(x-.32*r,y-.46*r,0,x,y,1.08*r);
  gloss.addColorStop(0,'#fff');gloss.addColorStop(.43,color);gloss.addColorStop(1,'#163451');
  disk(x,y,r+.7,'#06172a80');disk(x,y,r,gloss)
 }
 const bg=g.createRadialGradient(cx*.83,cy*.7,16,cx,cy,w*.8);
 bg.addColorStop(0,'#1d4b68');bg.addColorStop(.58,'#0b2242');bg.addColorStop(1,'#06152e');
 g.fillStyle=bg;g.fillRect(0,0,w,h);
 const pitch=Math.max(-.49*Math.PI,Math.min(.5*Math.PI,s.pitch+(flat?open*open*(Math.PI/2-.54):0)));
 const yaw=s.yaw+(flat?net.spin-.53*open:0);
 const u=[Math.cos(yaw),-Math.sin(yaw),0],eye=[Math.sin(yaw)*Math.cos(pitch),Math.cos(yaw)*Math.cos(pitch),Math.sin(pitch)];
 const v=cross(u,eye);
 const projected=p=>[dot(p,u),-dot(p,v),dot(p,eye)];
 let scene,off=[0,0],k=Math.min(boundary*.39,h*.401);
 function fit(q,W,H){
  const bounds=[0,1].map(i=>[Math.min(...q.map(p=>p[i])),Math.max(...q.map(p=>p[i]))]);
  return [bounds.map(([a,b])=>(a+b)*.5),Math.min(W/extent(q,0),H/extent(q,1))]
 }
 if(flat){
  scene=fold(solid,net,open);
  const pts=scene.flatMap(f=>f.points.map(projected));
  [off,k]=fit(pts,boundary*.85,h*.79)
 }
 const P=p=>{const [x,y,z]=projected(p);return [cx+(x-off[0])*k,cy+(y-off[1])*k,z]};
 const light=unit(plus(times(eye,.58),plus(times(u,-.58),times(v,.76))));
 const paint=(q,normal,hue,opacity=1)=>{
  const brightness=dot(normal,light),shine=Math.pow(Math.max(0,dot(normal,unit(plus(eye,light)))),12);
  const shade=36+brightness*18+shine*9;
  const x=Math.min(...q.map(p=>p[0])),y=Math.min(...q.map(p=>p[1]));
  const grad=g.createLinearGradient(x,y,x+extent(q,0)*.76,y+extent(q,1)*1.12);
  for(const [pos,extra]of [[0,15],[.28,3],[.85,-5],[1,-10]])grad.addColorStop(pos,`hsla(${hue+pos*12},78%,${Math.min(89,shade+extra)}%,${opacity})`);
  return grad
 };
 const orange=(points)=>{
  const spectrum=g.createLinearGradient(0,Math.min(...points.map(p=>p[1])),0,Math.max(...points.map(p=>p[1]))+.01);
  spectrum.addColorStop(0,'#ffec95');spectrum.addColorStop(.37,'#ffbd52');spectrum.addColorStop(1,'#ff773b');return spectrum
 };
 function sectionMark(points,inset=false){
  if(!points.length)return;
  if(points.length>=3){
   g.save();g.shadowColor='#ef802460';g.shadowBlur=12;
   line(points,'#fff5be',inset?1.45:1.8*scale,orange(points));g.restore()
  }
  if(points.length===2)line(points,'#ffe389',3);
  for(const p of points)bead(p,(inset?2.3:3.7)*scale,'#ffcd66')
 }
 for(let x=11;x<w;x+=20)for(let y=10;y<h;y+=20)disk(x,y,.8,'#adf6ff25');
 g.save();g.beginPath();g.rect(0,0,boundary,h);g.clip();
 const shadow=g.createRadialGradient(0,0,5,0,0,boundary*.36);
 shadow.addColorStop(0,'#01071499');shadow.addColorStop(1,'#00081700');
 g.save();g.translate(cx,h*.898);g.scale(1,.115);disk(0,0,boundary*.36,shadow);g.restore();
 const hits=[];
 function drawNet(){
   const order=scene.map(f=>{
    const q=f.points.map(P);return {...f,q,z:mean(q)[2]}
   }).sort((a,b)=>a.z-b.z);
   for(const {points,indices,normal,id,q,level} of order){
    if(open<.00001&&dot(normal,eye)<0)continue;
    const selected=id===s.face;
    const good=dot(normal,eye)>0;
    const base=good?normal:times(normal,-1);
    const tone=selected?orange(q):paint(q,base,good?178+(level%4)*11:218,.995);
    line(q,selected?'#fff3be':'#628daa',1.4*scale,tone);
    for(let i=0;i<indices.length;i++){
     const j=(i+1)%indices.length,a=indices[i],b=indices[j];
     const hinge=net.hinges.has(Math.min(a,b)+'-'+Math.max(a,b));
     const side=[q[i],q[j]];
     line(side,selected?'#fffbd1':'#dafaff',1.16*scale);
     if(hinge&&open>.08)line(side,'#145371',1.48*scale,null,[3*scale,4*scale])
    }
    const mid=mean(q);
    if(open>.45&&Math.abs(dot(normal,eye))>.36&&Math.min(extent(q,0),extent(q,1))>18){
     const size=Math.max(10,Math.min(15,extent(q,0)*.23));
     disk(mid[0],mid[1],size*.8,selected?'#fff8de':'#062d51a3');
     text(mid[0],mid[1]+.3,id+1,size,selected?'#83400e':'#fff',700)
    }
    hits.push({id,q})
   }
 }
 function drawCut(){
  const {slice,coordinates}=cut;
  const V=solid.vertices.map(P);
  const fs=solid.faces.map(f=>({...f,q:f.indices.map(i=>V[i]),front:dot(f.normal,eye)>0}));
  const hullFront=e=>e.faceIds.some(i=>fs[i].front);
  for(const f of fs)if(!f.front)line(f.q,'#9ac8e947',.65,paint(f.q,times(f.normal,-1),205,.36));
  for(const e of solid.edges)if(!hullFront(e))line([V[e.i],V[e.j]],'#afe6ff96',1.07*scale,null,[4,4]);
  const r=Math.sqrt(Math.max(0,1-d*d));
  const orbit=Array.from({length:93},(_,i)=>plus(times(n,d),plus(times(coordinates[0],r*Math.cos(i*TAU/92)),times(coordinates[1],r*Math.sin(i*TAU/92)))));
  if(r>.01)line(orbit.map(P),'#ffd48885',1.05,'#fec87f12',[4,5]);
  for(const f of fs)if(f.front)line(f.q,'#80d7ff30',.8,paint(f.q,f.normal,181,.38));
  for(const e of solid.edges)if(hullFront(e))line([V[e.i],V[e.j]],'#9aeafd',1.48*scale);
  sectionMark(slice.map(P));
  // A front edge remains visible through the transparent solid.
  for(const e of solid.edges)if(hullFront(e))line([V[e.i],V[e.j]],'#efffffaa',1.01*scale);
  for(let i=0;i<V.length;i++){
    if(fs.some(f=>f.front&&f.indices.includes(i)))bead(V[i],2.9*scale,'#a8eeff')
  }
 }
 if(flat)drawNet();else drawCut();
 g.restore();
 g.fillStyle='#00112f52';g.fillRect(boundary,0,w-boundary,h);
 line([[boundary,0],[boundary,h]],'#c7edf532');
 const tile=small?14:20;
 for(let i=-5;i<=5;i++){
  if(Math.abs(i*tile)>inset+1)continue;
  for(const sign of [0,1]){
   const segment=[-1,1].map(j=>sign?[rx+i*tile,ry+j*inset]:[rx+j*inset,ry+i*tile]);
   line(segment,i===0?'#e0faff40':'#aeeaff15',.8)
  }
 }
 let preview;
 if(flat){
  preview=fold(solid,net,1).map(f=>f.points.map(p=>axis(p,[0,0,1],net.spin).slice(0,2)));
  const [shift,scale2]=fit(preview.flat(),inset*2,inset*2.18);
  preview.forEach((pts,i)=>{
   const q=pts.map(([x,y])=>[rx+(x-shift[0])*scale2,ry+(y-shift[1])*scale2]);
   line(q,'#e0fcff',1,i===s.face?orange(q):'#50bbdb91');
   hits.push({id:i,q})
  })
 }else{
  const points=cut.flat.map(([x,y])=>[rx+x*inset,ry-y*inset]);
  g.beginPath();g.arc(rx,ry,inset,0,TAU);g.strokeStyle='#b8dcfb49';g.setLineDash([2,4]);g.lineWidth=1;g.stroke();g.setLineDash([]);
  sectionMark(points,true)
 }
 text(rx,Math.max(19,ry-inset-(small?18:25)),flat?(ko?'펼친 모습':'Flat net'):(ko?'단면 정면':'Cross section'),small?11:14,'#b4d4ea');
 const count=cut.slice.length;
 const caption=flat?(ko?`${s.face+1}번 면`:`Face ${s.face+1}`):count<=2?(ko?['없음','점','선분'][count]:['Empty','Point','Segment'][count]):(ko?count+'각형':count+' sides');
 text(rx,Math.min(h-18,ry+inset+(small?20:28)),caption,small?14:19,'#ffdc89',750);
 return hits
}
function hitFace(hits,x,y){
 for(const {q,id} of [...hits].reverse()){
  let inside=false;
  for(let i=0,j=q.length-1;i<q.length;j=i++){
   const [a,b]=q[i],[c,d]=q[j];
   if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)inside=!inside
  }
  if(inside)return id
 }
 return -1
}
export {drawSpace,hitFace};
