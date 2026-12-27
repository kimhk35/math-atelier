/* Coordinates are in the original lesson frame. Sample each surface in 3D
   before projecting. Depth ordering and highlights are recomputed as the
   camera turns. Never use the projected drawing for measurements. */
const TAU=2*Math.PI,cos=Math.cos,sin=Math.sin,deg=a=>a*Math.PI/180;
const dot=(p,q)=>p[0]*q[0]+p[1]*q[1]+p[2]*q[2];
const add=(p,q)=>[p[0]+q[0],p[1]+q[1],p[2]+q[2]];
const diff=(p,q)=>[p[0]-q[0],p[1]-q[1],p[2]-q[2]];
const cross=(a,b)=>[a[1]*b[2]-b[1]*a[2],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const mult=(p,a)=>[p[0]*a,p[1]*a,p[2]*a];
const normal=p=>mult(p,1/(Math.hypot(...p)||1));
const map=(n,f)=>Array.from({length:n},(_,i)=>f(i));
const fix=n=>Math.round(n*100)/100,xy=p=>`${fix(p[0])} ${fix(p[1])}`;
const night=()=>globalThis.document?.documentElement?.dataset?.theme==='dark';
const tr=(ko,en)=>globalThis.document?.documentElement?.lang==='en'?en:ko;
const put=(g,z,s)=>g.items.push({z,s});
let count=0;
const materialId=()=>`atd${++count}_`;
function glaze(g,c,light){
 const k=c+Math.round(light*5);
 if(!g.skin[k]){
   const id=g.uid+'f'+Object.keys(g.skin).length;
   const stop=(t,col,op=1)=>`<stop offset="${t}" stop-color="${col}" stop-opacity="${op}"/>`;
   const grad=`<linearGradient id="${id}" x1=".1" y1="0" x2=".48" y2="1">${stop(0,'#ccfffa',.88)}${stop(.16,c)}${stop(.65,c)}${stop(1,night()?'#17649c':'#173867',.84)}</linearGradient>`;
   put(g,-2000,`<defs>${grad}</defs>`);g.skin[k]=`url(#${id})`;
 }
 return g.skin[k];
}
function stroke(g,points,c,w=1.5,opacity=1,bias=0,dash=''){
 if(points.length<2)return;
 const list=points.map(p=>g.P(p));
 put(g,list.reduce((a,p)=>a+p[2],0)/list.length+bias,`<path d="M${list.map(xy).join('L')}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" fill="none" opacity="${opacity}" ${dash?`stroke-dasharray="${dash}"`:''}/>`);
}
function globe(g,c,r,o,paint){
 // The silhouette lies on the tangent circle seen from the eye.
 const toEye=diff(add(g.center,mult(g.d,g.D)),c),dist=Math.hypot(...toEye);
 if(r>=dist)return false;
 const dir=normal(toEye),ex=normal(cross(g.u,dir)),ey=cross(dir,ex);
 const rc=r*Math.sqrt(1-(r/dist)**2),center=add(c,mult(dir,r*r/dist));
 const P=(theta)=>add(center,add(mult(ex,rc*cos(theta)),mult(ey,rc*sin(theta))));
 const contour=map(97,i=>P(TAU*i/96)),id=g.uid+'s'+g.items.length;
 if(o.fill!==false){
   put(g,-100,`<defs><radialGradient id="${id}" cx=".32" cy=".23" r=".81"><stop stop-color="#ecffff" stop-opacity=".9"/><stop offset=".3" stop-color="${paint}" stop-opacity=".12"/><stop offset=".82" stop-color="${paint}" stop-opacity=".37"/><stop offset=".97" stop-color="#184468" stop-opacity=".56"/><stop offset="1" stop-color="${paint}" stop-opacity=".34"/></radialGradient></defs><path d="M${contour.map(p=>xy(g.P(p))).join('L')}Z" fill="url(#${id})"/>`);
 }
 function arc(fn){
   let front=false,pts=[];
   function paintArc(){stroke(g,pts,paint,front?1.05:.85,front?.56:.23,front?.05:-.05,front?'':'3 5')}
   for(let i=0;i<=72;i++){
     const p=fn(i*TAU/72),near=dot(diff(p,c),dir)>=r*r/dist;
     if(i&&front!==near){pts.push(p);paintArc();pts=[]}
     front=near;pts.push(p);
   }
   paintArc();
 }
 for(let k=-2;k<=2;k++){
   const h=r*k/3,a=Math.sqrt(Math.max(0,r*r-h*h));
   arc(t=>add(c,[a*cos(t),a*sin(t),h]));
 }
 for(let i=0;i<6;i++)arc(t=>add(c,[r*cos(t)*cos(i*TAU/12),r*cos(t)*sin(i*TAU/12),r*sin(t)]));
 stroke(g,contour,paint,1.85,.9,5);
 return true;
}
const colors={jade:[22,165,154],blue:[54,127,204],gold:[235,139,47],violet:[130,112,201]};
function surface(g,pts,tone,alpha=1,bias=0){
 const a=diff(pts[2],pts[0]),b=diff(pts[3],pts[1]);
 let n=normal(cross(a,b));
 if(dot(n,g.d)<0)n=mult(n,-1);
 const d=dot(n,g.d),x=dot(n,g.r),y=dot(n,g.u);
 const lit=Math.max(0,-.49*x+.72*y+.49*d),spec=Math.pow(Math.max(0,-.26*x+.41*y+.874*d),22);
 const rim=(1-d)**3;
 const base=colors[tone],bright=(g.dark?.72:.54)+.55*lit;
 const c=`rgb(${base.map((v,i)=>Math.min(255,Math.round(v*bright+spec*119+rim*(i===0?24:55)))).join(' ')})`;
 const q=pts.map(v=>g.P(v)),z=q.reduce((s,p)=>p[2]+s,0)/4;
 put(g,z+bias,`<path d="M${q.map(xy).join('L')}Z" fill="${c}" fill-opacity="${alpha}" stroke="${c}" stroke-opacity="${alpha*.69}" stroke-width="${alpha>.7?.84:.36}" stroke-linejoin="round"/>`);
}
function skin(g,F,n,m,tone,alpha){
 let prev=map(n+1,i=>F(i/n,0));
 for(let j=1;j<=m;j++){
   const row=map(n+1,i=>F(i/n,j/m));
   for(let i=0;i<n;i++)surface(g,[prev[i],prev[i+1],row[i+1],row[i]],tone,alpha);
   prev=row;
 }
}
const ring=(x,r,z,t)=>[x+r*cos(t*TAU),r*sin(t*TAU),z];
const circle=(g,x,r,z,c,width=1.8,opacity=.94,bias=0)=>stroke(g,map(89,i=>ring(x,r,z,i/88)),c,width,opacity,bias);
const light=(g,x,y,c,t,s=17,a='middle')=>{
 if(!g.thumb)g.over.push(`<text x="${x}" y="${y}" text-anchor="${a}" font-size="${s}" font-weight="650" fill="${c}" stroke="var(--pl-paper)" stroke-width="5" paint-order="stroke" stroke-linejoin="round">${t}</text>`);
};
function studio(g,s){
 g.dark=night();g.teal=g.dark?'#6af3d5':'#007565';g.sky=g.dark?'#83c7ff':'#2660a3';g.honey=g.dark?'#ffd878':'#b55015';
 const k=g.uid+'base';
 put(g,-1200,`<defs><radialGradient id="${k}"><stop stop-color="${g.teal}" stop-opacity=".12"/><stop offset="1" stop-color="${g.sky}" stop-opacity=".01"/></radialGradient><radialGradient id="${k}s"><stop stop-color="#092944" stop-opacity="${g.dark?.56:.20}"/><stop offset="1" stop-color="#092944" stop-opacity="0"/></radialGradient></defs><rect width="640" height="440" fill="url(#${k})"/>`);
 if(Math.abs(g.el)<1.13)put(g,-1050,`<ellipse cx="320" cy="381" rx="216" ry="22" fill="url(#${k}s)"/>`);
}
function band(g,s,sp){
 const F=(u,v)=>sp.P(s,u*TAU,(v-.5)*1.6);
 skin(g,F,g.thumb?56:104,g.thumb?2:5,'jade',.98);
 for(const v of [0,1,.5]){
   for(let j=0;j<96;j++){
     if(v===.5&&j%2)continue;
     stroke(g,[F(j/96,v),F((j+1)/96,v)],v===.5?'#effffc':g.teal,v===.5?1:2,.9,.08);
   }
 }
 const T=u=>sp.P(s,u,.44);
 for(let i=0;i<120&&s.u>0;i++)stroke(g,[T(s.u*i/120),T(s.u*(i+1)/120)],'#ffbb4a',3.8,1,.12);
 // Carry the local tangent frame with the walker around the band.
 const p=T(s.u),dx=normal(diff(T(s.u+.001),T(s.u-.001))),dy=normal(diff(sp.P(s,s.u,.45),p));
 const normalDir=normal(cross(dy,dx));
 const at=(x,y,z)=>g.P(add(p,add(mult(dx,x),add(mult(dy,y),mult(normalDir,z)))));
 const body=at(0,0,.045);
 let ant=`<circle cx="${body[0]}" cy="${body[1]}" r="17" fill="#f8b249" fill-opacity=".35" stroke="#fef7ce" stroke-width="1.5"/>`;
 for(const k of [-1,1])for(const i of [-1,0,1])ant+=`<path d="M${xy(body)}L${xy(at(i*.1,k*.11,.14))}L${xy(at(i*.17,k*.17,0))}" fill="none" stroke="#401e1a" stroke-width="2.1" stroke-linecap="round"/>`;
 for(const [x,r] of [[-.115,6.1],[0,4.7],[.1,4.3]]){
   const [cx,cy]=at(x,0,.08);
   ant+=`<circle cx="${cx}" cy="${cy}" r="${r}" fill="#66291c" stroke="#fff1b8" stroke-width="1.3"/>`;
 }
 g.over.push(ant);
 light(g,24,33,g.teal,tr('반 바퀴 비틀기 ','Half twists  ')+s.tw,17,'start');
 light(g,616,33,g.honey,(s.u/TAU).toFixed(2)+tr('바퀴',' turns'),17,'end');
}
function cylinder(g,s){
 const r=s.r,t=deg(s.t),rise=r*Math.tan(t),H=Math.max(2.6,rise+.4);
 g.scale=Math.min(55,164/Math.hypot(H,r));
 skin(g,(u,v)=>ring(0,r,H*(2*v-1),u),56,2,'blue',.19);
 circle(g,0,r,H,g.sky);circle(g,0,r,-H,g.sky);
 const cut=u=>[r*cos(u*TAU),r*sin(u*TAU),rise*cos(u*TAU)];
 const pts=map(97,i=>cut(i/96));
 const base=map(97,i=>ring(0,r,-H,i/96));
 g.face(base,{fill:g.teal,fo:.36,stroke:false});
 for(let i=0;i<12;i++)stroke(g,[base[i*8],pts[i*8]],g.teal,1.15,.72,.04,'4 5');
 g.face(pts,{fill:'#f5a137',fo:.81,stroke:false,bias:2});
 stroke(g,pts,g.honey,2.9,1,4);
 stroke(g,[cut(.5),cut(0)],g.honey,2.2,1,5);
 stroke(g,[cut(.25),cut(.75)],'#fff1c9',1.9,1,5);
 for(const p of [cut(.5),cut(0)])g.point(p,'',{r:4.3,color:g.honey,bias:4});
 light(g,20,33,g.honey,tr('단면','Section')+'   '+fix(Math.PI*r*r/cos(t)),17,'start');
 light(g,617,33,g.teal,tr('정사영','Projection')+'   '+fix(Math.PI*r*r),17,'end');
}
function tower(g,s){
 const r=2.2,h=2.4,tw=deg(s.tw),w=r*cos(tw/2);
 const at=(t,v)=>[r*((1-v)*cos(t)+v*cos(t+tw)),r*((1-v)*sin(t)+v*sin(t+tw)),h*(2*v-1)];
 skin(g,(u,v)=>at(u*TAU,v),40,10,'blue',.34);
 for(let j=0;j<s.n;j++){
   const t=TAU*j/s.n;
   for(let i=0;i<8;i++){
     const p=at(t,i/8),q=at(t,(i+1)/8),mid=at(t,(i+.5)/8),a=dot(mid,[g.d[0],g.d[1],0])>=0;
     stroke(g,[p,q],j%2?g.sky:g.teal,a?2.2:1.3,a?.92:.33,.1);
   }
 }
 for(const z of [-h,h])circle(g,0,r,z,g.teal,2.55);
 circle(g,0,w,0,g.honey,3.2,.94,3);
 for(const sign of [-1,1])stroke(g,map(65,i=>{
   const z=h*(i/32-1);
   return [sign*Math.sqrt(w*w+(r*r-w*w)*(z/h)**2),0,z];
 }),g.honey,1.9,.96,3);
 light(g,22,32,g.honey,tr('허리 반지름  ','Waist radius  ')+fix(w),18,'start');
 light(g,617,32,g.teal,tr('곧은 막대  ','Rulings  ')+s.n,17,'end');
}
function hemisphere(g,s){
 const r=1.7,z=s.z*r,rs=r*Math.sqrt(Math.max(0,1-s.z**2));
 // The two planar insets use the same linear scale regardless of camera bearing.
 g.oy=-42;g.scale=59;
 const a=-2.3,b=2.3;
 skin(g,(u,v)=>ring(a,r*cos(v*Math.PI/2),-1+r*sin(v*Math.PI/2),u),40,12,'blue',.35);
 skin(g,(u,v)=>ring(b,r,-1+v*r,u),48,2,'jade',.26);
 skin(g,(u,v)=>ring(b,r*v,-1+v*r,u),48,2,'violet',.39);
 for(const x of [a,b])circle(g,x,r,-1,x===a?g.sky:g.teal,1.5);
 circle(g,b,r,-1+r,g.teal,1.8);
 const y=-1+z;
 for(let i=0;i<8;i++)stroke(g,[[b,0,-1],ring(b,r,r-1,i/8)],g.teal,1,.6,0,'4 4');
 const section=(x,outer,inner)=>{
   const path=rad=>`M${map(89,i=>xy(g.P(ring(x,rad,y,i/88)))).join('L')}Z`;
   put(g,8,`<path d="${path(outer)+(inner?path(inner):'')}" fill-rule="evenodd" fill="#ffb245" fill-opacity=".86" stroke="${g.honey}" stroke-width="2.1"/>`);
 };
 if(rs>1e-6){section(a,rs,0);section(b,r,z)}
 else {g.point([a,0,y],'',{color:g.honey,bias:8});circle(g,b,r,y,g.honey,2,.9,9)}
 light(g,320,33,g.honey,'π(r² − z²)  =  πr² − πz²',19);
 if(!g.thumb)for(const [x,outer,inner,label] of [[103,rs,0,tr('반구 단면','Disk')],[378,r,z,tr('원기둥 − 원뿔','Annulus')]]){
   const arc=q=>`M${x-q} 376a${q} ${q} 0 1 0 ${2*q} 0a${q} ${q} 0 1 0 ${-2*q} 0`;
   g.over.push(`<circle cx="${x}" cy="376" r="37" stroke="var(--pl-muted)" stroke-dasharray="4 4" fill="var(--pl-paper)"/><path d="${outer>0?arc(37*outer/r):'M'+x+' 376'}${inner>0?arc(37*inner/r):''}" fill="#e79522" fill-rule="evenodd"/>`);
   light(g,x+54,369,'var(--pl-ink)',label,16,'start');
   light(g,x+54,395,g.honey,`${fix(100*(1-s.z**2))}%`,18,'start');
 }
}
function disks(g,s,sp){
 const K=sp.disks[s.fn],dx=K.L/s.n;
 const at=(x,r,t)=>[x,r*cos(t*TAU),r*sin(t*TAU)];
 g.center=[K.L/2,0,0];g.scale=59;
 stroke(g,[[-.55,0,0],[K.L+.65,0,0]],'var(--pl-axis)',1.6,.8,0,'5 4');
 for(let i=0;i<s.n;i++){
   const x=i*dx,r=K.f(x);
   if(r<.00001)continue;
   const m=s.n>18?20:36;
   skin(g,(u,v)=>at(x+v*dx,r,u),m,1,i%2?'blue':'jade',.82);
   const front=g.d[0]>0?x+dx:x;
   const rim=map(49,j=>at(front,r,j/48));
   g.face(rim,{fill:i%2?g.sky:g.teal,fo:.52,stroke:false});
   stroke(g,rim,g.dark?'#dafdff':'#f4ffff',1.4,.85,.04);
 }
 stroke(g,map(97,i=>at(K.L*i/96,K.f(K.L*i/96),.25)),g.honey,3.2,1,6);
 light(g,22,34,g.teal,'n = '+s.n,19,'start');light(g,618,34,g.honey,'Δx ≈ '+(+dx.toFixed(3)),18,'end');
}
const builders={'geo-hyperboloid':tower,'geo-cylinder-cut':cylinder,'lab-mobius':band,'m1-sphere-volume':hemisphere,'calc2-disk-volume':disks};
function depthScene(sp,s,g){
 const fn=builders[sp.id];if(!fn)return false;
 studio(g,s);fn(g,s,sp);return true;
}
export {depthScene,glaze,globe,materialId};
