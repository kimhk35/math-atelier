/* Show the true hinge from the split faces and sample the path of a point
   normal to it. All three points use the same projection as the paper. */
window.drawAtelierFold=function(ctx,line,items,project,progress,free){
 const {a,b,c,side}=line;
 const dot=(p,r,color)=>{
  ctx.beginPath();ctx.arc(p.x,p.y,r,0,Math.PI*2);ctx.fillStyle=color;ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=2.5;ctx.stroke()
 };
 const stroke=(points,color,width,dash=[])=>{
  ctx.beginPath();ctx.moveTo(points[0].x,points[0].y);
  for(const p of points.slice(1))ctx.lineTo(p.x,p.y);
  ctx.strokeStyle=color;ctx.lineWidth=width;ctx.setLineDash(dash);ctx.stroke();ctx.setLineDash([])
 };
 const segments=[];
 let edge=0;
 ctx.save();ctx.lineCap='round';ctx.lineJoin='round';
 for(const f of items){
  const moving=f.lit!=null;
  if(moving){
   ctx.beginPath();f.ps.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.closePath();
   ctx.fillStyle=progress?'rgba(248,128,25,.12)':'rgba(253,161,37,.28)';ctx.fill();
   ctx.strokeStyle='rgba(191,93,10,.6)';ctx.lineWidth=2.4;ctx.stroke()
  }
  const points=[];
  for(const p of f.pts){
   const d=a*p.x+b*p.y-c;
   if(Math.abs(d)<1e-6&&Math.abs(p.z||0)<.02)points.push(-b*p.x+a*p.y);
   if(moving)edge=Math.max(edge,Math.hypot(d,p.z||0))
  }
  if(!moving&&points.length>=2)segments.push([Math.min(...points),Math.max(...points)])
 }
 const point=(s,t=0,z=0)=>project({x:a*(c+t*side)-b*s,y:b*(c+t*side)+a*s,z});
 if(free||!segments.length)stroke([point(-3),point(3)],'#a86919',2.5,[9,9]);
 if(segments.length){
  const joined=[];
  for(const pair of segments.sort((x,y)=>x[0]-y[0])){
   const tail=joined.at(-1);
   if(!tail||tail[1]<pair[0]-1e-6)joined.push(pair);
   else tail[1]=Math.max(tail[1],pair[1])
  }
  for(const [m,n] of joined){
   const p=point(m),q=point(n);
   stroke([p,q],'#fff6d3',8);stroke([p,q],'#aa510a',4.5,[13,8]);
   for(const end of [p,q])dot(end,6,'#c65f11')
  }
  if(!progress&&edge>.06){
   const [m,n]=joined.slice().sort((x,y)=>y[1]-y[0]-x[1]+x[0])[0];
   const s=m+(n-m)*.54;
   let r=Math.min(.34,edge*.52);
   // Do not put the sample point outside a narrow flap.
   const spans=items.filter(f=>f.lit!=null).flatMap(f=>{
    const out=[];
    for(let i=0;i<f.pts.length;i++){
     const p=f.pts[i],q=f.pts[(i+1)%f.pts.length],u=-b*p.x+a*p.y,v=-b*q.x+a*q.y;
     if((u<=s&&v>s)||(v<=s&&u>s)){
      const t=(s-u)/(v-u);
      out.push((a*(p.x+t*(q.x-p.x))+b*(p.y+t*(q.y-p.y))-c)*side)
     }
    }
    return out.length>=2&&Math.min(...out)<1e-5?[Math.max(...out)]:[]
   });
   r=Math.min(r,Math.max(0,...spans)*.8);
   const arc=Array.from({length:33},(_,i)=>point(s,r*Math.cos(i*Math.PI/32),r*Math.sin(i*Math.PI/32)));
   const tip=arc.at(-1),tail=arc.at(-4),start=arc[0],dir=Math.atan2(tip.y-tail.y,tip.x-tail.x);
   if(Math.hypot(start.x-tip.x,start.y-tip.y)>46){
    const head=[dir-.58,dir+.58].map(theta=>({x:tip.x-18*Math.cos(theta),y:tip.y-18*Math.sin(theta)}));
    for(const [color,width] of [['#fff',11],['#184ec6',6]]){
     stroke(arc,color,width);stroke([head[0],tip,head[1]],color,width)
    }
    dot(start,7,'#184ec6')
   }
  }
 }
 ctx.restore()
}
// Project the actual vertices onto the desk along an oblique light ray.
// Draw all shadows in one pass so that coincident layers keep the same tone.
window.paperLighting={
 ground(ctx,items,project){
   ctx.save();ctx.beginPath();
   let h=0;
   for(const face of items){
     face.pts.forEach(({x,y,z=0},i)=>{
       h=Math.max(h,z);
       const p=project({x:x+.34*z,y:y-.28*z,z:0});
       if(i)ctx.lineTo(p.x,p.y);else ctx.moveTo(p.x,p.y)
     });
     ctx.closePath()
   }
   ctx.fillStyle='rgba(16,42,62,.145)';ctx.shadowColor='rgba(23,52,74,.43)';
   ctx.shadowBlur=12+Math.min(28,h*18);ctx.shadowOffsetX=4;ctx.shadowOffsetY=9;
   ctx.fill();ctx.restore()
 },
 // Soft occlusion on the horizontal sheet close to the moving fold.
 bed(ctx,face,items,project){
   if(face.lit!=null||items.length>100)return;
   ctx.save();ctx.beginPath();
   let lifted=false;
   for(const panel of items){
     if(panel.lit==null||!panel.pts.some(p=>p.z>.009))continue;
     lifted=true;
     panel.pts.forEach(({x,y,z=0},i)=>{
       const p=project({x:x+.34*z,y:y-.28*z,z:0});
       i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y)
     });
     ctx.closePath()
   }
   if(lifted){
    ctx.shadowBlur=16;ctx.shadowColor='#3b242f66';ctx.fillStyle='#372b401f';ctx.fill()
   }
   ctx.restore()
 },
 shade(ctx,face,project){
   if(face.lit==null)return;
   const pts=face.pts;
   let top=0;
   for(let i=1;i<pts.length;i++)if(pts[i].z>pts[top].z)top=i;
   if(pts[top].z<.012)return;
   const a=face.ps[top],b=project({...pts[top],z:0});
   if(Math.hypot(a.x-b.x,a.y-b.y)<2)return;
   const shine=ctx.createLinearGradient(b.x,b.y,a.x,a.y);
   shine.addColorStop(0,'#392c4c44');shine.addColorStop(.12,'#4430360c');
   shine.addColorStop(.52,'#fff4cf12');shine.addColorStop(.94,'#fffde741');shine.addColorStop(1,'#ffffff7d');
   ctx.save();ctx.fillStyle=shine;ctx.fillRect(0,0,1000,645);ctx.restore()
 }
};
