/* Supplemental, local 3D views of the same functions shown in the plots. */
(()=>{
const targets=new Set(['gradient','tangent-plane','hessian','lagrange','double-integral','directional','quadratic']);
let zoom=1;window.surfaceZoom=v=>{zoom=v;if(canvas&&!canvas.hidden)schedule()};
let box,canvas,tools,mode,drag=null,prev='',frame=0,yaw=-.65,pitch=.5,last,show=true;
const range=(n,f)=>Array.from({length:n},(_,i)=>f(i)),rad=t=>t*Math.PI/180,cos=Math.cos,sin=Math.sin;
const en=()=>document.documentElement.lang==='en'||location.search.includes('lang=en');
const t=(a,b)=>en()?b:a;
const style=document.createElement('style');
style.textContent=`
#surface-bar{display:flex;align-items:center;gap:7px;flex-wrap:wrap;padding:0 0 9px}
#surface-bar button{padding:8px 12px;font-size:14px;line-height:1.3;min-height:38px}
#surface-bar [aria-pressed=true]{background:#087465;color:white;border-color:#087465}
#surface-bar small{font-size:13px;line-height:1.4}
#surface-canvas{display:block;width:100%;height:auto;touch-action:pan-y;cursor:grab;border-radius:12px}
#surface-canvas:active{cursor:grabbing}
#surface-canvas[hidden],#surface-bar[hidden],.plot svg[data-folded]{display:none!important}
`;
document.head.append(style);
function init(){
 const graph=document.getElementById('graph');box=graph.closest('.plot');
 tools=document.createElement('div');tools.id='surface-bar';box.before(tools);
 canvas=document.createElement('canvas');canvas.width=1520;canvas.height=900;canvas.id='surface-canvas';canvas.tabIndex=0;canvas.setAttribute('role','img');box.append(canvas);
 const button=(txt,fn)=>{
  const btn=document.createElement('button');btn.type='button';btn.textContent=txt;btn.onclick=fn;tools.append(btn);return btn;
 };
 mode=button(t('입체 보기','3D view'),()=>{show=!show;display()});
 button(t('위에서','Top'),()=>{show=true;yaw=0;pitch=Math.PI/2;display()});
 button(t('처음 각도','Reset view'),()=>{show=true;yaw=-.65;pitch=.5;display()});
 const help=document.createElement('small');help.textContent=t('그림을 끌거나 방향키로 회전하세요.','Drag or use arrow keys to rotate.');tools.append(help);
 const rotate=(a,b)=>{yaw=a;pitch=Math.max(.06,Math.min(Math.PI/2,b));schedule()};
 canvas.onpointerdown=e=>{if(e.button!==0)return;drag=[e.clientX,e.clientY,yaw,pitch];canvas.setPointerCapture(e.pointerId)};
 canvas.onpointermove=e=>{if(drag)rotate(drag[2]+(e.clientX-drag[0])*.009,drag[3]-(e.clientY-drag[1])*.008)};
 canvas.onpointerup=canvas.onlostpointercapture=canvas.onpointercancel=()=>drag=null;
 canvas.onkeydown=e=>{
   if(!e.key.startsWith('Arrow'))return;e.preventDefault();
   rotate(yaw+({ArrowRight:1,ArrowLeft:-1}[e.key]||0)*.12,pitch+({ArrowUp:1,ArrowDown:-1}[e.key]||0)*.12)
 };
 new MutationObserver(()=>{if(show&&!tools.hidden)schedule()}).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme','lang']});
}
function display(){
 const active=targets.has(last[0].id);
 tools.hidden=!active;canvas.hidden=!active||!show;
 document.getElementById('graph').toggleAttribute('data-folded',active&&show);
 mode.setAttribute('aria-pressed',String(show));mode.textContent=show?t('평면 그래프','2D graph'):t('입체 보기','3D view');
 if(active&&show)schedule();
}
function schedule(){
 if(frame)return;
 frame=requestAnimationFrame(()=>{frame=0;if(!canvas.hidden)paint(...last)});
}
window.drawSurface=(lab,s)=>{
 if(!box)init();
 if(lab.id!==prev){prev=lab.id;show=true;pitch=.5;yaw=-.65;drag=null}
 last=[lab,{...s}];display();
};
function paint(lab,s){
 const ctx=canvas.getContext('2d'),id=lab.id,integral=id==='double-integral',constrained=id==='lagrange',hess=id==='hessian',quad=id==='quadratic',tan=id==='tangent-plane',gradient=id==='gradient',dir=id==='directional';
 const dark=document.documentElement.dataset.theme==='dark',ink=dark?'#effaff':'#103752',amber=dark?'#ffd16c':'#bb4818',green=dark?'#78f5dd':'#06766a',navy=dark?'#96caff':'#2c579e';
 canvas.setAttribute('aria-label',lab.name+'  '+lab.formula+'  '+t('방향키로 회전','Rotate using arrow keys'));
 ctx.setTransform(2,0,0,2,0,0);ctx.lineJoin='round';ctx.lineCap='round';
 const bg=ctx.createRadialGradient(380,152,12,380,230,570);
 bg.addColorStop(0,dark?'#1b4050':'#f6fdfc');bg.addColorStop(1,dark?'#0b2237':'#e3eef7');
 ctx.fillStyle=bg;ctx.fillRect(0,0,760,450);
 const th=rad(s.angle||0),co=cos(th),si=sin(th);
 const fn=quad?(x,y)=>s.l1*(co*x+si*y)**2+s.l2*(co*y-si*x)**2:
    hess?(x,y)=>s.a*x*x+s.b*y*y:
    constrained?(x,y)=>s.a*x+s.b*y:(x,y)=>x*x+(dir?2:gradient?s.a:1)*y*y;
 const r=constrained?1.25:dir||tan?2.75:2;
 const left=integral?0:-r,right=integral?s.a:r,bottom=integral?0:-r,top=integral?s.b:r;
 const X=u=>left+(right-left)*u,Y=u=>bottom+(top-bottom)*u;
 const n=integral?s.n:30;
 const grid=range(n+1,i=>range(n+1,j=>[X(i/n),Y(j/n),fn(X(i/n),Y(j/n))]));
 let heights=grid.flat().map(p=>p[2]);
 const min=Math.min(0,...heights),max=Math.max(0,...heights),dz=max-min||1;
 const A=cos(yaw),B=sin(yaw),C=cos(pitch),S=sin(pitch),scale=Math.min(228,350/(Math.hypot(right-left,top-bottom)*S+Math.max(right-left,top-bottom)*.78*C));
 const zs=Math.min(212/dz,scale*1.5,Math.max(96,350-scale*Math.hypot(right-left,top-bottom)*S)/dz);
 function P([x,y,z]){
   const u=(x-X(.5))*scale,v=(y-Y(.5))*scale,w=(z-(max+min)*.5)*zs;
   return [380+(u*A-v*B)*zoom,231-((u*B+v*A)*S+w*C)*zoom,w*S-(u*B+v*A)*C];
 }
 function path(ps,c,w=2,fill=null,dash=[]){
   ctx.beginPath();ps.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.setLineDash(dash);
   if(fill){ctx.closePath();ctx.fillStyle=fill;ctx.fill()}
   ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke();ctx.setLineDash([]);
 }
 const curve=(ps,...args)=>path(ps.map(P),...args);
 const marker=(p,c,size=6)=>{
   let [x,y]=P(p);ctx.beginPath();ctx.arc(x,y,size,0,2*Math.PI);ctx.fillStyle=c;ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.stroke()
 };
 function label([x,y],str,c=ink,align='center',size=18){ctx.fillStyle=c;ctx.textAlign=align;ctx.font=`600 ${size}px system-ui,sans-serif`;ctx.fillText(str,x,y)}
 const floor=dark?'#365868':'#c1d8df';
 for(let i=0;i<=10;i++){
   const x=X(i/10),y=Y(i/10);
   curve([[x,bottom,min],[x,top,min]],floor,1);curve([[left,y,min],[right,y,min]],floor,1);
 }
 const list=[];
 function face(points,h,light){
  const p=points.map(P),d=p.reduce((a,r)=>a+r[2],0)/p.length;
  const c=`hsl(${211-54*h} 62% ${Math.max(22,Math.min(74,light+(dark?10:0)+h*13))}%)`;
  list.push([d,p,c]);
 }
 for(let i=0;i<n;i++)for(let j=0;j<n;j++){
   const a=grid[i][j],b=grid[i+1][j],c=grid[i+1][j+1],d=grid[i][j+1];
   if(integral){
     const z=fn((a[0]+c[0])/2,(a[1]+c[1])/2),h=z/dz;
     const lid=[a,b,c,d].map(([x,y])=>[x,y,z]);
     for(const k of [A>0?0:2,B>0?3:1]){
       let l=lid[k],r=lid[(k+1)%4];
       face([l,r,[r[0],r[1],0],[l[0],l[1],0]],h,k%2?29:36);
     }
     face(lid,h,50);
   }else{
     const gx=zs*(b[2]-a[2])/(scale*(b[0]-a[0])),gy=zs*(d[2]-a[2])/(scale*(d[1]-a[1]));
     const lit=(.66+.45*gx-.55*gy)/Math.hypot(gx,gy,1);
     face([a,b,c,d],((a[2]+c[2])/2-min)/dz,32+17*lit);
   }
 }
 list.sort((a,b)=>a[0]-b[0]);ctx.globalAlpha=integral?.98:.86;
 for(let [,p,c] of list)path(p,integral?'#bdd7dd':'#d7eff34a',integral?1:.76,c);
 ctx.globalAlpha=1;
 function on(x,y){return [x,y,fn(x,y)]}
 const sample=(F,a,b,n=100)=>range(n+1,i=>F(a+(b-a)*i/n));
 let caption=t('높이','Height')+'   z = f(x  y)';
 if(hess||quad){
   for(const k of [0,1]){
     const u=k?-si:co,v=k?co:si;
     curve(sample(t=>on(u*t,v*t),-r,r),k?navy:amber,3.4,null,k?[7,4]:[]);
   }
   if(quad){
     // March the selected level across grid edges.
     const level=+s.level;
     for(let i=0;i<n;i++)for(let j=0;j<n;j++){
       let a=[grid[i][j],grid[i+1][j],grid[i+1][j+1],grid[i][j+1]],q=[];
       a.forEach((p,k)=>{const b=a[(k+1)%4];if((p[2]<level)!==(b[2]<level)){const t=(level-p[2])/(b[2]-p[2]);q.push([p[0]+t*(b[0]-p[0]),p[1]+t*(b[1]-p[1]),level])}});
       if(q.length===2)curve(q,dark?'#fff0a2':'#ffe188',3.8);
     }
   }
   marker(on(0,0),amber);
   caption=quad?t('등고선  ','Level  ')+s.level:t('서로 직교하는 두 단면','Perpendicular sections');
 }else if(tan||gradient||dir){
   let {x,y}=s;const z=fn(x,y),gx=2*x,gy=2*(dir?2:gradient?s.a:1)*y;
   if(tan){
     const T=(u,v)=>[x+u,y+v,z+gx*u+gy*v],D=a=>T(a*co,a*si);
     curve([T(-.72,-.72),T(.72,-.72),T(.72,.72),T(-.72,.72)],amber,1.9,'#fbbf5460');
     curve([D(-1),D(1)],amber,2.6);
     const end=on(x+s.h*co,y+s.h*si);
     curve(sample(a=>on(x+a*co,y+a*si),-1,1),navy,3);
     curve([end,D(s.h)],amber,3,null,[3,3]);marker(D(s.h),amber);marker(end,navy);
     caption=t('수직 오차   ','Vertical error   ')+'h² = '+Number((s.h*s.h).toFixed(4));
   }else if(dir){
     curve(sample(a=>on(x+a*co,y+a*si),-.7,.7),amber,3.7);
     const q=on(x+.7*co,y+.7*si);marker(q,amber,5);
     caption='Dᵤf = '+Number((gx*co+gy*si).toFixed(3));
   }else{
     const arc=sample(a=>[Math.sqrt(z)*cos(a),Math.sqrt(z/s.a)*sin(a),z],0,2*Math.PI,150);
     for(let j=1;j<arc.length;j++)if([arc[j-1],arc[j]].every(p=>Math.max(Math.abs(p[0]),Math.abs(p[1]))<=r+.001))curve([arc[j-1],arc[j]],amber,3.4);
     caption='f(P) = '+Number(z.toFixed(3));
   }
   curve([[x,y,min],on(x,y)],ink,1.6,null,[4,4]);marker(on(x,y),green);
 }else if(constrained){
   const norm=Math.hypot(s.a,s.b);
   curve(sample(a=>on(cos(a),sin(a)),0,2*Math.PI),amber,3.8);
   curve(sample(a=>[cos(a),sin(a),min],0,2*Math.PI),green,2,null,[4,4]);
   if(norm)marker(on(s.a/norm,s.b/norm),amber,8);
   const p=on(co,si);marker(p,navy);curve([p,[p[0],p[1],min]],navy,1.8,null,[3,3]);
   caption='max f = '+Number(norm.toFixed(3));
 }else caption='ΔA = '+Number((s.a*s.b/(s.n*s.n)).toFixed(4));
 for(const [p,k]of [[[right,bottom,min],'x'],[[left,top,min],'y'],[[left,bottom,max],'z']]){
   const b=[left,bottom,min];curve([b,p],ink,1.3);
   const [x,y]=P(p);label([x+(k==='y'?-14:14),y+(k==='z'?-6:13)],k,ink);
 }
 label([20,32],caption,ink,'left',19);
 label([735,430],t('높이 축 자동 조정','Vertical scale adjusted'),ink,'right',15);
}
})();

