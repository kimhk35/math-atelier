import {cutAt} from '../gallery/studio.js';
const blue='#2456e9',seagreen='#008579',gold='#c65c04',ink='#192c53',muted='#4b6286',grid='#c9d8f3';
const tau=2*Math.PI,fmt=(n,d=3)=>Number(n.toFixed(d));
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const point=p=>p.map(t=>fmt(t,2)).join(',');
const line=(a,b,c=muted,w=1.5,dash='')=>`<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${c}" stroke-width="${w}" stroke-dasharray="${dash}"/>`;
const path=(pts,f='none',c=blue,w=2.5)=>`<polygon points="${pts.map(point).join(' ')}" fill="${f}" stroke="${c}" stroke-width="${w}" stroke-linejoin="round"/>`;
const trace=(n,fn,col,w=3)=>`<polyline points="${seq(n+1,i=>point(fn(i/n))+' ')}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const text=(x,y,str,color=ink,size=20,align='middle',weight=650)=>`<text x="${x}" y="${y}" text-anchor="${align}" fill="${color}" font-family="inherit" font-size="${size}" font-weight="${weight}">${str}</text>`;
const rect=(x,y,w,h,c,r=5)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
const dot=(p,c=blue,r=5)=>`<circle cx="${p[0]}" cy="${p[1]}" r="${r}" stroke="white" stroke-width="2" fill="${c}"/>`;
const ring=(x,y,r,c,f='none',w=2)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${c}" stroke-width="${w}"/>`;
const grad=(id,colors)=>`<linearGradient x1="0" y1="0" x2=".8" y2="1" id="${id}">${colors.map((c,i)=>`<stop offset="${i/(colors.length-1)}" stop-color="${c}"/>`).join('')}</linearGradient>`;
let serial=0;
function defs(uid){
 return `<defs>${grad(uid+'blue',['#94d5ff','#427bf8','#233fe0'])}${grad(uid+'green',['#7df5db','#16c8af','#008f91'])}${grad(uid+'gold',['#ffe094','#ffb459','#ff8236'])}${grad(uid+'glass',['#e5f3ffb5','#6ad8f865','#1d6bdc99'])}
 <radialGradient id="${uid}shade"><stop stop-color="#1a3e96" stop-opacity=".25"/><stop offset="1" stop-color="#264991" stop-opacity="0"/></radialGradient>
 <clipPath id="${uid}graph"><rect x="36" y="24" width="586" height="310"/></clipPath></defs>`;
}
function plate(pts,c,edge,thick=8){
 const drop=pts.map(([x,y])=>[x,y+thick]);
 return path(drop,edge,edge,1)+path(pts,c,'#ffffffc8',1.4)
}
function values(id,n,ko){
 const t=(k,e)=>ko?k:e,v=n/10;
 switch(id){
 case 'bounds':{
  const a=Math.PI/n,lo=n*Math.sin(a),hi=n*Math.tan(a);
  return [[t('내접','Inscribed'),lo.toFixed(7)], [t('외접','Circumscribed'),hi.toFixed(7)], [t('차이','Gap'),(hi-lo).toFixed(7)]]
 }
 case 'sphere':return [[t('단면 반지름','Radius'),fmt(Math.sqrt(25-n*n))],[t('단면 넓이','Area'),(25-n*n)?fmt(25-n*n,2)+'π':0],[t('대원과의 넓이 비','Area ratio'),fmt(4*(25-n*n),2)+'%']];
 case 'squares':return [['a²',n*n],['b²',16],['c²',n*n+16]];
 case 'slice':{
  const pts=cutAt(v),o=[v/3,v/3,v/3];let S=0;
  for(let j=0;j<pts.length;j++){const [x,y]=pts[j],[a,b]=pts[(j+1)%pts.length];S+=x*b-a*y}
  return [['x + y + z',v],[t('꼭짓점','Vertices'),pts.length],[t('단면 넓이','Area'),fmt(Math.sqrt(3)*Math.abs(S)/2,5)]]
 }
 case 'fraction':return [[t('색칠한 조각','Shaded'),2*n],[t('전체 조각','Total'),3*n],[t('분수','Fraction'),2*n+'/'+(3*n)]];
 case 'area':return [[t('가로','Width'),n],[t('세로','Height'),10-n],[t('넓이','Area'),n*(10-n)]];
 case 'mean':return [[t('합','Sum'),16+n],[t('중앙값','Median'),5],[t('평균','Mean'),(16+n)/5]];
 case 'dice':return [[t('합','Sum'),n],[t('경우의 수','Ways'),6-Math.abs(n-7)],[t('확률','Probability'),(6-Math.abs(n-7))+'/36']];
 case 'intersections':return [['k',n],[t('교점 개수','Count'),1+Math.sign(n)],[t('실근','Real roots'),n<0?'∅':n===0?'0':'±'+fmt(Math.sqrt(n),4)]];
 case 'waves':return [['θ',n+'°'],['cos θ',fmt(Math.cos(n*Math.PI/180),4)],['sin θ',fmt(Math.sin(n*Math.PI/180),4)]];
 case 'slope':return [['h',v],['Δy',fmt(2*v+v*v)],[n?t('할선 기울기','Secant'):t('접선 기울기','Tangent'),fmt(2+v)]];
 case 'shear':return [['k',v],[t('높이','Height'),1],[t('넓이','Area'),1]];
 }
}
function polygon(s,fill,t){
 const n=s.v,a=Math.PI/n,L=n*Math.sin(a),U=n*Math.tan(a);
 const flat=s.angle||0,showIn=s.layer!=='out',showOut=s.layer!=='in';
 const outerR=Math.min(161,141/Math.cos(a)),R=outerR*Math.cos(a);
 const x=202,y=184,sy=1-.45*flat;
 const P=(q,r)=>[x+Math.sin(q)*r,y-Math.cos(q)*r*sy];
 const inner=Array.from({length:n},(_,i)=>P((2*i+1)*a,R));
 const outer=Array.from({length:n},(_,i)=>P(2*i*a,outerR));
 let out=`<ellipse cx="202" cy="${y+sy*outerR+12}" rx="164" ry="17" fill="${fill('shade')}"/>`;
 // The top face uses the true radii. The displaced outlines only give the plate a rim.
 if(showOut)out+=plate(outer,fill('gold'),'#c96a17',4+flat*12);
 out+=`<ellipse cx="${x}" cy="${y}" rx="${R}" ry="${R*sy}" fill="#f7fbff" stroke="${blue}" stroke-width="2.8"/>`;
 if(showIn)out+=path(inner,fill('green'),'#087c82',1.5);
 if(s.guides){
  if(n<=32&&showIn)out+=inner.map(q=>line([x,y],q,'#ffffff85',1.3)).join('');
  if(n<=24&&showOut)out+=outer.map(q=>dot(q,'#dc6410',3.3)).join('');
  if(n<=24&&showIn)out+=inner.map(q=>dot(q,'#01665c',3.7)).join('');
  if(showIn)out+=path([[x,y],inner[0],inner.at(-1)],'#0654812c','#126497',1.4);
  out+=line([x,y],outer[0],ink,1.6,'4 4')+line([x,y],inner[0],ink,1.9)+dot([x,y],ink,5);
 }
 out+=text(x,369,'n = '+n,ink,19);
 if(s.zoom){
  // Chord y=cos(a) and the tangents at the endpoints. Rescale both axes deliberately.
  const h=Math.sin(a),c=Math.cos(a),X=t=>510+108*t,Y=t=>166-98*(t-1)/(1/c-1);
  const at=t=>[X(t),Y(Math.sqrt(Math.max(0,1-h*h*t*t)))];
  out+=rect(373,12,274,355,'#ffffffcd',17)+text(510,46,t('한 변을 확대하면','One side up close'),ink,20);
  if(showOut)out+=trace(2,w=>[X(2*w-1),Y((1-h*h*Math.abs(2*w-1))/c)],gold,4.4);
  out+=trace(96,w=>at(2*w-1),blue,3.6);
  if(showIn)out+=line(at(-1),at(1),seagreen,4.5);
  out+=dot(at(-1),ink)+dot(at(1),ink)+line([510,Y(c)],[510,68],muted,1.5,'3 4')+text(510,301,t('세로 차이를 키운 그림','Vertical gap exaggerated'),muted,16)+text(510,340,'Δ ≈ '+(U-L).toFixed(7),blue,22);
 }else{
  out+=rect(376,9,266,362,'#ffffffc7',18);
  const read=(i,label,val,col,on)=>`<g opacity="${on?1:.27}">${rect(397,37+i*97,18,7,col,3)}${text(426,47+i*97,label,col,17,'start')}${text(397,87+i*97,val,col,29,'start',740)}</g>`;
  out+=read(0,t('외접 다각형','Circumscribed'),U.toFixed(7),gold,showOut)+read(1,t('원주율','Circle'),'π ≈ 3.1415927',blue,true)+read(2,t('내접 다각형','Inscribed'),L.toFixed(7),seagreen,showIn);
  for(let y of [110,207,304])out+=line([398,y],[619,y],grid);
  out+=text(509,345,t('차이 ','Gap ')+(U-L).toFixed(7),ink,21);
 }
 return out
}
function cube(s,fill,t){
 const p=s.pitch,cs=Math.cos(p),sn=Math.sin(p),si=Math.sin(s.yaw),co=Math.cos(s.yaw);
 const T=s.v/10;
 const project=([x,y,z])=>{x-=.5;y-=.5;z-=.5;let a=x*co-y*si,b=x*si+y*co;return [257+201*a,188+201*(b*sn-z*cs),b*cs+z*sn]};
 const V=Array.from({length:8},(_,i)=>[i&1,(i>>1)&1,i>>2]),R=V.map(project),points=cutAt(T);
 const groups=[[0,1,3,2],[4,5,7,6],[0,1,5,4],[2,3,7,6],[0,2,6,4],[1,3,7,5]].map(v=>[v,v.reduce((a,i)=>a+R[i][2],0)]);
 let svg=`<ellipse cx="257" cy="354" rx="174" ry="20" fill="${fill('shade')}"/>`;
 const face=([v,z])=>path(v.map(i=>R[i].slice(0,2)),z<0?'#1b4ec61a':'#3e9cfa24',z<0?'#5c8bd6':'#2456ad',z<0?1.2:2.1);
 svg+=groups.filter(x=>x[1]<0).map(face).join('');
 const poly=points.map(project).map(x=>x.slice(0,2));
 if(s.guides)svg+=line(R[0],R[7],muted,2,'5 5');
 svg+=plate(poly,fill('gold'),'#bc5c00',4)+path(poly,'none',gold,2);
 svg+=groups.filter(x=>x[1]>=0).map(face).join('')+R.map(q=>dot(q,blue,4)).join('')+poly.map(q=>dot(q,gold,5)).join('');
 const S=points.map(([x,y,z])=>[537+102*(x-y)/Math.sqrt(2),173-102*(2*z-x-y)/Math.sqrt(6)]);
 svg+=text(537,68,t('단면을 정면에서','Section'),muted,18)+path(S,fill('gold'),gold,2)+S.map(q=>dot(q,gold,4)).join('')+text(537,286,points.length===3?t('정삼각형','Triangle'):T===1.5?t('정육각형','Regular hexagon'):t('육각형','Hexagon'),ink,21)+text(537,322,'x + y + z = '+T,blue,19);
 return svg;
}
function geometry(id,s,fill,t){
 const n=s.v;
 let svg='';
 if(id==='bounds')return polygon(s,fill,t);
 if(id==='slice')return cube(s,fill,t);
 if(id==='squares'){
  const a=n,b=4,scale=Math.min(382/(a+2*b),308/(b+2*a)),c=a*a+b*b;
  const xy=(x,y)=>[224+(x-a/2)*scale,181+(y+b/2)*scale];
  const square=(x,y,u,v,m,pigment,edge,num)=>{
    const P=(i,j)=>xy(x+i*u+j*v,y+i*v-j*u);
    let f=plate([P(0,0),P(1,0),P(1,1),P(0,1)],fill(pigment),edge,6);
    if(s.guides&&m>0)f+=seq(m-1,k=>line(P(0,(k+1)/m),P(1,(k+1)/m),'#ffffff93',1.4)+line(P((k+1)/m,0),P((k+1)/m,1),'#ffffff93',1.4));
    const p=P(.5,.5);return f+ring(p[0],p[1],Math.min(20,Math.sqrt(num)*scale*.43),'white','#ffffffee',1)+text(p[0],p[1]+6,num,edge,18)
  };
  svg=square(a,0,-a,0,a,'green','#086762',a*a)+square(0,0,0,-b,b,'blue','#10349c',16)+square(0,-b,a,b,Number.isInteger(Math.sqrt(c))?Math.sqrt(c):0,'gold','#944608',c);
  svg+=path([xy(0,0),xy(a,0),xy(0,-b)],'#f9fbff',ink,2.5)+line(xy(.34,0),xy(.34,-.34),ink,1.5)+line(xy(.34,-.34),xy(0,-.34),ink,1.5);
  svg+=text(543,111,'a² + b² = c²',ink,24)+text(543,165,n+'² + 4²',blue,31)+line([471,192],[615,192],grid,2)+text(543,237,'c² = '+c,gold,28)+text(543,280,'c '+(Number.isInteger(Math.sqrt(c))?'= ':'≈ ')+fmt(Math.sqrt(c)),muted,20);
 }else if(id==='area'){
  const a=n,b=10-n,w=a*32,h=b*32,x=226-w/2,y=181-h/2;
  svg=plate([[x,y],[x+w,y],[x+w,y+h],[x,y+h]],fill('blue'),'#183fbd',9);
  if(s.guides)svg+=seq(a-1,i=>line([x+(i+1)*32,y],[x+(i+1)*32,y+h],'#fff',1.4))+seq(b-1,i=>line([x,y+32*(i+1)],[x+w,y+32*(i+1)],'#fff',1.4));
  svg+=text(x-26,187,b,blue,24)+text(226,y-13,a,blue,24)+text(526,104,t('둘레','Perimeter')+' 20',muted,20)+text(526,157,a+' × '+b,ink,30)+text(526,209,a*b,blue,43);
  svg+=seq(9,i=>rect(416+25*i,318-(i+1)*(9-i)*2.7,19,(i+1)*(9-i)*2.7,i+1===a?fill('gold'):fill('blue'),3))+text(526,349,t('가로에 따른 넓이','Area by width'),muted,16);
 }else if(id==='fraction'){
  for(const [i,m] of [[0,1],[1,n]]){
   const y=72+158*i;
   svg+=seq(3*m,j=>{const x=64+178*j/m,w=178/m-2;
    return plate([[x,y],[x+w,y],[x+w,y+69],[x,y+69]],j<2*m?fill(i?'gold':'blue'):'#e3ebfc',j<2*m?i?'#bd5a09':'#233fbd':'#b6c9e4',7)});
   svg+=text(330,i?352:52,(2*m)+' / '+(3*m),i?gold:blue,26);
  }
  svg+=line([420,53],[420,322],ink,1.6,'4 4')+text(330,200,'× '+n,ink,22);
 }else if(id==='shear'){
  const k=n/10,x=221-81*k,y=274,z=162,q=x+k*z;
  svg+=path([[x,y],[x+z,y],[x+z,y-z],[x,y-z]],'#c6d8ff66','#a4bdeb',2);
  svg+=plate([[x,y],[x+z,y],[q+z,y-z],[q,y-z]],fill('green'),'#056e75',6);
  if(s.guides)svg+=seq(3,i=>line([x+(i+1)*z/4,y],[q+(i+1)*z/4,y-z],'#fafafaac')+line([x+(i+1)*k*z/4,y-(i+1)*z/4],[x+z+(i+1)*k*z/4,y-(i+1)*z/4],'#fafafaac'));
  svg+=line([q,y-z],[q,y],ink,2,'4 4')+dot([q,y-z],gold,8)+text(x+z/2,312,'1',ink,22)+text(q+z/2,82,'k = '+k,blue,22)+text(551,158,'det = 1',blue,25)+text(551,208,t('넓이 1','Area 1'),ink,21);
 }
 return svg;
}
function chart(id,s,fill,t,uid){
 const n=s.v;
 let g='';
 if(id==='mean'){
   const mean=(16+n)/5,y=m=>321-11.2*m;
   g+=seq(6,i=>line([56,y(5*i)],[504,y(5*i)],grid,1)+text(38,y(5*i)+6,5*i,muted,15));
   g+=[2,3,5,6,n].map((a,i)=>rect(77+i*86,y(a),57,321-y(a),fill(i===4?'gold':'blue'),6)+text(106+i*86,351,a,i===4?gold:blue,22)).join('');
   g+=line([55,y(5)],[506,y(5)],seagreen,3,'5 4')+line([55,y(mean)],[506,y(mean)],gold,2.4,mean===5?'3 7':'');
   g+=text(574,119,t('평균','Mean'),gold,18)+text(574,157,mean,gold,30)+text(574,236,t('중앙값','Median'),seagreen,18)+text(574,271,5,seagreen,30)
 }else if(id==='dice'){
   const count=6-Math.abs(n-7);
   g=seq(6,i=>text(98+50*i,42,i+1,blue,19)+text(46,84+i*50,i+1,seagreen,19));
   g+=seq(36,i=>{
    let a=i%6,b=Math.floor(i/6),x=98+a*50,y=79+b*50,hit=a+b+2===n;
    return rect(x-22,y-22,44,44,hit?fill('gold'):'#d7e6fd',8)+text(x,y+7,a+b+2,hit?'#542906':'#476184',19)
   });
   if(s.pair){
    const [a,b]=s.pair;
    g+=`<rect x="${76+(a-1)*50}" y="${57+(b-1)*50}" width="44" height="44" rx="8" fill="none" stroke="${ink}" stroke-width="3.5"/>`;
    g+=text(519,35,a+' + '+b+' = '+n,gold,24);
   }
   g+=text(519,74,t('경우의 수','Outcomes'),muted,18)+text(519,127,count+' / 36',blue,36)+seq(11,i=>{const k=6-Math.abs(i-5);return rect(403+21*i,298-19*k,16,19*k,i+2===n?fill('gold'):fill('blue'),4)})+text(410,324,'2')+text(516,324,'7')+text(621,324,'12');
 }else if(id==='waves'){
   const a=n*Math.PI/180,pt=[154+111*Math.cos(a),187-111*Math.sin(a)],q=[304+n/360*306,pt[1]];
   g=ring(154,187,111,blue,'#cff2ff8a',2.2)+line([23,187],[640,187])+line([154,54],[154,317])+line([304,54],[304,317]);
   g+=trace(125,u=>[304+u*306,187-111*Math.sin(tau*u)],'#9ebbed',3)+trace(Math.max(2,Math.ceil(n/3)),u=>[304+u*306*n/360,187-111*Math.sin(a*u)],blue,4);
   g+=line([154,187],pt,blue,3)+line(pt,q,gold,1.8,'5 4')+line([q[0],187],q,gold,2.6)+dot(pt,gold,7)+dot(q,gold,7)+text(154,350,n+'°',blue,23)+text(465,38,'sin '+n+'° '+(Math.abs(Math.sin(a)*2-Math.round(Math.sin(a)*2))<1e-6?'= ':'≈ ')+fmt(Math.sin(a),4),ink,22)+seq(5,i=>text(304+76.5*i,342,i*90+'°',muted,16));
 }else{
  const horizontal=id==='intersections',h=n/10,m=2+h;
  const P=horizontal?((x,y)=>[330+82*x,268-y*24]):((x,y)=>[164+x*183,282-y*51]);
  if(s.guides){
   for(let i=-4;i<=4;i++)g+=line([P(i,0)[0],24],[P(i,0)[0],334],grid,1);
   for(let j=-2;j<=10;j++)g+=line([36,P(0,j)[1]],[622,P(0,j)[1]],grid,1)
  }
  g+=line([36,P(0,0)[1]],[622,P(0,0)[1]],muted,1.6)+line([P(0,0)[0],22],[P(0,0)[0],334],muted,1.6)+trace(145,u=>{const x=horizontal?7*u-3.5:3.3*u-.75;return P(x,x*x)},blue,4);
  if(horizontal){
   g+=line(P(-4,n),P(4,n),gold,3.2);
   for(const a of n<0?[]:n===0?[0]:[-Math.sqrt(n),Math.sqrt(n)]){
    const p=P(a,n);g+=line(p,P(a,0),gold,1.8,'5 5')+dot(p,gold,7);
   }
  }else{
   g+=line(P(-1,-3),P(3,5),seagreen,2.8,'6 4')+line(P(-1,1-2*m),P(3,1+2*m),gold,3.5);
   if(n!==0)g+=line(P(1,1),P(1+h,1),gold,2,'5 4')+line(P(1+h,1),P(1+h,(1+h)**2),gold,2,'5 4')+dot(P(1+h,(1+h)**2),gold,7);
   g+=dot(P(1,1),blue,7)
  }
  g=`<g clip-path="url(#${uid}graph)">${g}</g>`+text(636,P(0,0)[1]+5,'x',ink,17)+text(P(0,0)[0]-11,29,'y',ink,17)+(horizontal?'':text(87,66,'y = x²',blue,22));
  if(horizontal)g+=text(330,367,n<0?t('실근 없음','No real roots'):n===0?'x = 0':'x '+(Number.isInteger(Math.sqrt(n))?'= ':'≈ ')+'±'+fmt(Math.sqrt(n)),blue,22)+text(533,367,'k = '+n,gold,20)+text(114,367,'y = x²',blue,21);
  else g+=text(329,365,(n?t('할선 기울기','Secant slope'):t('접선 기울기','Tangent slope'))+' = '+fmt(2+h),gold,23)+text(91,117,'h = '+h,ink,21)
 }
 return g
}
function graphic(id,s,ko){
 const uid='wsGraph'+(++serial)+'_',fill=name=>'url(#'+uid+name+')',t=(a,b)=>ko?a:b;
 const body=geometry(id,s,fill,t)||chart(id,s,fill,t,uid);
 return `<svg viewBox="0 0 660 380" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${defs(uid)}${body}</svg>`
}
export {graphic,values,fmt};
