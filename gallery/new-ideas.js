import {sphereScene} from "./sections.js";
const amber='#ffcc74',ice='#8aeee2',rose='#ffad95',white='#f5fbff',faint='#90b0be';
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i));
const n=x=>Number(x.toFixed(3));
const ring=(x,y,r,c,fill='none',w=2)=>`<circle cx="${x}" cy="${y}" r="${r}" stroke="${c}" stroke-width="${w}" fill="${fill}"/>`;
const dot=(x,y,c)=>ring(x,y,9,'none',c+'38')+ring(x,y,4,'#ffffff',c,1.5);
const label=(x,y,v,c=white,s=20)=>`<text x="${x}" y="${y}" font-weight="650" font-size="${s}" font-family="inherit" fill="${c}" text-anchor="middle">${v}</text>`;
const line=([x,y],[u,v],c=faint,w=1.5,dash='',alpha=1)=>`<path d="M${n(x)} ${n(y)}L${n(u)} ${n(v)}" stroke="${c}" stroke-width="${w}" stroke-dasharray="${dash}" opacity="${alpha}" fill="none"/>`;
const face=(p,c,a=.18,w=2)=>`<polygon points="${p.map(r=>r.map(n).join(' ')).join(' ')}" fill="${c}" fill-opacity="${a}" stroke="${c}" stroke-width="${w}"/>`;
const panel=(x,y,w,h)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="15" fill="#133951" stroke="#49728c"/>`;
const plotExtra=(id,v,key,ko,yaw,pitch)=>{
 const t=(k,e)=>ko?k:e;
 let svg='',caption='',desc='';
 if(id==='sphere'){
  const area=100-4*v*v;
  svg=sphereScene(v/5,key,ko,yaw,pitch,true);
  caption=v===0?t('가장 큰 단면','Great circle'):Math.abs(v)===5?t('한 점에서 만남','One point'):t('중심과의 거리 ','Distance ')+Math.abs(v);
  desc=caption+'  '+t('대원 넓이의 ','Area ratio ')+area+'%';
 }else if(id==='squares'){
  const a=v,b=4,c2=a*a+b*b,scale=Math.min(328/(a+2*b),268/(b+2*a));
  const P=([x,y])=>[173+(x-a/2)*scale,155+(y+b/2)*scale];
  // The hypotenuse square is spanned by perpendicular vectors (a,b) and (b,−a).
  const sq=(x,y,u,w,color,layers,area)=>{
   const point=(i,j)=>P([x+u[0]*i+w[0]*j,y+u[1]*i+w[1]*j]);
   let s=face([point(0,0),point(1,0),point(1,1),point(0,1)],color,.22);
   for(let k=1;k<layers;k++)s+=line(point(0,k/layers),point(1,k/layers),color,1,'',.57)+line(point(k/layers,0),point(k/layers,1),color,1,'',.57);
   const [cx,cy]=point(.5,.5);
   if(Math.sqrt(area)*scale>26)s+=ring(cx,cy,Math.min(18,Math.sqrt(area)*scale*.35),'none','#0c2e43')+label(cx,cy+6,area,color,18);
   return s;
  };
  svg=sq(0,0,[a,0],[0,a],ice,a,a*a)+sq(0,0,[-b,0],[0,-b],rose,b,b*b)
    +sq(0,-b,[a,b],[b,-a],amber,Number.isInteger(Math.sqrt(c2))?Math.sqrt(c2):1,c2)
    +face([[0,0],[a,0],[0,-b]].map(P),white,.12,2)
    +line(P([0,-.35]),P([.35,-.35]),white,1.6)+line(P([.35,-.35]),P([.35,0]),white,1.6)+dot(...P([0,0]),white);
  svg+=panel(355,43,185,224)+label(448,77,t('정사각형 넓이','Square areas'),white,17)
   +label(448,115,`${a}² = ${a*a}`,ice,23)+label(448,149,'4² = 16',rose,23)
   +line([375,170],[520,170],faint)+label(448,205,`c² = ${c2}`,amber,24)+label(448,239,`c ${Number.isInteger(Math.sqrt(c2))?'=':'≈'} ${n(Math.sqrt(c2))}`,white,19);
  caption=`${a*a} + 16 = ${c2}`;desc=caption;
 }else if(id==='bounds'){
  const a=Math.PI/v,s=Math.sin(a)*v,u=Math.tan(a)*v,R=113,cx=173,cy=154;
  const P=(phase,r)=>[cx+r*Math.sin(phase),cy-r*Math.cos(phase)];
  const inner=seq(v,i=>P((2*i+1)*a,R)),outer=seq(v,i=>P(i*2*a,R/Math.cos(a)));
  svg=face(outer,amber,.055,2.8)+ring(cx,cy,R,white,'none',1.7)+face(inner,ice,.17,2.6);
  const o=P(0,0),l=inner.at(-1),r=inner[0];
  svg+=face([o,l,r],ice,.22,1.5)+line(l,outer[0],amber,3)+line(outer[0],r,amber,3);
  svg+=line(o,P(0,R/Math.cos(a)),white,1,'4 4',.8)+dot(...o,white);
  if(v<=24)svg+=inner.map(p=>ring(...p,2.4,ice,ice,1)).join('');
  svg+=label(173,299,'n = '+v,white,20)+panel(346,35,194,239);
  svg+=label(443,68,t('외접 다각형','Outside'),amber,16)+label(443,101,u.toFixed(5),amber,25);
  svg+=line([365,118],[520,118],faint,1,'4 4',.7)+label(443,162,'π ≈ 3.14159',white,23)+line([365,181],[520,181],faint,1,'4 4',.7);
  svg+=label(443,212,t('내접 다각형','Inside'),ice,16)+label(443,246,s.toFixed(5),ice,25);
  caption=t('두 추정값의 차이 ≈ ','Gap ≈ ')+(u-s).toFixed(5);
  desc=s.toFixed(5)+' ＜ π ＜ '+u.toFixed(5);
 }else if(id==='intersections'){
  const P=(x,y)=>[188+44*x,227-21.5*y],count=v>0?2:v===0?1:0;
  for(let i=-3;i<=3;i++)svg+=line(P(i,-2.5),P(i,9.7),faint,1,'',.28);
  for(let i=-2;i<=9;i++)svg+=line(P(-3.52,i),P(3.52,i),faint,1,'',.28);
  svg+=line(P(-3.54,0),P(3.54,0),white,1.2)+line(P(0,-2.5),P(0,10),white,1.2);
  svg+=label(351,247,'x',white,17)+label(204,23,'y',white,17);
  svg+=`<path d="M${P(-3.1,9.61).join(' ')} Q${P(0,-9.61).join(' ')} ${P(3.1,9.61).join(' ')}" fill="none" stroke="${ice}" stroke-width="3.5"/>`;
  svg+=line(P(-3.5,v),P(3.5,v),amber,3);
  for(const x of v<0?[]:v===0?[0]:[-Math.sqrt(v),Math.sqrt(v)]){
   const q=P(x,v);
   if(x!==0)svg+=line(q,P(x,0),white,1.5,'4 4',.84);
   svg+=dot(...q,amber)+label(P(x,0)[0],251,n(x),white,16);
  }
  svg+=panel(370,44,171,224)+label(456,86,'y = x²',ice,24)+label(456,122,'y = '+v,amber,24)+line([391,145],[520,145])+label(456,178,t('교점의 수','Intersections'),white,16)+label(456,234,count,white,43);
  caption=v<0?t('만나지 않음','Disjoint'):v===0?t('한 점에서 접함','Tangent'):t('두 점에서 만남','Two intersections');
  desc=`y = x²   y = ${v}    ${caption}`;
 }else return null;
 return {svg,desc,caption};
};
function newIdeas(ko){
 const t=(k,e)=>ko?k:e;
 return [
  {id:'sphere',lab:'geo-sphere-section',min:-5,max:5,start:2,step:1,
   title:t('구를 자르면','Slicing a sphere'),control:t('단면의 높이 d','Signed height d'),
   hint:t('반지름이 5인 구를 돌려 보세요. 중심에서 같은 거리만큼 위아래로 자른 원을 비교해 보세요.','Rotate a sphere of radius 5. Compare cuts equally far above and below the centre.'),
   question:t('높이가 3일 때 단면의 반지름은 얼마일까요?','What is the radius of a slice at height 3?'),
   choices:[2,4,5],right:1,reveal:3,
   why:t('구의 반지름 5가 직각삼각형의 빗변입니다. 단면의 반지름은 √(25 − 9) = 4입니다.','The sphere radius 5 is the hypotenuse. The radius of the section is √(25 − 9) = 4.'),
   follow:[t('높이가 −3일 때 넓이는 대원 넓이의 몇 %일까요?','What percentage of the central area remains at −3?'),t('단면의 반지름은 여전히 4입니다. 넓이의 비는 4² ÷ 5² = 16/25이므로 64%입니다.','The radius is still 4. The ratio of areas is 4² ÷ 5² = 64%.')]},
  {id:'squares',lab:'m2-pythag-proof',min:1,max:8,start:3,step:1,
   title:t('세 정사각형의 넓이','Three squares'),control:t('직각을 끼는 한 변 a','Leg length a'),
   hint:t('직각을 끼는 두 변의 길이는 a와 4입니다. 색칠한 정사각형 안의 숫자는 넓이입니다.','The legs have lengths a and 4. Each coloured square shows its area.'),
   question:t('빗변의 길이가 5가 되려면 a는 얼마일까요?','Which value of a gives a hypotenuse of 5?'),
   choices:[1,3,5],right:1,reveal:3,
   why:t('빗변에 붙인 정사각형의 넓이는 25입니다. 다른 두 정사각형의 넓이가 9와 16이므로 a = 3입니다.','The area on the hypotenuse is 25. The other areas are 9 and 16 so a = 3.'),
   follow:[t('a를 6으로 두 배 늘리면 빗변도 두 배가 될까요?','Does doubling a to 6 double the hypotenuse?'),t('다른 변의 길이는 4로 고정되어 있습니다. 새 빗변은 √52로 약 7.21입니다.','The other leg stays at 4. The new hypotenuse is √52 or about 7.21.')]},
  {id:'bounds',lab:'pi-estimation',min:4,max:64,start:6,step:1,
   title:t('다각형으로 좁혀 가는 π','Closing in on π'),control:t('정다각형의 변의 수 n','Number of sides n'),
   hint:t('반지름이 1인 원에 두 정다각형을 그렸습니다. 오른쪽은 각각의 둘레를 지름 2로 나눈 값입니다.','A unit circle sits between two regular polygons. Divide each perimeter by the diameter 2.'),
   question:t('안쪽 정육각형의 둘레를 지름으로 나누면 얼마일까요?','What is the inside hexagon’s perimeter divided by the diameter?'),
   choices:[3,'π',6],right:0,reveal:6,
   why:t('원에 내접하는 정육각형의 한 변은 반지름과 같습니다. 따라서 둘레는 6이고 지름으로 나누면 3입니다.','The side of an inscribed regular hexagon equals the radius. Its perimeter is 6 and 6 ÷ 2 = 3.'),
   follow:[t('변을 12개로 늘리면 두 값은 어떻게 될까요?','What happens at 12 sides?'),t('안쪽 값이 약 3.106으로 커지고 바깥쪽 값은 약 3.215로 작아집니다. 두 값 사이에 π가 있습니다.','The lower bound increases to about 3.106 and the upper bound decreases to about 3.215. Both move towards π.')]},
  {id:'intersections',lab:'cm1-quad-line',min:-2,max:9,start:4,step:1,
   title:t('포물선과 수평선','Parabola and line'),control:t('수평선의 높이 k','Line height k'),
   hint:t('수평선을 위아래로 움직이세요. 교점의 x좌표는 x² = k의 실수해입니다.','Move the line vertically. The x-coordinates of the intersections solve x² = k.'),
   question:t('두 그래프가 한 점에서만 만날 때 k는 얼마일까요?','When is there just one intersection?'),
   choices:['−1','1','0'],right:2,reveal:0,
   why:t('k = 0이면 수평선이 포물선의 꼭짓점에 접합니다. x² = 0의 서로 다른 실수해는 하나입니다.','At k = 0 the line touches the vertex. The equation x² = 0 has a single distinct real root.'),
   follow:[t('두 교점 사이의 거리가 6이려면 k는 얼마일까요?','Which value of k puts the points 6 units apart?'),t('두 교점은 y축에 대해 대칭입니다. x좌표가 −3과 3이어야 하므로 k = 9입니다.','The points are symmetric about the y-axis. Their x-coordinates are −3 and 3 so k = 9.')]}
 ];
}

export {newIdeas,plotExtra};
