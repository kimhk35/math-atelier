const fs=require('node:fs');
const path=require('node:path');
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

function renderRoom(room, url) {
  const template=fs.readFileSync(path.join(__dirname,'../inquiry-rooms/room.html'),'utf8');
  const values = {
    TITLE:room.title, SCRIPT:room.script, SLUG:room.slug, INTRO:room.intro, FIRST:room.first, HALL:room.grade,
    TOPICS:room.topics.map(([id,name])=>'<a href="#'+id+'">'+name+'</a>').join(''),
    ROOMLINKS:rooms.map(r=>'<a href="'+url(r)+'"'+(r===room?' aria-current="page"':'')+'>'+r.title+'</a>').join('')
  };
  return template.replace(/@([A-Z]+)@/g,(_,key)=>values[key]);
}
module.exports={rooms,renderRoom};
