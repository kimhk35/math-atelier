const isEn=()=>globalThis.document?.documentElement?.lang==='en';
const prompt={
 number:'그림에서 답을 확인한 방법을 말해 보세요.',
 geometry:'그림에서 변하지 않는 길이나 각을 찾아보세요.',
 decimal:'각 숫자가 나타내는 자리의 값을 설명해 보세요.',
 fraction:'그림에서 전체 1과 한 조각을 찾아보세요.',
 sequence:'같은 규칙을 한 번 더 적용해 보세요.',
 chart:'그림에서 비교할 수 있는 양을 두 개 찾아보세요.',
 money:'같은 금액을 다른 방법으로 나타내 보세요.',
 solid:'서로 마주 보는 면의 크기를 비교해 보세요.',
 ratio:'두 양의 관계를 말로 설명해 보세요.',
 circle:'반지름이 두 배가 되면 어떻게 달라질지 예상해 보세요.',
 measure:'같은 양을 다른 단위로도 나타내 보세요.'
};
function startExplorations(labs,clean){
 for(const l of labs){
   if(l.id==='elem6-x-hidden-cubes')l.focus='count';
   if(l.id==='elem4-x-acute-angle')l.missions[1][0]='직각 확인하기';
   if(l.id==='elem4-decimal')l.missions[1][0]='0.07 만들기';
   if(l.extended)l.missions.forEach((m,i)=>{
     const vals=l.targets[i].values;
     const input=l.controls.map(({label,key})=>{
       const unit=label.match(/ (cm|mm|m|mL|L|kg|g|°|%|원)$/);
       return (unit?label.slice(0,-unit[0].length):label)+' '+vals[key]+(unit?' '+unit[1]:'');
     });
     const follow=l.mode==='cubes'?'한 층에 몇 개가 놓였는지 확인해 보세요.':l.mode==='angle-sum'?'나머지 한 각을 구해 보세요.':l.mode==='clock'||l.mode==='time'?'시침과 분침의 위치를 설명해 보세요.':prompt[l.kind];
     m[1]='다음 조건에 맞춰 보세요. '+input.join(' / ')+'. '+follow;
   });
   // Avoid opening on either solution. Use a nearby valid state so short tasks stay short.
   const solved=x=>l.missions.some(m=>m[2](x)),initial=clean(l.id);
   let chosen=initial;
   if(solved(initial)){
     outer:for(let offset of [-1,1,-2,2,-3,3]){
       for(const c of [...l.controls].reverse()){
         const s=clean(l.id,{...initial,[c.key]:initial[c.key]+c.step*offset});
         if(!solved(s)){chosen=s;break outer}
       }
     }
   }
   l.controls=l.controls.map(c=>({...c,value:chosen[c.key]}));
 }
}
const span=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const rgb=(c,f)=>`rgb(${c.map(v=>Math.min(255,Math.round(v*f))).join(' ')})`;
let uid=0;
function solid(lab,s,yaw,pitch,split){
 const [w,d,h]=lab.controls.map(k=>s[k.key]),A=yaw*Math.PI/180,B=pitch*Math.PI/180;
 const ca=Math.cos(A),sa=Math.sin(A),cb=Math.cos(B),sb=Math.sin(B);
 const night=document.documentElement.dataset.theme==='dark';
 const ink=night?'#eaf7fa':'#173951',paper=night?'#112d40':'#f5fafb',muted=night?'#abccda':'#46667b';
 const gap=split&&h>1?.72:0,H=h+(h-1)*gap;
 const scale=Math.min(415/(Math.abs(w*ca)+Math.abs(d*sa)),333/((Math.abs(w*sa)+Math.abs(d*ca))*sb+H*cb),105);
 const depth=(x,y,z)=>(x*sa+y*ca)*cb+z*sb;
 const p=(x,y,z)=>[258+((x-w/2)*ca-(y-d/2)*sa)*scale,311+((x-w/2)*sa*sb+(y-d/2)*ca*sb-(z-H/2)*cb)*scale].map(x=>+x.toFixed(2)).join(' ');
 const poly=(pts,c,st='none',sw=1)=>`<polygon points="${pts.join(' ')}" fill="${c}" stroke="${st}" stroke-width="${sw}" stroke-linejoin="round"/>`;
 const t=(x,y,value,size=20,c=ink,b=630)=>`<text x="${x}" y="${y}" font-size="${size}" font-family="sans-serif" fill="${c}" font-weight="${b}">${value}</text>`;
 const en=isEn(),surface=lab.mode==='surface',edge=lab.focus==='properties',count=lab.mode==='cubes';
 const colours=[[26,159,147],[62,124,204],[229,133,55],[116,101,189],[31,148,181]];
 const id='blk'+(++uid);
 let defs=colours.map((c,i)=>[.74,.92,1.18].map((f,j)=>`<linearGradient id="${id}${i}${j}" x2=".45" y2="1"><stop stop-color="${rgb(c,f*1.13)}"/><stop offset="1" stop-color="${rgb(c,f*.9)}"/></linearGradient>`).join('')).join('');
 let back=poly([p(0,0,-.14),p(w,0,-.14),p(w,d,-.14),p(0,d,-.14)],night?'#071b2a':'#d8e5eb');
 const list=[];
 for(let z=0;z<h;z++)for(let x=0;x<w;x++)for(let y=0;y<d;y++){
   const high=z*(1+gap),m=edge||surface?0:.019;
   const x0=x+m,x1=x+1-m,y0=y+m,y1=y+1-m,z0=high+m,z1=high+1-m;
   const X=sa>=0?x1:x0,Y=ca>=0?y1:y0;
   let body='';
   function face(pts,j){
     const colour=surface||edge?[1,0,2][j]:z%5;
     body+=poly(pts,`url(#${id}${colour}${j})`,night?'#173749':'#fbffff',edge?.45:1.05);
     if(scale>22)body+=`<path d="M${pts[0]}L${pts[1]}L${pts[2]}" fill="none" stroke="white" opacity=".3" stroke-width="1.7"/>`;
   }
   if((sa>1e-6&&x===w-1||sa< -1e-6&&x===0)&&cb>1e-6)face([p(X,y0,z0),p(X,y0,z1),p(X,y1,z1),p(X,y1,z0)],0);
   if((ca>1e-6&&y===d-1||ca< -1e-6&&y===0)&&cb>1e-6)face([p(x0,Y,z0),p(x0,Y,z1),p(x1,Y,z1),p(x1,Y,z0)],1);
   if((gap||z===h-1)&&sb>1e-6)face([p(x0,y1,z1),p(x0,y0,z1),p(x1,y0,z1),p(x1,y1,z1)],2);
   if(body)list.push([depth(x,y,high),body]);
 }
 const unit=edge||count?'':' cm',title=en?['Width','Depth','Height']:['가로','세로','높이'];
 const stat=(y,label,val)=>t(520,y,label,20,muted)+t(520,y+37,val,27);
 const result=surface?2*(w*d+d*h+h*w):edge?4*(w+d+h):w*d*h;
 const key=surface?(en?'Surface area':'겉넓이'):edge?(en?'Total edge length':'모서리 길이의 합'):count?(en?'Total cubes':'쌓기나무 수'):(en?'Volume':'부피');
 const readout=t(520,161,en?'Dimensions':'세 방향의 길이',20,muted)+span(3,i=>t(520,200+i*36,title[i],23)+t(664,200+i*36,[w,d,h][i]+unit,23))+
 stat(335,surface?(en?'Three face areas':'세 면의 넓이'):edge?(en?'Three edges':'세 모서리의 합'):(en?'Each layer':'한 층'),surface?`${w*d}   ${d*h}   ${w*h}`:edge?`${w+d+h}`:`${w} × ${d} = ${w*d}`)+stat(446,key,result+(surface?' cm²':edge?'':count?(en?'':'개'):' cm³'));
 return `<svg xmlns="http://www.w3.org/2000/svg" class="em-svg" viewBox="0 100 800 435" role="img" aria-label="${key} ${result}"><defs>${defs}</defs><rect y="100" width="800" height="435" fill="${paper}" rx="22"/>${back}${list.sort((a,b)=>a[0]-b[0]).map(x=>x[1]).join('')}<path d="M490 135V495" stroke="${muted}" opacity=".3"/>${readout}</svg>`;
}
function boxControls(lab,toolbar,stage,signal,draw){
 if(lab.unit!==8)return null;
 const en=isEn(),bar=document.createElement('div');
 let yaw=32,pitch=29,split=false,on=true,drag=null;
 bar.className='hs-actions';
 bar.style.cssText='margin-top:.5rem;display:flex;gap:6px;flex-wrap:wrap';
 toolbar.append(bar);
 const add=(k,label,fn)=>{
   const b=document.createElement('button');b.type='button';b.dataset.box=k;b.textContent=label;b.className='btn';
   b.addEventListener('click',()=>{fn();sync();draw()},{signal});bar.append(b);return b;
 };
 const original=add('original',en?'Diagram':'기존 그림',()=>on=!on);
 const view=(a,b)=>()=>{on=true;yaw=a;pitch=b;drag=null};
 add('3d',en?'3D':'입체',view(32,29));add('front',en?'Front':'앞',view(0,0));add('side',en?'Side':'옆',view(90,0));
 add('top',en?'Top':'위',view(0,90));
 const unfold=add('split',en?'Split layers':'층 펼치기',()=>{on=true;split=!split;if(split&&pitch>68){yaw=32;pitch=29}});
 function sync(){
   unfold.setAttribute('aria-pressed',String(split&&on));
   unfold.textContent=split?(en?'Join layers':'층 합치기'):(en?'Split layers':'층 펼치기');
   original.textContent=on?(en?'Diagram':'기존 그림'):(en?'View solid':'입체로 보기');
   stage.style.touchAction=on?'pan-y':'';
 }
 stage.addEventListener('pointerdown',e=>{
  if(!on||e.button!==0||!e.target.closest('svg'))return;
  drag=[e.clientX,e.clientY,yaw,pitch,e.pointerId];stage.setPointerCapture(e.pointerId);
 },{signal});
 stage.addEventListener('pointermove',e=>{
   if(!drag||drag[4]!==e.pointerId)return;
   yaw=drag[2]+(e.clientX-drag[0])*.65;pitch=Math.min(90,Math.max(0,drag[3]-(e.clientY-drag[1])*.42));draw();
 },{signal});
 const done=()=>drag=null;
 for(const ev of ['pointerup','pointercancel','lostpointercapture'])stage.addEventListener(ev,done,{signal});
 signal.addEventListener('abort',()=>{stage.style.touchAction='';bar.remove()},{once:true});
 sync();return s=>on?solid(lab,s,yaw,pitch,split):null;
}
export {startExplorations,boxControls};
