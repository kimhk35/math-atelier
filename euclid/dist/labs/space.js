/* Modern reconstructions for three propositions of Euclid's Elements.
 * Accuracies and visibility use the spatial models before their projections.
 * Rendering uses the common SVG helpers supplied by the offline exhibit.
 */
(function registerSpaceLabs(root) {
  'use strict';

  const ink = '#244b3e';
  const green = '#35735e';
  const teal = '#27787b';
  const rust = '#a54b30';
  const muted = '#536959';
  const rule = '#bbc9bc';
  const radians = Math.PI / 180;
  const tau = 2 * Math.PI;
  const kit = () => root.EuclidLabKit;

  function dot(u, v) {
    return u.reduce((sum, x, i) => sum + x * v[i], 0);
  }
  function minus(u, v) { return u.map((x,i) => x - v[i]); }
  function plus(u, v) { return u.map((x,i) => x + v[i]); }
  function times(u, n) { return u.map(x => x * n); }
  function norm(u) { return Math.hypot(...u); }
  function unit(u) { return times(u, 1/norm(u)); }
  function cross(u, v) {
    return [u[1]*v[2]-u[2]*v[1], u[2]*v[0]-u[0]*v[2], u[0]*v[1]-u[1]*v[0]];
  }
  function angle(u, v) {
    const cosine = Math.abs(dot(u, v)) / (norm(u) * norm(v));
    return Math.acos(Math.min(1, cosine)) / radians;
  }
  function number(value, digits = 2) {
    return Number(value.toFixed(digits)).toString();
  }
  function clamp(value, lo, hi, fallback) {
    const n = Number(value);
    return Number.isFinite(n) ? Math.max(lo, Math.min(hi, n)) : fallback;
  }
  function stroke(color, width, extra = {}) {
    return {fill:'none',stroke:color,'stroke-width':width,'stroke-linecap':'round','stroke-linejoin':'round',...extra};
  }
  function label(size, fill = ink, align = 'middle', extra = {}) {
    return {fill,'font-family':'sans-serif','font-size':size,'text-anchor':align,...extra};
  }

  function camera(yaw, pitch, origin, scale) {
    const cy = Math.cos(yaw*radians), sy = Math.sin(yaw*radians);
    const cp = Math.cos(pitch*radians), sp = Math.sin(pitch*radians);
    const right = [cy,-sy,0], up = [-sy*sp,-cy*sp,cp], eye = [sy*cp,cy*cp,sp];
    return {eye, point:p => [origin[0] + scale*dot(p,right), origin[1] - scale*dot(p,up)]};
  }
  function segment(P, a, b, attributes) {
    const [x1,y1]=P(a), [x2,y2]=P(b);
    return kit().line(x1,y1,x2,y2,attributes);
  }
  function screenLine(points) {
    return points.map((p,i) => (i ? 'L' : 'M') + p.map(x => x.toFixed(2)).join(' ')).join(' ');
  }
  function direction(theta) { return [Math.cos(theta*radians), Math.sin(theta*radians), 0]; }
  function pointLabel(P, point, name, color, center, offset = 13) {
    const [x,y] = P(point), dx=x-center[0], dy=y-center[1], length=Math.hypot(dx,dy) || 1;
    return kit().text(x+dx*offset/length, y+dy*offset/length+4, name,
      label(15,color,'middle',{'font-family':'Georgia, serif','font-weight':700,'font-style':'italic'}));
  }
  function perpendicularMark(P, u, v, radius, color) {
    const a=times(u,radius), c=times(v,radius);
    return kit().path(screenLine([a,plus(a,c),c].map(P)),stroke(color,1.8));
  }

  const planeControls = [
    {key:'tilt',label:'EF가 법선에서 기운 각',type:'range',min:0,max:45,step:1,value:0,unit:'°'},
    {key:'probe',label:'평면 안에서 GH가 AB와 이루는 방향각',type:'range',min:0,max:180,step:1,value:110,unit:'°'},
    {key:'yaw',label:'좌우 회전',type:'range',min:-180,max:180,step:1,value:-28,unit:'°'},
    {key:'pitch',label:'내려다보는 각',type:'range',min:12,max:66,step:1,value:29,unit:'°'}
  ];
  function planeModel(state) {
    const K=kit();
    const tilt=clamp(state.tilt,0,45,0), probe=clamp(state.probe,0,180,110);
    const yaw=clamp(state.yaw,-180,180,-28), pitch=clamp(state.pitch,12,66,29);
    const E=[0,0,0], ab=direction(0), cd=direction(58), gh=direction(probe);
    const ef=[0,Math.sin(tilt*radians),Math.cos(tilt*radians)];
    const F=times(ef,1.55), foot=[F[0],F[1],0];
    const paper=[[-1.72,-1.18,0],[1.72,-1.18,0],[1.72,1.18,0],[-1.72,1.18,0]];
    // Fit the actual rotated stage in the left part of the sheet while leaving
    // space for labels and for the three invariant angle measurements at right.
    const trial=camera(yaw,pitch,[0,0],1).point;
    const projected=[...paper,F,[0,0,1.60]].map(trial);
    const xs=projected.map(q=>q[0]), ys=projected.map(q=>q[1]);
    const x0=Math.min(...xs), x1=Math.max(...xs), y0=Math.min(...ys), y1=Math.max(...ys);
    const scale=Math.min(106,365/(x1-x0),236/(y1-y0));
    const center=[227-scale*(x1+x0)/2,156-scale*(y1+y0)/2];
    const P=camera(yaw,pitch,center,scale).point;
    const body=[K.polygon(paper.map(P),{fill:'#e7eee2',stroke:rule,'stroke-width':1.2})];
    for(const x of [-1.2,-.6,0,.6,1.2]) body.push(segment(P,[x,-1.18,0],[x,1.18,0],stroke('#ccd9ca',.8)));
    for(const y of [-.8,-.4,0,.4,.8]) body.push(segment(P,[-1.72,y,0],[1.72,y,0],stroke('#ccd9ca',.8)));
    const abEnds=[times(ab,-1.56),times(ab,1.56)];
    const cdEnds=[times(cd,-1.34),times(cd,1.34)];
    const ghEnds=[times(gh,-1.18),times(gh,1.18)];
    body.push(segment(P,...abEnds,stroke(ink,2.25)),segment(P,...cdEnds,stroke(green,2.35)));
    body.push(segment(P,...ghEnds,stroke(teal,2.15,{'stroke-dasharray':'5 4'})));
    for(const [ends,names,color] of [[abEnds,'AB',ink],[cdEnds,'CD',green],[ghEnds,'GH',teal]]) {
      ends.forEach((point,i)=>{body.push(pointLabel(P,point,names[i],color,center,12));});
    }
    if (tilt>0) {
      body.push(segment(P,E,[0,0,1.60],stroke(muted,1.3,{'stroke-dasharray':'3 5'})),
        segment(P,foot,F,stroke(rust,1.1,{'stroke-dasharray':'3 5'})),
        segment(P,E,foot,stroke(rust,1.1,{'stroke-dasharray':'3 5'})));
    }
    body.push(segment(P,E,F,stroke(rust,3.6)));
    body.push(perpendicularMark(P,ab,ef,.20,rust));
    if (!tilt) body.push(perpendicularMark(P,times(cd,-1),ef,.17,green));
    const [ex,ey]=P(E), [fx,fy]=P(F);
    body.push(K.circle(ex,ey,3.8,{fill:ink}),K.circle(fx,fy,4.1,{fill:rust}));
    body.push(K.text(ex-8,ey+18,'E',label(16,ink,'end',{'font-family':'Georgia, serif','font-style':'italic'})),
      pointLabel(P,F,'F',rust,center,13));
    const numbers=[['EF와 AB',angle(ef,ab)],['EF와 CD',angle(ef,cd)],['EF와 GH',angle(ef,gh)]];
    body.push(K.line(452,67,452,249,stroke(rule,1)));
    numbers.forEach(([name,val],i) => {
      const y=87+59*i;
      body.push(K.text(466,y,name,label(14,muted,'start')),K.text(466,y+23,number(val,1)+'°',label(19,ink,'start',{'font-weight':700})));
    });
    const planeAngle=90-tilt;
    const description='현대 좌표 모형. EF와 평면이 이루는 각은 '+planeAngle+'°이다. EF와 AB의 각은 항상 90°이며 EF와 CD의 각은 '+number(numbers[1][1],1)+'°이다.';
    return {svg:K.svg('두 직선과 평면에 대한 수직 조건',body.join(''),'0 0 600 320'),facts:[
      {label:'AB와 CD가 이루는 각',value:'58°'},
      {label:'EF와 평면이 이루는 각',value:planeAngle+'°'},
      {label:'두 직선에 모두 수직',value:tilt===0?'성립':'성립하지 않음'}
    ],description};
  }

  const sideCounts=[4,8,16,32,64,128];
  function areaModel(state) {
    const K=kit();
    const radius=clamp(state.radius,1,3,2), n=sideCounts.includes(Number(state.n)) ? Number(state.n) : 4;
    const fillFraction=n*Math.sin(tau/n)/tau;
    const area1=n*Math.sin(tau/n)/2, area2=area1*radius*radius;
    const body=[];
    const scale=37.6, cy=142;
    for(const [i,cx,r] of [[1,135,1],[2,422,radius]]) {
      const R=r*scale, start=-Math.PI/2;
      const polygon=Array.from({length:n},(_,j)=>[cx+R*Math.cos(start+j*tau/n),cy+R*Math.sin(start+j*tau/n)]);
      body.push(K.circle(cx,cy,R,{fill:'#f1d8bf',stroke:rust,'stroke-width':1.9}),
        K.polygon(polygon,{fill:'#d0e2d3',stroke:green,'stroke-width':1.8,'stroke-linejoin':'round'}));
      // One of the n congruent triangles in the area formula.
      body.push(K.polygon([[cx,cy],polygon[0],polygon[1]],{fill:'#93b5a1',stroke:green,'stroke-width':1.1}));
      body.push(K.line(cx-R,cy,cx+R,cy,stroke(teal,1.5,{'stroke-dasharray':'4 4'})),
        K.circle(cx,cy,2.7,{fill:teal}));
      body.push(K.text(cx,284,'원 '+i+'의 지름 '+number(2*r,2),label(17,ink,'middle',{'font-weight':650})));
    }
    body.push(K.text(284,306,'안쪽은 내접다각형이고 바깥 띠는 남은 활꼴이다.',label(13,muted)));
    const value=number(radius*radius,4);
    const description='같은 '+n+'각형을 두 원에 내접시켰다. 둘째 다각형의 넓이는 첫째의 '+value+'배이다. 각 원에서 남는 넓이는 '+number((1-fillFraction)*100,3)+'%이다.';
    return {svg:K.svg('두 원에 내접하는 닮은 정다각형',body.join(''),'0 0 600 320'),facts:[
      {label:'두 내접다각형의 넓이',value:number(area1,3)+' / '+number(area2,3)},
      {label:'둘째와 첫째의 다각형 넓이비',value:value+'배'},
      {label:'둘째와 첫째의 지름 제곱비',value:value+'배'},
      {label:'원에서 남는 넓이의 비율',value:number((1-fillFraction)*100,3)+'%'}
    ],description};
  }

  function signedPair(fn) {
    const result=[];
    for(const a of [-1,1]) for(const b of [-1,1]) result.push(fn(a,b));
    return result;
  }
  const phi=(1+Math.sqrt(5))/2;
  const cubePoints=[-1,1].flatMap(x=>signedPair((y,z)=>[x,y,z]));
  function cyclicPairs(a,b) {
    return [
      ...signedPair((i,j)=>[0,i*a,j*b]),
      ...signedPair((i,j)=>[i*a,j*b,0]),
      ...signedPair((i,j)=>[j*b,0,i*a])
    ];
  }

  // Supporting planes of the convex hull give polygonal faces without treating
  // triangulation diagonals on a cube or dodecahedron as edges.
  function convexFaces(vertices) {
    const unique=new Map(), eps=1e-7;
    for(let i=0;i<vertices.length-2;i++) for(let j=i+1;j<vertices.length-1;j++) for(let k=j+1;k<vertices.length;k++){
      const raw=cross(minus(vertices[j],vertices[i]),minus(vertices[k],vertices[i]));
      if(norm(raw)<eps) continue;
      let normal=unit(raw);
      let d=dot(normal,vertices[i]);
      const distances=vertices.map(v=>dot(normal,v)-d);
      if(Math.min(...distances)<-eps && Math.max(...distances)>eps) continue;
      if(d<0) {normal=times(normal,-1); d=-d;}
      const on=vertices.map((v,index)=>Math.abs(dot(normal,v)-d)<eps?index:-1).filter(index=>index>=0);
      const key=on.join('-');
      if(unique.has(key)) continue;
      const center=times(on.reduce((s,idx)=>plus(s,vertices[idx]),[0,0,0]),1/on.length);
      const u=unit(minus(vertices[on[0]],center)),v=cross(normal,u);
      const phase=index=>{const q=minus(vertices[index],center); return Math.atan2(dot(q,v),dot(q,u));};
      unique.set(key,{indices:on.sort((a,b)=>phase(a)-phase(b)),normal});
    }
    return [...unique.values()];
  }
  function regularSolid(name, raw, exactLength, formula) {
    const vertices=raw.map(unit), faces=convexFaces(vertices), edges=[];
    for(let i=0;i<vertices.length;i++) for(let j=i+1;j<vertices.length;j++) {
      if(Math.abs(norm(minus(vertices[i],vertices[j]))-exactLength)>1e-7) continue;
      const faceIds=faces.map((f,n)=>f.indices.includes(i)&&f.indices.includes(j)?n:-1).filter(n=>n>=0);
      edges.push({i,j,faceIds});
    }
    const home=camera(25,22,[0,0],1);
    // Fix the identity of the colored edge as the reader rotates the solid.
    let best=-Infinity,marked=0;
    edges.forEach(({i,j},n)=>{
      const score=Math.min(dot(vertices[i],home.eye),dot(vertices[j],home.eye))+.5*norm(minus(home.point(vertices[i]),home.point(vertices[j])));
      if(score>best){best=score;marked=n;}
    });
    return {name,vertices,faces,edges,marked,exactLength,formula};
  }
  const solids=[
    regularSolid('정사면체',[[1,1,1],[1,-1,-1],[-1,1,-1],[-1,-1,1]],Math.sqrt(8/3),'√(8/3)'),
    regularSolid('정팔면체',[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]],Math.sqrt(2),'√2'),
    regularSolid('정육면체',cubePoints,2/Math.sqrt(3),'2/√3'),
    regularSolid('정이십면체',cyclicPairs(1,phi),2/Math.sqrt(1+phi*phi),'2/√(1＋φ²)'),
    regularSolid('정십이면체',[...cubePoints,...cyclicPairs(1/phi,phi)],2/(phi*Math.sqrt(3)),'2/(φ√3)')
  ];
  function solidModel(state) {
    const K=kit();
    const idx=Math.round(clamp(state.solid,0,4,0)), solid=solids[idx];
    const yaw=clamp(state.yaw,-180,180,25), pitch=clamp(state.pitch,-75,75,22);
    const cam=camera(yaw,pitch,[151,153],111), P=cam.point;
    const points=solid.vertices.map(P);
    const visible=solid.faces.map(f=>dot(f.normal,cam.eye)>0.000001);
    const isVisible=edge=>edge.faceIds.some(id=>visible[id]);
    const body=[K.circle(151,153,111,{fill:'#f2f4e9',stroke:'#8da69a','stroke-width':1.35})];
    const equator=Array.from({length:73},(_,i)=>P([Math.cos(i*tau/72),Math.sin(i*tau/72),0]));
    body.push(K.path(screenLine(equator),stroke('#aebdaf',1,{'stroke-dasharray':'3 5'})));
    function edgeLine(edge,attributes) {
      const [x1,y1]=points[edge.i], [x2,y2]=points[edge.j];
      return K.line(x1,y1,x2,y2,attributes);
    }
    for(const edge of solid.edges) if(!isVisible(edge)) body.push(edgeLine(edge,stroke('#82978c',1.15,{'stroke-dasharray':'4 4'})));
    solid.faces.forEach((face,i)=>{
      if(!visible[i]) return;
      const opacity=.13+.24*Math.abs(dot(face.normal,cam.eye));
      body.push(K.polygon(face.indices.map(n=>points[n]),{fill:'#9abfa7','fill-opacity':opacity,stroke:'none'}));
    });
    for(const edge of solid.edges) if(isVisible(edge)) body.push(edgeLine(edge,stroke(ink,2)));
    const marked=solid.edges[solid.marked];
    body.push(edgeLine(marked,stroke(rust,3.5,isVisible(marked)?{}:{'stroke-dasharray':'4 4'})));
    for(const i of [marked.i,marked.j]) body.push(K.circle(...points[i],3,{fill:rust,stroke:'#fcfbf1','stroke-width':.9}));
    body.push(K.text(151,295,'외접구의 반지름 R = 1',label(15,muted)));
    body.push(K.line(293,48,293,276,stroke(rule,1)));
    body.push(K.text(309,48,'모서리 길이',label(16,ink,'start',{'font-weight':700})));
    const barX=402, maxWidth=114, max=solids[0].exactLength;
    solids.forEach((item,i)=>{
      const y=86+39*i, selected=i===idx, color=selected?rust:green;
      body.push(K.text(309,y+5,item.name,label(14,selected?rust:ink,'start',{'font-weight':selected?700:400})),
        K.rect(barX,y-4,maxWidth,8,{fill:'#e1e8dc',stroke:'none',rx:3}),
        K.rect(barX,y-4,maxWidth*item.exactLength/max,8,{fill:color,stroke:'none',rx:3}),
        K.text(586,y+5,item.exactLength.toFixed(3),label(14,selected?rust:ink,'end',{'font-weight':selected?700:500})));
    });
    const desc='같은 단위 구에 내접한 '+solid.name+'의 모서리 길이는 '+number(solid.exactLength,4)+'이다. 막대는 다섯 정다면체의 실제 모서리 길이를 같은 눈금으로 비교한다.';
    return {svg:K.svg('같은 구에 내접한 다섯 정다면체의 모서리',body.join(''),'0 0 600 320'),facts:[
      {label:'선택한 입체',value:solid.name},
      {label:'꼭짓점 / 모서리 / 면',value:[solid.vertices.length,solid.edges.length,solid.faces.length].join(' / ')},
      {label:'모서리 길이 ÷ 외접반지름',value:solid.formula+' ≈ '+number(solid.exactLength,4)}
    ],description:desc};
  }

  Object.assign(root.EUCLID_LABS ||= {},{
    '11.4':{
      title:'두 직선으로 평면의 수직 판정하기',
      question:'한 직선에 수직인 EF는 언제 그 평면 전체에 수직일까요?',
      instruction:'EF를 기울여 두 직선과의 각을 읽어 보세요. GH의 방향을 바꿔 평면 안의 다른 직선에서도 확인할 수 있습니다. 도형을 끌면 시점을 돌릴 수 있습니다.',
      explanation:'현대 좌표 모형에서 E를 지나는 AB와 CD는 58°로 만납니다. EF를 AB에 수직인 방향 안에서 기울이면 EF와 AB의 각은 계속 90°입니다. CD에도 수직인 순간에는 EF가 서로 평행하지 않은 두 방향 모두에 수직입니다. 두 방향의 선형결합은 평면 안의 모든 방향을 나타내므로 EF는 평면에 수직입니다.',
      challenge:'EF의 기울기를 30°로 두고 GH의 방향각을 90°로 맞추세요. EF와 AB의 각 및 EF와 GH의 각은 각각 얼마인가요?',
      answer:'EF와 AB의 각은 90°입니다. GH는 기운 쪽의 바닥 방향이므로 EF와 GH의 각은 60°입니다. 이때 EF와 평면이 이루는 각도 60°입니다.',
      drag:{x:'yaw',y:'pitch'},controls:planeControls,model:planeModel
    },
    '12.2':{
      title:'내접다각형으로 비교하는 두 원의 넓이',
      question:'두 다각형이 각자의 원을 채워 가는 동안 넓이비는 어떻게 바뀔까요?',
      instruction:'첫째 원의 반지름은 1입니다. 둘째 원의 반지름을 고른 뒤 변의 수를 두 배씩 늘려 보세요. 두 원은 같은 길이 눈금으로 그립니다.',
      explanation:'현대 모형은 내접 정다각형을 중심에서 나눈 삼각형의 넓이를 합산합니다. 닮은 두 다각형의 넓이비는 매 단계에서 지름 제곱비와 같습니다. 유클리드의 증명에서는 호의 이등분을 거듭해 남은 활꼴의 넓이를 어떤 주어진 차이보다도 작게 만듭니다. 두 원의 넓이비가 지름 제곱비와 다르다는 가정은 이 과정에서 모순을 일으킵니다.',
      challenge:'둘째 원의 반지름을 2로 두세요. 정사각형에서 정팔각형으로 바꾸면 넓이비와 각 원에서 남는 넓이의 비율은 어떻게 되나요?',
      answer:'둘째 다각형의 넓이는 두 단계 모두 첫째의 4배입니다. 원에서 다각형을 뺀 나머지의 비율은 약 36.34%에서 약 9.97%로 줄어듭니다.',
      controls:[
        {key:'radius',label:'둘째 원의 반지름',type:'range',min:1,max:3,step:.25,value:2},
        {key:'n',label:'내접 정다각형의 변 수',type:'select',value:4,options:sideCounts.map(n=>({value:n,label:n+'개'}))}
      ],model:areaModel
    },
    '13.18':{
      title:'같은 구에 내접한 다섯 정다면체',
      question:'같은 구에 내접시켰을 때 어떤 정다면체의 모서리가 가장 길까요?',
      instruction:'입체를 바꾸고 도형을 끌어 회전하세요. 붉은 모서리의 실제 길이를 오른쪽 막대에서 비교할 수 있습니다. 점선은 뒤쪽 모서리와 구의 적도를 나타냅니다.',
      explanation:'현대 좌표 모형에서 각 꼭짓점을 중심으로부터 거리 1인 구면에 놓습니다. 이웃한 꼭짓점 사이의 공간거리를 계산하면 다섯 모서리의 길이를 직접 비교할 수 있습니다. φ는 황금비 (1＋√5)/2입니다. 화면을 돌려도 실제 거리는 같습니다. 원론의 증명은 보조선으로 길이를 비교하고 한 꼭짓점의 평면각 합으로 가능한 정다면체의 종류를 판정합니다.',
      challenge:'정육면체와 정이십면체 중 어느 쪽의 모서리가 더 긴가요? 반지름 1인 구에서 두 길이를 소수 셋째 자리까지 읽어 보세요.',
      answer:'정육면체의 모서리는 약 1.155이고 정이십면체의 모서리는 약 1.051입니다. 정육면체의 모서리가 더 깁니다.',
      controls:[
        {key:'solid',label:'정다면체 선택',type:'select',value:0,options:solids.map((s,i)=>({value:i,label:s.name}))},
        {key:'yaw',label:'좌우 회전',type:'range',min:-180,max:180,step:1,value:25,unit:'°'},
        {key:'pitch',label:'위아래 회전',type:'range',min:-75,max:75,step:1,value:22,unit:'°'}
      ],drag:{x:'yaw',y:'pitch'},model:solidModel
    }
  });
})(globalThis);
