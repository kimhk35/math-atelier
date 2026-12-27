/* Exact orthographic constructions on the lesson canvas and the home viewer. */
const TAU=2*Math.PI,rad=a=>a*Math.PI/180,round=n=>+n.toFixed(2);
const pt=p=>p.map(round).join(' ');
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i));
const loop=(n,f)=>seq(n,i=>f(i)).join('');
const path=(p,c,w=1.5,a=1,d='')=>p.length<2?'':`<path d="M${p.map(pt).join('L')}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" opacity="${a}" ${d?`stroke-dasharray="${d}"`:''}/>`;
const polygon=(p,c,a=1,stroke='none',w=1.5)=>`<polygon points="${p.map(pt).join(' ')}" fill="${c}" fill-opacity="${a}" stroke="${stroke}" stroke-width="${w}" stroke-linejoin="round"/>`;
const circle=([x,y],r,fill,stroke='none',width=1,a=1)=>`<circle cx="${round(x)}" cy="${round(y)}" r="${round(r)}" fill="${fill}" fill-opacity="${a}" stroke="${stroke}" stroke-width="${width}"/>`;
const point=(p,c,r=4)=>circle(p,r+4,c,'none',0,.21)+circle(p,r,c,'#fff9e8',1.4);
const label=(x,y,v,c,size=18,anchor='middle')=>`<text x="${round(x)}" y="${round(y)}" fill="${c}" text-anchor="${anchor}" font-size="${size}" font-weight="600" font-family="inherit">${v}</text>`;
const ellipse=(x,y,rx,ry,c,a=1,b='none',w=1.6)=>`<ellipse cx="${x}" cy="${y}" rx="${round(rx)}" ry="${round(ry)}" fill="${c}" fill-opacity="${a}" stroke="${b}" stroke-width="${w}"/>`;
const colors=(dark)=>dark?['#84f5e3','#ffcc73','#ecfaff','#94bace','#193b52']:['#00796f','#bc541b','#133451','#577488','#dfedf2'];
const night=()=>typeof document!=='undefined'&&document.documentElement.dataset.theme==='dark';
const isKo=()=>typeof document==='undefined'||document.documentElement.lang!=='en';
const str=n=>String(+n.toFixed(3)).replace('-','−');
function stableId(key){
 // Prefixes are owned by the SVG that uses the gradients.
 return key.replace(/[^a-z0-9_]/gi,'');
}
function camera(cx,cy,scale,yaw,pitch){
 const c=Math.cos(yaw),s=Math.sin(yaw),up=Math.sin(pitch),rise=Math.cos(pitch);
 return ([x,y,z])=>[cx+scale*(c*y-s*x),cy+scale*((c*x+s*y)*up-z*rise)];
}
function sphereScene(u,id,ko,yaw=-.56,pitch=.43,home=false){
 const dark=home||night(),[mint,gold,ink,muted,fill]=colors(dark);
 const token=stableId(id),radial=token+'ball',disc=token+'disc';
 const R=home?127:157,C=home?[234,154]:[210,215],cx=C[0],cy=C[1];
 const P=camera(cx,cy,R,yaw,pitch),t=Math.max(-1,Math.min(1,u)),r=Math.sqrt(Math.max(0,1-t*t));
 const arc=(f,n=64)=>seq(n+1,i=>P(f(TAU*i/n)));
 const edge=(v,z=t)=>[Math.sqrt(Math.max(0,1-z*z))*Math.cos(v),Math.sqrt(Math.max(0,1-z*z))*Math.sin(v),z];
 const blue=dark?'#8edde7':'#1f7298',highlight=dark?'#8ef5ee':'#e9ffff';
 let svg=`<defs>
 <radialGradient id="${radial}" cx=".31" cy=".23" r=".81"><stop stop-color="${highlight}" stop-opacity=".72"/><stop offset=".26" stop-color="#39c2d3" stop-opacity=".49"/><stop offset=".68" stop-color="#1973bc" stop-opacity=".37"/><stop offset=".94" stop-color="#1d5c91" stop-opacity=".66"/><stop offset="1" stop-color="#6adacc" stop-opacity=".88"/></radialGradient>
 <linearGradient id="${disc}" x1="10%" y1="0%" x2="75%" y2="95%"><stop stop-color="#fff4b8"/><stop offset=".5" stop-color="#ffc651"/><stop offset="1" stop-color="#e77529"/></linearGradient></defs>`;
 svg+=circle(C,R+15,'none',blue,1,.25).replace('stroke-width','stroke-opacity=".22" stroke-width');
 svg+=loop(60,i=>{
  const a=TAU*i/60,f=d=>[cx+d*Math.cos(a),cy+d*Math.sin(a)];
  return path([f(R+11),f(R+(i%5===0?22:15))],mint,1.4,i%5===0?.75:.32);
 });
 svg+=circle(C,R,`url(#${radial})`,blue,1.6);
 // The back half of each meridian is deliberately quieter than the front half.
 let back='',front='';
 const wire=f=>{
  let list=[],last;
  for(let i=0;i<=88;i++){
   const v=f(TAU*i/88),p=P(v);
   const visible=(v[0]*Math.cos(yaw)+v[1]*Math.sin(yaw))*Math.cos(pitch)+v[2]*Math.sin(pitch)>=0;
   if(i&&visible!==last){list.push(p);if(last)front+=path(list,blue,1,.57);else back+=path(list,blue,1,.31,'3 5');list=[]}
   list.push(p);last=visible;
  }
  if(last)front+=path(list,blue,1,.57);else back+=path(list,blue,1,.31,'3 5');
 };
 for(let i=1;i<10;i++)wire(a=>edge(a,Math.cos(Math.PI*i/10)));
 for(let i=0;i<8;i++)wire(a=>[Math.cos(i*Math.PI/8)*Math.cos(a),Math.sin(i*Math.PI/8)*Math.cos(a),Math.sin(a)]);
 const section=arc(a=>edge(a)),D=P([0,0,t]),B=P(edge(Math.PI/2)),pole=P([0,0,1]);
 svg+=back+path([P([0,0,-1]),pole],mint,1.3,.9,'5 4')+front;
 if(r>.001){
  // A circular rim in the cutting plane and a translucent disk.
  const rim=seq(89,i=>P([Math.cos(i*TAU/88)*1.14*r,Math.sin(i*TAU/88)*1.14*r,t]));
  svg+=polygon(rim,gold,.06)+path(rim,gold,1.3,.6,'5 5');
  svg+=polygon(section,`url(#${disc})`,.84)+path(section,gold,7,.18)+path(section,gold,2.2);
  for(let k=-4;k<=4;k++) {
   const b=r*k/5,a=Math.sqrt(Math.max(0,r*r-b*b));
   svg+=path([P([-a,b,t]),P([a,b,t])],'#fff6cc',1,.67);
  }
 }
 svg+=path([C,B],ink,2.1,.94,'5 4')+path([C,D],ink,2.1)+path([D,B],dark?'#fff7d2':'#6d3712',2.8);
 if(Math.abs(t)>.1&&r>.1){
  const offset=Math.sign(t)*.08;
  svg+=path([P([0,0,t-offset]),P([0,.08,t-offset]),P([0,.08,t])],ink,1.7);
 }
 svg+=point(C,blue,3.7)+point(D,ink,3.3)+point(B,gold,4.1);
 const x=home?462:521,y=home?135:192,rr=home?62:80;
 svg+=path([[cx+R*.94,cy],[x-rr-18,y],[x-rr,y]],gold,1.35,.77,'3 5');
 svg+=circle([x,y],rr,fill,muted,1.15,.43)+path([[x-rr,y],[x+rr,y]],muted,1,.46,'4 4')+path([[x,y-rr],[x,y+rr]],muted,1,.46,'4 4');
 if(r>1e-6)svg+=circle([x,y],rr*r,`url(#${disc})`,gold,1.8,.78);
 svg+=path([[x,y],[x+rr*r,y]],'#694009',2.4)+point([x,y],gold,3);
 if(r>.36)svg+=label(x+rr*r*.52,y-9,'r','#603814',17);
 svg+=label(x,y-rr-18,ko?'단면을 위에서':'Top view',mint,home?17:19);
 svg+=label(x,y+rr+30,(ko?'넓이 ':'Area ')+str(r*r*100)+'%',gold,home?20:21);
 if(!home){
  svg+=label(x,y+rr+59,'r² + d² = R²',ink,19)+label(x,y+rr+88,'R = 2.4',muted,17);
 }else{
  svg+=label(x,264,'R = 5',ink,18)+label(x,290,'r = '+str(5*r),ink,18);
 }
 return svg;
}
function describeCut(alpha,phi,h){
 const sin=Math.sin(rad(phi)),cos=Math.cos(rad(phi)),k=Math.tan(rad(alpha));
 const apex=Math.abs(h*cos)<1e-9,tilt=phi+alpha-90;
 const kind=apex?(Math.abs(tilt)<1e-8?'line':tilt<0?'point':'pair'):phi<1e-8?'circle':Math.abs(tilt)<1e-8?'parabola':tilt<0?'ellipse':'hyperbola';
 return {kind,apex,alpha,phi,h:apex?0:h,k,sin,cos,e:apex?null:sin/Math.cos(rad(alpha))};
}
const cutNames={circle:['원','Circle'],ellipse:['타원','Ellipse'],parabola:['포물선','Parabola'],hyperbola:['쌍곡선','Hyperbola'],point:['한 점','A point'],line:['한 직선','One line'],pair:['교차하는 두 직선','Two intersecting lines']};
function cutName(c,ko=isKo()){return cutNames[c.kind][ko?0:1]}
// Use an orthonormal basis within the plane. The second coordinate is v.
// For the double cone x² + y² = (kz)² we have x² = k²(h − v sinφ)² − (v cosφ)².
function sections(c,extent,limit){
 const {k,h,sin,cos}=c,parts=[];
 if(c.kind==='point')return [];
 const vals=seq(205,i=>extent*(i/102-1));
 for(const den of [k*sin+cos,k*sin-cos])if(Math.abs(den)>1e-8)vals.push(k*h/den);
 if(sin>1e-7&&Number.isFinite(limit))vals.push((h-limit)/sin,(h+limit)/sin);
 const vv=vals.filter(v=>Math.abs(v)<=extent+1e-7).sort((a,b)=>a-b);
 for(const sign of [1,-1]){
  let part=[];
  function flush(){if(part.length>1)parts.push(part);part=[]}
  for(let i=0;i<vv.length;i++){
   const v=vv[i],z=h-v*sin,y=v*cos,x2=k*k*z*z-y*y;
   const mid=i?(vv[i-1]+v)/2:v;
   if(k*k*(h-mid*sin)**2-(mid*cos)**2 < -1e-9)flush();
   if(x2< -1e-8||Math.abs(z)>limit+1e-8){flush();continue}
   part.push([sign*Math.sqrt(Math.max(0,x2)),v]);
  }
  flush();
 }
 return parts;
}
function sectionPlate(c,ko,compact=false){
 const [mint,gold,ink,muted,fill]=colors(night()||compact);
 const cx=521,cy=204,b=90;
 const side=c.kind==='circle'||c.kind==='ellipse';
 const roots=[c.k*c.sin+c.cos,c.k*c.sin-c.cos].map(d=>c.k*c.h/d);
 const two=c.kind==='hyperbola';
 const shift=side||two?(roots[0]+roots[1])/2:0;
 const extent=side||two?Math.max(.00001,Math.abs(roots[0]-roots[1])*(two?1.02:.62)):Math.max(.4,Math.abs(c.h)*2.15);
 const whole=Math.abs(shift)+extent;
 const view=([x,v])=>[cx+x*b/extent,cy+(v-shift)*b/extent];
 let svg=`<rect x="421" y="94" width="200" height="220" rx="16" fill="${fill}" fill-opacity=".62" stroke="${muted}" stroke-opacity=".3"/>`;
 svg+=label(cx,66,ko?'절단면에서 본 모양':'In the cutting plane',mint,17);
 svg+=path([[430,cy],[612,cy]],muted,1,.5,'3 5')+path([[cx,109],[cx,300]],muted,1,.5,'3 5');
 for(const branch of sections(c,whole,Infinity)){
  let group=[];
  const flush=()=>{svg+=path(group,gold,3.4);group=[]};
  for(const v of branch){
   const p=view(v);
   if(Math.abs(p[0]-cx)>95||Math.abs(p[1]-cy)>103)flush();else group.push(p);
  }
  flush();
 }
 if(c.apex)svg+=point([cx,cy],gold,4);
 svg+=label(cx,352,cutName(c,ko),ink,21)+label(cx,383,c.apex?(ko?'꼭짓점을 지남':'Through apex'):'e ≈ '+str(c.e),gold,17);
 return svg;
}
function conicScene(c,yaw,pitch,side=false,ko=isKo()){
 const [mint,gold,ink,muted]=colors(night());
 const H=2.5,k=c.k,width=H*k,scale=Math.min(66,169/Math.hypot(width,H));
 const P=camera(207,220,scale,side?0:yaw,side?0:pitch);
 const onPlane=([x,v])=>P([x,v*c.cos,c.h-v*c.sin]);
 let svg='';
 const rim=(a,z)=>[k*z*Math.cos(a),k*z*Math.sin(a),z];
 for(const z of [H,-H]){
  const ring=seq(67,i=>P(rim(i*TAU/66,z)));
  svg+=polygon([P([0,0,0]),...ring],mint,.03);
  if(!side)svg+=polygon(ring,mint,.1)+path(ring,mint,1.8);
  const count=side?2:30;
  for(let i=0;i<count;i++){
   const a=side?Math.PI/2+Math.PI*i:i*TAU/count,b=a+TAU/count;
   if(!side)svg+=polygon([P([0,0,0]),P(rim(a,z)),P(rim(b,z))],mint,.09+.17*(1+Math.cos(a-yaw-.65))/2);
   svg+=path([P([0,0,0]),P(rim(a,z))],mint,side?2.6:1.12,side?1:.53);
  }
  if(side)svg+=polygon([P([0,0,0]),P([0,width,z]),P([0,-width,z])],mint,.14,mint);
 }
 svg+=path([P([0,0,-2.95]),P([0,0,2.95])],muted,1.6,.8,'4 5');
 const lo=c.sin>1e-7?Math.max(-3,(c.h-H-.17)/c.sin):-2.7,hi=c.sin>1e-7?Math.min(3,(c.h+H+.17)/c.sin):2.7;
 if(side)svg+=path([onPlane([0,lo]),onPlane([0,hi])],gold,3);
 else{
  svg+=polygon([[-2.45,lo],[2.45,lo],[2.45,hi],[-2.45,hi]].map(onPlane),gold,.14,gold,1.4);
  svg+=loop(9,i=>path([onPlane([i*.5-2,lo]),onPlane([i*.5-2,hi])],gold,1,.35));
 }
 svg+=point(P([0,0,0]),ink,3.7);
 if(c.kind==='point')svg+=point(P([0,0,0]),gold,6);
 for(const branch of sections(c,4.85,H)){
  const p=branch.map(onPlane);
  if(side){for(const e of [p[0],p.at(-1)])if(Math.abs(e[1]-220)<scale*H-.1)svg+=point(e,gold,4.1)}
  else svg+=path(p,gold,9,.19)+path(p,gold,3.5);
 }
 svg+=label(207,31,side?'α = '+str(c.alpha)+'°    β = '+str(90-c.phi)+'°':'φ = '+str(c.phi)+'°    α = '+str(c.alpha)+'°',ink,18);
 return svg+sectionPlate(c,ko);
}
const older={ sphere:'geo-sphere-section', cone:'geo-conic-section', side:'geo-conic-sections' };
function describeState(id,s){return id===older.cone?describeCut(s.alpha,s.phi,s.z0):describeCut(s.a,90-s.b,s.h)}
function geometryDraw(id,s,g){
 const side=id===older.side;
 const content=id===older.sphere?sphereScene(s.d/2.4,'orb'+(g.thumb?'Small':'Large'),isKo(),g.az,g.el):conicScene(describeState(id,s),g.az,g.el,side);
 if(side)g.L.grid.push(content);
 else g.over.push(content);
}
function geometryReadout(id,s){
 const ko=isKo();
 if(id===older.sphere){
  const r2=Math.max(0,2.4**2-s.d*s.d);
  return [[ko?'중심과의 거리':'Distance',str(Math.abs(s.d))],[ko?'단면 반지름':'Section radius',str(Math.sqrt(r2)),'key'],[ko?'단면 넓이':'Area',str(Math.PI*r2)],[ko?'대원 넓이에 대한 비':'Share of great disk',str(100*r2/(2.4**2))+'%']];
 }
 const c=describeState(id,s);
 return [[ko?'단면의 모양':'Section',cutName(c,ko),'key'],[ko?'각도 비교':'Angle test',id===older.cone?'φ '+(c.phi+c.alpha<90?'＜':c.phi+c.alpha===90?'＝':'＞')+' 90° − α':'β '+(s.b<s.a?'＜':s.b===s.a?'＝':'＞')+' α'],[ko?'이심률':'Eccentricity',c.e===null?(ko?'정의하지 않음':'Not applicable'):str(c.e)]];
}

export {drawPolyhedron,tetraSection,attachGeometry,sphereScene,describeCut,sections,cutName,geometryDraw,geometryReadout};
function attachGeometry(labs){
 for(const sp of labs){
  const id=sp.id;
  if(!Object.values(older).includes(id))continue;
  sp.draw=(s,g)=>geometryDraw(id,s,g);
  sp.metrics=s=>geometryReadout(id,s);
  if(id===older.sphere){
   sp.space=true;sp.type='3D';sp.cam={yaw:-29,pitch:24};
   sp.params[0].label='단면의 높이 d';
   sp.buttons=[['equator','중심'],['up','위쪽'],['down','아래쪽'],['pole','접점']];
   sp.onDo=(act,s)=>{s.d=({equator:0,up:1.2,down:-1.2,pole:2.4})[act]??s.d};
   continue;
  }
  const side=id===older.side;
  sp.buttons=[['circle','원'],['ellipse','타원'],['parabola','포물선'],['hyperbola','쌍곡선'],['apex','꼭짓점 통과']];
  sp.onDo=(act,s)=>{
   const tilt=side?'b':'phi',height=side?'h':'z0';
   if(act==='apex'){s[height]=0;return}
   const a=side?s.a:s.alpha;
   const phi={circle:0,ellipse:30,parabola:90-a,hyperbola:90-a+15}[act];
   if(phi!==undefined){s[tilt]=side?90-phi:phi;s[height]=.6}
  };
  if(side){
   for(const [i,q] of sp.predict.entries()){
    q.set=s=>Object.assign(s,{a:30,b:60,h:.6});
    q.reveal=s=>{s.a=30;s.b=i===0?30:90;s.h=.6};
   }
   sp.predict[0].q='꼭짓점을 피해 α = 30°로 두고 β를 30°로 바꾸면 어떤 곡선이 될까요?';
   sp.predict[1].q='꼭짓점을 지나지 않는 평면이 축과 수직이면 이심률은 얼마일까요?';
  }else sp.params.find(p=>p.key==='z0').label='평면이 지나는 축 위의 높이';
 }
 return labs;
}

// Find each convex supporting plane once, then order its vertices around the centroid.
// This also covers the five regular solids that were formerly drawn as edge sets.
const minus=(a,b)=>a.map((x,i)=>x-b[i]);
const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0);
const scale=(p,r)=>p.map(x=>x*r);
const norm=p=>scale(p,1/(Math.hypot(...p)||1));
const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a];
const centre=pts=>[0,1,2].map(i=>pts.reduce((sum,p)=>sum+p[i],0)/pts.length);
const faceMemo=new Map();
function facesFor({P,E,F,f}){
 const known=JSON.stringify(P);
 if(faceMemo.has(known))return faceMemo.get(known);
 let list=F;
 if(!list){
  const seen=new Map();
  for(let i=0;i<P.length;i++){
   const adjacent=E.filter(e=>e.includes(i)).map(e=>e[0]===i?e[1]:e[0]);
   for(const j of adjacent)for(const k of adjacent)if(j<k){
    const n=norm(cross(minus(P[j],P[i]),minus(P[k],P[i])));
    const sides=P.map(p=>dot(minus(p,P[i]),n));
    if(Math.min(...sides)<-1e-7&&Math.max(...sides)>1e-7)continue;
    const ids=P.map((_,idx)=>idx).filter(idx=>Math.abs(sides[idx])<1e-7);
    seen.set(ids.join(','),ids);
   }
  }
  list=Array.from(seen.values());
 }
 const faces=list.map(indices=>{
  const pts=indices.map(i=>P[i]),mid=centre(pts);
  let z=norm(cross(minus(pts[1],pts[0]),minus(pts[2],pts[0])));
  if(dot(mid,z)<0)z=scale(z,-1);
  const u=norm(minus(pts[0],mid)),v=cross(z,u);
  const phi=i=>Math.atan2(dot(minus(P[i],mid),v),dot(minus(P[i],mid),u));
  return {ids:[...indices].sort((a,b)=>phi(a)-phi(b)),mid,z};
 });
 if(faces.length!==f)throw Error('Polyhedron face count mismatch');
 faceMemo.set(known,faces);
 return faces;
}
function drawPolyhedron(solid,g){
 const {P,E}=solid,faces=facesFor(solid),dark=night();
 const [mint,gold,ink,muted]=colors(dark);
 g.scale=173/Math.max(...P.map(p=>Math.hypot(...p)));
 const front=new Set(),visible=new Set();
 const edge=(a,b)=>Math.min(a,b)*100+Math.max(a,b);
 for(const {ids,z,mid} of faces){
  const toward=dot(z,g.d)-dot(z,mid)/g.D;
  const lit=dot(z,g.u)*.65-dot(z,g.r)*.45+dot(z,g.d)*.5;
  if(toward>1e-7){
   ids.forEach((a,i)=>{visible.add(a);front.add(edge(a,ids[(i+1)%ids.length]))});
   const tint=lit>.66?(dark?'#73dfd4':'#53cbbc'):lit>0?(dark?'#329db2':'#2a9eaa'):(dark?'#367fa7':'#277198');
   g.face(ids.map(i=>P[i]),{fill:tint,fo:.51+Math.abs(lit)*.17,stroke:false,bias:1});
  }else g.face(ids.map(i=>P[i]),{fill:mint,fo:.065,stroke:false,bias:-2});
 }
 for(const [a,b] of E){
  const seen=front.has(edge(a,b));
  g.seg(P[a],P[b],{color:seen?ink:muted,w:seen?2.45:1.75,dash:seen?null:'5 5',opacity:seen?1:.85,bias:seen?8:5});
 }
 P.forEach((p,i)=>g.point(p,'',{color:visible.has(i)?gold:muted,r:visible.has(i)?5.3:3.2,bias:13}));
}
function tetraSection(s,g){
 const t=s.t,[mint,gold,ink,muted,fill]=colors(night()),ko=isKo();
 const P=camera(205,217,187,g.az,g.el);
 const v=[[.5,.5,.5],[.5,-.5,-.5],[-.5,.5,-.5],[-.5,-.5,.5]];
 const V=v.map(P),X=[[0,2],[0,3],[1,3],[1,2]];
 const Q=X.map(([i,j])=>P(v[i].map((a,k)=>a+(v[j][k]-a)*t)));
 let svg='';
 for(let i=0;i<4;i++)svg+=polygon(V.filter((p,j)=>j!==i),mint,.055+i*.025);
 X.forEach(([a,b])=>{svg+=path([V[a],V[b]],muted,1.8,.95)});
 svg+=path([V[0],V[1]],mint,4)+path([V[2],V[3]],gold,4);
 svg+=polygon(Q,gold,.38);
 for(let i=0;i<4;i++){
  svg+=path([Q[i],Q[(i+1)%4]],i%2===0?gold:mint,3.7)+point(Q[i],ink,3);
  const [x,y]=V[i],d=Math.hypot(x-205,y-217)||1;
  svg+=point(V[i],i<2?mint:gold,4.8)+label(x+(x-205)*19/d,y+(y-217)*19/d+6,'ABCD'[i],ink,17);
 }
 const x=513,y=200,w=t*202,h=(1-t)*202;
 svg+=label(x,54,ko?'단면을 정면에서':'Face-on section',mint,17);
 svg+=`<rect x="${x-109}" y="${y-109}" width="218" height="218" rx="12" fill="${fill}" fill-opacity=".7"/>`;
 for(let i=-4;i<=4;i++){
  const d=20.2*i;
  svg+=path([[x+d,y-101],[x+d,y+101]],muted,1,.2)+path([[x-101,y+d],[x+101,y+d]],muted,1,.2);
 }
 const sides=[[x-w/2,y-h/2],[x+w/2,y-h/2],[x+w/2,y+h/2],[x-w/2,y+h/2]];
 svg+=polygon(sides,gold,.34);
 for(let i=0;i<4;i++)svg+=path([sides[i],sides[(i+1)%4]],i%2===0?gold:mint,3.5);
 svg+=label(x,344,ko?(Math.abs(t-.5)<.001?'정사각형':'직사각형'):(Math.abs(t-.5)<.001?'Square':'Rectangle'),ink,20);
 svg+=label(x,375,(ko?'넓이 ':'Area ')+str(2*t*(1-t)),gold,18);
 svg+=label(206,411,'t = '+str(t),muted,17);
 g.over.push(svg);
}

