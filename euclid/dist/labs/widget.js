/* Framework-independent interactive surface. This file is also embedded in the standalone e-book. */
(() => {
  "use strict";
  const {esc}=globalThis.EuclidLabKit;
  const defaults=spec=>Object.fromEntries(spec.controls.map(c=>[c.key,c.value]));
  function normalized(control, raw) {
    const v = Number(raw);
    if(!Number.isFinite(v))return control.value;
    if(control.type==='select'){
      return control.options.some(o=>o.value===v)?v:control.value;
    }
    const step=Number(control.step||1);
    const snapped=control.min+Math.round((v-control.min)/step)*step;
    return Number(Math.max(control.min,Math.min(control.max,snapped)).toFixed(8));
  }
  function formatValue(control,value) {
    return String(value)+(control.unit||'');
  }
  function controlHTML(c) {
    const key=esc(c.key),label=esc(c.label);
    if(c.type==='select'){
      const opts=c.options.map(o=>'<option value="'+esc(o.value)+'">'+esc(o.label)+'</option>').join('');
      return '<label class="labw-control"><span>'+label+'</span><select data-control="'+key+'" aria-label="'+label+'">'+opts+'</select></label>';
    }
    return '<label class="labw-control"><span>'+label+'<output data-readout="'+key+'" aria-hidden="true"></output></span><input type="range" data-control="'+key+'" aria-label="'+label+'" min="'+esc(c.min)+'" max="'+esc(c.max)+'" step="'+esc(c.step||1)+'"></label>';
  }
  function mount(container,id) {
    const spec=globalThis.EUCLID_LABS[id];
    if(!container||!spec)throw Error('Unknown investigation '+id);
    const state=defaults(spec);
    const byKey=new Map(spec.controls.map(c=>[c.key,c]));
    const surfaceLabel=spec.drag?'입체 도형 회전 영역':'탐구 도형';
    container.innerHTML='<div class="lab-widget"><div class="labw-main"><div class="labw-stage'+(spec.drag?' labw-rotate':'')+'" aria-label="'+surfaceLabel+'"></div><div class="labw-settings"><div class="labw-settings-head"><strong>실험 조건</strong><button type="button" class="labw-reset">처음 값</button></div><p class="labw-instruction">'+esc(spec.instruction)+'</p><div class="labw-controls">'+spec.controls.map(controlHTML).join('')+'</div></div></div><div class="labw-report"><dl class="labw-facts"></dl><p class="labw-observation"></p></div></div>';
    const board=container.querySelector('.labw-stage');
    const facts=container.querySelector('.labw-facts');
    const observation=container.querySelector('.labw-observation');
    const reset=container.querySelector('.labw-reset');
    const inputs=Array.from(container.querySelectorAll('[data-control]'));
    const readouts=Array.from(container.querySelectorAll('[data-readout]'));
    function update() {
      const model=spec.model(state);
      board.innerHTML=model.svg;
      facts.innerHTML=model.facts.map(f=>'<div><dt>'+esc(f.label)+'</dt><dd>'+esc(f.value)+'</dd></div>').join('');
      observation.textContent=model.description;
      for(const input of inputs){
        const c=byKey.get(input.dataset.control);
        input.value=state[c.key];
        if(c.type==='range')input.setAttribute('aria-valuetext',formatValue(c,state[c.key]));
      }
      for(const el of readouts){
        const c=byKey.get(el.dataset.readout);
        el.textContent=formatValue(c,state[c.key]);
      }
      reset.disabled=spec.controls.every(c=>state[c.key]===c.value);
    }
    for(const input of inputs){
      const c=byKey.get(input.dataset.control);
      const change=()=>{
        const value=normalized(c,input.value);
        if(value!==state[c.key]){state[c.key]=value;update();}
      };
      input.addEventListener(c.type==='select'?'change':'input',change);
    }
    reset.onclick=()=>{Object.assign(state,defaults(spec));update();};
    if(spec.drag){
      const horizontal=byKey.get(spec.drag.x),vertical=byKey.get(spec.drag.y);
      let pointer=null;
      board.onpointerdown=e=>{
        if(pointer||e.button!==0)return;
        pointer={id:e.pointerId,x:e.clientX,y:e.clientY,h:state[horizontal.key],v:state[vertical.key]};
        board.setPointerCapture?.(e.pointerId);
      };
      board.onpointermove=e=>{
        if(!pointer||e.pointerId!==pointer.id)return;
        let yaw=pointer.h+(e.clientX-pointer.x)*.62;
        const span=horizontal.max-horizontal.min;
        if(span>=359)yaw=horizontal.min+((yaw-horizontal.min)%span+span)%span;
        const x=normalized(horizontal,yaw);
        const y=normalized(vertical,pointer.v-(e.clientY-pointer.y)*.55);
        if(state[horizontal.key]!==x||state[vertical.key]!==y){
          state[horizontal.key]=x;state[vertical.key]=y;update();
        }
      };
      const finish=e=>{if(pointer&&pointer.id===e.pointerId)pointer=null;};
      board.onpointerup=finish;
      board.onpointercancel=finish;
      board.onlostpointercapture=finish;
    }
    update();
  }
  globalThis.EuclidLabWidget=Object.freeze({mount,defaults});
})();
