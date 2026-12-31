const fs=require('node:fs'),path=require('node:path'),dst=path.join(__dirname,'public');
const version='20261231-explore-3',prior='20261227-depth-2';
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
 [/^/,'import {launch,home,layout} from "./workshop/main.js?v='+version+'";\n'],
 [/<svg class="at-mark"[\s\S]*?<\/svg>/,'<svg class="at-mark" viewBox="0 0 40 40" aria-hidden="true"><path fill="#224de4" d="M1 31 15 4l8 15-7 13-4-9-5 10Z"/><path fill="#458bff" d="m15 4 14 4 10 22-16-11Z"/><path fill="#113699" d="m23 19 16 11-13 6-10-4Z"/><path fill="#90e5ff" d="m15 4 11 9-3 6Z"/></svg>'],
 ['if(e[0]==="compare"){',`if(e[0]==="studio"){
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
