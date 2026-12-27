const fs=require('node:fs'),path=require('node:path'),root=path.join(__dirname,'public');
const R='20261227-depth-2',read=f=>fs.readFileSync(path.join(root,f),'utf8'),write=(f,t)=>fs.writeFileSync(path.join(root,f),t);
fs.cpSync(path.join(__dirname,'review'),path.join(root,'review'),{recursive:true});
function patch(f,...edits){
 let s=read(f);
 for(const [a,b] of edits){
  const t=s.replace(a,b);
  if(t===s)throw Error('Missing anchor '+f+' '+String(a).slice(0,90));
  s=t;
 }
 write(f,s);
}
const mod=(name,...edits)=>patch(`lab-chunks/${name}.js`,...edits);
const imp=names=>[/^/,names.map(([n,f])=>`import {${n}} from "../review/${f}.js";\n`).join('')];
mod('hs-lazy',imp([['applyPrompt','opening'],['revise','revisions'],['enhance','details']]),['full.set(sp.id, sp);','applyPrompt(sp);revise(sp.id,sp.predict); enhance(sp,META.find(l=>l.id===sp.id)); full.set(sp.id, sp);']);
mod('en-labs',imp([['translatedPrompts','opening'],['translateReview','revisions']]),[/^/,'import {LABS as elementaryLabs} from "./elementary.js";\n'],['...Object.values(P));','...Object.values(P));\ntranslateReview(EN,elementaryLabs);translatedPrompts(EN);']);
mod('answer-input',["if(!s||s.length>256)",String.raw`if(!s||s.length>256||/\d\s+\d|\.\d*\./.test(s))`]);
const grade=['accepted,output,missing,clearOld','grade'];
const shared=[
 [/const v = parseNum\(mine\), tol = it\.tol .*?1e-9;/,'ok = accepted(it,ans,mine);'],
 ['class="hs-pred-res ','role="status" class="hs-pred-res '],
 ['inputmode="decimal"','inputmode="text" autocomplete="off" autocapitalize="off" spellcheck="false"']
];
mod('predict-ui',imp([grade,['revise','revisions']]),...shared,
 ['BANK[id].map(norm)','revise(id,BANK[id].map(norm))'],
 ['let ok;',`if(mode==='check'&&missing(el,it,mine))return;\n    let ok;`],
 [/ans: it.show .*?, why: it.why/,'ans: output(it,ans), why: it.why'],
 ['if (o) { st.ans','if (o) { delete st.res[st.i]; st.ans'],
 ['if (e.target.matches("[data-pred-in]")) st.ans[st.i] = e.target.value;', 'if (e.target.matches("[data-pred-in]")) {clearOld(el,st); st.ans[st.i] = e.target.value;}']);
mod('hs-core',imp([grade,['depthScene,glaze,globe,materialId','depth']]),...shared,
 ['if (it.set && !pred.res[pred.i])',`if (act==="check"&&missing(ctx.controls,it,pred.ans[pred.i]??"")) return;\n      if (it.set && !pred.res[pred.i])`],
 [/ans: it.show .*?, why: val\(it.why\)/,'ans: output(it,ans,s), why: val(it.why)'],
 ['if (po) { pred.ans','if (po) { delete pred.res[pred.i]; pred.ans'],
 ['{ pred.ans[pred.i] = e.target.value; return; }','{ clearOld(ctx.controls,pred); pred.ans[pred.i] = e.target.value; return; }'],
 ['this.items = []; this.over = [];','this.items = []; this.over = []; this.skin = {}; this.uid=materialId();'],
 ['persp: aligned?1e10:cam.persp });','persp: aligned||s._ortho?1e10:cam.persp }); g.rich=!s._wire;'],
 ['  spec.draw(s, g);','  if(!g.rich||!depthScene(spec,s,g))spec.draw(s, g);'],
 ['    const alpha=o.fo??.18;',`    const alpha=o.fo??.18;
    const paint=col(o.fill||o.color||"b");
    const fill=this.rich&&!this.thumb&&alpha>0?glaze(this,paint,light):paint;`],
 ['fill="${col(o.fill || o.color || "b")}" fill-opacity="${alpha', 'fill="${fill}" fill-opacity="${alpha'],
 ['sphere(c, r, o = {}) {','sphere(c, r, o = {}) {\n    if(this.rich&&r>0&&globe(this,c,r,o,col(o.color||"b")))return this;'],
 ['setView(yaw,pitch) {',`setMaterial(wire,ortho){s._wire=wire;s._ortho=ortho;draw();},\n    setView(yaw,pitch) {`]);
patch('gallery/lens.js',['bar.append(...preset,play,status,gizmo);toolbar.append(bar);',`bar.append(...preset,play,status,gizmo);
 if(inst.setMaterial){
   const mode=(key,a,b)=>{const btn=button('ln-view',a,()=>{ const state=inst.state;inst.setMaterial(key==='wire'?!state._wire:!!state._wire,key==='ortho'?!state._ortho:!!state._ortho);reflect()});
     const reflect=()=>{const on=!!inst.state['_'+key];btn.textContent=on?b:a;btn.setAttribute('aria-pressed',String(on))};reflect();btn.dataset.depth=key;bar.append(btn);return reflect};
   const m=mode('wire',t('기본 선화','Original'),t('입체 음영','Shaded')),p=mode('ortho',t('직교 투영','Orthographic'),t('원근 투영','Perspective'));
   const update=new MutationObserver(()=>{m();p()});update.observe(ctx.stage,{childList:true});ctx.signal.addEventListener('abort',()=>update.disconnect(),{once:true});
 }
 toolbar.append(bar);`]);
mod('hs-geo2',['const a = deg(s.rot), R = ([x, y])','const a = -deg(s.rot), R = ([x, y])']);
mod('hs-new3',['id: "calc2-disk-volume",','id: "calc2-disk-volume", disks: DISK,']);
mod('hs-meta', [/export const META = (\[.*\]);/,(_,txt)=>{
 const data=JSON.parse(txt);
 const intro=JSON.parse(fs.readFileSync(path.join(__dirname,'review','summaries.json'),'utf8'));
 for(const item of data)if(intro[item.id]){item.desc=intro[item.id][0];item.en.desc=intro[item.id][1]}
 return `export const META = ${JSON.stringify(data)};`;
}]);
mod('elementary',imp([['applyPrompt','opening'],['startExplorations,boxControls','blocks']]),
 [/for\(const l of LABS\)if\(l\.extended&&l\.targets.*\n/,''],
 ['export function measure(id,raw)','LABS.forEach(applyPrompt);startExplorations(LABS,clean);\nexport function measure(id,raw)'],
 [' ctx.stage.before(toolbar);',` ctx.stage.before(toolbar);
 const blocks=boxControls(lab,toolbar,ctx.stage,abort.signal,draw);`],
 ['const raw=scene(id,state),info=', 'const raw=blocks?.(state)||scene(id,state),info='],
 ["download(scene(id,s),'image/svg+xml'","download(blocks?.(s)||scene(id,s),'image/svg+xml'"]);
const files=fs.readdirSync(path.join(root,'review')).filter(x=>x.endsWith('.js')).map(x=>'/review/'+x);
patch('atelier.js',[/^/,'import {applyPrompt} from "./review/opening.js";\n'],['circleWaves.links.unshift','g.forEach(applyPrompt);\ncircleWaves.links.unshift']);
patch('index.html',['atelier.js?v=20261227-lens-1','atelier.js?v='+R]);
patch('sw.js',['const VERSION = "20261227-lens-1"',`const VERSION = "${R}"`],['atelier.js?v=20261227-lens-1','atelier.js?v='+R],['const CORE = [','const CORE = ['+files.map(x=>JSON.stringify(x)).join(',')+',']);
console.log('Published review modules',files);

require('./curriculum.cjs')({read,write,patch,mod,R});
require('./interactive.cjs')({read,write,patch,mod,R});
