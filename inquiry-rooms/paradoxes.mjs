import {topics, groups as topicGroups} from './paradox-topics.mjs';
import {repeatedSample, seedField, trace} from './repeat.mjs';
import {zeno} from './zeno.mjs';
import {playDoor, sameBirthday, matchesMyBirthday, birthdayTrial, groups} from './model.mjs';
import {setup, bars} from './common.mjs';
const doorNumber = () => Math.floor(Math.random()*3);
const pct = x => (100*x).toFixed(1)+'%';

function doors(panel, record) {
  let prize, picked, opened, other, final;
  function start() {
    prize=doorNumber(); picked=null; opened=null; other=null; final=null;
    draw();
  }
  function draw() {
    const stage=picked === null ? 'pick' : final === null ? 'decide' : 'done';
    const message=stage==='pick' ? '상품이 있다고 생각하는 문을 하나 고르세요.' : stage==='decide' ? '진행자가 '+(opened+1)+'번 문을 열었습니다. 처음 선택을 유지할까요?' : (final===prize ? '상품을 찾았습니다!' : '이번에는 빈 문입니다.')+' 상품은 '+(prize+1)+'번 문에 있었습니다.';
    panel.innerHTML='<p role="status">'+message+'</p><div class="doors">'+[0,1,2].map(d=>{
      const desc=stage==='done' ? (d===prize?'상품':'빈 문') : d===opened?'공개한 빈 문':d===picked?'내 선택':'닫힌 문';
      return '<button data-door="'+d+'" '+(stage==='pick'?'':'disabled')+' class="'+(d===(final??picked)?'chosen':'')+'"><span>'+(d+1)+'</span><small>'+desc+'</small></button>';
    }).join('')+'</div><div class="actions">'+(stage==='decide'?'<button data-move="stay">그대로 유지</button><button class="primary" data-move="switch">다른 문으로 변경</button>':stage==='done'?'<button class="primary" data-restart>다시 한 판</button>':'')+'</div><details><summary>같은 조건에서 두 전략 비교하기</summary><p>각 판에 두 전략을 모두 적용합니다. 매번 상품과 첫 선택을 새로 정합니다.</p><form data-batch>'+seedField+'<div class="actions"><label>실험 횟수 <select data-count><option>10</option><option>100</option><option selected>1000</option><option>10000</option></select></label> <button data-sim>두 전략 실험</button></div></form><div data-stats aria-live="polite"></div></details>';
    panel.querySelectorAll('[data-door]').forEach(button=>button.onclick=()=>{
      picked=Number(button.dataset.door);
      ({open:opened,other}=playDoor(prize,picked));
      draw(); panel.querySelector('[data-move]').focus();
    });
    panel.querySelectorAll('[data-move]').forEach(button=>button.onclick=()=>{
      final=button.dataset.move==='stay'?picked:other;
      record('첫 선택 '+(picked+1)+'번 / 공개 '+(opened+1)+'번', (final===picked?'유지':'변경')+' / 상품 '+(prize+1)+'번 / '+(final===prize?'성공':'실패'));
      draw(); panel.querySelector('[data-restart]').focus();
    });
    const restart=panel.querySelector('[data-restart]');
    if(restart) restart.onclick=()=>{start();panel.querySelector('[data-door]').focus();};
    panel.querySelector('[data-batch]').onsubmit=event=>{
      event.preventDefault();
      const count=Number(panel.querySelector('[data-count]').value);
      const seed=event.currentTarget.elements.seed.valueAsNumber;
      const {hits:stay,checkpoints}=repeatedSample(count,seed,random=>Math.floor(random()*3)===Math.floor(random()*3));
      record(count+'판 / 재현 번호 '+seed,'유지 '+pct(stay/count)+' / 변경 '+pct(1-stay/count));
      panel.querySelector('[data-stats]').innerHTML=bars('유지 성공 '+stay+'회 ('+pct(stay/count)+')',100*stay/count)+bars('변경 성공 '+(count-stay)+'회 ('+pct(1-stay/count)+')',100*(1-stay/count),true)+'<h3>유지 전략의 누적 승률</h3>'+trace(checkpoints,1/3)+'<p>처음부터 상품을 골랐을 때만 유지 전략이 이깁니다. 나머지 판은 변경 전략이 이깁니다. 이론상 승률은 각각 1/3과 2/3입니다.</p>';
    };
  }
  start();
}
function birthday(panel, record) {
  panel.innerHTML='<form>'+seedField+'<div class="actions"><label for="people">학급 인원 (2~60)</label><input required type="number" id="people" min="2" max="60" value="23"></div><div class="actions"><label for="guess">내가 예상한 확률 (%)</label><input required type="number" id="guess" min="0" max="100" step="any" placeholder="0~100"><button class="primary">1000개 학급 실험</button></div></form><div class="result" aria-live="polite">인원과 예상 확률을 입력하면 비교 그래프가 나타납니다.</div>';
  const form=panel.querySelector('form'), result=panel.querySelector('.result');
  form.onsubmit=e=>{
    e.preventDefault();
    const n=form.querySelector('#people').valueAsNumber, guess=form.querySelector('#guess').valueAsNumber;
    const seed=form.elements.seed.valueAsNumber;
    const {hits,checkpoints}=repeatedSample(1000,seed,random=>birthdayTrial(n,random));
    const theory=sameBirthday(n);
    const personal=matchesMyBirthday(n);
    record('번호 '+seed+' / 학급 '+n+'명 / 예상 '+guess+'%', '실험 '+pct(hits/1000)+' / 이론 '+pct(theory));
    result.innerHTML='<p class="metric">'+n+'명씩 모인 1000개 학급 중 '+hits+'개 학급에서 생일이 겹쳤습니다.</p>'+bars('내 예상 '+guess+'%',guess)+bars('실험값 '+pct(hits/1000),hits/10,true)+bars('이론값 '+pct(theory),100*theory)+'<h3>생일이 겹친 학급의 누적 비율</h3>'+trace(checkpoints,theory)+'<details><summary>내 생일을 기준으로 하면?</summary>'+bars('누구든 한 쌍이 같을 확률 '+pct(theory),100*theory)+bars('나와 같은 생일인 친구가 있을 확률 '+pct(personal),100*personal,true)+'<p>내 생일과는 친구 '+(n-1)+'명만 비교합니다. 누구든 한 쌍을 찾을 때는 반 전체의 조합을 살핍니다.</p></details><p>한 학급에서 비교할 수 있는 두 사람의 쌍은 ' +(n*(n-1)/2)+'개입니다. 이론값은 1에서 모든 생일이 서로 다를 확률을 뺀 값입니다.</p>';
  };
}
function mix(team,easy) {
  return '<div class="mix-label">'+team+'　쉬움 '+easy+'개 / 어려움 '+(200-easy)+'개</div><div class="tiles" aria-hidden="true">'+Array.from({length:20},(_,i)=>'<i class="'+(i<easy/10?'easy':'hard')+'"></i>').join('')+'</div>';
}
function simpson(panel, record) {
  panel.innerHTML='<p>두 팀이 각각 200문제를 풉니다. 쉬운 문제 정답률은 A팀 90%와 B팀 80%입니다. 어려운 문제는 A팀 60%와 B팀 50%입니다.</p><form><div class="actions"><label for="easy">A팀의 쉬운 문제 수</label><input required type="number" id="easy" min="10" max="190" step="10" value="20"></div><div id="allocation"></div><fieldset><legend>전체 정답률을 예상하세요</legend>'+['A팀 우세','B팀 우세','동률'].map((x,i)=>'<label><input type="radio" name="guess" required value="'+i+'"> '+x+'</label>').join('')+'</fieldset><button class="primary">집계 결과 보기</button></form><div class="result" aria-live="polite"></div>';
  const form=panel.querySelector('form'), input=form.querySelector('#easy'), result=panel.querySelector('.result');
  function allocate() {
    const valid=input.validity.valid;
    panel.querySelector('#allocation').innerHTML=valid
      ? '<p>한 칸은 10문제입니다. 단색은 쉬운 문제이고 빗금은 어려운 문제입니다.</p>'+mix('A팀',input.valueAsNumber)+mix('B팀',200-input.valueAsNumber)
      : '10부터 190까지 10의 배수를 입력하세요.';
    result.innerHTML='';
  }
  input.oninput=allocate; allocate();
  form.onsubmit=e=>{
    e.preventDefault();
    const [easy,hard]=groups(input.valueAsNumber), a=easy[0]+hard[0], b=easy[2]+hard[2];
    const winner=a>b?0:a<b?1:2, guessed=Number(new FormData(form).get('guess'));
    record('A팀 쉬운 문제 '+input.value+'개 / 예상 '+['A팀 우세','B팀 우세','동률'][guessed], 'A팀 '+pct(a/200)+' / B팀 '+pct(b/200));
    const row=(label,r)=>'<tr><th scope="row">'+label+'</th><td>'+r[0]+' / '+r[1]+'</td><td>'+r[2]+' / '+r[3]+'</td></tr>';
    result.innerHTML='<p class="metric">'+(winner===guessed?'예상과 같습니다. ':'예상과 다릅니다. ')+['전체는 A팀이 앞섭니다.','전체는 B팀이 앞섭니다.','전체 정답률이 같습니다.'][winner]+'</p><table><caption>맞힌 문제 수 / 푼 문제 수</caption><thead><tr><th>난도</th><th>A팀</th><th>B팀</th></tr></thead><tbody>'+row('쉬움',easy)+row('어려움',hard)+row('전체',[a,200,b,200])+'</tbody></table>'+bars('A팀 전체 '+pct(a/200),a/2)+bars('B팀 전체 '+pct(b/200),b/2,true)+'<p>전체 정답률에는 각 난도의 문제 수가 가중치로 작용합니다. A팀의 쉬운 문제 수를 100으로 바꾸어 두 팀의 구성을 같게 해 보세요.</p>';
  };
}
setup(topics, topicGroups, {
  zeno:{name:'제논의 이분법',title:'절반씩 끝없이 나누면 1미터를 가는 데 얼마나 걸릴까?',rule:'1미터 앞에 도착점이 있습니다. 남은 거리의 절반씩 이동하면서 각 단계의 위치와 시간을 확인해 보세요.',prompt:'남은 거리가 처음으로 1센티미터보다 작아지는 단계는 언제일까요?',guide:'<p>남은 거리는 n단계에서 1/2ⁿ m입니다. 유한한 단계에서는 늘 거리가 남습니다. 초속 1 m일 때 각 이동 시간의 합은 단계가 늘어날수록 1초에 가까워집니다.</p>',sourceUrl:'https://plato.stanford.edu/entries/paradox-zeno/',mount:zeno},
  monty:{name:'몬티 홀',title:'빈 문이 열리면 선택을 바꿀까?',rule:'문 세 개 중 한 곳에 상품이 있습니다. 상품 위치를 아는 진행자는 내가 고르지 않은 빈 문을 반드시 하나 열고 선택을 바꿀 기회를 줍니다.',prompt:'진행자가 문을 열면 처음 고른 문에 상품이 있을 확률도 달라질까요?',guide:'<p>한 판을 직접 해 본 뒤 유지와 변경을 1000판씩 비교해 보세요. 열 수 있는 빈 문이 두 개이면 진행자는 무작위로 하나를 고릅니다.</p><a href="/#/lab/lab-monty-hall">특별관 몬티 홀 활동</a>',source:'MontyHallProblem',mount:doors},
  birthday:{name:'생일 역설',title:'우리 반에 생일이 같은 두 사람이 있을까?',rule:'윤년을 제외한 365일에 생일이 같은 확률로 분포하며 각 사람의 생일은 서로 독립이라고 가정합니다.',prompt:'내 생일과 같은 친구를 찾는 경우와 반에서 임의의 두 사람을 고르는 경우는 어떻게 다를까요?',guide:'<p>먼저 23명으로 실험하세요. 다음에는 인원을 한 명씩 줄여 이론값이 절반 아래로 내려가는 지점을 찾아보세요.</p><a href="/#/lab/lab-birthday">특별관 생일 문제 활동</a>',source:'BirthdayProblem',mount:birthday},
  simpson:{name:'심슨의 역설',title:'두 난도에서 모두 앞선 팀이 전체에서는 뒤질까?',rule:'두 팀의 난도별 정답률을 고정합니다. 쉬운 문제와 어려운 문제가 각 팀에 배분되는 비율만 바꾸어 보세요.',prompt:'문제를 한데 모았을 때 순위가 뒤집힌다면 어느 팀에 어려운 문제가 더 많이 배정됐을까요?',guide:'<p>각 팀에서 쉬운 문제와 어려운 문제의 정답 수를 먼저 더하세요. 두 정답률의 단순 평균과 어떻게 다른지 살펴보세요.</p>',source:'SimpsonsParadox',mount:simpson}
});
