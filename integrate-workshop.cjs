const fs=require('node:fs'),path=require('node:path'),dst=path.join(__dirname,'public');
const version='20261231-spatial-5',prior='20261227-depth-2';
const files=fs.readdirSync(path.join(__dirname,'workshop')).map(n=>'/workshop/'+n);
files.push('/workshop/catalog.js');
fs.cpSync(path.join(__dirname,'workshop'),path.join(dst,'workshop'),{recursive:true});
function change(f,...pairs){
 const p=path.join(dst,f);
 let s=fs.readFileSync(p,'utf8');
 for(const [anchor,replacement] of pairs){
  const t=s.replace(anchor,replacement);
  if(t===s)throw new Error('Missing integration point in '+f+': '+String(anchor).slice(0,72));s=t
 }
 fs.writeFileSync(p,s)
}
change('index.html',[prior,version],['</head>',`<link rel="stylesheet" href="/workshop/atelier.css?v=${version}"></head>`]);
change('sw.js',[new RegExp(prior,'g'),version],['const CORE = [','const CORE = ['+files.map(f=>JSON.stringify(f+'?v='+version)).join(',')+',']);
change('atelier.js',
 [/^/,'import {launch,home,layout,enterSpace} from "./workshop/main.js?v='+version+'";\n'],
 [/<svg class="at-mark"[\s\S]*?<\/svg>/,'<svg class="at-mark" viewBox="0 0 40 40" aria-hidden="true"><path fill="#224de4" d="M1 31 15 4l8 15-7 13-4-9-5 10Z"/><path fill="#458bff" d="m15 4 14 4 10 22-16-11Z"/><path fill="#113699" d="m23 19 16 11-13 6-10-4Z"/><path fill="#90e5ff" d="m15 4 11 9-3 6Z"/></svg>'],
 ['if(e[0]==="compare"){',`if(e[0]==="solids"){
    enterSpace(d("#content"),H.language!=="en",i,R.signal);
    return;
  }
  if(e[0]==="studio"){
    launch(d("#content"),H.language!=="en",e[1],i,R.signal);
    return;
  }
  if(e[0]==="compare"){`],
 ['landing(d("#content"),{g, grades:GRADES,','home(d("#content"),{query:i,g, grades:GRADES,'],
 ['attachLens(a,p,k,H.language!=="en",A,i.get("compare")==="1");',`attachLens(a,p,k,H.language!=="en",A,i.get("compare")==="1");\n    layout(p,H.language!=="en",a,k);`]
);
// The new landing view mounts the live model itself instead of wiring up a second set of controls.
const gallery=fs.readFileSync(path.join(dst,'gallery/studio.js'),'utf8');
const catalog=gallery.slice(gallery.indexOf('function landing('),gallery.indexOf('function insertRoomIdeas('));
fs.writeFileSync(path.join(dst,'workshop/catalog.js'),`import {activities,art} from '../gallery/studio.js';\n`+catalog+'export {landing};\n');
change('workshop/catalog.js',
 [' viewer(ko,idea,signal);',' // Mounted by workshop/main.js'],
 [/ const top=`\s*<section class="ma-home"[\s\S]+? const filter=`<div class="ma-filters"/,' const top="",shelf="";\n const filter=`<div class="ma-filters"']);
// Keep all modules of the working surface in the same cache generation.
for(const f of files.filter(name=>name.endsWith('.js'))){
 const file=path.join(dst,f);
 const js=fs.readFileSync(file,'utf8');
 fs.writeFileSync(file,js.replace(/(from ['"]\.\/[a-z-]+\.js)(['"])/g,'$1?v='+version+'$2'));
}
console.log('Built the interactive studio',version);
// The six independent course readers and the embedded cube have their own pages.
const sheets='<link rel="stylesheet" href="/workshop/clarity.css?v='+version+'">';
const readers='<script type="module" src="/workshop/rooms.js?v='+version+'"></script>';
change('index.html',['</head>',sheets+'</head>']);
for (const f of ['index.html','euclid/index.html']) change(f,['</head>',`<link rel="stylesheet" href="/workshop/spatial.css?v=${version}"></head>`]);
for(const module of ['advanced-math','euclid','pythagoras','conjecture-lab','paradox-lab']){
 change(module+'/index.html',['</head>',sheets+readers+'</head>'])
}
change('origami/index.html',['<body ',sheets+'<body '],
 ['<script src="app.js?v='+prior+'">','<script src="/workshop/fold.js?v='+version+'"></script><script src="app.js?v='+version+'">']);
change('origami/app.js',
 [/if\(active&&view!=='pattern'&&!busy&&!window.foldInspector\?\.gap\)\{let l=active\.line,[^\n]+/,
  "if(active&&view!=='pattern'&&!busy&&!window.foldInspector?.gap){window.drawAtelierFold(ctx,active.line,items,project,progress,free)}"],
 ["ctx.font='bold 17px system-ui';ctx.fillText(p.label,a.x+9,a.y-9)",
  "ctx.save();ctx.font='bold '+(innerWidth<660?31:23)+'px system-ui';ctx.lineJoin='round';ctx.lineWidth=6;ctx.strokeStyle='#fffaf1';ctx.strokeText(p.label,a.x+11,a.y-11);ctx.fillText(p.label,a.x+11,a.y-11);ctx.restore()"],
 ["ctx.arc(a.x,a.y,5,0,7)","ctx.arc(a.x,a.y,7,0,7)"]);
change('advanced-math/index.html',['src="/review/surfaces.js"','src="/review/surfaces.js?v='+version+'"']);
change('review/surfaces.js',
 ['const n=integral?s.n:30;','const n=integral?s.n:42;'],
 ['touch-action:pan-y;cursor:grab','touch-action:none;cursor:grab'],
 ["ctx.fillText(str,x,y)","ctx.save();ctx.font='650 '+(innerWidth<710?Math.max(size,24):size)+'px system-ui,sans-serif';const w=ctx.measureText(str).width,lo=align==='right'?w:align==='center'?w/2:0,xx=Math.min(751-w+lo,Math.max(9+lo,x)),yy=Math.min(440,Math.max(25,y));ctx.lineWidth=5;ctx.strokeStyle=dark?'#10263b':'#f0faff';ctx.lineJoin='round';ctx.strokeText(str,xx,yy);ctx.fillText(str,xx,yy);ctx.restore()"],
 ['32+17*lit','31+21*lit+5*Math.pow(Math.max(0,lit),8)'],
 ["integral?'#bdd7dd':'#d7eff34a',integral?1:.76","integral?'#c4e1ea':'#e9f7ff3d',integral?1:.64"]);
change('cube-lab/index.html',
 ['</head>',sheets+'</head>'],
 ["ctx.fillStyle='rgba(13,35,22,'+Math.max(0,.07-f.normal[1]*.04-f.normal[2]*.02)+')';ctx.fill();",
  "ctx.fillStyle='rgba(11,32,61,'+Math.max(0,.115-f.normal[1]*.095-f.normal[2]*.045)+')';ctx.fill();ctx.save();ctx.clip();const shine=ctx.createLinearGradient(0,0,width*.3,height*.88);shine.addColorStop(0,'#ffffff42');shine.addColorStop(.56,'#ffffff06');shine.addColorStop(1,'#1b315820');ctx.fillStyle=shine;ctx.fill();ctx.strokeStyle='#ffffff69';ctx.lineWidth=1.7;ctx.stroke();ctx.restore();"]);

// A rotating flap can rise above the top edge. Scale all vertices by the
// same factor before projection. The inverse pointer transform uses cam() too.
change('origami/app.js',
 ['function cam(){','let sheetFit=1;\nfunction cam(){'],
 ['scale:Math.min(cv.width*.26,cv.height*.38)','scale:sheetFit*Math.min(cv.width*.26,cv.height*.38)'],
 ['items=items.map(f=>({...f,ps:f.pts.map(project)}))',`sheetFit=1;
if((window.AtelierView?.zoom||1)===1){
 let extent=1;
 for(const face of items)for(const vertex of face.pts){
  const {x,y}=project(vertex);
  extent=Math.max(extent,Math.abs(x-cv.width/2)/(cv.width/2-23),(cv.height*.48-y)/(cv.height*.48-23),(y-cv.height*.48)/(cv.height*.52-23));
 }
 sheetFit=1/extent
}
items=items.map(f=>({...f,ps:f.pts.map(project)}))`]);
// In the canvas fallback a face number used to be split in half by one
// triangle of its own face. Depth-test its anchor against the other faces.
change('gallery/solid.js',
 ['queue.sort((a,b)=>b.depth-a.depth);',`queue.sort((a,b)=>Number(!!a.image)-Number(!!b.image)||b.depth-a.depth);
  function occluded(x,y,z){
   for(const {screen,line,image} of queue){
    if(line||image||screen.length!==3)continue;
    const [a,b,c]=screen;
    const D=(b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1]);
    if(Math.abs(D)<.001)continue;
    const u=((b[1]-c[1])*(x-c[0])+(c[0]-b[0])*(y-c[1]))/D;
    const v=((c[1]-a[1])*(x-c[0])+(a[0]-c[0])*(y-c[1]))/D;
    if(u<0||v<0||u+v>1)continue;
    if(u*a[2]+v*b[2]+(1-u-v)*c[2]<z-Math.max(1e-6,(1-z)*.008))return true
   }
   return false
  }`],
 ['for(const {screen,style,line,image,alpha} of queue){','for(const {screen,style,line,image,alpha,depth} of queue){'],
 ['ctx.drawImage(image,(Math.max(...x)+Math.min(...x)-size)/2,(Math.max(...y)+Math.min(...y)-size)/2,size,size);',`const cx=(Math.max(...x)+Math.min(...x))/2,cy=(Math.max(...y)+Math.min(...y))/2;
    if(!occluded(cx,cy,depth))ctx.drawImage(image,cx-size/2,cy-size/2,size,size);`]);

// Preserve the translation key when shortening the two long diagram legends.
for(const [file,anchor,short] of [
 ['para2','300명이 100판씩 한 평균 자산 · 파랑 A · 초록 B · 보라 AABB · 주황 섞기','300명 평균 자산 / 파랑 A / 초록 B / 보라 AABB / 주황 혼합'],
 ['hist2','위에서 본 앙부일구 · 위쪽 = 북 · 주황: 하지선 · 초록: 춘·추분선 · 파랑: 동지선','위쪽이 북쪽 / 주황 하지선 / 초록 춘분선과 추분선 / 파랑 동지선']
]){
 change('lab-chunks/hs-'+file+'.js',[anchor,short]);
 change('lab-chunks/en/'+file+'.js',[anchor,short]);
}
// Label the speed plot on the same 20 km/h interval as its grid.
change('lab-chunks/hs-y26.js', ['grid({ step: 20, xName: "b", yName: "v̄" })','grid({ step: 20, every: 20, xName: "b", yName: "v̄" })']);
// Bind the construction clock to live readers only. Printed editions keep their own figures.
change('euclid/index.html',
 ['<script defer src="atlas.js"></script>',`<link rel="stylesheet" href="/workshop/euclid.css?v=${version}"><script defer src="/workshop/euclid.js?v=${version}"></script><script defer src="atlas.js?v=${version}"></script>`],
 [/(src="(?:classroom\/board|construct\/construct|labs\/widget)\.js)"/g,'$1?v='+version+'"']);
change('euclid/atlas.js',
 ['  let activeHero = 3;',''],
 [/    const heroUpdate = \(i\) => \{[\s\S]*?heroUpdate\(activeHero\);/,'    AtelierCompass.home($("#hero-figure"));'],
 ['loadScript("figures/render.js")','loadScript("figures/render.js?v='+version+'")'],
 ['  function stopPlayback() {',`  document.addEventListener("atelier:hold-proof",()=>{if(current&&playing){stopPlayback();drawControls()}});
  function stopPlayback() {`],
 ['if (playing) {\n        stopPlayback();','if (playing) {\n        AtelierCompass.control("pause");\n        stopPlayback();'],
 ['        playing = true;\n        drawControls();','        playing = true;\n        AtelierCompass.control("play");\n        drawControls();'],
 ['Math.min(18000, Math.max(4800, len * 85))','Math.min(18000, Math.max(4800, len * 85))/AtelierCompass.speed']);
change('euclid/figures/render.js',
 ['const {svg:unused, ...state} = result;',`globalThis.AtelierCompass?.proof(container,keyOf(book,proposition));
    const {svg:unused, ...state} = result;`]);
change('euclid/labs/widget.js',
 ['    update();\n  }\n  globalThis.EuclidLabWidget',`    update();
    globalThis.AtelierCompass?.widget(board,spec);
  }
  globalThis.EuclidLabWidget`]);
change('euclid/classroom/board.js',
 ['      canvas = surface.querySelector("svg");','      globalThis.AtelierCompass?.proof(surface,id);\n      canvas = surface.querySelector("svg");']);
change('euclid/construct/construct.js',
 ['      if (tool === "circle") { const r = d(pick[0], pick[1]);','      const beforeMoves=S.moves;\n      if (tool === "circle") { const r = d(pick[0], pick[1]);'],
 ['      render();\n      verify();','      render();\n      if (S.moves>beforeMoves) globalThis.AtelierCompass?.stroke(gS,tool);\n      verify();']);
// A segment or menu can represent a string like "2" or "488" even when
// its label is numeric. Pass its declared value to the model unchanged.
// HTML range steps are measured from the minimum. In k-NN the
// permitted neighbour counts are 1, 3, 5 ... even after a redraw.
change('lab-chunks/answer-input.js',
 ['Math.round(state[p.key]/step)*step','p.min+Math.round((state[p.key]-p.min)/step)*step'],
 ['Math.round(v/step)*step','p.min+Math.round((v-p.min)/step)*step']);
change('lab-chunks/hs-core.js',
 [/Math\.round\(v \/ st\) \* st/g,'p.min + Math.round((v - p.min) / st) * st'],
 [/    s\[key\] = val;\r?\n    if \(spec\.onChange\)/,`    const option = p?.options?.find(([v]) => String(v) === String(val));
    s[key] = option ? option[0] : val;
    if (spec.onChange)`],
 ['el.tagName === "SELECT" ? (isNaN(+el.value) || el.value === "" ? el.value : +el.value) : +el.value','el.tagName === "SELECT" ? el.value : +el.value'],
 ['setParam(sg.dataset.seg, isNaN(+raw) ? raw : +raw);','setParam(sg.dataset.seg, raw);']);
// Draw all visible stickers from one oblique projection of the selected cube.
change('lab-chunks/hs-cube2.js',
 [/      const fs = this.factors\(s\); let y = 7\.6;[\s\S]*?(?=\n    \},\s+metrics\(s\) \{ const t = this.total\(s\);)/,`      const n=Number(s.size),fs=this.factors(s);
      const P=(u,v,w)=>[2.48+2.04*(u-v),2.3+1.04*(u+v)+2.93*w];
      for(const [face,color] of [
        [(u,v)=>P(u,v,1),'#f6c258'],
        [(u,v)=>P(0,u,v),'#2f72da'],
        [(u,v)=>P(u,0,v),'#0eaa8d']
      ]){
        g.poly([face(0,0),face(1,0),face(1,1),face(0,1)],{fill:'#102b4a',fo:1,color:'#102b4a',w:2});
        for(let i=0;i<n;i++)for(let j=0;j<n;j++){
          const a=(i+.044)/n,b=(i+.956)/n,c=(j+.044)/n,d=(j+.956)/n;
          g.poly([face(a,c),face(b,c),face(b,d),face(a,d)],{fill:color,fo:1,stroke:false});
          g.seg(face(a,d),face(b,d),{color:'#fff9ec',w:1.4});
        }
      }
      g.text([2.48,1.44],n+' × '+n,{bold:true,size:19});
      g.text([8.48,7.6],T('곱의 법칙','Product rule'),{bold:true,size:18});
      fs.forEach(([,lab,v],i)=>{
        const y=6.48-i*1.06;
        g.text([5.1,y],lab,{anchor:'start',size:15});
        if(v>=1)g.text([12.25,y],big(v),{anchor:'end',size:15,bold:true,color:'a'});
        else g.text([12.25,y],T('홀짝 일치','Parity'),{anchor:'end',size:15,color:'a'});
      });
      const t=this.total(s);
      g.text([6,.15],big(t),{bold:true,size:26,color:'a'});
      g.text([6,-.84],T(t.toString().length+'자리 수',t.toString().length+' digits'),{size:15,color:'muted'});`],
 [/(\{ key: "(?:ep|eo|par)", label: [^\n]+?type: "check", value: true) \},/g,'$1, when: s => s.size === "3" },'],
 ['this.factors(s).map((x) => x[3]).join(" × ")','this.factors(s).map((x) => x[3]).join(" × ").replace(" × ÷", " ÷")']);
change('euclid/labs/space.js',['  function solidModel(state) {',`  root.AtelierShapes=Object.freeze({solids,camera});
  function solidModel(state) {`]);
change('euclid/index.html',['src="labs/space.js"','src="labs/space.js?v='+version+'"'],['<script defer src="/workshop/euclid.js',`<script defer src="/workshop/polyhedra.js?v=${version}"></script><script defer src="/workshop/euclid.js`]);
change('origami/app.js',
 [/ctx\.save\(\);ctx\.shadowColor='rgba\(9,31,52,\.32\)';.*?ctx\.restore\(\);for\(let f of items\)/,
  `window.paperLighting.ground(ctx,items,project);for(let f of items)`],
 ['if(f.lit!=null){ctx.globalAlpha=.39*(1-f.lit);',`if(view==='oblique'){
  window.paperLighting.bed(ctx,f,items,project);
  window.paperLighting.shade(ctx,f,project)
}if(f.lit!=null){ctx.globalAlpha=.42*(1-f.lit);`],
 ["ctx.lineWidth=.65;ctx.beginPath();ctx.moveTo(f.ps[0]", "ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(f.ps[0]"]);
// Link the surface to its domain with a projected footprint and a light
// fixed in the viewer's coordinate system as the model turns.
change('review/surfaces.js',
 ['function init(){',`let turning=false,spin,stamp=0,rafTurn=0,visible=true;
function motion(on){
 turning=on;
 spin.setAttribute('aria-pressed',String(on));
 spin.textContent=on?t('회전 멈춤','Stop rotation'):t('자동 회전','Auto rotate');
 cancelAnimationFrame(rafTurn);stamp=0;
 if(on&&visible&&!document.hidden)rafTurn=requestAnimationFrame(orbit)
}
function orbit(time){
 if(!turning||!visible||document.hidden||canvas.hidden)return;
 if(time-stamp>=40){
   if(stamp)yaw+=Math.min(90,time-stamp)*.00039;
   stamp=time;schedule()
 }
 rafTurn=requestAnimationFrame(orbit)
}
function init(){`],
 [" mode=button(t('입체 보기'",` spin=button('',()=>motion(!turning));motion(false);
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;motion(turning)}).observe(canvas);
 document.addEventListener('visibilitychange',()=>motion(turning));
 tools.addEventListener('click',e=>{if(e.target!==spin)motion(false)},true);
 canvas.addEventListener('pointerdown',()=>motion(false),true);
 canvas.addEventListener('keydown',()=>motion(false),true);
 mode=button(t('입체 보기'`],
 ['if(lab.id!==prev){prev=lab.id;', 'if(lab.id!==prev){motion(false);prev=lab.id;'],
 [' for(let i=0;i<=10;i++){',` const ground=[[left,bottom,min],[right,bottom,min],[right,top,min],[left,top,min]];
 ctx.save();ctx.shadowColor=dark?'#00112699':'#16375735';ctx.shadowBlur=22;ctx.shadowOffsetY=14;
 curve(ground,floor,1.25,dark?'#16334b':'#e6f2f6');ctx.restore();
 if(!integral){
  // Join equal-height intersections on the base to show the surface contours.
  ctx.save();ctx.globalAlpha=.48;ctx.lineWidth=1.45;
  for(let band=1;band<6;band++){
    const level=min+dz*band/6;ctx.beginPath();
    for(let i=0;i<n;i++)for(let j=0;j<n;j++){
      const cell=[grid[i][j],grid[i+1][j],grid[i+1][j+1],grid[i][j+1]];
      let prev=null;
      for(let k=0;k<4;k++){
        const a=cell[k],b=cell[(k+1)%4];
        if((a[2]<level)===(b[2]<level))continue;
        const f=(level-a[2])/(b[2]-a[2]);
        const q=P([a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,min]);
        if(prev){ctx.moveTo(prev[0],prev[1]);ctx.lineTo(q[0],q[1]);prev=null}else prev=q
      }
    }
    ctx.strokeStyle=dark?'#75deec':'#39779b';ctx.stroke();
  }
  ctx.restore()
 }
 for(let i=0;i<=10;i++){`],
 ['const lit=(.66+.45*gx-.55*gy)/Math.hypot(gx,gy,1);',`const rightSlope=A*gx-B*gy,backSlope=B*gx+A*gy;
     const lit=(.74+.41*rightSlope-.525*backSlope)/Math.hypot(gx,gy,1);`],
 ['ctx.globalAlpha=integral?.98:.86;', 'ctx.globalAlpha=integral?.99:.94;']);
// Share the published canonical polyhedra across the reader and the studio.
const spatialSource=fs.readFileSync(path.join(dst,'euclid/labs/space.js'),'utf8');
const piece=(a,b)=>{
 const i=spatialSource.indexOf(a),j=spatialSource.indexOf(b,i);
 if(i<0||j<=i)throw Error('Euclid geometry changed at '+a);
 return spatialSource.slice(i,j)
};
change('workshop/spacegeom.js',['/* INJECT_EUCLID_SOLIDS */',()=>piece('function camera(','function segment(')+piece('function signedPair(','root.AtelierShapes=')]);
