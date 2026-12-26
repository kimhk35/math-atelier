/* Use the original mesh geometry, clipping planes, camera and orbit controls
   when WebGL2 is unavailable. Only the final drawing pass changes. */
export function solidRenderer(WebGLRenderer,Vector3) {
 const canvas=document.createElement('canvas');
 canvas.className='ma-solid';
 const options={antialias:true,alpha:true,preserveDrawingBuffer:true};
 let gl;
 try{gl=canvas.getContext('webgl2',options)}catch{}
 if(gl){
  try{return new WebGLRenderer({...options,canvas,context:gl})}catch{}
 }
 const surface=document.createElement('canvas');
 surface.className='ma-solid ma-projection';
 const ctx=surface.getContext('2d');
 let scale=1,width=0,height=0,last=null;
 const asPixel=(v,camera)=>{
  const p=v.clone().project(camera);
  return [(1+p.x)*width/2,(1-p.y)*height/2,p.z];
 };
 function clip(face,planes){
  for (const plane of planes||[]){
   const out=[];
   for(let i=0;i<face.length;i++){
    const a=face[i],b=face[(i+1)%face.length];
    const da=plane.distanceToPoint(a),db=plane.distanceToPoint(b);
    if(da>=0)out.push(a);
    if((da<0)!==(db<0))out.push(a.clone().lerp(b,da/(da-db)));
   }
   face=out;
  }
  return face;
 }
 function render(scene,camera){
  if(!width||!height)return;
  camera.updateMatrixWorld();scene.updateMatrixWorld();
  const objects=[];
  scene.traverseVisible(o=>{
   if(o.geometry?.attributes.position && o.material?.visible)objects.push(o);
  });
  const key=camera.matrixWorld.elements.join()+camera.projectionMatrix.elements.join()+objects.map(o=>[o.id,o.geometry.id,o.geometry.attributes.position.version,o.matrixWorld.elements.join()].join(':')).join('|');
  if(key===last)return;
  last=key;
  ctx.setTransform(scale,0,0,scale,0,0);
  ctx.clearRect(0,0,width,height);
  const queue=[];
  for(const obj of objects){
   const mesh=obj.geometry,mat=obj.material,pos=mesh.attributes.position;
   const points=Array.from({length:pos.count},(_,i)=>new Vector3().fromBufferAttribute(pos,i).applyMatrix4(obj.matrixWorld));
   const len=mesh.index?mesh.index.count:points.length;
   const at=i=>points[mesh.index?mesh.index.getX(i):i];
   function emit(face,style,line=false,image=null){
    const screen=face.map(v=>asPixel(v,camera));
    if(screen.some(p=>Math.abs(p[2])>1||!Number.isFinite(p[0]+p[1])))return;
    const depth=screen.reduce((s,v)=>s+v[2],0)/screen.length;
    queue.push({screen,depth,style,line,image,alpha:mat.opacity});
   }
   if(mat.map?.image){
    emit(points,null,false,mat.map.image);
   }else if(obj.isLine){
    for(let i=1;i<len;i+=obj.isLineSegments?2:1)emit([at(i-1),at(i)],mat.color.getStyle(),true);
    if(obj.isLineLoop&&len>2)emit([at(len-1),at(0)],mat.color.getStyle(),true);
   }else if(obj.isMesh){
    const light=new Vector3(.46,.78,.43);
    for(let i=0;i+2<len;i+=3){
     const a=at(i),b=at(i+1),c=at(i+2);
     const face=clip([a,b,c],mat.clippingPlanes);
     if(face.length<3)continue;
     const normal=b.clone().sub(a).cross(c.clone().sub(a)).normalize();
     const tone=.68+.48*normal.dot(light);
     emit(face,mat.color.clone().multiplyScalar(tone).getStyle());
    }
   }
  }
  queue.sort((a,b)=>b.depth-a.depth);
  ctx.lineJoin='round';
  for(const {screen,style,line,image,alpha} of queue){
   ctx.globalAlpha=alpha;
   if(image){
    const x=screen.map(v=>v[0]),y=screen.map(v=>v[1]);
    const size=Math.max(Math.max(...x)-Math.min(...x),Math.max(...y)-Math.min(...y));
    ctx.drawImage(image,(Math.max(...x)+Math.min(...x)-size)/2,(Math.max(...y)+Math.min(...y)-size)/2,size,size);
    continue;
   }
   ctx.beginPath();ctx.moveTo(screen[0][0],screen[0][1]);
   for(let j=1;j<screen.length;j++)ctx.lineTo(screen[j][0],screen[j][1]);
   ctx.strokeStyle=style;ctx.lineWidth=line?1.3:.65;
   if(!line){ctx.closePath();ctx.fillStyle=style;ctx.fill()}
   ctx.stroke();
  }
  ctx.globalAlpha=1;
 }
 return {domElement:surface,setPixelRatio(r){scale=r},
  setSize(w,h){width=w;height=h;surface.width=w*scale;surface.height=h*scale;last=null},
  render,dispose(){last=null;surface.width=surface.height=0},forceContextLoss(){}};
}
