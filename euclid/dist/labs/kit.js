/* Tiny offline SVG helpers shared by the web experiments and the print edition. */
(() => {
  "use strict";
  globalThis.EUCLID_LABS ||= {};
  const escapes = {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"};
  const esc = value => String(value).replace(/[&<>"']/g, ch => escapes[ch]);
  function num(value,digits=2) {
    const clean = Math.abs(value) < 0.5 * 10 ** -digits ? 0 : value;
    return String(Number(clean.toFixed(digits)));
  }
  function attrs(input) {
    return Object.entries(input).filter(([,v])=>v!=null).map(([k,v])=>
      ' '+k+'="'+esc(typeof v==='number' ? num(v,4) : v)+'"'
    ).join('');
  }
  function shape(tag, properties, body) {
    return '<'+tag+attrs(properties)+(body==null?'/>' : '>'+body+'</'+tag+'>');
  }
  const svg=(title,body,viewBox='0 0 600 320')=>shape('svg',{
    xmlns:'http://www.w3.org/2000/svg',viewBox,role:'img','aria-label':title,
    'font-family':'sans-serif',fill:'#244a3b'
  },'<title>'+esc(title)+'</title>'+body);
  const line=(x1,y1,x2,y2,opts={})=>shape('line',{x1,y1,x2,y2,stroke:'#335f4c','stroke-width':2,...opts});
  const text=(x,y,label,opts={})=>shape('text',{x,y,'font-size':16,fill:'#244a3b',...opts},esc(label));
  const circle=(cx,cy,r,opts={})=>shape('circle',{cx,cy,r,fill:'none',stroke:'#335f4c','stroke-width':2,...opts});
  const rect=(x,y,width,height,opts={})=>shape('rect',{x,y,width,height,fill:'none',stroke:'#335f4c',...opts});
  const path=(d,opts={})=>shape('path',{d,stroke:'#335f4c','stroke-width':2,fill:'none',...opts});
  const polygon=(points,opts={})=>shape('polygon',{points:typeof points==='string'?points:points.map(p=>p.map(v=>num(v,4)).join(',')).join(' '),fill:'#d4e4cf',stroke:'#335f4c','stroke-width':2,...opts});
  globalThis.EuclidLabKit=Object.freeze({svg,line,text,circle,polygon,path,rect,num,esc});
})();
