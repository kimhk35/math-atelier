import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ROLE_COLORS, contrast } from '../pythagoras/palette.js';
import { recordRoles, rolesFor } from '../pythagoras/roles.js';
import { geometry, euclid, squares } from '../pythagoras/diagram.js';

const root = path.dirname(fileURLToPath(new URL('../package.json', import.meta.url)));
const dataDir = path.join(root, 'pythagoras/data');
const entries = fs.readdirSync(dataDir).flatMap((f) => JSON.parse(fs.readFileSync(path.join(dataDir, f), 'utf8')));
const byId = new Map(entries.map((r) => [r.group + r.number, r]));

class Node {
  constructor(name) {
    this.name = name;
    this.attrs = {};
    this.nodes = [];
    this.textContent = '';
  }
  setAttribute(k, v) {
    assert(!/NaN|Infinity|undefined/.test(String(v)), this.name + ' ' + k + ' ' + v);
    this.attrs[k] = String(v);
  }
  append(...n) {
    this.nodes.push(...n);
  }
}
globalThis.document = { createElementNS: (_ns, tag) => new Node(tag) };
const walk = (n, out = []) => {
  out.push(n);
  for (const c of n.nodes || []) if (typeof c === 'object') walk(c, out);
  return out;
};
const texts = (svg) => walk(svg).filter((n) => n.name === 'text').map((n) => n.textContent);

// 색 약속: 첫 화면 기준색
assert.equal(ROLE_COLORS.dark.a.fill, '#b17c43');
assert.equal(ROLE_COLORS.dark.b.fill, '#439f8e');
assert.equal(ROLE_COLORS.dark.c.fill, '#6285b3');
// 대비: 선은 배경 대비 3 이상
for (const k of ['a', 'b', 'c']) {
  assert(contrast(ROLE_COLORS.dark[k].edge, '#12343b') >= 3, 'dark ' + k);
  assert(contrast(ROLE_COLORS.light[k].edge, '#f8faf7') >= 3, 'light ' + k);
  assert(contrast(ROLE_COLORS.light[k].edge, '#ffffff') >= 3, 'light/white ' + k);
}
assert(Math.abs(contrast('#000000', '#ffffff') - 21) < 1e-9);

// 유클리드 그림: 세 정사각형이 역할 색, a·b·c 글자가 하나씩
const g33 = byId.get('G33');
const svg = geometry(g33.drawing, g33.title, { roles: recordRoles(g33) });
const polys = walk(svg).filter((n) => n.name === 'polygon');
for (const k of ['a', 'b', 'c'])
  assert.equal(polys.filter((p) => p.attrs.fill === ROLE_COLORS.dark[k].fill).length, 1, 'G33 square ' + k);
// 정사각형이 있으면 첫 화면처럼 가운데에 a² b² c², 변 글자는 따로 쓰지 않는다
for (const k of ['a²', 'b²', 'c²']) assert.equal(texts(svg).filter((t) => t === k).length, 1, 'G33 label ' + k);
for (const k of ['a', 'b', 'c']) assert.equal(texts(svg).filter((t) => t === k).length, 0, 'G33 side ' + k);
assert(!texts(svg).some((t) => t.includes('이 증명에서는')));
// 그림 높이는 그대로(안내 줄이 없으면 늘리지 않는다)
assert.equal(svg.attrs.viewBox, '0 0 455 265');

// 르장드르: 정사각형이 없어 변 옆에 a, b, 원전 글자 h. 그림 아래 안내 줄
const a1 = byId.get('A1');
const svgA1 = geometry(a1.drawing, a1.title, { roles: recordRoles(a1) });
for (const k of ['a', 'b', 'h']) assert.equal(texts(svgA1).filter((t) => t === k).length, 1, 'A1 side ' + k);
assert(texts(svgA1).some((t) => t === '빗변 = c (이 증명에서는 h)'));
assert.equal(svgA1.attrs.viewBox, '0 0 455 285');

// 모형 그림(유클리드 움직이는 모형)도 같은 이름으로 역할을 찾는다
const model = euclid(0.62);
const modelRoles = rolesFor(g33, model);
assert.equal(modelRoles[0].right, 'H');

// 작은 그림(mini)은 정사각형 색만, 글자는 없다
const mini = geometry(g33.drawing, '', { mini: true, dark: false, roles: recordRoles(g33) });
assert.equal(walk(mini).filter((n) => n.name === 'polygon' && n.attrs.fill === ROLE_COLORS.light.c.fill).length, 1);
assert.equal(texts(mini).length, 0);
// 정사각형이 없는 대수 증명의 작은 그림도 세 변이 역할 색
const miniA1 = geometry(a1.drawing, '', { mini: true, dark: false, roles: recordRoles(a1) });
for (const k of ['a', 'b', 'c'])
  assert(walk(miniA1).some((n) => n.name === 'line' && n.attrs.stroke === ROLE_COLORS.light[k].edge), 'mini side ' + k);

// 371개 전부 역할과 함께 그려도 오류 없음
for (const r of entries) geometry(r.drawing, r.title, { roles: recordRoles(r), sentence: r.steps[0] });
// 첫 화면도 같은 색
const hero = squares(3, 4);
for (const k of ['a', 'b', 'c'])
  assert(walk(hero).some((n) => n.name === 'polygon' && n.attrs.fill === ROLE_COLORS.dark[k].fill));
console.log('Colors checked.');
