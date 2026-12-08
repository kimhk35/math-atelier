// 탐구실험실 50+50 주제·찾아보기·빌드 결과 시험. 실행: node tests/inquiry-topics.mjs (빌드 후)
import assert from 'node:assert/strict';
import {readFileSync, existsSync} from 'node:fs';

const {topics: conj} = await import('../inquiry-rooms/conjecture-topics.mjs');
const {topics: para} = await import('../inquiry-rooms/paradox-topics.mjs');
const {search, chosung} = await import('../inquiry-rooms/catalog.mjs');

// 주제 목록: 각 50개, id 중복 없음, 필수 칸
for (const [name, list] of [['난제', conj], ['역설', para]]) {
  assert.equal(list.length, 50, name + ' 주제 수');
  const ids = list.map(t => t.id);
  assert.equal(new Set(ids).size, ids.length, name + ' id 중복');
  for (const t of list) {
    for (const key of ['id', 'name', 'group', 'engine']) assert.ok(t[key], name + ' ' + t.id + ' ' + key);
    assert.match(t.id, /^[a-z0-9-]+$/, 'id 모양 ' + t.id);
  }
}
for (const t of conj) assert.ok(['U', 'S', 'X', 'V'].includes(t.status), '상태 ' + t.id);
// 옛 주소 8개 유지
for (const id of ['collatz', 'goldbach', 'twins', 'perfect']) assert.ok(conj.some(t => t.id === id), id);
for (const id of ['monty', 'birthday', 'simpson', 'zeno']) assert.ok(para.some(t => t.id === id), id);

// 검색: 이름 일부, 초성
assert.equal(chosung('콜라츠'), 'ㅋㄹㅊ');
assert.ok(search(conj, 'ㅋㄹㅊ').some(t => t.id === 'collatz'));
assert.ok(search(conj, '골드').some(t => t.id === 'goldbach'));
assert.equal(search(conj, '').length, 50);
assert.equal(search(conj, '없는주제이름').length, 0);

// 빌드 결과 (public/ 가 있을 때)
if (existsSync('public/index.html')) {
  const index = readFileSync('public/index.html', 'utf8');
  // 원론(integrate-euclid)이 뒤에서 판 이름을 다시 붙이므로 둘 중 하나면 된다
  assert.ok(/atelier\.js\?v=\d{8}-(inquiry-v2|euclid|rooms|origami|labs-en|labs-en2)"/.test(index), '새 판 문자열');
  assert.ok(/const VERSION = "\d{8}-(inquiry-v2|euclid|rooms|origami|labs-en|labs-en2)";/.test(readFileSync('public/sw.js', 'utf8')), 'sw 판');
  assert.ok(existsSync('public/pythagoras/stage.js'), '피타고라스 극장 유지');
  for (const slug of ['conjecture-lab', 'paradox-lab']) assert.ok(existsSync('public/' + slug + '/index.html'), slug);
  assert.ok(existsSync('public/inquiry-rooms/conjecture-topics.mjs'), '주제 파일 복사');
} else console.log('(public/ 없음: 빌드 결과 시험 건너뜀)');

console.log('inquiry topics: all passed');
