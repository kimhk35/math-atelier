/* Preserve paper coordinates. Only depth inspection displaces layers. */
(()=>{
 const en=window.ORI2?.lang==='en',str=(ko,eng)=>en?eng:ko;
 const box=document.createElement('section');
 box.id='fold-study';
 const style=document.createElement('style');
 style.textContent=`#fold-study{padding:12px 14px;border:1px solid rgba(91,137,157,.4);border-radius:14px;margin:10px 0;background:rgba(105,176,168,.06);line-height:1.58}#fold-study .fold-flex{display:flex;align-items:center;flex-wrap:wrap;gap:8px}#fold-study button{min-height:38px;padding:7px 12px}#fold-study [aria-pressed=true]{background:#126b62;color:white}#fold-study input{width:92px;margin:0;min-width:72px}#fold-study label{display:flex;gap:8px;align-items:center}#fold-study output{font-variant-numeric:tabular-nums}#fold-study summary{cursor:pointer;font-weight:650;padding-top:8px}#mass-graph{height:12px;display:flex;overflow:hidden;border-radius:6px;background:#5580b9;margin:7px 0}#mass-graph div{background:#d9772e}#fold-study p{margin:.4em 0}#fold-study details[hidden]{display:none}#fold-study small{font-size:14px}`;
 document.head.append(style);
 cv.after(box);
 box.innerHTML=`<div class="fold-flex"><label>${str('기울기','Tilt')} <input type="range" min="0" max="74" value="49" id="fold-tilt"><output id="fold-read">49°</output></label><button id="fold-lift">${str('반만 접어 보기','Lift to 90°')}</button><button id="fold-stack" aria-pressed="false">${str('겹 벌리기','Separate layers')}</button></div><details id="fold-details"><summary>${str('이번에 움직이는 종이는 전체의 몇 %일까요?','What percentage of the paper moves in this step?')}</summary><div id="mass-graph" aria-hidden="true"><div></div></div><strong id="mass-ratio"></strong><p id="mass-detail"></p></details><small id="layer-read"></small>`;
 const tilt=$('fold-tilt'),lift=$('fold-lift'),stack=$('fold-stack'),detail=$('fold-details');
 let phase='',examine=false;
 const format=x=>+(100*x).toFixed(2)+'%';
 window.foldInspector={tilt:49,gap:0,top:0,update(){
   const step=current(),tag=[act.id,free,history.length,step?.line.a,step?.line.b,step?.line.c,step?.line.side,w,h].join(':');
   if(phase!==tag){
      phase=tag;
      detail.open=false;detail.hidden=!step;
      if(step){
        const {moving,fixed}=PM.split(faces,step.line);
        const sum=arr=>arr.reduce((x,f)=>x+PM.area(f.pts),0),a=sum(moving),b=sum(fixed);
        $('mass-graph').firstElementChild.style.width=format(a/(a+b));
        $('mass-ratio').textContent=str('주황  움직임  ','Orange  moved  ')+format(a/(a+b))+str('    파랑  고정  ','    Blue  fixed  ')+format(b/(a+b));
        $('mass-detail').textContent=str('겹친 부분도 종이 한 장마다 따로 셉니다. 움직이는 넓이를 전체 넓이로 나눠 보세요. ','Count each layer separately. Divide the moving area by the full sheet area. ')+Number(a.toFixed(5))+' ÷ '+Number((a+b).toFixed(5));
      }
      examine=false;
      this.top=Math.max(...faces.map(f=>f.layer));
   }
   if(progress||busy||view!=='oblique')examine=false;
   this.gap=examine?.78/Math.max(1,this.top):0;
   lift.disabled=busy||!step;
   stack.disabled=busy||!this.top||view==='pattern';
   stack.setAttribute('aria-pressed',String(examine));
   const msg=examine?str('겹을 구분하기 위해 간격을 벌린 모습입니다. 종이의 실제 두께와는 다릅니다.','Layer spacing is exaggerated for inspection.'):str('색이 다른 두 면을 따라가며 어떤 부분이 뒤집히는지 살펴보세요.','Trace the two colours to see which part flips.');
   if($('layer-read').textContent!==msg)$('layer-read').textContent=msg;
 }};
 tilt.oninput=()=>{view='oblique';window.foldInspector.tilt=+tilt.value;$('fold-read').textContent=tilt.value+'°';draw()};
 lift.onclick=()=>{if(!busy&&current()){view='oblique';progress=progress===.5?0:.5;lift.setAttribute('aria-pressed',String(progress===.5));draw()}};
 stack.onclick=()=>{if(busy)return;view='oblique';progress=0;examine=!examine;draw()};
 draw();
})();

