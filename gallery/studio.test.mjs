// node gallery/studio.test.mjs
import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const src=await readFile(new URL('studio.js',import.meta.url));
const {cutAt,plot,activities,transfer}=await import('data:text/javascript;base64,'+src.toString('base64'));
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-8);
for(let n=3;n<=27;n++){
 const t=n/10,p=cutAt(t);
 assert.equal(p.length,n<=10||n>=20?3:6);
 assert.equal(new Set(p.map(String)).size,p.length);
 for(const point of p){
  close(point.reduce((a,b)=>a+b),t);
  assert.ok(point.every(x=>x>=0&&x<=1));
  assert.ok(point.filter(x=>x===0||x===1).length>=2);
 }
 const sides=p.map((v,i)=>Math.hypot(...v.map((x,j)=>x-p[(i+1)%p.length][j])));
 assert.equal(sides.every(x=>Math.abs(x-sides[0])<1e-8),p.length===3||n===15);
 if(n===15)close(sides[0],Math.SQRT1_2);
}
const answers=[1.5,'8/12',5,2,7,'150°',2,'1'];
for(const ko of [true,false]){
 const items=activities(ko);
 assert.deepEqual(items.map(x=>x.choices[x.right]),answers);
 assert.equal(new Set(items.map(x=>x.id)).size,8);
 let count=0;
 for(const a of items){
  assert.ok(transfer(a.id,ko).every(s=>s.length>10));
  assert.ok([a.reveal,a.start].every(n=>n>=a.min&&n<=a.max&&(n-a.min)%a.step===0));
  for(let n=a.min;n<=a.max;n+=a.step){
   const {svg,caption,desc}=plot(a.id,n,'test',ko,-.36,.47);
   assert.ok(caption&&desc&&svg.length>120);
   assert.doesNotMatch(svg+caption+desc,/NaN|Infinity|undefined/);
   count++;
  }
 }
 console.log(ko?'ko':'en',items.length,'investigations',count,'states');
}

