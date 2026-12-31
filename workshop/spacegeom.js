// Reuse the Euclid XIII.18 vertex sets. All distances use circumradius 1.
const dot=(p,q)=>p.reduce((s,t,i)=>s+t*q[i],0);
const minus=(p,q)=>p.map((t,i)=>t-q[i]);
const plus=(p,q)=>p.map((t,i)=>t+q[i]);
const times=(p,f)=>p.map(t=>t*f);
const norm=p=>Math.hypot(...p);
const unit=p=>times(p,1/(norm(p)||1));
const cross=([x,y,z],[u,v,w])=>[y*w-z*v,z*u-x*w,x*v-y*u];
const mean=pts=>times(pts.reduce(plus,[0,0,0]),1/Math.max(1,pts.length));
const TAU=2*Math.PI,radians=Math.PI/180;
function models(){
 /* INJECT_EUCLID_SOLIDS */
 return solids
}
let cache;
function solidsList(){return cache??=models()}
const axis=(p,a,r)=>plus(plus(times(p,Math.cos(r)),times(cross(a,p),Math.sin(r))),times(a,dot(a,p)*(1-Math.cos(r))));
const frame=z=>{
 const x=unit(cross(Math.abs(z[2])>.88?[0,1,0]:[0,0,1],z)),y=cross(z,x);
 return [x,y,z]
};
const into=(axes,p)=>axes.map(a=>dot(a,p));
function section(solid,n,h){
 const {vertices,edges}=solid;
 const coordinates=frame(n),point=times(n,h);
 const slice=[],eps=1e-8;
 function add(p){if(slice.every(v=>norm(minus(p,v))>eps))slice.push(p)}
 for(const {i,j} of edges){
  const A=vertices[i],B=vertices[j],a=dot(A,n)-h,b=dot(B,n)-h;
  if(Math.abs(a)<eps)add(A);
  if(Math.abs(b)<eps)add(B);
  if(a*b<0&&Math.abs(a)>eps&&Math.abs(b)>eps)add(plus(A,times(minus(B,A),a/(a-b))))
 }
 const center=mean(slice);
 const polar=p=>{const [x,y]=into(coordinates,minus(p,center));return Math.atan2(y,x)};
 slice.sort((p,q)=>polar(p)-polar(q));
 const flat=slice.map(p=>into(coordinates,minus(p,point)).slice(0,2));
 let twice=0,length=0;
 for(let i=0;i<flat.length;i++){
  const p=flat[i],q=flat[(i+1)%flat.length];
  twice+=p[0]*q[1]-p[1]*q[0];length+=norm(minus(q,p))
 }
 return {slice,flat,coordinates,center,area:Math.abs(twice)/2,length:flat.length===2?length/2:length}
}
// A tree of uncut edges is computed once per model. Transform a face in
// its parent's coordinate system before applying each ancestor's rotation.
function tree(solid,root=0,rank=0){
 const {vertices,faces,edges}=solid;
 const links=new Map([[root,[]]]),hinges=new Set();
 for(const [i,chain] of links){
  const choices=edges.filter(e=>e.faceIds.includes(i));
  const k=(rank+i)%choices.length;
  for(const e of choices.slice(k).concat(choices.slice(0,k))){
   const j=e.faceIds.find(j=>j!==i);
   if(links.has(j))continue;
   const point=vertices[e.i],a=unit(minus(vertices[e.j],point));
   const current=faces[j].normal,parent=faces[i].normal;
   const angle=Math.atan2(dot(a,cross(current,parent)),dot(current,parent));
   links.set(j,[{point,a,angle,edge:e},...chain]);hinges.add(e.i+'-'+e.j)
  }
 }
 const normal=faces[root].normal;
 const axes=frame(normal);
 return {links,hinges,normal,axes,root}
}
function fold(solid,net,open){
 return solid.faces.map(({indices,normal},id)=>{
   const links=net.links.get(id);
   let points=indices.map(i=>solid.vertices[i]);
   for(const {point,a,angle}of links){
    const rot=p=>axis(p,a,angle*open);
    points=points.map(p=>plus(rot(minus(p,point)),point));
    normal=rot(normal)
   }
   return {id,indices,points:points.map(p=>into(net.axes,p)),normal:into(net.axes,normal),level:links.length}
 })
}
// Separating axes for convex coplanar faces. Touching an edge is allowed.
function overlaps(a,b){
 for(const poly of [a,b])for(let i=0;i<poly.length;i++){
  const [x,y]=minus(poly[i],poly[(i+1)%poly.length]),dir=[-y,x,0];
  const p=a.map(q=>dot(dir,q)),s=b.map(q=>dot(dir,q));
  if(Math.max(...p)<=Math.min(...s)+1e-7||Math.max(...s)<=Math.min(...p)+1e-7)return false
 }
 return true
}
const nets=new WeakMap();
function netFor(solid){
 if(nets.has(solid))return nets.get(solid);
 let result;
 for(let i=0;i<solid.faces.length&&!result;i++){
  for(let rank=0;rank<solid.faces[i].indices.length;rank++){
   const trial=tree(solid,i,rank),flat=fold(solid,trial,1);
   if(flat.some((f,n)=>flat.slice(0,n).some(g=>overlaps(f.points,g.points))))continue;
   // Use the orientation that fills a landscape drawing while preserving
   // the common scale of the faces. Prefer a level baseline for the net.
   let best=Infinity;
   for(let k=0;k<180;k+=2){
    const points=flat.flatMap(f=>f.points.map(p=>axis(p,[0,0,1],k*radians)));
    const w=extent(points,0),h=extent(points,1),cost=Math.max(w/1.54,h);
    if(cost<best){best=cost;trial.spin=k*radians}
   }
   result=trial;break
  }
 }
 if(!result)throw Error('No nonoverlapping net for '+solid.name);
 nets.set(solid,result);return result
}
function extent(points,k){
 const list=points.map(p=>p[k]);return Math.max(...list)-Math.min(...list)
}
export {solidsList,section,netFor,fold,overlaps,dot,plus,minus,norm,unit,cross,mean,axis,frame,into,times,extent,radians,TAU};
// On an interval between successive vertex heights, each vertex of
// the slice is affine in height. Its signed area is quadratic there.
// Integrate that quadratic, including intervals that end on a whole face.
function volumeProfile(solid,n){
 const levels=solid.vertices.map(p=>dot(p,n)).sort((a,b)=>a-b)
   .filter((v,i,a)=>i===0||v-a[i-1]>1e-8);
 const values=levels.map(z=>section(solid,n,z).area);
 const lo=levels[0],hi=levels.at(-1),pieces=[];
 let total=0,peak=0;
 for(let j=1;j<levels.length;j++){
  const x=levels[j-1],y=levels[j],width=y-x;
  const start=total,c=values[j-1],end=values[j],mid=section(solid,n,(x+y)/2).area;
  const a=2*(c+end-2*mid),b=end-c-a;
  const value=t=>c+t*(b+t*a);
  const integral=t=>width*t*(c+t*(b/2+t*a/3));
  const vertex=a<0?Math.max(0,Math.min(1,-b/(2*a))):0;
  peak=Math.max(peak,c,end,value(vertex));
  pieces.push({x,y,width,start,value,integral,b});
  total+=integral(1)
 }
 const below=z=>{
   if(z<=lo)return 0;
   if(z>=hi)return total;
   const p=pieces.find(p=>z<=p.y);
   return p.start+p.integral((z-p.x)/p.width)
 };
 return {lo,hi,pieces,total,peak,below}
}
export {volumeProfile};
