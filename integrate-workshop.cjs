const fs=require('node:fs'),path=require('node:path'),dst=path.join(__dirname,'public');
const version='20261231-front-2',prior='20261227-depth-2';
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
