import {intervals,methods} from './intervals.js';
import {icon,button,options,targets,presets,number,scaled,init,spatial,place,picture,quiz,pointer,values} from './model.js';
function launch(root,ko,id,query,signal){
 const t=(a,b)=>ko?a:b,all=options(ko),a=all.find(x=>x.id===id)||all[0],i=all.indexOf(a);
 id=a.id;const s=init(a,query.get('n')),isPi=id==='bounds',is3=spatial(id);
 const [kq,eq,kw,ew]=targets[id],btn=button,href=offset=>'#/studio/'+all[(i+all.length+offset)%all.length].id;
 document.title=a.title+' | McKay Math Atelier';
 const compact=matchMedia('(max-width:670px) and (orientation:portrait)');
 const label=t('변의 수','Sides'),inputLabel=isPi?label:a.control;
 const guide=t('보조선','Guides');
 const views=isPi?[['both',t('함께 보기','Both')],['in',t('내접만','Inside')],['out',t('외접만','Outside')],['zoom',t('한 변 확대','Detail')],['angle',t('기울이기','Tilt')]]:is3?[['front',t('단면 정면','Face-on')],['angle',t('입체 시점','Oblique')],...(id==='sphere'?[['open',t('조각 분리','Split')]]:[['guides',guide]])]:['slope','intersections','area','squares','shear'].includes(id)?[['guides',guide]]:[];
 root.innerHTML=`<div class="wk wk-room" translate="no">
  <div class="wk-top"><a data-return href="${place(id,s.v,false)}">${icon('back')}${t('첫 화면','Home')}</a>
  <div class="wk-go"><a aria-label="${t('이전 실험','Previous')}" href="${href(-1)}">${icon('prev')}</a><select aria-label="${t('실험 바꾸기','Choose a lab')}" data-topics>${all.map((b,j)=>`<option value="${b.id}" ${b===a?'selected':''}>${String(j+1).padStart(2,'0')}　${b.title}</option>`).join('')}</select><a aria-label="${t('다음 실험','Next')}" href="${href(1)}">${icon('next')}</a></div>
  <div>${btn('share',t('설정 링크 복사','Copy link'),'link','')}${btn('save',t('그림 저장','Save image'),'download','')}${btn('reset',t('처음으로 되돌리기','Reset'),'reset','')}</div></div>
  <div class="wk-board">
  <article class="wk-paper"><div class="wk-strip"><h1>${a.title}</h1>${btn('wide',t('그림 크게 보기','Enlarge'),'expand','')}</div>
  <div class="wk-plot ${is3?'is3':''}" role="img" tabindex="0" data-wk-drawing></div>
  <div class="wk-view"><span>${icon('move')}${is3?t('그림을 끌어 회전','Drag to rotate'):t('좌우로 끌어 조절','Drag horizontally')}</span>
  <div>${views.map(([name,title])=>btn(name,title)).join('')}</div></div>
  <div class="wk-values" aria-live="polite"></div></article>
  <div class="wk-rail">
   <section class="wk-adjust">
    <div class="wk-between"><label for="wk-slider">${inputLabel}</label><div class="wk-step">${btn('minus',t('한 단계 줄이기','Decrease'),'minus','')}<input type="number" inputmode="${(scaled(id)||id==='sphere')?'decimal':'numeric'}" data-n aria-label="${inputLabel}" min="${scaled(id)?a.min/10:a.min}" max="${scaled(id)?a.max/10:a.max}" step="${scaled(id)?a.step/10:a.step}">${btn('add',t('한 단계 늘리기','Increase'),'add','')}</div></div>
    <input type="range" id="wk-slider" min="${a.min}" max="${a.max}" step="${a.step}" value="${s.v}">
    <div class="wk-limits"><span>${number(id,a.min)}</span>${isPi?btn('scale',t('슬라이더 범위 바꾸기','Switch slider range')):''}<span data-high>${number(id,a.max)}</span></div>
    <div class="wk-presets">${presets[id].map(v=>btn('v'+v,number(id,v))).join('')}</div>
    <div class="wk-run">${isPi?btn('half',t('절반','Halve'),'','÷ 2')+btn('double',t('두 배','Double'),'','× 2'):''}${btn('play',t('자동 실험','Play'),'play',isPi?t('두 배씩','Double n'):t('자동 실험','Play'),'wk-primary')}</div>
    <div class="wk-hint"><strong>${t(kq,eq)}</strong><p>${a.hint}</p></div>
    <div class="wk-run">${btn('log',t('값 기록','Record'),'save')}<a href="#/lab/${a.lab}">${t('관련 실험','Related lab')}${icon('arrow')}</a></div>
    <div class="wk-toast" role="status"></div>
   </section>
  </div></div>
  <section class="wk-log"><div class="wk-between"><h2>${t('변화 기록','Observations')}</h2><div class="wk-log-tools">${btn('csv',t('CSV 저장','Save CSV'),'download')}${btn('clear',t('비우기','Clear'))}</div></div><div class="wk-intervals" hidden></div><div class="wk-table ${isPi?'wk-ctable':''}"></div></section>
  ${isPi?'<section class="wk-why" data-methods></section>':''}
  <section class="wk-quiz" data-wk-quiz></section>
  <section class="wk-why"><h2>${t('왜 그럴까요?','Why does this happen?')}</h2><p>${t(kw,ew)}</p></section>
 </div>`;
 const $=x=>root.querySelector(x),b=x=>$(`[data-wk="${x}"]`),frame=$('.wk-plot'),slider=$('#wk-slider'),input=$('[data-n]'),card=$('.wk-paper'),toast=$('.wk-toast');
 let timer=0,flash=0,raf=0;
 const key='atelier:studio:1:'+id;
 let records=[],fullRange=s.v>96;
 try{
   const rows=JSON.parse(sessionStorage.getItem(key)||'[]');
   if(Array.isArray(rows))records=[...new Set(rows.filter(v=>Number.isFinite(v)&&v>=a.min&&v<=a.max&&Math.abs(v/a.step-Math.round(v/a.step))<1e-7))];
 }catch{}
 const bars=$('.wk-intervals');
 bars.onchange=e=>{bars.dataset.start=e.target.value;intervals(bars,records,s.v,ko);bars.querySelector('select')?.focus({preventScroll:true})};
 const links=$('[data-return]');
 function notice(message){toast.textContent=message;clearTimeout(flash);flash=setTimeout(()=>toast.textContent='',3400)}
 function draw(fast=false){
   const vals=picture(frame,a,s,ko,fast);
   $('.wk-values').innerHTML=vals.map(([k,v])=>`<div><span>${k}</span><b>${v}</b></div>`).join('');
   if(isPi){
    const expanded=card.classList.contains('wk-wide')&&compact.matches;
    frame.classList.toggle('wk-closeup',expanded);
    if(expanded)frame.querySelector('svg').setAttribute('viewBox',s.zoom?'360 0 350 380':'25 0 350 380');
    const other=$('.wk-run a'),n=Math.min(s.v,1024);
    if(+other.dataset.sides!==s.v){
     methods($('[data-methods]'),s.v,ko);
     other.innerHTML=(s.v<=1024?t('넓이 실험','Area lab'):t('넓이 실험 1024변','Area with 1024'))+icon('arrow');
     other.href='#/lab/'+a.lab+'?s='+encodeURIComponent(JSON.stringify({tab:'polygon',n}));other.dataset.sides=s.v
    }
    if(s.v>96)fullRange=true;
    slider.max=fullRange?a.max:96;
    $('[data-high]').textContent=slider.max;
    b('scale').hidden=s.v>96;
    b('scale').textContent=fullRange?t('96까지 보기','Up to 96'):t('3072까지 보기','Up to 3072');
    for(const row of bars.querySelectorAll('button'))row.setAttribute('aria-pressed',String(row.dataset.wk==='v'+s.v))
   }
   slider.value=s.v;slider.style.setProperty("--fill",100*(s.v-slider.min)/(slider.max-slider.min)+"%");
   slider.setAttribute('aria-valuetext',number(id,s.v));
   input.value=scaled(id)?s.v/10:s.v;
   const url=place(id,s.v,true);
   if(location.hash!==url&&!signal.aborted)history.replaceState(history.state,'',url);
   links.href=place(id,s.v,false);
   b('minus').disabled=s.v<=a.min;b('add').disabled=s.v>=a.max;
   if(isPi){b('play').disabled=!timer&&s.v*2>a.max;b('half').disabled=s.v%2!==0||s.v<6;b('double').disabled=s.v*2>a.max}
   for(const v of presets[id])b('v'+v).setAttribute('aria-pressed',String(v===s.v));
   for(const [name] of views){
     const state=['in','out','both'].includes(name)?s.layer===name:name==='angle'&&isPi?!!s.angle:['angle','front'].includes(name)?null:!!s[name];
     if(state!==null)b(name).setAttribute('aria-pressed',String(state))
   }
 }
 function runStop(){
  clearInterval(timer);timer=0;if(isPi)b('play').disabled=s.v*2>a.max;b('play').innerHTML=icon('play')+(isPi?t('두 배씩','Double n'):t('자동 실험','Play'));b('play').setAttribute('aria-pressed','false')
 }
 function set(v){
  if(!Number.isFinite(v)){draw();return}
  s.v=Math.max(a.min,Math.min(a.max,Number((Math.round(v/a.step)*a.step).toFixed(4))));draw()
 }
 function adjust(v){runStop();set(v)}
 function restore(){quiz($('[data-wk-quiz]'),a,ko,adjust)}
 function renderTable(){
   try{if(records.length)sessionStorage.setItem(key,JSON.stringify(records));else sessionStorage.removeItem(key)}catch{}
   if(isPi)intervals(bars,records,s.v,ko);
   const part=$('.wk-table');$('.wk-log').hidden=!records.length;
   if(!records.length){delete bars.dataset.start;part.replaceChildren();return}
   part.innerHTML=`<table><thead><tr>${[isPi?'n':a.control,...values(id,s.v,ko).map(([x])=>x)].map(x=>`<th scope="col">${x}</th>`).join('')}<th></th></tr></thead><tbody>${records.map((v,j)=>`<tr><th><button type="button" data-wk="v${v}">${number(id,v)}</button></th>${values(id,v,ko).map(([,val])=>`<td>${val}</td>`).join('')}<td>${btn('del'+j,t('기록 지우기','Remove'),'','×')}</td></tr>`).join('')}</tbody></table>`;
 }
 function saveRow(quiet=false){
   if(!records.includes(s.v)){records.unshift(s.v);renderTable();if(!quiet)notice(t('아래 변화 기록에 추가했어요.','Added to observations.'))}
   else if(!quiet)notice(t('이미 기록한 값이에요.','Already recorded.'))
 }
 const download=(url,ext)=>{const anchor=document.createElement('a');anchor.href=url;anchor.download='math-'+id+'-'+s.v+'.'+ext;anchor.click();setTimeout(()=>URL.revokeObjectURL(url),3000)};
 function file(content,mime,ext){download(URL.createObjectURL(new Blob([content],{type:mime})),ext)}
 function next(){
  if(isPi){if(s.v*2>a.max){runStop();return}set(s.v*2);saveRow(true);if(s.v*2>a.max)runStop()}
  else{set(s.v+a.step);if(s.v>=a.max)runStop()}
 }
 function expand(){
  let expanded=card.classList.toggle('wk-wide');
  b('wide').setAttribute('aria-pressed',String(expanded));document.body.classList.toggle('wk-over',expanded);
  if(expanded)card.append($('.wk-adjust'));else $('.wk-rail').append($('.wk-adjust'));
  if(expanded){for(const x of document.querySelectorAll('.at-header,.v3-bottom,.wk-room> :not(.wk-board),#main> :not(#content)'))if(!x.inert){x.inert=true;x.dataset.wkHidden=''}}
  else for(const x of document.querySelectorAll('[data-wk-hidden]')){x.inert=false;delete x.dataset.wkHidden}
  b('wide').focus({preventScroll:true});draw()
 }
 function clean(){
  runStop();clearTimeout(flash);cancelAnimationFrame(raf);document.body.classList.remove('wk-over');
  for(const x of document.querySelectorAll('[data-wk-hidden]')){x.inert=false;delete x.dataset.wkHidden}
 }
 slider.oninput=()=>adjust(+slider.value);
 input.onchange=()=>adjust(input.valueAsNumber*(scaled(id)?10:1));input.onfocus=runStop;
 input.onkeydown=e=>{if(e.key==='Enter')input.blur()};
 $('[data-topics]').onchange=e=>location.hash='#/studio/'+e.target.value;
 pointer(frame,a,s,fast=>{if(fast){if(!raf)raf=requestAnimationFrame(()=>{raf=0;draw(true)})}else{cancelAnimationFrame(raf);raf=0;draw()}},runStop,signal);
 $('.wk-room').onclick=async e=>{
  const clicked=e.target.closest('[data-wk]');
  if(!clicked)return;const name=clicked.dataset.wk;
  if(name==='play'){
   if(timer)return runStop();
   if(isPi){saveRow(true);notice(t('두 배씩 늘리며 아래에 기록합니다.','Recording each step below.'))}
   else if(s.v>=a.max)set(a.min);
   b('play').innerHTML=icon('pause')+t('멈춤','Pause');b('play').setAttribute('aria-pressed','true');
   timer=setInterval(next,isPi?1000:id==='waves'?110:Math.min(620,Math.max(140,4100*a.step/(a.max-a.min))));return
  }
  if(name==='scale'){fullRange=!fullRange;adjust(fullRange?s.v:Math.min(s.v,96));return}
  if(name==='log'){saveRow();return}
  if(name==='wide')return expand();
  if(name==='save'){
   const canvas=frame.querySelector('canvas');
   if(canvas)download(canvas.toDataURL(),'png');
   else file(frame.querySelector('svg').outerHTML,'image/svg+xml;charset=utf-8','svg');
   return
  }
  if(name==='share'){
   try{await navigator.clipboard.writeText(location.href);notice(t('현재 값이 담긴 주소를 복사했어요.','Link with current value copied.'))}
   catch{prompt(t('이 주소를 복사하세요','Copy this link'),location.href)}
   return
  }
  if(name==='csv'){
   const lines=[[a.control,...values(id,s.v,ko).map(r=>r[0])],...records.map(v=>[number(id,v),...values(id,v,ko).map(x=>x[1])])];
   file('\ufeff'+lines.map(r=>r.join(',')).join('\r\n'),'text/csv;charset=utf-8','csv');return
  }
  if(name==='clear'||name.startsWith('del')){
   if(name==='clear')records.length=0;else records.splice(+name.slice(3),1);
   renderTable();return
  }
  if(name==='minus'||name==='add')return adjust(s.v+(name==='add'?1:-1)*a.step);
  if(name.startsWith('v'))return adjust(+name.slice(1));
  if(name==='half'||name==='double'){
   saveRow(true);adjust(name==='half'?s.v/2:s.v*2);saveRow(true);
   notice(t('아래에 구간 그래프와 표를 기록했어요.','See the interval chart and table below.'));return
  }
  if(['both','out','in'].includes(name))s.layer=name;
  if(name==='reset'){runStop();fullRange=false;Object.assign(s,init(a));restore()}
  if(name==='front'){s.pitch=id==='slice'?Math.asin(1/Math.sqrt(3)):Math.PI/2;s.yaw=Math.PI/4;s.roll=0}
  if(name==='angle'){
   if(isPi)s.angle=1-s.angle;else{const {pitch,yaw,roll}=init(a);Object.assign(s,{pitch,yaw,roll})}
  }
  if(['guides','open','zoom'].includes(name))s[name]=!s[name];
  draw()
 };
 document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(card.classList.contains('wk-wide'))expand();else runStop()}},{signal});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)runStop()},{signal});
 signal.addEventListener('abort',clean,{once:true});
 compact.addEventListener('change',()=>{if(card.classList.contains('wk-wide'))draw()},{signal});
 renderTable();draw();restore()
}
export {launch};
