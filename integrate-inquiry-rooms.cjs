const fs = require('node:fs');
const path = require('node:path');
const root = 'inquiry-rooms';
const publicDir = 'public';
const {rooms,renderRoom,renderMaterials}=require('./scripts/inquiry-pages.cjs');
const shared = fs.readdirSync(root,{recursive:true}).map(f=>String(f).split(path.sep).join('/'))
  .filter(file=>!file.endsWith('.html') && fs.statSync(path.join(root,file)).isFile());
const dest = path.join(publicDir,root);
for (const file of shared) {
  fs.mkdirSync(path.dirname(path.join(dest,file)),{recursive:true});
  fs.copyFileSync(path.join(root,file),path.join(dest,file));
}
const url = room => '/' + room.slug + '/';
for (const room of rooms) {
  const folder = path.join(publicDir,room.slug);
  fs.mkdirSync(folder,{recursive:true});
  fs.writeFileSync(path.join(folder,'index.html'),renderRoom(room,url));
}
// 학습자료실 쪽
fs.mkdirSync(path.join(publicDir,'inquiry-materials'),{recursive:true});
fs.writeFileSync(path.join(publicDir,'inquiry-materials','index.html'),renderMaterials(url,'/inquiry-materials/'));
function patch(file, pairs) {
  const target=path.join(publicDir,file);
  let content=fs.readFileSync(target,'utf8');
  for (const [anchor,value] of pairs) {
    if(!content.includes(anchor)) throw Error('Missing '+file+' anchor '+anchor);
    content=content.replace(anchor,()=>value);
  }
  fs.writeFileSync(target,content);
}
const items=rooms.map(room=>({
  id:room.slug, module:room.slug, grade:room.grade, unit:room.unit, lesson:room.unit+'.1',
  title:room.title, type:'조작', time:'15분', color:room.color,
  tags:[...room.tags,...room.topics.map(([,name])=>name)],desc:room.intro, obs:[room.summary],
  q:room.first,formula:'',links:[],npred:1
}));
const matCard='<a class="v3-rc v3-start" href="/inquiry-materials/"><span class="v3-rc-thumb" aria-hidden="true"><img src="/inquiry-rooms/materials.svg" alt="" style="width:100%;height:100%;object-fit:contain"></span><span class="v3-rc-tx"><b>탐구 학습자료실</b><small>100주제 활동지·교사용 자료·수업 흐름</small></span></a>';
const cards=rooms.map(r=>'<a class="v3-rc v3-start" href="'+url(r)+'"><span class="v3-rc-thumb" aria-hidden="true"><img src="/inquiry-rooms/'+r.script+'.svg" alt="" style="width:100%;height:100%;object-fit:contain"></span><span class="v3-rc-tx"><b>'+r.title+'</b><small>'+r.summary+'</small></span></a>').join('');
const nav='<nav class="sp-jump sp-tabs" aria-label="독립 실험실">'+rooms.map(r=>'<a href="'+url(r)+'">'+r.title+'</a>').join('')+'<a href="/inquiry-materials/">학습자료실</a></nav>';
const thumbAnchor='function thumbOf(t) {';
const routeAnchor='if(e[0] === "lab" && a?.module === "pythagoras-proofs")';
const homeAnchor='<h2>새로 열린 곳</h2></div><div class="v3-rcrow">';
const hallAnchor='<nav class="sp-jump sp-tabs" aria-label="관 고르기">';
patch('atelier.js',[
  ['for (const lab of PLUS_LABS)','g.push(...'+JSON.stringify(items)+');\nfor (const lab of PLUS_LABS)'],
  [thumbAnchor,thumbAnchor+'\n'+rooms.map(r=>'  if(t.module === "'+r.slug+'") return \x60<svg viewBox="0 0 240 132"><image href="/inquiry-rooms/'+r.script+'.svg" width="240" height="132"/></svg>\x60;').join('\n')],
  [routeAnchor,'if(e[0] === "lab" && '+JSON.stringify(rooms.map(r=>r.slug))+'.includes(a?.module)){ location.replace("/"+a.module+"/"); return; }\n  '+routeAnchor],
  [homeAnchor,homeAnchor+cards+matCard],[hallAnchor,nav+hallAnchor]
]);
const version='20261205-inquiry-v2';
function patchRe(file,re,value){const target=path.join(publicDir,file);const c=fs.readFileSync(target,'utf8');if(!re.test(c))throw Error('Missing '+file+' pattern '+re);fs.writeFileSync(target,c.replace(re,()=>value));}
patchRe('index.html',/src="atelier\.js\?[^"]+"/,'src="atelier.js?v='+version+'"');
const assets=[...rooms.map(url),'/inquiry-materials/',...shared.map(file=>'/'+root+'/'+file)];
patchRe('sw.js',/const VERSION = "[^"]+";/,'const VERSION = "'+version+'";');
patch('sw.js',[['const CORE = [','const CORE = ['+assets.map(s=>JSON.stringify(s)).join(',')+',']]);
