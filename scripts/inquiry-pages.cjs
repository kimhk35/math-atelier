const fs=require('node:fs');
const path=require('node:path');
// 주제 파일(ES 모듈)에서 T('id', '이름', ...) 줄만 읽는다. 빌드 스크립트가 CommonJS라서 import 대신 글자로 읽음.
function readTopics(file) {
  const text=fs.readFileSync(path.join(__dirname,'../inquiry-rooms',file),'utf8');
  return [...text.matchAll(/^\s*T\('([a-z0-9-]+)', '([^']+)'/gm)].map(m=>[m[1],m[2]]);
}
const rooms = [
  {
    slug:'conjecture-lab', title:'난제실험실', script:'conjectures', grade:9, unit:5,
    color:'#006760', summary:'난제 50개: 수열·소수·도형에서 규칙 찾기',
    intro:'수 하나를 바꾸면 어떤 규칙이 드러날까요? 직접 계산한 사례에서 추측을 세우고 어디까지 설명할 수 있는지 살펴보세요.',
    first:'주제 50개 가운데 하나를 골라 보세요',
    topics:readTopics('conjecture-topics.mjs'),
    tags:['난제','미해결 문제','수열','소수','정수론']
  },
  {
    slug:'paradox-lab', title:'역설 시험실', script:'paradoxes', grade:15, unit:4,
    color:'#65408b', summary:'역설 50개: 내 예상과 실험값 비교하기',
    intro:'빈 문을 열거나 한 반의 생일을 모으면 내 예상은 얼마나 맞을까요? 먼저 선택하고 결과를 비교해 보세요.',
    first:'주제 50개 가운데 하나를 골라 보세요',
    topics:readTopics('paradox-topics.mjs'),
    tags:['역설','확률','통계','예측','가중평균']
  }
];

function renderRoom(room, url) {
  const template=fs.readFileSync(path.join(__dirname,'../inquiry-rooms/room.html'),'utf8');
  const values = {
    TITLE:room.title, SCRIPT:room.script, SLUG:room.slug, INTRO:room.intro, FIRST:room.first, HALL:room.grade, MATS:url.materials||'/inquiry-materials/',
    TOPICS:room.topics.map(([id,name])=>'<li><a class="cat-card" href="#'+id+'"><b>'+name+'</b></a></li>').join(''),
    ROOMLINKS:rooms.map(r=>'<a href="'+url(r)+'"'+(r===room?' aria-current="page"':'')+'>'+r.title+'</a>').join('')+'<a href="'+(url.materials||'/inquiry-materials/')+'">학습자료실</a>'
  };
  return template.replace(/@([A-Z]+)@/g,(_,key)=>values[key]);
}
// 자료실 쪽. url(room)은 실험실 주소, matUrl은 자료실 자신의 주소(nav 표시용).
function renderMaterials(url, matUrl) {
  const template=fs.readFileSync(path.join(__dirname,'../inquiry-rooms/materials.html'),'utf8');
  const values={CONJ:url(rooms[0]), PARA:url(rooms[1]),
    ROOMLINKS:rooms.map(r=>'<a href="'+url(r)+'">'+r.title+'</a>').join('')+'<a href="'+matUrl+'" aria-current="page">학습자료실</a>'};
  return template.replace(/@([A-Z]+)@/g,(_,key)=>values[key]);
}
module.exports={rooms,renderRoom,renderMaterials};
