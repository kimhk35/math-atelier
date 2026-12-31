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
