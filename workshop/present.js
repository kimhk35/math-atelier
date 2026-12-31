function present(header,ko,signal){
 const panel=header.querySelector('.wk-hero'),toggle=panel.querySelector('[data-present]');
 let previous=null,viewY=0;
 function close(){
  if(!previous)return;
  document.body.classList.remove('wf-stage');
  panel.classList.remove('wf-large');
  for(const e of previous)e.inert=false;
  previous=null;toggle.setAttribute('aria-pressed','false');
  toggle.lastElementChild.textContent=ko?'크게 보기':'Enlarge';
  toggle.setAttribute("aria-label",toggle.lastElementChild.textContent);
  if(!signal.aborted){window.scrollTo(0,viewY);toggle.focus({preventScroll:true})}
 }
 function open(){
  previous=[];viewY=window.scrollY;
  for(let node=panel;node&&node!==document.body;node=node.parentElement){
   for(const sibling of node.parentElement.children)if(sibling!==node&&!sibling.inert&&sibling instanceof HTMLElement&&!['STYLE','SCRIPT','LINK'].includes(sibling.tagName)){
    previous.push(sibling);sibling.inert=true
   }
  }
  document.body.classList.add('wf-stage');
  panel.classList.add('wf-large');panel.scrollTop=0;
  toggle.setAttribute('aria-pressed','true');
  toggle.lastElementChild.textContent=ko?'작게 보기':'Restore';
  toggle.setAttribute("aria-label",toggle.lastElementChild.textContent);
  toggle.focus({preventScroll:true})
 }
 toggle.onclick=()=>previous?close():open();
 document.addEventListener('keydown',e=>{
  if(!previous)return;
  if(e.key==='Escape'){e.preventDefault();close();return}
  if(e.key==='Tab'){
   const items=[...panel.querySelectorAll('button:enabled,a[href],[tabindex="0"],input:enabled')].filter(e=>e.getClientRects().length);
   const first=items[0],last=items.at(-1);
   if(e.shiftKey&&document.activeElement===first){last.focus();e.preventDefault()}
   else if(!e.shiftKey&&document.activeElement===last){first.focus();e.preventDefault()}
  }
 },{signal});
 signal.addEventListener('abort',close,{once:true})
}
export {present};
