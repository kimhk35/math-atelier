/* Orthographic sections and linked diagrams. All measurements are in model coordinates. */
const span=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const prec=x=>+x.toFixed(3);
const line=([x,y],[a,b],c='#9bc3ce',w=1.4,d='',opacity=1)=>`<path d="M${x} ${y}L${a} ${b}" stroke="${c}" stroke-width="${w}" fill="none" opacity="${opacity}" ${d?`stroke-dasharray="${d}"`:''}/>`;
const poly=(ps,c,s='none',w=1,opacity=1)=>`<polygon points="${ps.map(p=>p.slice(0,2).map(prec).join(',')).join(' ')}" fill="${c}" stroke="${s}" stroke-width="${w}" fill-opacity="${opacity}" stroke-linejoin="round"/>`;
const dot=([x,y],r=4.8,c='#ffcf72')=>`<circle cx="${x}" cy="${y}" r="${r+4}" fill="${c}" opacity=".17"/><circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="#fff5da" stroke-width="1.6"/>`;
const label=(x,y,t,c='#e1f5fc',s=19,anchor='middle')=>`<text x="${x}" y="${y}" fill="${c}" text-anchor="${anchor}" font-size="${s}" font-family="inherit" font-weight="600">${t}</text>`;
const ice='#76ede1',sun='#ffd17d',blue='#8bb7ff';
const vertices=Array.from({length:8},(_,i)=>[i&1,(i>>1)&1,(i>>2)&1]);
const edges=vertices.flatMap((p,i)=>[1,2,4].filter(bit=>!(i&bit)).map(bit=>[i,i|bit]));
const tau=Math.PI*2;
function cutAt(t){
 const pts=[];
 for (const [i,j] of edges){
  const p=vertices[i],v=t-p[0]-p[1]-p[2];
  if(v<0||v>1) continue;
  const q=p.map((x,k)=>x+v*(vertices[j][k]-x));
  if(!pts.some(a=>a.every((x,k)=>x===q[k])))pts.push(q);
 }
 const bearing=([x,y,z])=>Math.atan2((2*z-x-y)/Math.sqrt(3),x-y);
 return pts.sort((a,b)=>bearing(a)-bearing(b));
}
function slice(t,yaw,pitch,id,ko){
 const ca=Math.cos(yaw),sa=Math.sin(yaw),ce=Math.cos(pitch),se=Math.sin(pitch);
 const P=([a,b,c])=>{
  const x=a-.5,y=b-.5,z=c-.5;
  return [prec(278+174*(ca*y-sa*x)),prec(154+174*((ca*x+sa*y)*se-ce*z)),(ca*x+sa*y)*ce+z*se];
 };
 const V=vertices.map(P), pts=cutAt(t), tip=pts.map(P);
 const tris=[[0,1,3,2],[4,5,7,6],[0,1,5,4],[2,3,7,6],[0,2,6,4],[1,3,7,5]];
 const front=tris.filter(f=>f.reduce((sum,k)=>sum+V[k][2],0)>.00001);
 const edge=(a,b,vis)=>vis?line(V[a],V[b],'#73c9ff',4.4,'',.22)+line(V[a],V[b],'#b5f4ff',1.7):line(V[a],V[b],'#8bdffe',1.3,'5 5',.69);
 const face=(f,k)=>poly(f.map(i=>V[i]),`url(#${id}f${k})`,'none',0,.88);
 let back='',near='',marks='';
 for (const [i,j] of edges){
  const show=front.some(f=>f.includes(i)&&f.includes(j));
  if(show)near+=edge(i,j,true);else back+=edge(i,j,false);
  if(show)for(let a of [.25,.5,.75]){
   const p=vertices[i].map((v,k)=>v+a*(vertices[j][k]-v));
   const [x,y]=P(p);
   marks+=`<circle r="1.4" cx="${x}" cy="${y}" fill="#defaff"/>`;
  }
 }
 const T=pts.map(([x,y,z])=>[497+46*(x-y)/Math.sqrt(2),131-46*(2*z-x-y)/Math.sqrt(6)]);
 const right=tip.reduce((a,b)=>a[0]>b[0]?a:b);
 const name=pts.length===3?(ko?'정삼각형':'Equilateral triangle'):t===1.5?(ko?'정육각형':'Regular hexagon'):(ko?'육각형':'Hexagon');
 const ring=span(72,k=>{
  const a=tau*k/72,at=r=>[278+r*Math.cos(a),154+r*.67*Math.sin(a)];
  return line(at(196),at(k%6===0?207:201),'#82c8da',k%6===0?1.6:1,'',k%6===0?.64:.27);
 });
 const planePoint=(a,b)=>P([a,b,t-a-b]);
 const planeGrid=span(9,k=>{
  const a=k/8,lo=Math.max(0,t-a-1),hi=Math.min(1,t-a);
  if(hi<=lo)return '';
  const p=planePoint(a,lo),q=planePoint(a,hi),r=planePoint(lo,a),s=planePoint(hi,a);
  return line(p,q,'#fff2b9',.85,'',.5)+line(r,s,'#fff2b9',.85,'',.5);
 });
 const grad=(n,c,d,a,b)=>`<linearGradient id="${id}${n}" x2=".75" y2="1"><stop stop-color="${c}" stop-opacity="${a}"/><stop offset="1" stop-color="${d}" stop-opacity="${b}"/></linearGradient>`;
 return {caption:name,desc:`${name} / x + y + z = ${t}`,svg:`<defs>${grad('f0','#adfaff','#2391dc',.24,.11)}${grad('f1','#379bfb','#1debd0',.15,.25)}${grad('f2','#b1feff','#138cb3',.22,.05)}${grad('gold','#fff3b3','#ff922c',.97,.9)}<radialGradient id="${id}h"><stop stop-color="#24aeca" stop-opacity=".4"/><stop offset="1" stop-color="#25699e" stop-opacity="0"/></radialGradient></defs>
 <ellipse cx="278" cy="154" rx="240" ry="162" fill="url(#${id}h)"/>
 <g transform="rotate(-13 278 154)">${ring}<ellipse cx="278" cy="154" rx="193" ry="129" stroke="#78bbd0" fill="none" opacity=".25"/></g>
 ${line([278,0],[278,309],'#a0edff',1,'3 5',.4)}${line([60,154],[422,154],'#a0edff',1,'3 5',.32)}
 ${back}${line(P([0,0,0]),P([1,1,1]),'#e4ffff',1.2,'3 4',.56)}
 ${front.map(face).join('')}${poly(tip,'none','#ffd376',10,.5).replace('stroke-width="10"','stroke-width="10" opacity=".13"')}${poly(tip,`url(#${id}gold)`,'#ffe7a9',2.5,.94)}${planeGrid}
 ${near}${marks}${V.map(([x,y])=>`<circle r="2.6" cx="${x}" cy="${y}" fill="#defaff"/>`).join('')}
 ${tip.map(p=>dot(p,4.1,'#fdab36')).join('')}
 ${line(right,[436,131],sun,1.1,'3 4',.75)}${line([436,131],[453,131],sun,1.1,'',.7)}
 <circle cx="497" cy="131" r="44" fill="#102b3c" stroke="#749aaa" stroke-width=".85"/>
 ${poly(T,'#f8b955',sun,1.7,.3)}${T.map(a=>dot(a,1.7)).join('')}${label(497,198,ko?'단면':'SECTION',sun,15)}
 ${label(13,36,'x + y + z',ice,16,'start')}${label(13,60,'= '+t.toFixed(1),sun,21,'start')}`};
}
function plot(kind,v,id,ko,yaw,pitch){
 const t=(a,b)=>ko?a:b;
 
 if(kind==='slice')return slice(v/10,yaw,pitch,id,ko);
 let svg='',caption='',desc='';
 const panel=(x,y,w,h,c,r=6,opacity=1)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" opacity="${opacity}"/>`;
 const axes=(left,bottom,right,top)=>line([left,bottom],[right,bottom],'#93b5cb')+line([left,bottom],[left,top],'#93b5cb');
 const trace=(n,f,c,w=3)=>`<polyline points="${span(n,i=>f(i/(n-1)).map(prec).join(',')+' ')}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
 if(kind==='fraction'){
  const bar=(y,n,c)=>span(3*n,i=>{
   const x=55+150*i/n,w=150/n;
   return panel(x,y+5,w-2,58,'#071e2c',3)+panel(x,y,w-2,56,i<2*n?c:'#446279',3)+line([x+3,y+2],[x+w-5,y+2],'#f1ffff',1.6,'',.62);
  });
  svg=bar(60,1,ice)+bar(197,v,sun)+line([355,39],[355,275],'#fef5c6',1.5,'4 5')+label(205,40,'2 / 3',ice,23)+label(205,290,`${2*v} / ${3*v}`,sun,24)+label(280,168,`× ${v}`,'#ecf0f7',22);
  caption=`2/3 = ${2*v}/${3*v}`;
 }else if(kind==='area'){
  const w=26*v,h=26*(10-v),x=280-w/2,y=155-h/2;
  svg=poly([[x,y],[x+w,y],[x+w,y+h],[x,y+h]],'#167c82',ice,2,.6)+span(v-1,i=>line([x+(i+1)*26,y],[x+(i+1)*26,y+h],ice,1,'',.52))+span(9-v,i=>line([x,y+(i+1)*26],[x+w,y+(i+1)*26],ice,1,'',.52))+label(x-24,161,10-v,sun,21)+label(280,y-9,v,sun,21)+label(280,y+h+27,`${v} × ${10-v} = ${v*(10-v)}`,ice,18);
  caption=v*(10-v)+t('칸',' squares');
 }else if(kind==='mean'){
  const mean=(16+v)/5;
  svg=axes(58,263,514,41)+span(5,i=>{const n=[2,3,5,6,v][i],x=85+i*88,y=263-n*9;return panel(x,y,53,n*9,i===4?sun:blue,4)+label(x+26,290,n,i===4?sun:blue,19)})+line([58,218],[514,218],ice,2,'5 4')+line([58,263-mean*9],[514,263-mean*9],sun,2.5)+label(149,30,t('평균 ','Mean ')+mean,sun,21)+label(383,30,t('중앙값 5','Median 5'),ice,21);
  caption=mean===5?t('평균 = 중앙값 = 5','Mean = median = 5'):t('평균 ','Mean ')+mean;
 }else if(kind==='dice'){
  const count=6-Math.abs(v-7);
  svg=span(6,i=>label(90+40*i,41,i+1,ice)+label(49,76+i*40,i+1,blue))+span(36,i=>{
   const a=i%6,b=Math.floor(i/6),x=90+a*40,y=70+b*40,hit=a+b+2===v;
   return panel(x-18,y-18,36,36,hit?sun:'#23445b',5)+label(x,y+6,a+b+2,hit?'#102537':'#c7e0f0',17);
  })+label(427,76,t('경우의 수','Ways'),ice,18)+label(427,125,`${count} / 36`,sun,33)+span(11,i=>panel(340+i*16,246-13*(6-Math.abs(5-i)),11,13*(6-Math.abs(5-i)),i+2===v?sun:'#6591ae',2))+label(345,270,'2')+label(425,270,'7')+label(505,270,'12');
  caption=`${count} / 36`;
 }else if(kind==='slope'){
  const h=v/10,m=2+h,pt=(x,y)=>[166+x*130,265-y*48];
  const left=Math.max(0,.44+Math.min(0,h)),p=pt(1,1),q=pt(1+h,(1+h)**2);
  svg=line([30,265],[524,265])+line([166,282],[166,22])+trace(121,r=>{let x=r*3.25-1;return pt(x,x*x)},ice,3.3)+line(pt(0,-1),pt(2.45,3.9),blue,1.8,'6 5')+line(pt(left,1+(left-1)*m),pt(2.2,1+1.2*m),sun,2.4)+line(p,[q[0],p[1]],sun,1.7,'3 4')+line([q[0],p[1]],q,sun,1.7,'3 4')+dot(p,5,ice)+(v?dot(q):'')+label(300,290,'1')+label(71,59,'y = x²',ice,22)+label(84,93,'h = '+h,sun,20)+label(525,289,'x')+label(153,22,'y');
  caption=t(v?'할선 기울기 ':'접선 기울기 ',v?'Secant slope ':'Tangent slope ')+prec(m);
 }else if(kind==='waves'){
  const a=v*tau/360,p=[135+88*Math.cos(a),154-88*Math.sin(a)],q=[262+v/360*264,p[1]];
  svg=`<circle cx="135" cy="154" r="88" fill="#205f76" fill-opacity=".4" stroke="#9bbcd8" stroke-width="2"/>`+line([135,43],[135,265])+line([25,154],[535,154])+line([262,43],[262,265])+trace(121,r=>[262+264*r,154-88*Math.sin(tau*r)],'#517994')+trace(111,r=>[262+264*v/360*r,154-88*Math.sin(a*r)],ice)+line(p,q,sun,1.6,'4 4')+line([135,154],p,ice,3)+line([p[0],154],p,sun,3)+line([q[0],154],q,sun,3)+dot(p)+dot(q)+label(135,295,v+'°',sun,19)+label(394,30,'y = sin θ',ice,22)+label(394,184,'π')+label(523,184,'2π');
  caption=`sin ${v}° ${[0,30,90,150,180,210,270,330,360].includes(v)?'=':'≈'} ${prec(Math.sin(a))}`;
 }else{
  const k=v/10,pt=(x,y)=>[215+118*x,222-118*y];
  svg=span(13,i=>line([215+(i-5)*118/3,40],[215+(i-5)*118/3,263],blue,1,'',.2))+span(7,i=>line([38,222+(i-4)*118/3],[510,222+(i-4)*118/3],blue,1,'',.2))+line([24,222],[535,222])+line([215,272],[215,32])+poly([pt(0,0),pt(1,0),pt(1,1),pt(0,1)],blue,blue,2,.1)+poly([pt(0,0),pt(1,0),pt(1+k,1),pt(k,1)],ice,ice,2,.25)+span(3,i=>line(pt((i+1)/4,0),pt((i+1)/4+k,1),ice,1.3,'',.55))+line(pt(k,1),pt(k+1,1),sun,4)+dot(pt(k,1))+dot(pt(k+1,1))+label(280,28,`x′ = x + (${k})y     y′ = y`,ice,21)+label(275,290,'det = 1',sun,20);
  caption=t('넓이 1','Area 1');
 }
 return {svg,caption,desc:desc||caption};
}
function activities(ko){
 const t=(a,b)=>ko?a:b;
 return [
 ['slice','plus-slice',3,27,15,1,t('정육면체의 단면','Cube sections'),t('자르는 위치','Slice position'),t('모서리 길이가 1인 정육면체를 돌려 보세요. 슬라이더로 x + y + z의 값을 바꿔 보세요.','Rotate the unit cube and change the value of x + y + z.'),t('여섯 변의 길이가 모두 같아지는 곳은 어디일까요?','Where do all six sides have the same length?'),[0.5,1.5,2.5],1,t('가운데에서 평면은 여섯 모서리의 중점을 지납니다. 이 점들을 이으면 정육각형이 됩니다. 양쪽 꼭짓점 가까이에서는 정삼각형이 생깁니다.','The middle plane passes through six edge midpoints. They form a regular hexagon. Near either corner the section is an equilateral triangle.'),15],
 ['fraction','elem5-equivalent',1,6,3,1,t('크기가 같은 분수','Equivalent fractions'),t('각 조각을 나누는 수','Pieces per third'),t('위아래 띠의 색칠한 길이를 비교하세요.','Compare the shaded lengths on the two strips.'),t('세 조각을 각각 넷으로 나누면 2/3을 어떻게 쓸까요?','Split each third into four. Which fraction equals 2/3?'),['2/12','6/12','8/12'],2,t('색칠한 두 조각이 각각 네 조각이 됩니다. 색칠한 조각은 8개이고 전체는 12개입니다. 색칠한 길이는 그대로입니다.','Each coloured third becomes four pieces. Eight of the twelve pieces cover the same length as before.'),4],
 ['area','elem5-x-perimeter-fixed',1,9,3,1,t('같은 둘레와 다른 넓이','Fixed perimeter'),t('가로 길이','Width'),t('둘레가 20인 직사각형의 가로를 바꿔 보세요.','Change the width while the perimeter stays at 20.'),t('넓이가 가장 클 때의 가로 길이는 얼마일까요?','Which width makes the largest area?'),[5,7,9],0,t('가로와 세로의 합은 10입니다. 5 × 5에서 가로를 한 칸 늘리면 6 × 4가 되어 넓이가 25에서 24로 줄어듭니다.','The side lengths add to 10. Moving one unit from a 5 × 5 square gives a 6 × 4 rectangle. Its area drops from 25 to 24.'),5],
 ['mean','m1-averages',6,24,14,1,t('평균과 중앙값','Mean and median'),t('가장 큰 값','Largest value'),t('마지막 막대만 바꾸며 두 선의 높이를 비교하세요.','Change only the last bar. Compare the levels of both lines.'),t('마지막 값이 14에서 24로 커지면 평균은 얼마나 늘까요?','If the last value goes from 14 to 24 how much does the mean increase?'),[0,2,10],1,t('다섯 수의 합이 10만큼 늘어납니다. 평균은 10 ÷ 5 = 2만큼 커지고 순서상 세 번째 수인 중앙값은 5로 유지됩니다.','The total rises by 10 across five values. The mean increases by 10 ÷ 5 = 2. The middle value stays at 5.'),24],
 ['dice','pst-dice-sum',2,12,8,1,t('두 주사위의 합','Sum of two dice'),t('두 눈의 합','Sum'),t('서로 다른 색의 공정한 주사위 두 개를 독립적으로 던집니다.','Roll two independent fair dice of different colours.'),t('가장 자주 나올 것으로 예상되는 합은 얼마일까요?','Which sum is most likely?'),[6,8,7],2,t('합이 7인 칸은 6개입니다. 첫 주사위의 어떤 눈에도 짝이 하나씩 있습니다. 36가지 중 6가지이므로 확률은 1/6입니다.','Each face of the first die has exactly one partner that makes 7. Six of the 36 equally likely outcomes give 7. The probability is 1/6.'),7],
 ['waves','alg-circle-waves',0,360,45,5,t('회전과 사인 곡선','Circle and sine'),t('회전각','Angle'),t('원 위의 점과 그래프 위의 점을 잇는 선을 따라가세요.','Follow the line from the point on the circle to the graph.'),t('30°와 높이가 같은 두 번째 각은 무엇일까요?','Which other angle has the same height as 30°?'),['150°','210°','330°'],0,t('30°와 150°의 두 점은 세로축에 대해 대칭입니다. 두 점의 높이가 모두 1/2이므로 사인값이 같습니다.','The points at 30° and 150° are reflections across the vertical axis. Both have height 1/2 and therefore the same sine.'),150],
 ['slope','calc-secant-tangent',-10,12,7,1,t('할선에서 접선으로','Secant to tangent'),t('가로 변화량 h','Horizontal step h'),t('h를 양쪽에서 0에 가깝게 하며 두 직선을 비교하세요.','Move h toward zero from either side and compare the lines.'),t('x = 1에서 y = x²의 접선 기울기는 얼마일까요?','What is the slope of the tangent to y = x² at x = 1?'),[1,2,3],1,t('h가 0이 아닐 때 할선 기울기는 ((1 + h)² − 1) / h = 2 + h입니다. h가 0에 다가가면 기울기는 2에 다가갑니다. h = 0에서는 접선을 그립니다.','For nonzero h the secant slope is ((1 + h)² − 1) / h = 2 + h. Its limit is 2. At h = 0 the diagram shows the tangent.'),0],
 ['shear','advanced-linear',-12,12,6,1,t('행렬과 넓이','Shear and area'),t('밀기 계수 k','Shear factor k'),t('단위 정사각형의 윗변을 좌우로 밀어 보세요.','Slide the top edge of the unit square sideways.'),t('k = 1인 평행사변형의 넓이는 얼마일까요?','What is the area when k = 1?'),['1/2','2','1'],2,t('밑변과 높이가 모두 1입니다. 윗변을 아무리 밀어도 넓이는 1입니다. 이 변환의 행렬식도 항상 1입니다.','The base and perpendicular height are both 1 for every shear. The area stays at 1 and the determinant of this transformation is 1.'),10]
 ].map(([id,lab,min,max,start,step,title,control,hint,question,choices,right,why,reveal])=>({id,lab,min,max,start,step,title,control,hint,question,choices,right,why,reveal}));
}
function transfer(id,ko){
 const t=(a,b)=>ko?a:b;
 return {
  slice:[t('자르는 위치를 0.6과 2.4로 바꾸면 두 단면은 어떻게 다를까요?','Compare the cuts at 0.6 and 2.4. What changes?'),
   t('두 단면은 합동인 정삼각형입니다. 정육면체의 중심을 기준으로 각 점을 반대편으로 옮기면 세 좌표의 합이 3에서 원래 값을 뺀 수로 바뀝니다.','Both are congruent equilateral triangles. Reflection in the centre replaces each coordinate by one minus that coordinate. The new sum is 3 minus the old sum.')],
  fraction:[t('분모를 15로 만들려면 한 조각을 몇 등분해야 할까요?','How many equal parts per third give a denominator of 15?'),
   t('한 조각을 다섯으로 나눕니다. 전체는 3 × 5 = 15조각이고 색칠한 부분은 2 × 5 = 10조각입니다.','Split each third into five equal parts. The whole has 3 × 5 = 15 pieces and 2 × 5 = 10 of them are shaded.')],
  area:[t('가로가 4일 때와 6일 때 넓이가 같은 이유는 무엇일까요?','Why do widths 4 and 6 give equal areas?'),
   t('두 직사각형은 서로 가로와 세로가 바뀌었습니다. 하나를 90° 돌리면 정확히 포개집니다. 둘 다 24칸을 덮습니다.','The lengths swap places. Rotate either rectangle through a quarter turn and the two coincide. Each covers 24 squares.')],
  mean:[t('가장 큰 값을 얼마로 맞추면 두 선이 겹칠까요?','Which largest value makes the two lines coincide?'),
   t('평균이 중앙값인 5가 되려면 합이 25여야 합니다. 처음 네 수의 합이 16이므로 마지막 값은 9입니다.','The mean must equal the median of 5. A total of 25 is needed. The first four values sum to 16 so the last must be 9.')],
  dice:[t('합이 4일 때와 10일 때의 확률이 같은 이유는 무엇일까요?','Why are sums of 4 and 10 equally likely?'),
   t('두 눈을 각각 7에서 뺀 값으로 바꾸면 합은 14에서 원래 합을 뺀 값이 됩니다. 합이 4인 세 칸과 합이 10인 세 칸이 하나씩 짝을 이룹니다.','Replace each face by 7 minus its value. The new sum is 14 minus the old one. Each of the three cells with sum 4 pairs with one of the three cells with sum 10.')],
  waves:[t('210°와 높이가 같은 다른 각을 한 바퀴 안에서 찾아보세요.','Find another angle in one turn at the height of 210°.'),
   t('330°입니다. 두 점은 모두 가로축 아래에 있고 세로축에 대해 대칭입니다. 두 점의 높이는 −1/2입니다.','At 330° the point is reflected across the vertical axis. Both points lie below the horizontal axis at height −1/2.')],
  slope:[t('두 번째 점을 왼쪽에 잡아 h = −0.1로 두면 기울기는 얼마일까요?','What if the second point is to the left with h = −0.1?'),
   t('기울기는 2 + h = 1.9입니다. 왼쪽에서 가까이 가도 기울기는 2로 다가갑니다.','The slope is 2 + h = 1.9. Approaching from the left also gives a limiting slope of 2.')],
  shear:[t('k를 1에서 −1로 바꾸면 무엇이 달라질까요?','What changes when k goes from 1 to −1?'),
   t('윗변이 밀리는 방향만 반대가 됩니다. 밑변과 수직 높이가 그대로여서 넓이는 여전히 1입니다.','The top edge shifts in the opposite direction. The base and perpendicular height stay fixed so the area remains 1.')]
 }[id];
}

function viewer(ko,lab,signal){
 const host=document.querySelector('[data-viewer]');
 if(!host)return;
 const t=(a,b)=>ko?a:b,all=activities(ko),get=k=>host.querySelector('[data-'+k+']');
 let pos=Math.max(0,all.findIndex(a=>a.id===lab)),a,v,yaw,pitch,drag,frame=0;
 const fmt=()=>['slice','shear','slope'].includes(a.id)?(v/10).toFixed(1):String(v)+(a.id==='waves'?'°':'');
 function paint(){
  const view=plot(a.id,v,'maLive',ko,yaw,pitch);
  const canvas=get('drawing');
  canvas.innerHTML=`<svg viewBox="0 0 560 310" role="img" aria-label="${a.title} ${view.desc}">${view.svg}</svg>`;
  get('caption').textContent=view.caption;
  get('slider').value=v;
  get('slider').setAttribute('aria-valuetext',fmt());
  get('amount').textContent=fmt();
  get('slider').style.setProperty('--pct',`${100*(v-a.min)/(a.max-a.min)}%`);
 }
 const initial=()=>{v=a.start;yaw=-.36;pitch=.47;drag=null;paint()};
 function load(){
  a=all[pos];
  const cube=a.id==='slice';
  host.innerHTML=`<div class="ma-strip"><span class="ma-count">${String(pos+1).padStart(2,'0')} / 08</span><b>${a.title}</b><button type="button" data-reset aria-label="${t('그림과 답 초기화','Reset diagram and answer')}" title="${t('그림과 답 초기화','Reset diagram and answer')}">↺</button><button type="button" data-step="-1" aria-label="${t('이전 그림','Previous diagram')}">‹</button><button type="button" data-step="1" aria-label="${t('다음 그림','Next diagram')}">›</button></div>
    <div class="ma-frame"><div data-drawing ${cube?`tabindex="0" aria-label="${t('끌거나 방향키로 정육면체 회전','Drag or use arrow keys to rotate')}"`:''}></div>
    ${cube?`<button type="button" data-front>${t('단면을 정면에서','Face section')}</button>`:''}
   </div>
    <div class="ma-controls"><label><span>${a.control} <output data-amount></output></span><input data-slider type="range" min="${a.min}" max="${a.max}" step="${a.step}" aria-label="${a.control}"></label><strong data-caption aria-live="polite"></strong></div>`;
  initial();
  const canvas=get('drawing');
  if(cube){
   const limit=angle=>Math.max(-1.36,Math.min(1.36,angle));
   canvas.onpointerdown=e=>{
    if(e.button!==0||drag)return;
    canvas.setPointerCapture(e.pointerId);
    drag={x:e.clientX,y:e.clientY,yaw,pitch,pid:e.pointerId};
   };
   canvas.onpointermove=e=>{
    if(!drag||e.pointerId!==drag.pid)return;
    yaw=drag.yaw-(e.clientX-drag.x)*.012;pitch=limit(drag.pitch+(e.clientY-drag.y)*.011);
    if(!frame)frame=requestAnimationFrame(()=>{frame=0;paint()});
   };
   canvas.onlostpointercapture=()=>drag=null;
   canvas.onkeydown=e=>{
    if(!['ArrowRight','ArrowLeft','ArrowUp','ArrowDown'].includes(e.key))return;
    e.preventDefault();
    yaw+=(e.key==='ArrowRight'?-.14:e.key==='ArrowLeft'?.14:0);
    pitch=limit(pitch+(e.key==='ArrowUp'?-.12:e.key==='ArrowDown'?.12:0));paint();
   };
   get('front').onclick=()=>{yaw=Math.PI/4;pitch=Math.asin(1/Math.sqrt(3));paint()};
  }
  get('slider').oninput=e=>{v=+e.target.value;paint()};
  get('reset').onclick=()=>{
   initial();
   quiz.querySelectorAll('[data-choice]').forEach(k=>k.setAttribute('aria-pressed','false'));
   quiz.querySelector('.ma-answer').hidden=true;
  };
  const quiz=document.querySelector('[data-quiz]');
  quiz.innerHTML=`<div><h2>${a.question}</h2><p>${a.hint}</p></div><div class="ma-answers"><div role="group" aria-label="${t('내 예상','My prediction')}">${a.choices.map((n,i)=>`<button type="button" data-choice="${i}" aria-pressed="false">${n}</button>`).join('')}</div><a class="ma-more" href="#/lab/${a.lab}">${t('관련 실험 열기','Explore further')} <span aria-hidden="true">↗</span></a></div><div class="ma-answer" role="status" hidden></div>`;
  quiz.querySelectorAll('[data-choice]').forEach(b=>b.onclick=()=>{
   const right=Number(b.dataset.choice)===a.right;
   quiz.querySelectorAll('[data-choice]').forEach(k=>k.setAttribute('aria-pressed',String(k===b)));
   const message=quiz.querySelector('.ma-answer');
   const [nextQuestion,reason]=transfer(a.id,ko);
   message.hidden=false;
   message.innerHTML=`<strong>${right?t('맞았어요','Correct'):t('그림에서 다시 확인해 보세요','Check the diagram again')}</strong> ${a.why}<details class="ma-extend"><summary>${nextQuestion}</summary><p>${reason}</p></details>`;
   v=a.reveal;
   if(cube){yaw=Math.PI/4;pitch=Math.asin(1/Math.sqrt(3))}
   paint();
  });
  document.querySelectorAll('[data-pick]').forEach(k=>k.setAttribute('aria-pressed',String(k.dataset.pick===a.id)));
 }
 function change(index){
  pos=(index+all.length)%all.length;
  load();
  const url=new URL(location.href);
  url.hash='#/dashboard?idea='+a.id;
  history.replaceState(history.state,'',url);
 }
 load();
 host.addEventListener('click',ev=>{
  const b=ev.target.closest('[data-step]');
  if(!b)return;
  change(pos+Number(b.dataset.step));host.querySelector(`[data-step="${b.dataset.step}"]`).focus({preventScroll:true});
 });
 document.querySelectorAll('[data-pick]').forEach((b,k)=>b.onclick=()=>{
  change(k);
  host.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  get('slider').focus({preventScroll:true});
 });
 signal.addEventListener('abort',()=>cancelAnimationFrame(frame),{once:true});
}
/* Each room gets a small subject-specific construction. */
function art(u){
 const circle=(x,y,r,c,op=.12)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" fill-opacity="${op}" stroke="${c}" stroke-width="1.6"/>`;
 const curve=(d,c=ice,w=2.4)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
 const box=(x,y,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})">${poly([[0,-18],[30,-3],[0,12],[-30,-3]],'#96eae3')}${poly([[-30,-3],[0,12],[0,47],[-30,32]],'#217491')}${poly([[30,-3],[0,12],[0,47],[30,32]],'#49b2bd')}${curve('M-30 -3L0 12 30 -3M0 12V47','#d7fffa',1.2)}</g>`;
 const paper=poly([[28,16],[120,29],[96,82]],blue,blue,1,.65)+poly([[28,16],[69,65],[120,29]],ice,ice,1,.9)+poly([[28,16],[69,65],[56,83]],'#fdca6d')+curve('M29 16L77 58 115 31','#f1fffe',1.3);
 const scene={
 'digits':()=>circle(46,48,35,ice)+span(6,i=>{
  const at=(i,r)=>[46+r*Math.sin(i*tau/6),48-r*Math.cos(i*tau/6)];
  return line(at(i,34),at(i+1,34),ice,1.25)+label(...at(i,26).map((v,d)=>v+(d?4:0)),String('142857'[i]),'#eef7ff',13)
 })+circle(46,48,18,'#0e3d53',1)+label(46,52,'1/7',sun,13)+curve('M92 39H132M92 55H132',sun,3)+dot([112,26],3)+dot([112,68],3),
 'algebra':()=>curve('M10 72H134M72 6V90','#92bbca',1.2)+curve('M18 10Q72 140 126 10',ice,2.8)+curve('M16 78L125 24',sun,2)+dot([72,75],3),
 'vector':()=>poly([[26,74],[85,74],[119,22],[60,22]],ice,ice,1.7,.26)+curve('M10 74H134M26 88V8M26 74L119 22M103 21L119 22 112 35',sun,2)+dot([26,74],3)+dot([119,22],3),
 'sequence':()=>span(5,i=>{let x=20+25*i,y=76-i*i*3.8;return line([x,86],[x,y],blue,3)+dot([x,y],3)})+curve('M12 86H136',ice,1.5),
 '/euclid/':()=>circle(56,58,35,ice)+circle(91,58,35,blue)+poly([[56,58],[91,58],[73.5,27.689]],sun,sun,1.5,.35)+[[56,58],[91,58],[73.5,27.689]].map(a=>dot(a,2.7)).join(''),
 '/pythagoras/':()=>`<g transform="translate(54 60) scale(.8)">${poly([[0,0],[40,0],[0,-30]],'none',sun,2)}${poly([[0,0],[40,0],[40,40],[0,40]],ice,ice,1.6,.48)}${poly([[0,0],[-30,0],[-30,-30],[0,-30]],blue,blue,1.6,.57)}${poly([[0,-30],[40,0],[70,-40],[30,-70]],sun,sun,1.6,.46)}${curve('M0 -7H7V0',sun,1.5)}</g>`,
 '/conjecture-lab/':()=>span(49,i=>{let n=i+1,p=n>1;for(let j=2;j*j<=n;j++)if(n%j===0)p=false;return circle(40+i%7*11,16+Math.floor(i/7)*11,p?3.8:1.45,p?sun:'#5890a6',p?.85:.45)}),
 '/paradox-lab/':()=>circle(74,48,37,blue)+circle(74,48,19,ice)+curve('M35 48H113M74 10V86','#42758a',1.2)+curve('M46 26L102 70M46 70L102 26',sun,3)+dot([74,48],3),
 '/inquiry-materials/':()=>span(3,i=>`<g transform="translate(${34+i*13} ${25-i*7})"><rect x="0" y="0" width="52" height="64" rx="4" fill="${['#3c6483','#337e8d','#daf7f3'][i]}" stroke="#9de5eb"/>${curve('M10 17H42M10 27H36M10 37H41M10 47H27','#266584',3)}</g>`),
 '/exploration-pack/':()=>span(4,i=>`<rect x="${27+i*24}" y="${[56,41,47,19][i]}" width="15" height="${[22,37,31,59][i]}" rx="2" fill="${i===3?sun:ice}" opacity="${.62+.1*i}"/>`)+curve('M18 80H124M30 39L58 21 80 28 105 10','#9dc4ee'),
 '/fair-share/':()=>curve('M72 18V81M38 81H106M21 25H123M36 25L17 57H55L36 25M108 25L89 57H127L108 25',ice)+dot([72,25])+curve('M18 59Q36 81 54 59M90 59Q108 81 126 59',sun,4),
 '/origami/':()=>paper, '/origami/#free':()=>paper+curve('M70 64L65 24',sun),
 '#/lab/cube-lab':()=>span(27,i=>{const x=i%3,y=Math.floor(i/3)%3,z=Math.floor(i/9);return box(72+(x-y)*10,49+(x+y)*5-z*12,.31)}),
 '#/lab/alg-circle-waves':()=>circle(38,48,24,ice)+curve('M12 48H138M38 18V78','#507999',1)+curve('M66 48C78 14 89 14 100 48S123 82 134 48',sun)+line([38,48],[50,27.215],ice,2)+dot([50,27.215],3),
 '#/elementary':()=>span(3,i=>box(38+31*i,57-9*i,.58))+box(100,18,.58),
 '/advanced-math/':()=>span(13,i=>`<ellipse cx="72" cy="48" rx="42" ry="19" transform="rotate(${14*i} 72 48)" fill="none" stroke="${i%3===0?sun:ice}" stroke-width="1.1"/>`),
 '#/plus':()=>curve('M20 78H127M34 13V86','#7db0c4')+curve('M23 75Q118 82 116 13',ice,3)+curve('M35 91L124 32',sun)+dot([93,52],3),
 '#/sheet':()=>scene['/inquiry-materials/'](),
 '#/standards':()=>circle(72,49,37,blue)+circle(72,49,25,ice)+circle(72,49,12,sun)+line([72,49],[120,14],sun,3)+dot([72,49],3),
 '#/special?hall=9':()=>scene['/advanced-math/'](),
 '#/special?hall=15':()=>scene['/paradox-lab/'](),
 '#/special?hall=16':()=>circle(72,48,38,ice)+span(12,i=>line([72+32*Math.sin(i*tau/12),48+32*Math.cos(i*tau/12)],[72+36*Math.sin(i*tau/12),48+36*Math.cos(i*tau/12)],ice,2))+curve('M72 22V48L94 61',sun,3),
 '#/special?hall=17':()=>span(5,i=>box([72,96,48,72,72][i],[35,47,47,59,26][i],.72)),
 };
 return `<svg aria-hidden="true" viewBox="0 0 144 96" class="ma-art">${(scene[u]||(()=>box(72,34,1.12)+line([38,45],[106,45],sun,3)))()}</svg>`;
}
function landing(el,{g,grades,nq,ic,level,groups,recents,rooms,ko,idea,signal}){
 const t=(a,b)=>ko?a:b,all=activities(ko);
 
 const top=`
  <section class="ma-home" translate="no">
   <div class="ma-lead">
    <div class="ma-intro">
     <div class="ma-eyebrow"><i></i>MCKAY MATH ATELIER</div>
     <h1>${t('손끝으로 여는<br><span>수학 실험실</span>','Explore maths<br><span>by doing</span>')}</h1>
     <p>${t('그림을 움직여 보세요. 수와 도형의 관계가 보입니다.','Move the diagrams and see how numbers and shapes connect.')}</p>
     <button type="button" class="ma-search" data-action="find">${ic.search}<span>${t('실험 이름이나 개념으로 찾기','Search topics or experiments')}</span><kbd>Ctrl K</kbd></button>
     <div class="ma-pop">${[["피타고라스","Pythagoras"],["이차함수","Quadratics"],["미분계수","Derivative"],["조건부확률","Conditional probability"]].map(([k,en])=>`<button type="button" data-find="${k}">${t(k,en)}</button>`).join('')}</div>
     <div class="ma-data">${[[g.length,'실험','Experiments'],[grades.length,'과정','Courses'],[nq,'예측과 탐구','Prompts']].map(([n,k,e])=>`<span><b>${n.toLocaleString()}</b>${t(k,e)}</span>`).join('')}</div>
    </div>
    <div data-viewer></div>
   </div>
   <div data-quiz></div>
  </section>`;
 const shelf=`<section class="ma-shelf" translate="no"><div class="ma-title"><h2>${t('그림으로 시작하는 탐구','Visual investigations')}</h2><a href="#/rooms">${t('탐구관 전체 보기','All rooms')} →</a></div><div class="ma-picks">${all.map((a,i)=>`<button type="button" data-pick="${a.id}"><span class="ma-mini"><svg viewBox="0 0 560 310" aria-hidden="true">${plot(a.id,a.start,'maThumb'+i,ko,-.36,.47).svg}</svg></span><b>${a.title}</b></button>`).join('')}</div></section>`;
 const filter=`<div class="ma-filters" translate="no" role="group" aria-label="${t('학교급 선택','Filter courses')}">${[t('모두','All'),t('초등','Elementary'),t('중등','Middle'),t('고등','High'),t('심화와 탐구','Further study')].map((n,i)=>`<button type="button" data-school="${i}" aria-pressed="${i===0}">${n}</button>`).join('')}</div>`;
 const courses=`<section class="ma-courses"><div class="ma-title"><h2>${t('과정 둘러보기','Browse courses')}</h2><a href="#/sitemap">${t('전체 실험 목록','All experiments')} →</a></div>${filter}<div class="v3-cgrid">${groups}</div></section>`;
 el.innerHTML=top+`<div class="v3-home ma-content">${recents}${level}${shelf}${rooms}${courses}<nav class="ma-links"><a href="#/standards">${t('성취기준으로 찾기','Browse standards')} ↗</a><a href="#/sheet">${t('학습지 모아 인쇄','Worksheets')} ↗</a><a href="/updates/">${t('업데이트 소식','Updates')} ↗</a></nav></div>`;
 viewer(ko,idea,signal);
 const sections=el.querySelectorAll('.ma-courses .v3-cgroup');
 const filters=el.querySelectorAll('[data-school]');
 for(const button of filters)button.onclick=()=>{
  const n=+button.dataset.school;
  for(const b of filters)b.setAttribute('aria-pressed',String(b===button));
  for(const group of sections){
   const code=+group.querySelector('a').getAttribute('href').split('=')[1];
   const category=code>=21?1:code<=3?2:[9,15,16,17,18,19].includes(code)?4:3;
   group.hidden=n!==0&&n!==category;
  }
 };
 furnish(el);
}
function furnish(el){
 for(const link of el.querySelectorAll('.rm-card,.rm-mini')){
  const ic=link.querySelector('.rm-ic');
  if(ic)ic.innerHTML=art(link.getAttribute('href'));
 }
}
function insertRoomIdeas(el,ko){
 const t=(a,b)=>ko?a:b;
 el.querySelector('.rm-hero-in')?.insertAdjacentHTML('beforeend',`<div class="ma-compass" aria-hidden="true">${art('/advanced-math/')}</div>`);
 const top=el.querySelector('.rm-body');
 if(top)top.insertAdjacentHTML('afterbegin',`<section class="ma-room-shelf" translate="no"><h2>${t('그림으로 시작하는 탐구','Visual investigations')}</h2><div>${activities(ko).map(a=>`<a href="#/dashboard?idea=${a.id}">${a.title} ↗</a>`).join('')}</div></section>`);
 furnish(el);
}
export {landing,insertRoomIdeas,art,cutAt,plot,activities,transfer};
