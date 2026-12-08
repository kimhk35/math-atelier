import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import pages from '../scripts/inquiry-pages.cjs';
import {intervalCounts, properDivisors, orbit, partitions, twins, sameBirthday, matchesMyBirthday, groups} from '../inquiry-rooms/model.mjs';

for (let n=1; n<=9999; n++) {
  const ds=properDivisors(n);
  assert.equal(new Set(ds).size,ds.length);
  assert.ok(ds.every(d=>d<n && n%d===0));
}
const sum=n=>properDivisors(n).reduce((a,b)=>a+b,0);
assert.deepEqual(intervalCounts(1,9999,1,sum).filter(r=>r.value===r.n).map(r=>r.n),[6,28,496,8128]);
assert.equal(sum(945),975);
assert.deepEqual(intervalCounts(26,28,2,n=>partitions(n).length).map(r=>r.value),[3,2]);
assert.equal(orbit(27).length-1,111);
assert.equal(twins(100).length,8);
assert.equal(Math.round(1000*matchesMyBirthday(23)),59);
assert.equal(Math.round(1000*sameBirthday(23)),507);
const [easy,hard]=groups(20);
assert.equal(easy[0]+hard[0],126);
assert.equal(easy[2]+hard[2],154);

for(const [path,last] of [['conjecture-lab','perfect'],['paradox-lab','zeno']]){
  const built='public/'+path+'/index.html';
  const html=existsSync(built) ? readFileSync(built,'utf8') : pages.renderRoom(pages.rooms.find(room=>room.slug===path),room=>room.slug+'.html');
  assert.ok(html.includes('href="#'+last+'"'));
  assert.ok(html.includes('id="notebook"'));
}


const {challenges,firstWitness}=await import('../inquiry-rooms/challenges.mjs');
const {seededRandom,repeatedSample}=await import('../inquiry-rooms/repeat.mjs');
for (const [key,expected] of Object.entries({collatz:3,goldbach:10,twins:29,perfect:945})) {
  const rule=challenges[key];
  assert.equal(firstWitness(rule,expected-1).n,null);
  assert.equal(firstWitness(rule,rule.boundary).n,expected);
}
const trial=random=>random()<0.5;
assert.deepEqual(repeatedSample(1000,2026,trial),repeatedSample(1000,2026,trial));
assert.notDeepEqual(repeatedSample(1000,1,trial),repeatedSample(1000,2,trial));
const rng=seededRandom(0);
for(let i=0;i<1000;i++) assert.ok(rng()<1);

console.log('All inquiry room calculations and entry points passed.');
