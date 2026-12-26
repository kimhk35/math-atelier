'use strict';
// This final build pass runs after the original source checks and language packs.
const fs=require('node:fs'),path=require('node:path');
const version='20261226-gallery-2';
const base=path.resolve('public');
const load=name=>fs.readFileSync(path.join(base,name),'utf8');
const write=(name,s)=>{
 const file=path.join(base,name);
 fs.mkdirSync(path.dirname(file),{recursive:true});
 if(fs.existsSync(file)&&fs.lstatSync(file).isSymbolicLink())fs.unlinkSync(file);
 fs.writeFileSync(file,s);
};
const edit=(name,fn)=>write(name,fn(load(name)));
const replace=(s,a,b)=>{
 if(typeof a==='string'?!s.includes(a):!s.match(a))throw Error('Gallery anchor missing: '+String(a).slice(0,90));
 return s.replace(a,()=>b);
};
for(const f of ['studio.js','studio.css','solid.js'])write('gallery/'+f,fs.readFileSync('gallery/'+f,'utf8'));
for(const dir of ['guide','guide-img']) {
 for(const file of fs.readdirSync(path.join('gallery',dir))) {
  if(!/\.(html|pdf|hwpx|jpg)$/.test(file))continue;
  write(dir+'/'+file,fs.readFileSync(path.join('gallery',dir,file)));
 }
}
const css=`<link rel="stylesheet" href="/gallery/studio.css?v=${version}">`;
edit('index.html',s=>s.replace(/<meta property="og:description"[^>]+>/,'<meta property="og:description" content="초등 수학부터 고급수학까지 그림을 움직이며 예상한 결과를 확인하세요.">')
 .replace(/<script type="module" src="updates\/notice\.js[^>]+><\/script>/,'')
 .replace(/atelier\.js\?v=[\w-]+/,'atelier.js?v='+version)
 .replace('</head>',css+'</head>').replace('#123a6b','#0d273b'));
for (const name of ['origami','advanced-math','pythagoras','euclid','updates','inquiry-materials','paradox-lab','conjecture-lab','fair-share','exploration-pack']){
 const f=name+'/index.html';
 if(fs.existsSync(path.join(base,f)))edit(f,s=>s.replace(/<\/head>|(?=<body\b)/,m=>css+m).replace(/<body\b/,`<body data-gallery="${name}"`));
}
edit('sw.js',s=>replace(s.replace(/const VERSION = "[^"]+";/,'const VERSION = "'+version+'";'),'const CORE = [',`const CORE = ["/gallery/solid.js","/gallery/studio.js","/gallery/studio.css?v=${version}","/atelier.js?v=${version}",`));
const sectionKO='입체 내부를 밑면과 평행하게 잘라 보세요. 원기둥과 원뿔에서는 원이 생깁니다. 각기둥과 각뿔에서는 밑면과 닮은 다각형이 생깁니다';
const sectionEN='Cut through the interior parallel to the base. Cylinders and cones give circles. Prisms and pyramids give polygons similar to their bases';
edit('lab-chunks/en/legacy.js',s=>s.replace('Cutting perpendicular to the axis gives a circular cross-section',sectionEN));
edit('lab-chunks/solid-SGKZTCIW.js',s=>{
 s=replace(s,'new Kt({antialias:!0,alpha:!1,preserveDrawingBuffer:!0})','solidRenderer(Kt,_)');
 s=replace(s,'o.background=new pt(E?1057577:15988728)','o.background=null');
 s=s.replace('i.aspect=E/b,i.updateProjectionMatrix()','i.aspect=E/b,i.fov=2*Math.atan(Math.tan(17*Math.PI/180)/Math.min(1,i.aspect))*180/Math.PI,i.updateProjectionMatrix()')
    .replace('new Vt(14939903,2310986,2.5),r=new Gt(16777215,3);r.position.set(4,8,5),o.add(a,r)','new Vt(0xcff2ff,0x48668a,1.8),r=new Gt(0xfff0df,2.65),rim=new Gt(0x88fff1,1.55);r.position.set(4,8,5);rim.position.set(-6,3,-4);o.add(a,r,rim)')
    .replace('roughness:.6,metalness:.05','roughness:.38,metalness:.11')
    .replace('D.fillStyle="white",D.font="bold 54px sans-serif"','D.fillStyle="#0b2944",D.lineWidth=9,D.strokeStyle="#f5fdff",D.font="bold 67px sans-serif"')
    .replace('new _t(.45,.45)','new _t(.64,.64)')
    .replace('D.fillText(y+1,48,67)','D.strokeText(y+1,48,69),D.fillText(y+1,48,69)')
    .replace('Pt(o.root,u.geometry).position.x=1.65','Pt(o.root,u.geometry,0x3888a6).position.x=1.65')
    .replace('new jt(t),new V({color:o})','new jt(t,3.5),new V({color:o,opacity:.63,transparent:!0})');
 return 'import {solidRenderer} from "../gallery/solid.js";\n'+s;
});
edit('atelier.js',s=>{
 const line=s.split('\n').find(l=>l.includes('innerHTML = `<section class="v3-hero"'));
 if(!line)throw Error('Missing homepage');
 const rooms=line.slice(line.indexOf('${(() => { const F ='),line.indexOf('${lvHTML}'));
 const recent=line.slice(line.indexOf('<section class="v3-resume"'),line.indexOf('<section class="v3-courses"'));
 if(!rooms||!recent)throw Error('Missing rooms or recent list');
 const render='      landing(d("#content"),{g, grades:GRADES, nq, ic:IC, level:lvHTML, groups:groupHTML, recents:`'+recent+'`, rooms:`'+rooms+'`, ko:H.language!=="en", idea:i.get("idea"),signal:R.signal});';
 s=replace(s,line,render);
 s=replace(s,'${readingHTML()}<div id="content">','<div id="content">');
 s=replace(s,'<button class="at-menu"','<details class="ma-reading"><summary aria-label="${H.language===\'en\'?\'Text size\':\'글자 크기\'}" title="${H.language===\'en\'?\'Text size\':\'글자 크기\'}"><small>${H.language===\'en\'?\'A\':\'가\'}</small>${H.language===\'en\'?\'A\':\'가\'}</summary>${readingHTML()}</details><button class="at-menu"');
 s=replace(s,'.v3-popular [data-find]','.ma-pop [data-find]');
 s=s.replace('고르면 맞는 과정을 첫 화면 맨 위에 보여 드려요','학년을 고르면 내 과정을 바로 열 수 있어요');
 s=replace(s,'lv[0] === "all" ? ""','lv[0] === "all" ? \'<button class="v3-level-change ma-change" type="button" data-level="">학년 고르기</button>\'');
 // Mount a translated experiment only while that language is active.
 s=replace(s,'  HS.setEN(ENL.EN, (v) => A(v));',`  Object.assign(C,{
   "학년을 고르면 내 과정을 바로 열 수 있어요":"Choose your grade to open your courses.",
   "학년 고르기":"Choose grade","과정 둘러보기":"Browse courses","주제별 탐구 공간 21곳":"21 rooms by theme",
   "전체 실험 목록":"All experiments","학습지 모아 인쇄":"Print worksheets","업데이트 소식":"Updates",
   "전체 실험":"All experiments","학년 바꾸기":"Change grade"
  });`);
 s=replace(s,'async function $() {',`async function $() {
  if(ENL)HS.setEN(H.language==="en"?ENL.EN:null,H.language==="en"?A:null);`);
 s=s.replace('탐구실 모음·특별관','주제별 탐구').replace('탐구실 모음 · 특별관','주제별 탐구');
 s=replace(s,'document.title = "탐구관','insertRoomIdeas(d("#content"),H.language!=="en"); document.title = "탐구관');
 s=s.replaceAll('축에 수직으로 자르면 원 모양 단면이 생깁니다',sectionKO)
    .replace('A cut perpendicular to the axis produces a circular cross section',sectionEN);
 s=replace(s,'${c.name}</a> › ${unitLabel(h, CU)}','${c.name}</a> › ${h>=21&&!CU?"전체":unitLabel(h, CU)}');
 s=replace(s,'<div class="v3-unit-head"><div><h1>${unitLabel(h, CU)} ${unm}</h1>','<div class="v3-unit-head"><div class="ma-unit-icon" aria-hidden="true">${art(unitArt(h,unm))}</div><div><h1>${h>=21&&!CU?c.name+" 전체 실험":unitLabel(h,CU)+" "+unm}</h1>');
 s=s.replace('if(h>=21)units.unshift([0,"실험"','if(h>=21)units.unshift([0,"전체 실험"');
 s=s.replace(/초등학교 1학년부터 6학년까지의 기초 탐구 \| [^<]+/,'초등 수학부터 고급수학까지 그림과 실험으로 배우는 수학');
 s=s.replace('교과 과정 밖 탐구실 21곳','주제별 탐구 공간 21곳');
 // The category filter should never survive a switch to a unit that lacks that category.
 s=replace(s,'    d("#content").innerHTML = `<div class="v3-course">','    if (!types.some(([type]) => type === D)) D = "all";\n    d("#content").innerHTML = `<div class="v3-course">');
 return `import {landing,insertRoomIdeas,art} from "./gallery/studio.js";
function unitArt(h,name){
 if(h===19)return "/origami/";
 if(h===16)return "#/special?hall=16";
 if(/확률|통계|자료|경우의 수|가능성|우연|데이터/.test(name))return "/exploration-pack/";
 if(/피타고라스|삼각형|사각형|닮음/.test(name))return "/pythagoras/";
 if(/공간|입체|쌓기/.test(name))return "#/lab/cube-lab";
 if(/집합|명제|원의|원과|작도|기하|도형|이차곡선/.test(name))return "/euclid/";
 if(/벡터|행렬|선형/.test(name))return "vector";
 if(/삼각함수|삼각비|주기/.test(name))return "#/lab/alg-circle-waves";
 if(/수열|규칙|지수|로그|귀납법/.test(name))return "sequence";
 if(/순환소수|분수|소수의|소수점|나눗셈|유리수|실수/.test(name))return "digits";
 if(/소인수|약수|배수|정수론|수 퍼즐/.test(name))return "/conjecture-lab/";
 if(/식|함수|미분|적분|좌표|그래프|극한|변화/.test(name))return "algebra";
 return h>=21?"#/elementary":({18:"/advanced-math/",1:"/euclid/",2:"algebra",3:"algebra",4:"/euclid/",5:"#/lab/alg-circle-waves",6:"vector",7:"#/plus",8:"/exploration-pack/",10:"vector",11:"/fair-share/",12:"/exploration-pack/",13:"#/lab/alg-circle-waves",14:"algebra"})[h]||"#/special?hall="+h
}
document.addEventListener("click",ev=>{if(!ev.target.closest(".ma-reading")||ev.target.closest("[data-sv-size]"))document.querySelector(".ma-reading")?.removeAttribute("open")});
document.addEventListener("keydown",ev=>{if(ev.key==="Escape")document.querySelector(".ma-reading")?.removeAttribute("open")});
`+s;
});
edit('lab-chunks/guide.js',s=>{
 const lines=s.split('\n'),find=(key,newText)=>{
  let ix=lines.findIndex(l=>l.includes(key));if(ix<0)throw Error('Guide: '+key);
  lines[ix]=newText;
 };
 find('intro: "McKay Math Atelier는','    intro: "McKay Math Atelier는 초등학교 1학년부터 고급수학까지 그림을 직접 움직이며 배우는 수학 실험실입니다. 첫 화면에서 짧은 질문에 답해 보고 관련 실험으로 이동할 수 있습니다.",');
 find('수학실험실의 14개','      "초등과 중등 및 고등 과목에 종이접기와 고급수학과 특별관을 더한 25개 과정을 탐색할 수 있습니다.",');
 find('img: "guide-img/home.jpg"','    img: "guide-img/home.jpg", imgAlt: "첫 화면에서 정육면체의 단면을 움직이는 모습",');
 find('과정 고르기: 첫 화면','      "과정 둘러보기에서 학교급을 고르면 해당하는 과정만 보입니다. 과정 이름을 누르면 단원 목차가 열립니다.",');
 find('내 과정: 처음','      "몇 학년인가요에서 초등부터 고등까지 내 학년을 고르면 내 과정이 먼저 표시됩니다. 학년 바꾸기로 다시 고를 수 있습니다.",');
 find('이어서 하기: 검색창','      "최근에 연 실험은 이어서 하기에서 최대 네 개까지 다시 열 수 있습니다.",');
 find('‘자주 찾는’ 낱말','      "검색창 아래의 낱말을 누르면 그 주제를 바로 찾습니다.",');
 lines.splice(lines.findIndex(l=>l.includes('id: "find"'))+3,0,
 '      "첫 화면의 그림을 좌우 화살표로 넘겨 보세요. 답을 고르면 그림과 풀이가 나타납니다. 그 아래 질문을 펼치면 한 걸음 더 탐구할 수 있습니다. 정육면체는 마우스나 손가락 또는 방향키로 돌릴 수 있습니다.",',
 '      "위쪽 메뉴에서 가 글자를 누르면 이 기기에서 사용할 글자 크기를 정할 수 있습니다.",');
 find('intro: "실험을 찾는 방법은','    intro: "검색창에서 개념을 찾거나 학년별 과정에서 단원을 고르세요. 최근에 열어 본 실험은 이어서 하기에 모입니다.",');
 find('휴대폰에서는 단원 목차가','    tips: ["휴대폰에서는 위쪽 단원 단추들을 옆으로 밀 수 있습니다. 아래에서 그림과 제목을 보고 실험을 고르세요."],');
 find('화면 맨 아래 메뉴','      "화면 아래에서 처음과 과정과 탐구관으로 이동할 수 있습니다. 찾기와 학습지 단추도 이곳에 있습니다.",');
 find('실험 화면에서는 그림이 위에','      "실험 그림 아래에서 측정값을 읽으세요. 조작 탭에서 값을 바꾸고 설명 탭에서 원리를 살펴보세요.",');
 find('학년을 잘못 골랐어요','      ["학년을 잘못 골랐어요.", "첫 화면의 내 과정에서 학년 바꾸기를 누르세요. 모든 과정을 선택한 경우 학년 고르기를 눌러 다시 선택할 수 있습니다."],');
 find('밤에 눈이 부셔요','      ["밤에 눈이 부셔요.", "위쪽의 달 모양 단추를 눌러 어두운 화면으로 바꿀 수 있습니다. 휴대폰에서는 오른쪽 위 메뉴를 먼저 여세요."],');
 find('즐겨찾기와 학습지가 사라졌어요','      ["즐겨찾기와 학습지가 사라졌어요.", "처음 저장한 기기와 브라우저인지 확인하세요. 사이트 데이터를 지우거나 시크릿 창을 닫으면 기록을 잃을 수 있습니다."],');
 return lines.join('\n');
});
edit('updates/index.html',s=>s
 .replace('지금 실험은 모두 <b>1029개</b>예요.','최신 실험 수는 <a href="/#/sitemap">전체 실험 목록</a>에서 확인하세요.')
 .replace('<a href="#euclid">12월 8일','<a href="#gallery">12월 26일 / 그림으로 시작하는 탐구</a><a href="#euclid">12월 8일')
 .replace('<section class="day" id="euclid">',`<section class="day" id="gallery"><h2><time datetime="2026-12-26">2026년 12월 26일</time> <small>그림으로 시작하는 탐구</small></h2><p>첫 화면에서 정육면체의 단면부터 행렬이 넓이에 미치는 영향까지 여덟 가지 짧은 실험을 해 보세요. 값을 바꾸고 답을 고르면 풀이와 그림을 함께 볼 수 있습니다. 이어지는 질문을 펼쳐 새로운 조건에서도 같은 원리가 성립하는지 알아보세요.</p><p>탐구관에는 주제를 보여 주는 그림을 더했습니다. 그래픽 가속을 쓸 수 없는 기기에서도 전개도와 단면과 원뿔 부피를 직접 조작할 수 있습니다. 줄리아 집합의 정의와 모자 돌려주기의 확률 설명도 바로잡았습니다.</p><a class="an-more" href="/#/dashboard?idea=slice">정육면체 자르기 →</a></section><section class="day" id="euclid">`));

// Make thin or entirely typographic previews readable without changing saved states.
edit('lab-chunks/hs-core.js',s=>{
 s=replace(s,'const g = render(spec, s, true); return g.svg(spec.title || "");',`const diagram=render(spec,s,true), first=diagram.svg(spec.title||"");
  if (first.length>1120 || /<image\\b/.test(first)) return first;
  const full=render(spec,s).svg(spec.title||"");
  if(!/<text\\b/.test(full))return first;
  return full.replace(/<g class="hs-handle"[\\s\\S]*?<\\/g>/g,"").replace(/ tabindex="0"/g,"");`);
 s=replace(s,'if (typeof ResizeObserver !== "undefined") { let w0 = 0; new ResizeObserver(',`let stageObserver;
  if (typeof ResizeObserver !== "undefined") { let w0 = 0; stageObserver=new ResizeObserver(`);
 s=replace(s,'fitText(ctx.stage); } }).observe(ctx.stage);','fitText(ctx.stage); } }); stageObserver.observe(ctx.stage);');
 s=replace(s,'destroy() {','destroy() {\n      stageObserver?.disconnect(); STAGES.delete(ctx.stage);');
 s=replace(s,'const q = pts.map((v) => this.P(v));',`const q = pts.map((v) => this.P(v));
    // Vary face opacity by the direction of its normal in camera coordinates.
    let light=1;
    if (pts.length>=3) {
      const n=cross(sub(pts[1],pts[0]),sub(pts[2],pts[0])), m=len(n);
      if(m>1e-8)light=.78+.52*Math.abs((.72*dot(n,this.u)-.39*dot(n,this.r)+.57*dot(n,this.d))/m);
    }
    const alpha=o.fo??.18;`);
 const split=s.indexOf('export class Space');
 s=s.slice(0,split)+replace(s.slice(split),'${o.fo ?? 0.18}','${alpha>=.85?alpha:Math.min(.86,alpha*light).toFixed(3)}');
 s=replace(s,'<circle class="ring"','<circle class="ma-halo" cx="${this.n(q[0])}" cy="${this.n(q[1])}" r="14" fill="${col(o.color || "a")}" fill-opacity=".13"/><circle class="ring"');
 return s;
});
const juliaKO='복소수 c를 고정하고 z를 z² + c로 계속 바꿉니다. 결과가 유계인 출발점 전체가 채워진 줄리아 집합입니다. 그 경계가 줄리아 집합입니다. 그림은 유한 번의 반복으로 두 영역을 구분해 본 근사입니다.';
const juliaEN='Fix c and iterate z → z² + c. Starting points with bounded orbits form the filled Julia set. Its boundary is the Julia set. The image estimates the set using a finite number of steps.';
const hatKO='모자 돌려주기 — 아무도 자기 모자를 받지 못할 확률은 왜 1/e에 가까워질까';
const hatEN='The Hat Problem — Why the Probability Approaches 1/e';
edit('lab-chunks/hs-meta.js',s=>{
 const raw=s.match(/export const META = (\[.*\]);/);
 const items=JSON.parse(raw[1]),by=id=>items.find(x=>x.id===id);
 by('lab-julia').desc=juliaKO;
 by('lab-julia').en.desc=juliaEN;
 by('par-hat-check').title=hatKO;
 by('par-hat-check').en.title=hatEN;
 return replace(s,raw[0],'export const META = '+JSON.stringify(items)+';');
});
edit('lab-chunks/hs-para2.js',s=>s.replace(/title: "모자 돌려주기[^"]+"/,`title: "${hatKO}"`));
edit('lab-chunks/en/para2.js',s=>s.replace(/t: "The Hat-Check Problem[^"]*"/,`t: "${hatEN}"`));
// Quadratic Julia sets. https://math.bu.edu/DYSYS/FRACGEOM/node4.html
// A finite iteration budget can detect escape but cannot establish boundedness.
edit('lab-chunks/hs-lab3.js',s=>{
 s=s.replace(/desc: "망델브로 집합이 [^"]+"/,`desc: "${juliaKO}"`)
 .replace('c = 0이면 줄리아 집합은 단위원 안쪽(경계는 원)입니다.','c = 0이면 채워진 줄리아 집합은 닫힌 단위원판입니다. 줄리아 집합은 단위원입니다.')
 .replace('zₙ₊₁ = zₙ² + c, 줄리아 집합 = {z₀ : |zₙ|이 유계}','zₙ₊₁ = zₙ² + c   K = {z₀ : |zₙ|이 유계}   J = ∂K')
 .replace('먼지 (c = 0.3 + 0.5i)','반복 관찰 (c = 0.3 + 0.5i)')
 .replace('e: ["원 (c = 0)", 0, 0]','e: ["단위원 (c = 0)", 0, 0], f: ["먼지 (c = 1)", 1, 0], g: ["두 갈래 (c = −1)", -1, 0]')
 .replace('c = 0.3 + 0.5i는 망델브로 집합 밖입니다. 줄리아 집합은?','c = 1일 때 0에서 시작하면 0 → 1 → 2 → 5로 커집니다. 줄리아 집합은 어떤 모습일까요?')
 .replace('reveal: (s) => (s.c = "d"), answer: () => "b", why: "c가 망델브로','reveal: (s) => (s.c = "f"), answer: () => "b", why: "c가 망델브로')
 .replace('["c가 망델브로 집합 안?", n === 200 ? "예 → 줄리아 집합 연결" : "아니요 → 먼지처럼 끊어짐", "key"]','["0에서 200회까지 관찰", x*x+y*y > 4 ? "탈출 확인" : "탈출 미관측", "key"]')
 .replace('g.thumb ? 150 : 420, g.thumb ? 100 : 280, g.thumb ? 40 : 100','g.thumb ? 300 : 900, g.thumb ? 200 : 600, g.thumb ? 48 : 144');
 return s.replace('n < it && x * x + y * y < 4','n < it && x * x + y * y <= 4').replace('n < 200 && x * x + y * y < 4','n < 200 && x * x + y * y <= 4');
});
edit('lab-chunks/en/lab3.js',s=>s.replace(/d: "If the Mandelbrot set[^"]*"/,`d: "${juliaEN}"`)
 .replace('For c = 0, the Julia set is the unit disc (its boundary is a circle).','For c = 0 the filled Julia set is the closed unit disc. Its boundary is the unit circle.')
 .replace('zₙ₊₁ = zₙ² + c, Julia set = {z₀ : |zₙ| is bounded}','zₙ₊₁ = zₙ² + c   K = {z₀ : |zₙ| is bounded}   J = ∂K')
 .replace('"Dust (c = 0.3 + 0.5i)", "Circle (c = 0)"','"Observe (c = 0.3 + 0.5i)", "Circle (c = 0)", "Dust (c = 1)", "Basilica (c = −1)"')
 .replace('c = 0.3 + 0.5i lies outside the Mandelbrot set. What is the Julia set like?','At c = 1 the orbit 0 → 1 → 2 → 5 escapes. What does the Julia set look like?')
 .replace(/x: \{ "c가 망델브로 집합 안\?".*?\},/,'x: { "0에서 200회까지 관찰": "From 0 for up to 200 steps", "탈출 확인": "Escape detected", "탈출 미관측": "No escape observed" },'));
// Paper shading follows the current fold angle. Keep all model coordinates and creases intact.
edit('origami/app.js',s=>s
 .replace('items.push({...f,pts,flip:front','items.push({...f,pts,lit:Math.abs(front),flip:front')
 .replace("ctx.shadowColor='rgba(25,49,78,.28)';ctx.shadowBlur=24;ctx.shadowOffsetY=12","ctx.shadowColor='rgba(9,31,52,.32)';ctx.shadowBlur=27;ctx.shadowOffsetY=15")
 .replace("ctx.fillStyle=gr;ctx.fillRect(0,0,1000,645);ctx.restore();path(f.ps);","ctx.fillStyle=gr;ctx.fillRect(0,0,1000,645);if(f.lit!=null){ctx.globalAlpha=.26*(1-f.lit);ctx.fillStyle='#183657';ctx.fillRect(0,0,1000,645)}ctx.restore();path(f.ps);")
 .replace("ctx.lineWidth=1.15","ctx.lineWidth=1.5"));
console.log('Atelier visual investigations installed: '+version);

