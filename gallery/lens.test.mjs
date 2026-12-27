// Run after node build.cjs with node gallery/lens.test.mjs
import assert from 'node:assert/strict';
import {activities,plot,transfer} from '../public/gallery/studio.js';
import {questions} from '../public/gallery/questions.js';
import {describeCut,sections} from '../public/gallery/sections.js';
import {defaults,render,reconcileParams,is3D} from '../public/lab-chunks/hs-core.js';
import {LOAD} from '../public/lab-chunks/hs-meta.js';
const labs=new Map();
for(const load of Object.values(LOAD))for(const lab of (await load()).default)labs.set(lab.id,lab);
const valid=s=>assert.doesNotMatch(s,/NaN|Infinity|undefined/);
let total=0;
for(const ko of [true,false]){
 const ideas=activities(ko);
 assert.equal(ideas.length,12);
 assert.equal(new Set(ideas.map(a=>a.id)).size,12);
 assert.deepEqual(ideas.map(a=>a.choices[a.right]),[4,3,3,'0',1.5,'8/12',5,2,7,'150°',2,'1']);
 for(const a of ideas){
  assert.ok(transfer(a.id,ko).every(v=>v.length>=10));
  assert.ok(a.reveal>=a.min&&a.reveal<=a.max&&(a.reveal-a.min)%a.step===0);
  for(let v=a.min;v<=a.max;v+=a.step){
   const p=plot(a.id,v,'stage',ko,-.36,.47);
   assert.ok(p.svg&&p.desc&&p.caption);
   valid(p.svg+p.desc+p.caption);total++;
  }
 }
}
console.log(total,'home settings');
for(const [phi,h,kind] of [[0,1,'circle'],[35,-1,'ellipse'],[60,1,'parabola'],[75,.6,'hyperbola'],[35,0,'point'],[60,0,'line'],[75,0,'pair'],[90,1,'pair']]){
 assert.equal(describeCut(30,phi,h).kind,kind);
}
let points=0;
for(const a of [20,30,32,43,45])for(const phi of [0,30,89-a,90-a,91-a,85,90])for(const h of [-1.6,-.05,0,.05,.6,1.6]){
 const c=describeCut(a,phi,h),parts=sections(c,5,2.5);
 assert.equal(parts.length===0,c.kind==='point');
 for(const part of parts)for(const [x,v] of part){
  const y=v*c.cos,z=c.h-v*c.sin;
  assert.ok(Math.abs(z)<=2.5+1e-7);
  assert.ok(Math.abs(x*x+y*y-(c.k*z)**2)<1e-7);points++;
 }
}
console.log(points,'points on cone and plane');
const charge=labs.get('geo-bisector-plane');let count=0;
for(let bx=-1;bx<5;bx++)for(let by=-1;by<5;by++)for(let bz=0;bz<5;bz++)if(bx||by||bz)
 for(const u of [-2,-1,.25,.8,1.5,2])for(const v of [-2,-1.5,-.6,0,1.5,2]){
  const [[,a],[,b]]=charge.metrics({bx,by,bz,u,v});
  assert.equal(a,b);
  assert.ok(Math.abs(Math.sqrt((bx**2+by**2+bz**2)/4+u*u+v*v)-Number(a))<.000501);
  count++;
 }
console.log(count,'3D equidistance checks');
const solid=labs.get('m1-polyhedra');
for(const [kind] of solid.params[0].options)for(const n of [3,5,7,10]){
 const state={...defaults(solid),kind,n},geometry=render(solid,state);
 assert.equal(geometry.items.filter(i=>i.s.startsWith('<polygon')).length,Number(solid.metrics(state)[2][1]));
}
assert.equal(Object.keys(questions).length,40);
for(const lab of labs.values())if(is3D(lab,defaults(lab)))assert.ok(questions[lab.id]);
for(const [id,task] of Object.entries(questions)){
 const lab=labs.get(id);
 assert.ok(lab);assert.equal(task.length,6);assert.ok(task.slice(2).every(v=>v.length>=15));
 for(const preset of task.slice(0,2)){
  const state={...defaults(lab),...preset};
  reconcileParams(lab,state);lab.derive?.(state);
  for(const key in preset){
   assert.ok(lab.params.some(p=>p.key===key));assert.equal(preset[key],state[key]);
  }
  valid(render(lab,state).svg());valid(JSON.stringify(lab.metrics(state)));
 }
}
console.log('40 lesson pairs rendered');

