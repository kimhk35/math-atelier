// Use the original front face for all measurements, pointer events and labels.
// Only discrete teaching blocks receive extra faces. Plots keep their true area.
const ns='http://www.w3.org/2000/svg';
let serial=0;
const marks=new WeakSet();
const mix=(a,b,pc)=>`color-mix(in srgb, ${a} ${pc}%, ${b})`;
const node=(name,props)=>{
 const el=document.createElementNS(ns,name);for(const k in props)el.setAttribute(k,props[k]);return el
};
function relief(svg){
 if(!svg?.viewBox?.baseVal?.width||svg.closest('.wk,.st-ink,.ma-solid,button')||!CSS.supports('color','color-mix(in srgb,red,blue)'))return;
 const elem=svg.querySelector('.em-svg-diagram');
 const course=svg.closest('.labw-stage,#experiment .display,#reader,#room,.cw-stage,.wf-stage,.hs-stage,.ap-stage')||svg.id==='graph';
 if(!elem&&!course)return;
 const target=elem||svg;
 const viz=svg.matches('.viz-chart');
 const shapes=target.querySelectorAll('circle[fill],rect[fill],polygon[fill],path[fill]');
 if((!shapes.length&&!viz)||shapes.length>650)return;
 let lib=svg.querySelector('defs[data-wc-relief]');
 const colors=new Map();
 function gradient(col,kind){
  const key=col+'_'+kind;
  if(colors.has(key))return colors.get(key);
  const bead=kind==='bead',pane=kind==='pane';
  if(!lib){
   lib=node('defs',{'data-wc-relief':''});svg.prepend(lib)
  }
  const id='at-light-'+(++serial)+'r';
  const g=bead?node('radialGradient',{id,cx:'.39',cy:'.33',fx:'.31',fy:'.21',r:'.69'}):
   node('linearGradient',{id,x1:'.14',y1:'0',x2:pane?'.56':'.23',y2:'1'});
  const bright=n=>mix(col,'white',n),dim=n=>mix(col,'#082343',n);
  const seq=bead?[[0,bright(26)],[.16,bright(66)],[.52,col],[.87,dim(58)],[1,dim(78)]]:
   pane?[[0,bright(59)],[.52,col],[1,dim(79)]]:
   [[0,bright(38)],[.055,bright(72)],[.31,bright(94)],[.9,dim(87)],[1,dim(64)]];
  for(const [offset,color]of seq)g.append(node('stop',{offset,'stop-color':color}));
  lib.append(g);
  const ref=`url(#${id})`;colors.set(key,ref);return ref
 }
 // Number and probability plots use theme tokens rather than SVG fills.
 // Restrict shading to the same classes that define the original colors.
 if(viz&&!lib){
  const styles=[
   ['.cell.live rect,.blk.c0,.bar-r.zero,.m-fill.p0,.g-win,.sq.s0','accent','tile'],
   ['.m-fill.p1,.sq.s1','alt','tile'],
   ['.cell.twin rect,.bar-r.up,.sq.s3','up','tile'],
   ['.blk.c1,.bar-r.down,.sq.s2','down','tile'],
   ['.node.even circle','down','bead'],
   ['.node.odd circle,.person.hit,.now','up','bead'],
   ['.pt.main,.person:not(.hit)','accent','bead'],
   ['.pt.alt','alt','bead']
  ];
  for(const [selector,color,kind] of styles){
   const list=svg.querySelectorAll(selector);
   if(!list.length||list.length>400)continue;
   const fill=gradient('var(--'+color+')',kind);
   for(const mark of list)if(mark.matches('circle,rect,polygon,path'))mark.style.fill=fill
  }
 }
 const blocks=elem&&shapes.length<=215;
 let n=0;
 for(const el of shapes){
  if(marks.has(el)||el.closest('defs,clipPath,marker,pattern,mask,.ec-ink,.wc-side'))continue;
  const c=el.getAttribute('fill');
  if(!c||!/^#[\da-f]{6}$|^var\(--(?:pl-[abcde]|viz-[\w-]+|blue|green|teal|accent|orange)\)$/i.test(c)||el.style.fill)continue;
  if(c[0]==='#'){
   const rgb=c.slice(1).match(/../g).map(x=>parseInt(x,16));
   if(Math.max(...rgb)-Math.min(...rgb)<28||Math.min(...rgb)>206||Math.max(...rgb)<103)continue
  }
  const attr=k=>+el.getAttribute(k)||0;
  const alpha=el.hasAttribute('fill-opacity')?+el.getAttribute('fill-opacity'):1;
  if(alpha===0)continue;
  const tag=el.localName,w=attr('width'),h=attr('height'),r=attr('r');
  if(tag==='circle'&&(r<3||r>140))continue;
  if(tag==='rect'&&(w<3||h<3||w>=svg.viewBox.baseVal.width*.94))continue;
  if(tag==='path'&&!/[Zz]/.test(el.getAttribute('d')||''))continue;
  if(tag==='polygon'&&el.points.length<3)continue;
  const kind=tag==='circle'&&r<=(elem?29:12)&&alpha>.5?'bead':tag==='rect'&&alpha>.65?'tile':'pane';
  if(colors.size>=45&&!colors.has(c+'_'+kind))continue;
  el.setAttribute('fill',gradient(c,kind));marks.add(el);
  if(kind==='bead'&&r>=5&&shapes.length<75)el.classList.add('wc-bead');
  if(!blocks||kind!=='tile'||w<14||h<14||w>90||h>90||attr('rx')>7||++n>80)continue;
  const x=attr('x'),y=attr('y'),d=Math.min(4.5,w*.12,h*.12),x2=x+w,y2=y+h;
  const edge=node('g',{class:'wc-side','pointer-events':'none','aria-hidden':true,transform:el.getAttribute('transform')||'',stroke:'none'});
  edge.append(node('path',{d:`M${x+1} ${y2-4}H${x2}v4l${d} ${d}H${x+1+d}l${-d} ${-d}Z`,fill:mix(c,'#081e32',56)}),
              node('path',{d:`M${x2-4} ${y+1}h4l${d} ${d}V${y2+d}l${-d} ${-d}h-4Z`,fill:mix(c,'#082343',72)}));
  el.before(edge)
 }
}
export {relief};
