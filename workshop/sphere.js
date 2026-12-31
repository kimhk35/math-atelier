// Orthographic ray intersections with a sphere and the two half-spaces of the cut.
// Render the pieces independently so the circular faces remain true at any viewing angle.
const tau=2*Math.PI;
const clamp=x=>Math.max(0,Math.min(1,x));
// A rotating sphere needs fresh lighting. A moving cutting plane can reuse it.
// Each visible canvas owns at most two buffers for drag and resting resolution.
const materials=new WeakMap();
function shade(ctx,scale,r,k,pitch,yaw,gap){
 const s=Math.round(r*scale),slot=scale<1.5?0:1;
 const cache=materials.get(ctx.canvas)||[];
 if(!cache[slot]||cache[slot].s!==s){
  const a=document.createElement('canvas');
  a.width=a.height=2*s+2;
  const g=a.getContext('2d'),pixels=g.createImageData(a.width,a.height);
  cache[slot]={a,g,pixels,s,skin:new Uint8ClampedArray(pixels.data.length)};
  materials.set(ctx.canvas,cache)
 }
 const buf=cache[slot],{a,g,pixels,skin}=buf,u=pixels.data;
 const reuse=buf.pitch===pitch&&buf.yaw===yaw;
 buf.pitch=pitch;buf.yaw=yaw;
 const sn=Math.sin(pitch),cs=Math.cos(pitch),cy=Math.cos(yaw),sy=Math.sin(yaw);
 const radius=Math.sqrt(1-k*k);
 const mix=(a,b,t)=>a+(b-a)*t;
 for(const north of (sn>=0?[false,true]:[true,false])){
  if(north?k===1:k===-1)continue;
  u.fill(0);
  for(let j=0;j<a.height;j++){
   const y=(j-s-.5)/s;
   const lim=1-y*y;if(lim<0)continue;
   const range=s*Math.sqrt(lim);
   for(let i=Math.ceil(s+.5-range),m=(j*a.width+i)*4;i<=s+.5+range;i++,m+=4){
    const x=(i-s-.5)/s,z=Math.sqrt(Math.max(0,lim-x*x)),h=-cs*y+sn*z;
    let R,G,B;
    if(north?h>=k:h<=k){
      if(reuse){
       R=skin[m];G=skin[m+1];B=skin[m+2]
      }else{
      const spot=Math.max(0,-.33*x-.74*y+.59*z);
      const edge=1-z,shine=spot**24,side=Math.max(0,.86*x-.47*y+.21*z)**14;
      const val=clamp(.19+.28*z-.35*x-.36*y);
      R=15+44*val+80*shine+32*side;
      G=32+69*val+84*val**3+55*shine+99*side;
      B=118+141*val+23*shine+70*side;
      const f=clamp((x*.47+y*.85-.05)*2.7);
      const glint=clamp(1.24*edge**2.7+Math.max(0,-y*.63-x*.82+z*.19)**10*.34);
      R=mix(R,19,f*.66);G=mix(G,165,f*edge);B=mix(B,251,f);
      const A=sn*y+cs*z,X=x*cy+A*sy,Y=-x*sy+A*cy;
      const phi=Math.atan2(X,Y),lat=Math.asin(Math.max(-1,Math.min(1,h)));
      const long=Math.abs(Math.sin(12*phi))*Math.sqrt(Math.max(.0001,1-h*h))/12;
      const mer=Math.abs(Math.sin(10*lat))*.1;
      const width=(.28+.28*edge)/r;
      const wire=clamp(.5+(width-Math.min(long,mer))*s*.85);
      const spec=.42*Math.max(0,.77*z-.42*x-.49*y)**110;
      const t=clamp(glint+wire*.46+spec);
      skin[m]=R=mix(R,239,t);skin[m+1]=G=mix(G,254,t);skin[m+2]=B=mix(B,255,t);
      }
      if(Math.abs(h-k)<.006){R=mix(R,239,.38);G=mix(G,254,.38);B=mix(B,255,.38)}
    }else{
      if(Math.abs(sn)<1e-5||Math.abs(k+cs*y)>Math.abs(sn)*z)continue;
      const d=(y+cs*k)/sn,dist=Math.hypot(x,d);
      const w=clamp(.53-.52*x+.36*d),e=(radius-dist)*s;
      const radial=Math.abs(Math.sin(5*Math.PI*dist));
      const sheen=.28*Math.max(0,1-2.9*Math.abs(x+.45*d+.17));
      R=250;G=109+103*w;B=24+63*w;
      const t=clamp((e<2?1:e<4?.5:radial<.055?.19:0)+sheen);
      R=mix(R,255,t);G=mix(G,245,t);B=mix(B,189,t)
    }
    u[m]=R;u[m+1]=G;u[m+2]=B;u[m+3]=255
   }
  }
  g.putImageData(pixels,0,0);
  // Fade the near cap on approach to the normal so the cut is visible face-on.
  const near=north===(sn>=0);
  if(near&&gap)ctx.globalAlpha=clamp((.98-Math.abs(sn))/.34);
  ctx.drawImage(a,-r-1/scale,(north?-1:1)*gap*cs-r-1/scale,2*r+2/scale,2*r+2/scale);ctx.globalAlpha=1
 }
}
function sphere(canvas,model,fast,ko){
 const {v,pitch,yaw,open,roll}=model;
 const scale=fast?1.2:Math.min(3,Math.max(1.8,canvas.clientWidth/660*(window.devicePixelRatio||1)*1.28));
 canvas.width=660*scale;canvas.height=380*scale;
 const c=canvas.getContext('2d');c.scale(scale,scale);
 const k=v/5,r=140,rad=r*Math.sqrt(1-k*k),s=Math.sin(pitch),b=Math.cos(pitch);
 const gap=open?Math.min(35,rad*.56):0,cx=296,cy=188;
 const ink='#1b3359',soft='#506382',blue='#184cc5';
 function ellipse(x,y,w,h,col,fill=false,line=1){
  c.beginPath();c.ellipse(x,y,w,h,0,0,tau);c.lineWidth=line;
  if(fill){c.fillStyle=col;c.fill()}else{c.strokeStyle=col;c.stroke()}
 }
 function line(points,color,width=1,dash=[]){
  c.strokeStyle=color;c.lineWidth=width;c.setLineDash(dash);
  c.beginPath();for(const p of points)c.lineTo(...p);c.stroke();c.setLineDash([])
 }
 function text(x,y,str,size,col,weight=650){c.fillStyle=col;c.font=weight+' '+size+'px system-ui, sans-serif';c.fillText(str,x,y)}
 function shadow(x,y,w,h,a){
  c.save();c.translate(x,y);c.scale(1,h/w);
  const grad=c.createRadialGradient(0,0,0,0,0,w);
  grad.addColorStop(0,'rgba(21,65,161,'+a+')');grad.addColorStop(1,'rgba(42,68,155,0)');ellipse(0,0,w,w,grad,true);c.restore()
 }
 shadow(292,351,211,23,.16);shadow(291,351,117,13,.18);
 c.save();c.translate(cx,cy);c.rotate(roll);
 const world=(x,y)=>[cx+x*Math.cos(roll)-y*Math.sin(roll),cy+x*Math.sin(roll)+y*Math.cos(roll)];
 const orbit=204-31*Math.abs(s)**4;
 c.setLineDash([4,5]);ellipse(0,0,orbit,orbit*Math.abs(s),'#6790d66a');c.setLineDash([]);
 line([[0,-183],[0,183]],'#6e91d898',1.35,[3,4]);
 for(const x of [-rad,rad])line([[x,-k*r*b-gap*b],[x,-k*r*b+gap*b]],'#457cc7',1.1,[3,4]);
 for(let i=0;i<100;i++){
  const ang=tau*i/100,m=i%5===0?8:3.4;
  line([[orbit*Math.cos(ang),orbit*s*Math.sin(ang)],[(orbit+m)*Math.cos(ang),(orbit+m)*s*Math.sin(ang)]],'#6892d69c',1);
 }
 shade(c,scale,r,k,pitch,yaw,gap);
 const y=-k*r*b+(s>=0?1:-1)*gap*b;
 const ang=yaw-.46,px=rad*Math.cos(ang),py=rad*s*Math.sin(ang);
 if(Math.abs(k)<1){
   if(!gap||Math.abs(s)<.15){
    ellipse(0,y,rad,rad*Math.abs(s),'#ffaf46',true);c.globalAlpha=.82;
    ellipse(0,y,rad,rad*Math.abs(s),'#ffdf84',false,3);c.globalAlpha=1;
   }
   line([[0,y],[px,y+py]],'#743e19',2);
   ellipse(0,y,4,4,'#fff',true);ellipse(px,y+py,5.5,5.5,'#fff',true);ellipse(px,y+py,3.3,3.3,'#894213',true)
 }else{ellipse(0,y,5,5,'#ff812e',true);ellipse(0,y,5,5,'#fff',false,1)}
 c.restore();
 const end=world(rad,y);
 line([end,[476,Math.max(42,Math.min(end[1],147))],[499,Math.max(42,Math.min(end[1],147))]],blue,1.15,[3,4]);
 const h=111;
 ellipse(557,h,56,56,blue,false,1.15);
 c.save();c.globalAlpha=.16;ellipse(557,h,56,56,'#478ffc',true);c.restore();
 const R=rad*56/r;ellipse(557,h,Math.max(2,R),Math.max(2,R),'#ffb647',true);ellipse(557,h,Math.max(2,R),Math.max(2,R),'#b75b11');
 line([[557,h],[557+R,h]],'#66350e',1.6);ellipse(557,h,3,3,'#fff',true);
 text(503,33,ko?'단면의 넓이 비':'Area ratio',17,soft);
 c.textAlign='center';text(557,199,Number(((1-k*k)*100).toFixed(2))+'%',26,blue,800);c.textAlign='left';
 text(495,251,'R = 5',19,soft);text(495,282,'r '+(Number.isInteger(Math.sqrt(25-v*v))?'= ':'≈ ')+Number(Math.sqrt(25-v*v).toFixed(3)),22,ink,750);
 const area=Number((25-v*v).toFixed(2));
 text(495,316,'A = '+(area?area+'π':'0'),21,blue,750);
 if(model.live){
  // The left-hand ruler always stays upright even as the pupil rotates the body.
  const x=60,Y=190-27*v;
  c.save();c.textAlign='center';
  line([[x,55],[x,325]],'#aac2ed',5);
  line([[x,190],[x,Y]],'#295cf1',5);
  for(let i=-5;i<=5;i++){
   const y=190-i*27;
   line([[x-8,y],[x+8,y]],i===0?blue:'#90a9d0',i===0?2:1.3);
   if(i===0||Math.abs(i)===5)text(x-30,y+6,i===5?'+5':String(i),18,ink,680)
  }
  c.fillStyle='#174be3';c.shadowColor='#16419a59';c.shadowBlur=9*scale;c.shadowOffsetY=2*scale;
  c.beginPath();c.roundRect(x-21,Y-13,42,26,12);c.fill();c.shadowBlur=0;c.shadowOffsetY=0;
  for(const dy of [-3,3])line([[x-10,Y+dy],[x+10,Y+dy]],'#fff',2.5);
  text(61,28,'d = '+v,21,blue,780);c.restore();
 }else{
  const start=world(-rad,y);
  line([start,[101,276],[36,276]],blue,1.1);ellipse(...start,4,4,'#fff',true);ellipse(...start,4,4,blue);
  text(32,265,'d = '+v,20,blue);
 }
}
export {sphere};
