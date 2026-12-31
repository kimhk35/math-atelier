import {clarify,arrange} from './clarity.js';
import {mountSpace} from './spatial.js';
const area=location.pathname.split('/').filter(Boolean)[0];
if(area==='euclid')window.mountAtelierSolids=mountSpace;
const config={
 'advanced-math':['.plot','#graph'],
 euclid:['#main','.labw-stage svg,.construction-art'],
 pythagoras:['main','#hero-drawing svg, #reader svg, #room svg'],
 'conjecture-lab':['#experiment','.display svg'],
 'paradox-lab':['#experiment','.display svg']
}[area];
if(config)clarify(document.querySelector(config[0]),undefined,config[1]);
if(area==='advanced-math'){
 const tabs=document.querySelector('.tabs');
 const center=()=>{
  const selected=tabs.querySelector('[aria-selected=true]');
  if(selected&&tabs.scrollWidth>tabs.clientWidth){
   tabs.scrollLeft+=selected.getBoundingClientRect().left-tabs.getBoundingClientRect().left-(tabs.clientWidth-selected.offsetWidth)/2
  }
 };
 new MutationObserver(center).observe(tabs,{childList:true});center();
 const mode=document.querySelector('#surface-bar');
 mode?.addEventListener('click',()=>requestAnimationFrame(()=>arrange(document.querySelector('#graph'))))
}
