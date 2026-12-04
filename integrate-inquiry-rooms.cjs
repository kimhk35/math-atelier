const fs = require('node:fs');
const path = require('node:path');
const root = 'inquiry-rooms';
const publicDir = 'public';
const rooms = [
  {
    slug:'conjecture-lab', title:'난제실험실', script:'conjectures', grade:9, unit:5,
    color:'#006760', summary:'수열과 소수에서 규칙 찾기',
    intro:'수 하나를 바꾸면 어떤 규칙이 드러날까요? 직접 계산한 사례에서 추측을 세우고 어디까지 설명할 수 있는지 살펴보세요.',
    first:'어느 수에서 시작해도 1에 닿을까?',
    topics:[['collatz','콜라츠 추측'],['goldbach','골드바흐 추측'],['twins','쌍둥이 소수 추측'],['perfect','홀수 완전수']],
    tags:['난제','미해결 문제','수열','소수','정수론']
  },
  {
    slug:'paradox-lab', title:'역설 시험실', script:'paradoxes', grade:15, unit:4,
    color:'#65408b', summary:'내 예상과 실험값 비교하기',
    intro:'빈 문을 열거나 한 반의 생일을 모으면 내 예상은 얼마나 맞을까요? 먼저 선택하고 결과를 비교해 보세요.',
    first:'빈 문이 열리면 선택을 바꿀까?',
    topics:[['monty','몬티 홀'],['birthday','생일 역설'],['simpson','심슨의 역설'],['zeno','제논의 이분법']],
    tags:['역설','확률','통계','예측','가중평균']
  }
];
const template = fs.readFileSync(path.join(root,'room.html'),'utf8');
const shared = fs.readdirSync(root).filter(file=>file !== 'room.html');
const dest = path.join(publicDir,root);
fs.mkdirSync(dest,{recursive:true});
for (const file of shared) fs.copyFileSync(path.join(root,file),path.join(dest,file));
const url = room => '/' + room.slug + '/';
for (const room of rooms) {
  const values = {
    TITLE:room.title, SCRIPT:room.script, SLUG:room.slug, INTRO:room.intro, FIRST:room.first, HALL:room.grade,
    TOPICS:room.topics.map(([id,name])=>'<a href="#'+id+'">'+name+'</a>').join(''),
    ROOMLINKS:rooms.map(r=>'<a href="'+url(r)+'"'+(r===room?' aria-current="page"':'')+'>'+r.title+'</a>').join('')
  };
  const folder = path.join(publicDir,room.slug);
  fs.mkdirSync(folder,{recursive:true});
  fs.writeFileSync(path.join(folder,'index.html'),template.replace(/@([A-Z]+)@/g,(_,key)=>values[key]));
}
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
const cards=rooms.map(r=>'<a class="v3-rc v3-start" href="'+url(r)+'"><span class="v3-rc-thumb" aria-hidden="true"><img src="/inquiry-rooms/'+r.script+'.svg" alt="" style="width:100%;height:100%;object-fit:contain"></span><span class="v3-rc-tx"><b>'+r.title+'</b><small>'+r.summary+'</small></span></a>').join('');
const nav='<nav class="sp-jump sp-tabs" aria-label="독립 실험실">'+rooms.map(r=>'<a href="'+url(r)+'">'+r.title+'</a>').join('')+'</nav>';
const thumbAnchor='function thumbOf(t) {';
const routeAnchor='if(e[0] === "lab" && a?.module === "pythagoras-proofs")';
const homeAnchor='<h2>새로 열린 곳</h2></div><div class="v3-rcrow">';
const hallAnchor='<nav class="sp-jump sp-tabs" aria-label="관 고르기">';
patch('atelier.js',[
  ['for (const lab of PLUS_LABS)','g.push(...'+JSON.stringify(items)+');\nfor (const lab of PLUS_LABS)'],
  [thumbAnchor,thumbAnchor+'\n'+rooms.map(r=>'  if(t.module === "'+r.slug+'") return \x60<svg viewBox="0 0 240 132"><image href="/inquiry-rooms/'+r.script+'.svg" width="240" height="132"/></svg>\x60;').join('\n')],
  [routeAnchor,'if(e[0] === "lab" && '+JSON.stringify(rooms.map(r=>r.slug))+'.includes(a?.module)){ location.replace("/"+a.module+"/"); return; }\n  '+routeAnchor],
  [homeAnchor,homeAnchor+cards],[hallAnchor,nav+hallAnchor]
]);
const version='20261204-inquiry-notebooks';
patch('index.html',[['src="atelier.js?v=20261204-pythagoras-workshop"','src="atelier.js?v='+version+'"']]);
const assets=[...rooms.map(url),...shared.map(file=>'/'+root+'/'+file)];
patch('sw.js',[['const VERSION = "20261204-pythagoras-workshop";','const VERSION = "'+version+'";'],['const CORE = [','const CORE = ['+assets.map(s=>JSON.stringify(s)).join(',')+',']]);
