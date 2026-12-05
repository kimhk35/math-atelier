const fs=require('node:fs');
const path=require('node:path');
const {rooms,renderRoom,renderMaterials}=require('./inquiry-pages.cjs');
const root=path.resolve(__dirname,'..');
const output=path.resolve(process.argv[2] || 'offline-rooms');
const read=file=>fs.readFileSync(path.join(root,file),'utf8');
const page=room=>room.slug+'.html';
page.materials='materials.html';
const site='https://atelier.mathmckay.kr';
const svg=file=>'data:image/svg+xml;base64,'+Buffer.from(read(file)).toString('base64');
const icon=svg('public/favicon.svg');
const style=read('inquiry-rooms/room.css');
const theme=read('public/atelier-ui/theme.js');
const cached=new Map();

// Embed every module and its imports as data URLs. Opening the HTML via file:
// then requires neither a local web server nor network access.
function moduleURL(name) {
  if(cached.has(name)) return cached.get(name);
  const source=read('inquiry-rooms/'+name)
    .replace(/from '(\.\.?\/[^']+\.mjs)'/g,(_,dep)=>"from '"+moduleURL(path.posix.normalize(path.posix.join(path.posix.dirname(name),dep)))+"'")
    .replaceAll('href="/#/lab/', 'href="'+site+'/#/lab/');
  const url='data:text/javascript;base64,'+Buffer.from(source).toString('base64');
  cached.set(name,url);
  return url;
}

fs.mkdirSync(output,{recursive:true});
for(const room of rooms) {
  const html=renderRoom(room,page)
    .replaceAll('/favicon.svg',icon)
    .replaceAll('href="/"','href="index.html"')
    .replace('Math Atelier 홈</a>','두 실험실 입구</a>')
    .replace('href="/#/special">Math Atelier 특별관','href="index.html">Math Atelier 실험실')
    .replace('href="/#/special?hall=', 'href="'+site+'/#/special?hall=')
    .replace('특별관 활동 더 보기','온라인 특별관 활동 더 보기')
    .replace('<link rel="stylesheet" href="/inquiry-rooms/room.css">','<style>'+style+'</style>')
    .replace('<script src="/atelier-ui/theme.js"></script>','<script>'+theme+'</script>')
    .replace('src="/inquiry-rooms/'+room.script+'.mjs"','src="'+moduleURL(room.script+'.mjs')+'"')
    .replace('/inquiry-rooms/'+room.script+'.svg',svg('inquiry-rooms/'+room.script+'.svg'));
  fs.writeFileSync(path.join(output,page(room)),html);
}

// 학습자료실 쪽
fs.writeFileSync(path.join(output,page.materials),renderMaterials(page,page.materials)
  .replaceAll('/favicon.svg',icon)
  .replaceAll('href="/"','href="index.html"')
  .replace('Math Atelier 홈</a>','두 실험실 입구</a>')
  .replace('href="/#/special">Math Atelier 특별관','href="index.html">Math Atelier 실험실')
  .replace('href="/#/special">특별관 활동 더 보기','href="'+site+'/#/special">온라인 특별관 활동 더 보기')
  .replace('<link rel="stylesheet" href="/inquiry-rooms/room.css"><link rel="stylesheet" href="/inquiry-rooms/materials.css">','<style>'+style+read('inquiry-rooms/materials.css')+'</style>')
  .replace('<script src="/atelier-ui/theme.js"></script>','<script>'+theme+'</script>')
  .replace('src="/inquiry-rooms/materials.mjs"','src="'+moduleURL('materials.mjs')+'"')
  .replace('/inquiry-rooms/materials.svg',svg('inquiry-rooms/materials.svg')));

const short=r=>r.topics.slice(0,6).map(t=>t[1]).join(' / ')+(r.topics.length>6?' 외 '+(r.topics.length-6)+'개':'');
const cards=rooms.map(r=>'<a class="room-card" href="'+page(r)+'"><img alt="" src="'+svg('inquiry-rooms/'+r.script+'.svg')+'"><h2>'+r.title+'</h2><p>'+r.summary+'</p><span>'+short(r)+'</span></a>').join('')
  +'<a class="room-card" href="'+page.materials+'"><img alt="" src="'+svg('inquiry-rooms/materials.svg')+'"><h2>탐구 학습자료실</h2><p>100주제 개념·활동지·교사용 자료·수업 흐름</p><span>학생용·교사용 인쇄, 15분·45분 수업 흐름</span></a>';
const landing='<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Math Atelier 수학 실험실</title><link rel="icon" href="'+icon+'"><style>'+style+
'.library{max-width:930px;margin:5vh auto}.library h1{font-size:clamp(2.1rem,6vw,4rem);letter-spacing:-.06em;line-height:1.2;margin:.35em 0}.room-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,270px),1fr));gap:1rem}.room-card{display:block;text-decoration:none;color:var(--ink);border:1px solid var(--line);background:var(--paper);border-radius:1rem;padding:1.2rem}.room-card img{width:100%;max-height:150px;margin-bottom:1rem}.room-card span{display:block;color:var(--sub);font-size:.95rem}.room-card:hover{outline:2px solid var(--accent)}</style><script>'+theme+'</script></head><body><header class="top"><b class="brand">Math Atelier</b><button class="atelier-theme" type="button">화면 밝기</button></header><main class="library"><h1>수학 실험실</h1><p>실험을 골라 예상을 확인하고 발견한 규칙을 기록하세요.</p><div class="room-grid">'+cards+'</div></main></body></html>';
fs.writeFileSync(path.join(output,'index.html'),landing);
