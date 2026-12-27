// Run after the gallery pass. Only modify the generated public tree.
const fs=require('node:fs'),dir=__dirname+'/public/',ver='20261227-lens-1';
function edit(path,fn){
 const file=dir+path,before=fs.readFileSync(file,'utf8'),after=fn(before);
 if(!after||after===before)throw Error('No change in '+path);
 fs.writeFileSync(file,after);
}
function swap(txt,from,to){
 if(!txt.includes(from))throw Error('Missing lens anchor '+from.slice(0,80));
 return txt.replace(from,()=>to);
}
for(const f of ['questions.js','new-ideas.js','sections.js','lens.js','lens.css'])fs.copyFileSync(__dirname+'/gallery/'+f,dir+'gallery/'+f);
edit('index.html',s=>swap(swap(s,'atelier.js?v=20261226-gallery-2','atelier.js?v='+ver),'</head>',`<link rel="stylesheet" href="/gallery/lens.css?v=${ver}">\n</head>`));
edit('sw.js',s=>swap(s.replaceAll('20261226-gallery-2',ver).replace('studio.css?v='+ver,'studio.css?v=20261226-gallery-2'),'const CORE = [',`const CORE = ["/gallery/questions.js","/gallery/new-ideas.js","/gallery/lens.js","/gallery/sections.js","/gallery/lens.css?v=${ver}",`));
edit('atelier.js',s=>'import {attachLens,comparisonPage} from "./gallery/lens.js";\n'+swap(s,'STUDENT_LAB = mountStudentLab();',`STUDENT_LAB = mountStudentLab();
    if (p.stage?.closest(".st-panel")) attachLens(a,p,k,H.language!=="en",A,i.get("compare")==="1");`));
edit('lab-chunks/hs-core.js',s=>swap(s,'theme() { draw(); },',`setView(yaw,pitch) {
      if(!is3D(spec,s))return;
      const cam=typeof spec.cam==="function"?spec.cam(s):spec.cam||{};
      s._yaw=yaw??cam.yaw??35;
      s._pitch=pitch??cam.pitch??22;
      draw();
    },
    theme() { draw(); },`));
const data={
 'geo-sphere-section':{
  desc:'단면의 높이 d를 양수에서 음수로 바꿔 보세요. 중심에서 평면까지의 거리는 |d|입니다. 단면을 위에서 본 그림과 구 안의 직각삼각형을 함께 보면 반지름이 같은 두 위치를 찾을 수 있습니다.',
  obs:['위쪽에서 기준을 고정한 다음 아래쪽을 눌러 두 단면의 반지름과 넓이를 비교하세요.','중심을 지나는 단면의 넓이를 100%로 두었습니다. |d|가 반지름 R과 같으면 평면은 구와 한 점에서 만납니다.','r² + d² = R²이므로 높이 d와 −d에서 단면의 넓이는 같습니다.'],
  q:'단면의 넓이가 대원으로 둘러싸인 넓이의 절반이라면 중심과의 거리는 R의 몇 배일까요?',
  formula:'r = √(R² − d²)     S = π(R² − d²)     |d| ≤ R',
  d:'The signed height is d. The distance to the centre is |d|. Compare the top view with the right triangle inside the sphere.',
  o:['Pin the upper slice and switch to the lower slice. Compare their radii and areas.','The central disk has area 100%. At |d| = R the plane meets the sphere at just one point.','Since r² + d² = R² the slices at d and −d have equal area.'],
  ask:'What fraction of R is the distance from the centre when the disk has half the area of the central disk?',
  b:['Centre','Above','Below','Tangent']
 },
 'geo-conic-section':{
  desc:'쌍원뿔을 자르는 평면이 수평면과 이루는 각 φ를 바꿔 보세요. 같은 기울기에서도 꼭짓점을 지나느냐에 따라 단면의 모양은 달라집니다. 오른쪽은 자르는 평면을 정면에서 본 모습입니다.',
  obs:['꼭짓점을 피할 때 φ = 0°이면 원입니다. 0° < φ < 90° − α이면 타원입니다.','꼭짓점을 피할 때 φ = 90° − α이면 포물선입니다. 이보다 더 기울이면 쌍곡선이 됩니다.','꼭짓점을 통과하면 각도에 따라 한 점이나 한 직선 또는 두 직선이 됩니다. φ = 90°이면 이 실험의 평면은 축 전체를 포함합니다.'],
  q:'포물선을 고른 다음 꼭짓점 통과를 눌러 보세요. 기울기를 유지했는데도 어떤 변화가 생겼나요?',
  formula:'꼭짓점을 피할 때 e = sin φ / cos α',
  d:'Tilt the plane by φ from the horizontal. Compare the double cone with a face-on view of the intersection. Check whether the plane passes through the apex.',
  o:['Away from the apex a horizontal cut gives a circle. A slight tilt gives an ellipse.','Away from the apex the critical tilt 90° − α gives a parabola. A steeper cut gives a hyperbola.','Cuts through the apex give a point or one or two lines. At 90° this plane contains the axis.'],
  ask:'Choose Parabola and then Through apex. What changed while the tilt stayed fixed?',
  b:['Circle','Ellipse','Parabola','Hyperbola','Through apex']
 },
 'geo-conic-sections':{
  desc:'왼쪽은 옆에서 본 쌍원뿔입니다. 자르는 평면과 축이 이루는 각 β를 바꾸면서 오른쪽 단면을 관찰하세요. 꼭짓점을 피한 경우와 통과한 경우를 나누어 살펴봅니다.',
  obs:['꼭짓점을 피할 때 β = 90°이면 원입니다. α < β < 90°이면 타원입니다.','꼭짓점을 피할 때 β = α이면 포물선입니다. β < α이면 쌍곡선입니다.','높이가 0일 때는 β가 α보다 크면 한 점입니다. 두 각이 같으면 한 직선이고 β가 작으면 두 직선입니다.'],
  q:'같은 원뿔에서 β를 줄이는 조작은 평면의 수평 기울기 φ를 어떻게 바꾸나요?',
  formula:'β = 90° − φ     꼭짓점을 피할 때 e = cos β / cos α',
  d:'The side view shows the angle β between the plane and the axis. Compare the face-on view for cuts through the apex and cuts away from it.',
  o:['Away from the apex β = 90° gives a circle. For α < β < 90° the section is an ellipse.','Away from the apex β = α gives a parabola. A smaller β gives a hyperbola.','At height zero compare β with α. A greater angle gives a point. Equality gives a line. A smaller angle gives two lines.'],
  ask:'As β decreases what happens to the tilt φ from the horizontal?',
  b:['Circle','Ellipse','Parabola','Hyperbola','Through apex']
 }
};
for(const name of ['geo','mix2']){
 const ids=name==='geo'?['geo-conic-section']:['geo-conic-sections','geo-sphere-section'];
 edit('lab-chunks/hs-'+name+'.js',s=>{
  for(const id of ids){
   const i=s.indexOf('id: "'+id+'"'),j=s.indexOf('    en:',i);
   if(i<0||j<i)throw Error('Missing spec '+id);
   let part=s.slice(i,j);
   for(const key of ['desc','obs','q','formula']){
    const line=part.split('\n').find(l=>l.trim().startsWith(key+':'));
    if(!line)throw Error(id+' '+key);
    part=swap(part,line,'    '+key+': '+JSON.stringify(data[id][key])+',');
   }
   s=s.slice(0,i)+part+s.slice(j);
  }
  return swap(s,'export default [','const labsForLens = [')+'\nimport {attachGeometry} from "../gallery/sections.js";\nexport default attachGeometry(labsForLens);\n';
 });
 edit('lab-chunks/en/'+name+'.js',s=>{
  for(const id of ids){
   const {d,o,ask,b,formula}=data[id];
   const i=s.indexOf('"'+id+'": {'),j=s.indexOf('\n  },',i);
   if(i<0||j<i)throw Error('Missing translation '+id);
   let item=s.slice(i,j);
   for(const [key,v] of Object.entries({d,o,q:ask,f:formula.replace('꼭짓점을 피할 때','Away from the apex')})){
    const line=item.split('\n').find(l=>l.trim().startsWith(key+':'));
    item=swap(item,line,'    '+key+': '+JSON.stringify(v)+',');
   }
   item=item.replace('Distance from centre to plane d','Signed height d').replace('Height of the plane','Height on the axis')
    .replace('If the cutting plane is parallel to a generator of the cone, the cross-section is?','Which section is parallel to a generator and misses the apex at the critical tilt?')
    .replace('With α = 30° and β = 30°, which curve is it?','With α = β = 30° away from the apex which curve appears?')
    .replace(/If the plane is perpendicular to the axis[^"]*\?/,'For a perpendicular cut away from the apex what is the eccentricity?');
   s=s.slice(0,i)+item+'\n    b: '+JSON.stringify(b)+','+s.slice(j);
  }
  return s;
 });
}
edit('lab-chunks/predict-bank3.js',s=>swap(s,'자르는 평면을 원뿔의 모선과 평행하게 하면 단면은?','꼭짓점을 피해서 평면의 기울기 φ를 90° − α로 맞추면 어떤 단면이 생길까요?').replace('모선과 평행하면 한쪽으로만 열린 포물선이 생깁니다.','평면이 꼭짓점을 피하면서 모선 하나와 평행하므로 포물선이 생깁니다.'));
edit('lab-chunks/hs-meta.js',s=>s.replace(/export const META = (\[.*\]);/,(_,json)=>{
 const meta=JSON.parse(json);
 for(const lab of meta)if(data[lab.id]){
  lab.desc=data[lab.id].desc;
  lab.en.desc=data[lab.id].d;
  if(lab.id==='geo-sphere-section')lab.type='3D';
 }
 return 'export const META = '+JSON.stringify(meta)+';';
}));

edit('gallery/studio.js',s=>{
 s='import {newIdeas,plotExtra} from "./new-ideas.js";\n'+s;
 s=swap(s,'function plot(kind,v,id,ko,yaw,pitch){',`function plot(kind,v,id,ko,yaw,pitch){
 const more=plotExtra(kind,v,id,ko,yaw,pitch);
 if(more)return more;`);
 s=swap(s,'function activities(ko){',`function activities(ko){return [...newIdeas(ko),...firstSet(ko)]}
function firstSet(ko){`);
 s=swap(s,'function transfer(id,ko){',`function transfer(id,ko){
 const extra=newIdeas(ko).find(a=>a.id===id);
 if(extra)return extra.follow;`);
 s=swap(s,' / 08</span>',' / ${all.length}</span>');
 s=swap(s,"const cube=a.id==='slice';","const cube=a.id==='slice'||a.id==='sphere';");
 s=swap(s,'끌거나 방향키로 정육면체 회전','끌거나 방향키로 입체 회전');
 s=s.replaceAll('pitch=Math.asin(1/Math.sqrt(3))',`pitch=a.id==='sphere'?Math.PI/2:Math.asin(1/Math.sqrt(3))`);
 s=swap(s,'const limit=angle=>Math.max(-1.36,Math.min(1.36,angle));',`const limit=angle=>a.id==='sphere'?Math.max(-Math.PI/2,Math.min(Math.PI/2,angle)):Math.max(-1.36,Math.min(1.36,angle));`);
 return s;
});
edit('lab-chunks/guide.js',s=>{
 s=swap(s,'첫 화면의 그림을 좌우 화살표로 넘겨 보세요.','첫 화면에는 구의 단면부터 행렬과 넓이까지 12가지 짧은 탐구가 있습니다. 그림을 좌우 화살표로 넘겨 보세요.');
 s=swap(s,'정육면체는 마우스','구와 정육면체는 마우스');
 return swap(s,'"3D 그림은 끌어서 돌려 봅니다.",',`"입체 그림은 끌어서 돌려 봅니다. 시점 단추가 있으면 정면과 옆면과 위에서 본 모습을 비교할 수 있습니다. 자동 회전 중에 그림을 누르면 회전이 멈춥니다.",
      "기준 고정을 누르면 현재 그림이 A로 남습니다. 조건을 바꾼 뒤 두 장면 비교를 눌러 보세요. 겹쳐 보기를 고르고 경계를 움직이면 바뀐 부분을 쉽게 찾을 수 있습니다.",
      "구의 단면 실험에서 위쪽 그림을 고정한 다음 아래쪽을 눌러 보세요. 높이의 부호가 바뀌어도 단면의 넓이는 같습니다. 변화량은 화면에 표시된 B 값에서 A 값을 뺀 값입니다.",
      "고정한 그림은 실험을 떠날 때 사라집니다. 남길 내용은 예측과 관찰 기록에 적어 주세요.",`);
});
edit('updates/index.html',s=>swap(swap(s,'<a href="#gallery">','<a href="#lens">12월 27일 / 두 장면 비교</a><a href="#gallery">'),'<section class="day" id="gallery">',`<section class="day" id="lens"><h2><time datetime="2026-12-27">2026년 12월 27일</time> <small>두 장면 비교와 입체 단면</small></h2>
<p>구의 위쪽을 자른 그림을 기준으로 고정하세요. 아래쪽으로 옮기면 어떤 값이 그대로일까요? 두 장면 비교에서 그림을 겹치거나 표로 확인할 수 있습니다. 원뿔 실험에서는 꼭짓점을 지날 때도 살펴보세요.</p>
<p>첫 화면에 구의 단면과 세 정사각형의 넓이와 원주율 추정과 포물선의 교점을 더했습니다. 이제 12가지 탐구에서 예상한 답을 고르고 다음 질문까지 풀어 볼 수 있습니다.</p>
<a class="an-more" href="/#/lab/geo-sphere-section">구의 단면 비교 →</a> <a class="an-more" href="/#/lab/geo-conic-section">원뿔 자르기 →</a> <a class="an-more" href="/#/dashboard?idea=bounds">다각형과 원주율 →</a></section>
<section class="day" id="gallery">`));

// dist is planar in the original renderer. This construction uses all three coordinates.
edit('lab-chunks/hs-more.js',s=>swap(s,'[["PA", fmt(dist(P, A), 3)], ["PB", fmt(dist(P, B), 3)], ["수직이등분면"','[["PA", fmt(len(sub(P, A)), 3)], ["PB", fmt(len(sub(P, B)), 3)], ["수직이등분면"'));
edit('lab-chunks/hs-core.js',s=>{
 const sample=`example(preset) {
      const state = Object.assign(defaults(spec),preset);
      reconcileParams(spec,state);
      spec.derive?.(state);
      const graph=render(spec,state).svg(spec.title);
      const data=(spec.metrics?.(state)||[]).filter(Array.isArray).map(row=>[String(row[0]),String(row[1])]);
      const params=(spec.params||[]).filter(p=>Object.hasOwn(preset,p.key)).map(p=>{
        const value=state[p.key];
        const option=p.options?.find(opt=>String(opt[0])===String(value));
        return [p.label,option?option[1]:p.type==='check'?value:p.show?p.show(value):String(value)+(p.unit||'')];
      });
      return {graph,data,params};
    },`;
 s=swap(s,'setView(yaw,pitch) {',sample+'\n    setView(yaw,pitch) {');
 // Orthographic elevation views avoid perspective distortion when inspecting an aligned face.
 return swap(s,'g = new Space({ ...cam, yaw: s._yaw ?? cam.yaw, pitch: s._pitch ?? cam.pitch });',`const yaw=s._yaw??cam.yaw, pitch=s._pitch??cam.pitch;
    const aligned=Number.isFinite(yaw)&&Number.isFinite(pitch)&&yaw%90===0&&pitch%90===0;
    g = new Space({ ...cam, yaw, pitch, persp: aligned?1e10:cam.persp });`);
});
edit('lab-chunks/guide.js',s=>swap(swap(s,'<b>차례</b>${toc}','<b>차례</b>${toc}<small>내려받는 설명서는 12월 26일 판입니다. 두 장면 비교는 이 화면의 4장에서 안내합니다.</small>'),'"고정한 그림은 실험을 떠날 때 사라집니다.',`"비교 문제가 보이면 눌러 보세요. 미리 준비한 두 그림이 나타납니다. 두 그림에서 다른 점을 말한 다음 풀이를 펼쳐 보세요. 문제를 닫아도 원래 조작하던 값은 그대로입니다.",
      "고정한 그림은 실험을 떠날 때 사라집니다.`));
edit('updates/index.html',s=>swap(s,'<p>첫 화면에 구의 단면과','<p>입체와 단면을 다룬 비교 문제 40개를 추가했습니다. 충전소 실험은 공간에서 두 도시까지의 거리를 구할 때 높이 차이도 계산하도록 바로잡았습니다.</p>\\n<p>첫 화면에 구의 단면과'.replace('\\n','\n')));

function drawing(s,id,fn,body){
 const lab=s.indexOf('id: "'+id+'"'),start=s.indexOf('    draw(s, g) {',lab),end=s.indexOf('    metrics(s)',start);
 if(lab<0||start<lab||end<start||end-start>2600)throw Error('Missing drawing for '+id);
 return `import {${fn}} from "../gallery/sections.js";\n`+s.slice(0,start)+'    draw(s, g) { '+body+' },\n'+s.slice(end);
}
edit('lab-chunks/hs-mid.js',s=>drawing(s,'m1-polyhedra','drawPolyhedron','drawPolyhedron(solid(s.kind, s.n), g);'));
edit('lab-chunks/hs-geo2.js',s=>drawing(s,'geo-tetra-section','tetraSection','tetraSection(s, g);'));
edit('lab-chunks/hs-more.js',s=>{
 const i=s.indexOf('id: "geo-bisector-plane"');
 return s.slice(0,i)+swap(s.slice(i),'yaw: 40, pitch: 22, scale: 42','yaw: -22, pitch: 22, scale: 44, center: [1, 1, 0.5]');
});

edit('atelier.js',s=>swap(s,'  if (e[0] === "elementary") {',`  if(e[0]==="compare"){
    comparisonPage(d("#content"),HS,H.language!=="en",i,R.signal);
    document.title=(H.language==="en"?"Maths in pairs":"두 그림으로 푸는 수학")+" | "+TITLE;
    return;
  }
  if (e[0] === "elementary") {`));
edit('gallery/studio.js',s=>swap(swap(s,'${level}${shelf}',`$\{level}<a class="ln-portal" href="#/compare" translate="no"><span>$\{t('비교 문제 40개','40 paired questions')}</span><strong>$\{t('두 그림으로 푸는 수학','Maths in pairs')}</strong><b>$\{t('주제별로 보기','Browse by topic')} →</b></a>$\{shelf}`.replaceAll('\\{','{')),'<div>${activities(ko).map','<div><a href="#/compare">${t(\'비교 문제 40개\',\'40 paired questions\')} ↗</a>${activities(ko).map'));
edit('updates/index.html',s=>swap(s,'<p>입체와 단면을 다룬 비교 문제 40개를 추가했습니다.','<p><a href="/#/compare">입체와 단면을 다룬 비교 문제 40개</a>를 추가했습니다.'));
edit('lab-chunks/hs-geo2.js',s=>swap(s,'yaw: 40, pitch: 18, scale: 110, center: [0.5, 0.5, 0.5]','yaw: 21, pitch: 16, scale: 110, center: [0.5, 0.5, 0.5]'));

