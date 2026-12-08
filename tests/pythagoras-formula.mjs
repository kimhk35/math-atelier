import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

class El {
  constructor(tag) {
    this.tag = tag;
    this.className = '';
    this.children = [];
  }
  append(...n) {
    this.children.push(...n.map((x) => (typeof x === 'string' ? { text: x } : x)));
  }
  get textContent() {
    return this.children.map((c) => (c instanceof El ? c.textContent : c.text)).join('');
  }
}
globalThis.document = {
  createElement: (t) => new El(t),
  createTextNode: (text) => ({ text }),
};
const { formulaLines, formulaNode } = await import('../pythagoras/formula.js');

const root = path.dirname(fileURLToPath(new URL('../package.json', import.meta.url)));
const dataDir = path.join(root, 'pythagoras/data');
const entries = fs.readdirSync(dataDir).flatMap((f) => JSON.parse(fs.readFileSync(path.join(dataDir, f), 'utf8')));

assert.deepEqual(formulaLines('△HAC ≅ △GAB   △HBK ≅ △DBA   넓이 AK = 넓이 HG + 넓이 HD'), [
  '△HAC ≅ △GAB',
  '△HBK ≅ △DBA',
  '넓이 AK = 넓이 HG + 넓이 HD',
]);
assert.deepEqual(formulaLines('a²+b²=c²'), ['a²+b²=c²']);
assert.deepEqual(formulaLines('a²=h×BC\nb²=h×AC\n'), ['a²=h×BC', 'b²=h×AC']);
assert.deepEqual(formulaLines('CO ⟂ RA ∣ LM ⟂ RA'), ['CO ⟂ RA', 'LM ⟂ RA']);
// 전각 공백은 같은 줄 안의 간격(상영관의 짧은 값 묶음)
assert.deepEqual(formulaLines('AB = 5　AH = 4'), ['AB = 5　AH = 4']);
assert.deepEqual(formulaLines(''), []);

// 색: a² b² 와 빗변 글자의 제곱에 색 표시, 다른 글자는 그대로
const node = formulaNode('a²+b²=h²', 'h');
const line = node.children[0];
assert.equal(node.children.length, 1);
assert.equal(line.className, 'formula-line');
const inks = line.children.filter((c) => c instanceof El).map((c) => c.className + ':' + c.textContent);
assert.deepEqual(inks, ['a-ink:a²', 'b-ink:b²', 'c-ink:h²']);
assert.equal(node.textContent, 'a²+b²=h²');
// 빗변 글자가 c이면 h²는 칠하지 않는다
assert.deepEqual(
  formulaNode('h² = c²', 'c').children[0].children.filter((c) => c instanceof El).map((c) => c.textContent),
  ['c²'],
);
// 단어 속의 a²(예: ka²)는 칠하지 않는다
assert.equal(formulaNode('ka² = b²').children[0].children.filter((c) => c instanceof El).length, 1);

let long = 0;
for (const r of entries) {
  const lines = formulaLines(r.visual);
  assert(lines.length >= 1, r.group + r.number);
  assert.equal(lines.join('').replace(/\s/g, ''), r.visual.replace(/[\s∣　]/g, ''), r.group + r.number);
  long += lines.filter((l) => l.length > 40).length;
}
console.log('lines over 40 chars: ' + long);
console.log('Formula lines checked.');
