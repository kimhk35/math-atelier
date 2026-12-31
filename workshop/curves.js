import {fmt,scaled} from './model.js';
const main='var(--wk-brand)',ink='var(--wk-ink)',muted='var(--wk-muted)',paper='var(--wk-card)',line='var(--wk-border)',teal='var(--wk-green)',orange='var(--wk-orange)';
const pct=x=>fmt(100*x,2)+'%';
const input=(a,x)=>a.id==='waves'?x+'°':scaled(a.id)?String(x/10):String(x);
const natural=x=>String(x).replace(/-/g,'−');
const area=x=>{const h=x/10;return Math.sqrt(3)/2*(h*h-3*Math.max(0,h-1)**2+3*Math.max(0,h-2)**2)};
const gap=n=>n*(Math.tan(Math.PI/n)-Math.sin(Math.PI/n));
function spec(a,s,ko){
 const t=(k,e)=>ko?k:e;
 switch(a.id){
  case 'sphere':return {name:t('단면 넓이','Section area'),formula:'A = π(25 − d²)',unit:'d',f:d=>fmt(25-d*d,2),x:[-5,-3,0,3,5],y:[0,10,20,25],fmt:y=>y?y+'π':'0'};
  case 'squares':return {name:t('빗변 위 정사각형의 넓이','Area on the hypotenuse'),formula:'c² = a² + 16',unit:'a',f:x=>x*x+16,x:[1,2,3,4,5,6,7,8],y:[0,20,40,60,80],bars:true,base:()=>16};
  case 'bounds':return {name:t('외접값과 내접값의 차이','Gap between bounds'),formula:t('가로와 세로 모두 로그 눈금','Both axes use log scales'),unit:'n',f:gap,x:[3,12,48,192,768,3072],y:[.000001,.0001,.01,1,10],log:true,fmt:y=>y.toFixed(7)};
  case 'intersections':return {name:t('교점 개수','Intersections'),formula:t('x² = k 의 실근 개수','Real roots of x² = k'),unit:'k',bars:true,f:k=>1+Math.sign(k),x:[-2,-1,0,1,2,3,4,5,6,7,8,9],y:[0,1,2]};
  case 'slice':return {name:t('정육면체 단면 넓이','Cube section area'),formula:'x + y + z = t',unit:'t',f:area,x:[3,10,15,20,27],y:[0,.5,1,1.3],fmt:x=>fmt(x,5)};
  case 'fraction':return {name:t('색칠한 조각 수','Shaded pieces'),formula:'2m / 3m = 2 / 3',unit:'m',f:n=>2*n,bars:true,cap:n=>3*n,x:[1,2,3,4,5,6],y:[0,6,12,18],value:n=>(2*n)+' / '+3*n};
  case 'area':return {name:t('직사각형의 넓이','Rectangle area'),formula:'A = x(10 − x)',unit:'x',f:x=>x*(10-x),x:[1,2,3,4,5,6,7,8,9],y:[0,10,20,25],dots:true};
  case 'mean':return {name:t('평균','Mean'),second:t('중앙값','Median'),formula:'(16 + x) ÷ 5',unit:'x',f:x=>(16+x)/5,g:()=>5,value:x=>fmt((16+x)/5,1)+' / 5',x:[6,9,14,19,24],y:[4,5,6,7,8]};
  case 'dice':{
   const total=s.tosses.reduce((sum,x)=>sum+x,0),expected=n=>(6-Math.abs(n-7))/36;
   const max=total?Math.max(.2,Math.ceil(Math.max(...s.tosses)*10/total)/10):.2;
   const measured=n=>s.tosses[n-2]/total;
   return {name:t('이론','Expected'),second:t('실험','Observed'),formula:t('합이 나올 확률','Probability of a sum'),unit:t('합','Sum'),f:expected,g:total?measured:null,bars:true,x:[2,3,4,5,6,7,8,9,10,11,12],y:[0,max/2,max],fmt:pct,
    value:n=>total?pct(expected(n))+' / '+pct(measured(n)):pct(expected(n)),total}
  }
  case 'waves':return {name:'sin θ',second:'cos θ',unit:'θ',formula:'sin² θ + cos² θ = 1',f:v=>Math.sin(v*Math.PI/180),g:v=>Math.cos(v*Math.PI/180),x:[0,90,180,270,360],y:[-1,0,1],value:n=>fmt(Math.sin(n*Math.PI/180),3)+' / '+fmt(Math.cos(n*Math.PI/180),3)};
  case 'slope':return {name:s.v===0?t('접선 기울기','Tangent slope'):t('할선 기울기','Secant slope'),unit:'h',formula:s.v===0?t('h → 0 일 때 극한값','Limit as h → 0'):'m = 2 + h',f:v=>2+v/10,x:[-10,-5,0,5,12],y:[1,1.5,2,2.5,3.2]};
  case 'shear':return {name:t('옆변의 길이','Side length'),unit:'k',formula:'ℓ = √(1 + k²)',f:x=>Math.hypot(1,x/10),x:[-12,-6,0,6,12],y:[1,1.2,1.4,1.6],fmt:x=>fmt(x,4)};
 }
}
const coord=x=>fmt(x,2);
const text=(x,y,str,color=muted,size=13,anchor='middle',bold=550)=>`<text x="${coord(x)}" y="${coord(y)}" fill="${color}" font-size="${size}" font-weight="${bold}" text-anchor="${anchor}">${str}</text>`;
const segment=(x,y,u,v,color=line,width=1,dash='')=>`<line x1="${coord(x)}" y1="${coord(y)}" x2="${coord(u)}" y2="${coord(v)}" stroke="${color}" stroke-width="${width}" stroke-dasharray="${dash}"/>`;
const dot=(x,y,r,c,stroke=paper,w=2)=>`<circle cx="${coord(x)}" cy="${coord(y)}" r="${r}" fill="${c}" stroke="${stroke}" stroke-width="${w}"/>`;
const box=(x,y,w,h,color,rx=4)=>`<rect x="${coord(x)}" y="${coord(y)}" width="${coord(w)}" height="${coord(Math.max(0,h))}" rx="${rx}" fill="${color}"/>`;
const svg=body=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 440 164" aria-hidden="true">${body}</svg>`;
function axes(a,c){
 const left=c.log?72:a.id==='dice'?45:41,right=415,top=14,bottom=132;
 const x0=a.min,x1=a.max,y0=c.y[0],y1=c.y.at(-1);
 const transform=c.log?Math.log10:Number;
 const inset=c.bars?(right-left)/(x1-x0+1)/2:0;
 const l=left+inset,w=right-left-2*inset,dx=transform(x1)-transform(x0);
 const X=x=>l+w*(transform(x)-transform(x0))/dx;
 const Y=y=>bottom-(bottom-top)*(transform(y)-transform(y0))/(transform(y1)-transform(y0));
 const from=x=>c.log?x0*10**((x-l)/w*dx):x0+(x-l)/w*dx;
 return {left,right,top,bottom,X,Y,from,inset}
}
function curve(a,s,ko,pin){
 const c=spec(a,s,ko),{left,right,bottom,top,X,Y,from,inset}=axes(a,c);
 const now=s.v,cx=X(now),cy=Y(c.f(now)),f=c.f;
 const yLabel=v=>a.id==='sphere'?c.fmt(v):a.id==='dice'?pct(v):c.log&&v<.01?('10'+(v===.0001?'⁻⁴':'⁻⁶')):v;
 const xLabel=v=>natural(input(a,v));
 const width=right-left;
 let lines='',graph='',signs='';
 const y0=Y(c.y[0]);
 for(const y of c.y){
  const height=Y(y);
  lines+=segment(left,height,right,height,line,y===0?1.6:1,y===0?'':'3 4')+text(left-9,height+4,natural(yLabel(y)),muted,13,'end')
 }
 for(const x of c.x){
  const chosen=x===now;
  if(!c.bars)lines+=segment(X(x),top,X(x),bottom,line,1,'2 4');
  signs+=text(X(x),154,xLabel(x),chosen?main:muted,13,'middle',chosen?800:550)
 }
 if(c.bars){
  const w=Math.min(inset*1.31,35);
  for(let n=a.min;n<=a.max;n++){
   const val=f(n),x=X(n)-w/2;
   if(c.cap)graph+=box(x,Y(c.cap(n)),w,y0-Y(c.cap(n)),'var(--wk-softmark)');
   if(val>0){
    graph+=box(x,Y(val),w,y0-Y(val),n===now?main:'var(--wk-barmark)');
    if(c.base)graph+=box(x,Y(c.base(n)),w,y0-Y(c.base(n)),n===now?teal:'var(--wk-lowmark)',2)
   }else graph+=dot(X(n),y0,3,muted,paper,1)
  }
 }
 const trace=(fn,color,dotted=false,fill=false)=>{
  const count=a.max-a.min;
  const list=c.bars?c.x:c.log?Array.from({length:250},(_,i)=>from(left+width*i/249)):Array.from({length:161},(_,i)=>a.min+i*count/160);
  const d=list.map((x,i)=>(i?'L':'M')+coord(X(x))+' '+coord(Y(fn(x)))).join('');
  if(fill){
   const base=Y(c.y.includes(0)?0:c.y[0]);
   graph+=`<defs><linearGradient id="wk-fill" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${main}" stop-opacity=".19"/><stop offset="1" stop-color="${main}" stop-opacity=".025"/></linearGradient></defs><path d="${d} L${right} ${base} H${left}Z" fill="url(#wk-fill)"/>`
  }
  graph+=`<path d="${d}" fill="none" stroke="${color}" stroke-linecap="round" stroke-linejoin="round" stroke-width="${dotted?2.2:2.85}" ${dotted?'stroke-dasharray="5 5"':''}/>`
 };
 if(!c.bars)trace(f,main,false,true);
 if(c.g)trace(c.g,teal,!c.bars);
 if(c.dots||a.id==='dice'&&c.g)for(const n of c.x)graph+=dot(X(n),Y(c.g?c.g(n):f(n)),3.6,c.g?teal:main,paper,1.6);
 if(a.id==='slope'&&s.v!==0)graph+=dot(X(0),Y(2),5,paper,orange,2.4);
 if(pin!==null){
  const x=X(pin),y=Y(f(pin));
  signs+=segment(x,bottom,x,y,orange,2,'3 3')+dot(x,y,6,orange,paper,2);
  if(c.g)signs+=dot(x,Y(c.g(pin)),4,orange);
  if(pin!==now)signs+=segment(x,y,cx,y,orange,1.2,'3 4')
 }
 if(a.id==='sphere'&&pin===null&&Math.abs(now)>.2){
  signs+=segment(X(-now),cy,cx,cy,teal,1.4,'4 4')+dot(X(-now),cy,4.4,paper,teal,2)
 }
 signs+=segment(cx,top,cx,bottom,main,1.3,'4 4');
 if(c.g)signs+=dot(cx,Y(c.g(now)),5.1,teal);
 signs+=`<circle cx="${coord(cx)}" cy="${coord(cy)}" r="12" fill="${main}" opacity=".15"/>`+dot(cx,cy,6.4,main,paper,2.6);
 const title=c.name+(c.g?' / '+c.second:'');
 const selected=c.value?c.value(now):c.fmt?c.fmt(f(now)):fmt(f(now),4);
 const foot=c.unit+' = '+natural(input(a,now));
 return {drawing:svg(lines+graph+signs),title,selected,foot,formula:c.formula,pick:x=>from(Math.min(Math.max(left,x),right)),total:c.total,second:!!c.g}
}
function section(s,ko){
 const t=(k,e)=>ko?k:e,d=s.v,r=Math.sqrt(Math.max(0,25-d*d)),x=103,y=82,R=73,X=x+r*R/5,Y=y-d*R/5;
 let drawing=dot(x,y,R,'var(--wk-tint)',main,2.1);
 drawing+=segment(x,y-R,x,y+R,muted,1,'3 4')+segment(x-R,y,x+R,y,muted,1,'3 4');
 drawing+=`<path d="M${x} ${y} V${Y} H${X}Z" fill="${teal}" fill-opacity=".17"/>`;
 drawing+=segment(2*x-X,Y,x,Y,orange,1.8,'3 3')+segment(x,Y,X,Y,orange,3.2)+segment(x,y,x,Y,teal,3.2)+segment(x,y,X,Y,main,3.2);
 if(Math.abs(d)>.7&&r>.8){
  const dy=Math.sign(d)*8;
  drawing+=`<path d="M${x} ${Y+dy}h8v${-dy}" fill="none" stroke="${muted}" stroke-width="1.6"/>`
 }
 drawing+=dot(x,y,4,ink)+dot(x,Y,4,teal)+dot(X,Y,5,main);
 drawing+=text(207,30,t('구의 반지름','Sphere radius'),muted,14,'start')+text(419,30,'R = 5',main,17,'end',750);
 drawing+=text(207,64,t('중심과 단면 사이 거리','Distance to plane'),muted,14,'start')+text(419,64,'|d| = '+Math.abs(d),teal,17,'end',740);
 drawing+=text(207,98,t('단면 반지름','Slice radius'),muted,14,'start')+text(419,98,'r '+(Number.isInteger(r)?'= ':'≈ ')+fmt(r),orange,17,'end',750);
 drawing+=segment(206,112,419,112,line,1.2)+text(312,142,fmt(r*r,2)+' + '+fmt(d*d,2)+' = 25',ink,18,'middle',720);
 return {drawing:svg(drawing),title:t('중심을 지나는 단면','Through the centre'),selected:'r² + d² = 5²',foot:'d = '+d,formula:t('주황색 선을 위아래로 옮기세요','Move the orange chord up or down'),pick:(mx,my)=>(y-my)*5/R};
}
export {curve,section};
