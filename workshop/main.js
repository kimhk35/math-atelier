import {observe,stamp,earned} from './observe.js';
import {present} from './present.js';
import {controls,operate} from './bench.js';
import {landing} from './catalog.js';
import {button,options,number,init,spatial,place,picture,quiz} from './model.js';
import {graphic} from './diagrams.js';
import {launch} from './focus.js';
import {layout} from './laboratory.js';
import {mountSpace,enterSpace} from './spatial.js';
function home(el,ctx){
 const {ko,signal,query,idea,g,grades,nq,ic}=ctx,t=(a,b)=>ko?a:b;
 const all=options(ko);
 let i=Math.max(0,all.findIndex(a=>a.id===idea)),a=all[i],s=init(a,query.get('n'));
 const tiny=a=>{
   if(a.id==='sphere')return `<svg viewBox="0 0 140 94"><defs><radialGradient id="wkBall" cx=".28" cy=".1" r=".86"><stop stop-color="#b8fbff"/><stop offset=".59" stop-color="#326bfa"/><stop offset="1" stop-color="#1838ae"/></radialGradient></defs><circle cx="70" cy="47" r="37" fill="url(#wkBall)"/><ellipse cx="70" cy="42" rx="37" ry="11" transform="rotate(15 70 42)" fill="#ffb24f" stroke="white" stroke-width="1.3"/></svg>`;
   const box={squares:'5 -5 436 390',bounds:'25 4 350 362',slice:'68 0 369 380',shear:'16 26 421 327',area:'30 -10 376 394',dice:'24 0 359 380'}[a.id];
   const diagram=graphic(a.id,init(a),ko).replace(/<text [\s\S]*?<\/text>/g,'');
   if(!box)return diagram;
   const [x,y,w,h]=box.split(' '),clip='tiny-'+a.id;
   return diagram.replace('0 0 660 380',box).replace('</defs>',`<clipPath id="${clip}"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath></defs><g clip-path="url(#${clip})">`).replace('</svg>','</g></svg>');
 };
 landing(el,ctx);
 const old=el.querySelector('.ma-content');
 const header=document.createElement('section');header.className='wk wk-home';header.setAttribute('translate','no');
 header.innerHTML=`<div class="wk-hero"><div class="wk-hero-in">
  <div class="wk-intro">
   <div class="wk-label"><i></i>${t('그림으로 배우는 수학','INTERACTIVE MATHEMATICS')}</div>
   <h1>${t('수학을 직접<br><em>움직여 보세요</em>','Put maths<br><em>in motion</em>')}</h1>
   <p>${t('그림과 그래프를 번갈아 움직여 보세요.','Move a figure or trace its graph.')}</p>
  </div>
  <aside class="wf-panel" aria-label="${t('연결 그래프와 도전 문제','Linked graph and challenges')}"></aside>
  <div class="wf-search">
   <button type="button" class="wk-find" data-action="find">${ic.search}<span>${t('실험 이름이나 수학 개념 검색','Search experiments and concepts')}</span><kbd>Ctrl K</kbd></button>
   <div class="wk-pops ma-pop">${[['피타고라스','Pythagoras'],['이차함수','Quadratics'],['미분계수','Derivative'],['조건부확률','Conditional probability']].map(([k,e])=>`<button data-find="${k}" type="button">${t(k,e)}</button>`).join('')}</div>
  </div>
  <article class="wk-live" data-wk-viewer>
   <div class="wk-live-head"><span class="wk-idx"></span><h2></h2>
    ${button('reset',t('초기화','Reset'),'reset','')}${button('prev',t('이전 그림','Previous'),'prev','')}${button('next',t('다음 그림','Next'),'next','')}</div>
   <div class="wk-plot" data-wk-drawing tabindex="0" role="img"></div>
   ${controls(ko)}
  </article>
 </div></div>
 <div class="wk-overview">
 <div class="wk-topics"><div class="wk-between"><h2>${t('그림을 골라 탐구하기','Choose an investigation')}</h2><div>${button('left',t('앞 그림 보기','Scroll back'),'prev','')}${button('right',t('뒷그림 보기','Scroll forward'),'next','')}</div></div>
 <div class="wk-track">${all.map((m,k)=>`<button type="button" data-pick="${m.id}"><i>${String(k+1).padStart(2,'0')}</i><small data-earned hidden></small><span>${tiny(m)}</span><b>${m.title}</b></button>`).join('')}</div></div>
 <div data-wk-quiz class="wk-quiz"></div>
 </div>`;
 old.before(header);
 const space=document.createElement('section');
 header.after(space);
 const entry=document.createElement('a');
 entry.className='sg-open';entry.href='#/solids';
 entry.textContent=t('정다면체 실험실 ↗','Platonic solids ↗');
 header.querySelector('.wk-pops').prepend(entry);
 mountSpace(space,{ko,signal});
 const q=x=>header.querySelector(x),frame=q('.wk-plot'),slider=q('[data-slider]'),open=q('[data-open]'),track=q('.wk-track'),cards=Array.from(track.children);
 const move=dir=>track.scrollBy({left:dir*Math.max(144,track.clientWidth*.76),behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'});
 const lookup=(key,fn)=>q(`[data-wk="${key}"]`).onclick=fn;
 let inner,bench,lesson,raf=0;
 cards.forEach((card,index)=>stamp(card,earned(all[index].id)));
 present(header,ko,signal);
 function route(){
  const hash=place(a.id,s.v,false)+(lesson?.link()||'');
  if(!signal.aborted&&location.hash!==hash)history.replaceState(history.state,'',hash)
 }
 const pad=n=>String(n).padStart(2,'0');
 const sync=(fast=false)=>{
   const str=number(a.id,s.v);
   slider.value=s.v;slider.style.setProperty("--fill",100*(s.v-slider.min)/(slider.max-slider.min)+"%");slider.setAttribute('aria-valuetext',str);
   q('[data-amount]').textContent=str;
   open.href=place(a.id,s.v,true);
   open.title=t('지금 값으로 ','Use current setting for ')+a.title;
   bench.refresh();lesson.render();
   picture(frame,a,s,ko,fast)
 };
 function update(fast=false){
  if(s.v>+slider.max)slider.max=s.v;
  if(fast){if(!raf)raf=requestAnimationFrame(()=>{raf=0;sync(true)})}
  else{cancelAnimationFrame(raf);raf=0;sync()}
  if(!fast)route();
  open.href=place(a.id,s.v,true)
 }
 const restore=()=>{
   quiz(q('[data-wk-quiz]'),a,ko,x=>{lesson.open("chart");bench.reveal(x);toFront()})
 };
 const toFront=()=>{
   const offset=q('.wk-live').getBoundingClientRect();
   if(offset.top<64||offset.bottom>innerHeight-40)q('.wk-live').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth',block:'center'});
 };
 function show(k,first=false){
  const previous=k===i?lesson?.link():null;
  inner?.abort();inner=new AbortController();i=(k+all.length)%all.length;a=all[i];
  if(!first)s=init(a);
  frame.classList.toggle('is3',spatial(a.id));
  q('.wk-idx').textContent=pad(i+1)+' / '+pad(all.length);
  q('.wk-live h2').textContent=a.title;
  q('[data-control]').textContent=a.control;
  bench=operate(q('.wk-live'),a,s,ko,update,inner.signal);
  const chosen=first?query:new URLSearchParams(previous||'');
  const request=chosen.get('view')==='section'?'section':Number(chosen.get('task'));
  lesson=observe(q('.wf-panel'),a,s,ko,bench,inner.signal,request,cards[i],route);
  cards.forEach((c,k)=>c.setAttribute('aria-pressed',String(i===k)));
  const c=cards[i];track.scrollLeft=Math.max(0,c.offsetLeft-(track.clientWidth-c.clientWidth)/2);
  if(first)sync();else update();
  restore()
 }
 signal.addEventListener('abort',()=>{inner?.abort();cancelAnimationFrame(raf)},{once:true});
 lookup('reset',()=>show(i));lookup('prev',()=>show(i-1));lookup('next',()=>show(i+1));
 lookup('left',()=>move(-1));lookup('right',()=>move(1));
 cards.forEach((b,k)=>b.onclick=()=>{show(k);toFront();frame.focus({preventScroll:true})});
 track.onscroll=()=>{q('[data-wk=left]').disabled=track.scrollLeft<1;q('[data-wk=right]').disabled=track.scrollLeft+track.clientWidth>=track.scrollWidth-1};
 const resize=new ResizeObserver(()=>track.onscroll());resize.observe(track);
 signal.addEventListener('abort',()=>resize.disconnect(),{once:true});
 show(i,true);
 const facts=document.createElement('div');facts.className='wk wk-facts';facts.setAttribute('translate','no');
 facts.innerHTML=`<a href="#/sitemap"><strong>${g.length}</strong>${t('개 실험',' experiments')}</a><a href="#/rooms"><strong>${grades.length}</strong>${t('개 과정',' courses')}</a><span><strong>${nq}</strong>${t('개 예측과 탐구',' prompts')}</span>`;
 old.querySelector('.ma-courses')?.before(facts);
}
export {home,launch,layout,enterSpace};
