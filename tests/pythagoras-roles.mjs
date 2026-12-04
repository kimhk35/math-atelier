import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { recordRoles, triangleRoles } from '../pythagoras/roles.js';

const root = path.dirname(fileURLToPath(new URL('../package.json', import.meta.url)));
const dataDir = path.join(root, 'pythagoras/data');
const entries = fs.readdirSync(dataDir).flatMap((f) => JSON.parse(fs.readFileSync(path.join(dataDir, f), 'utf8')));
const byId = new Map(entries.map((r) => [r.group + r.number, r]));
const sorted = (x) => [...x].sort();

// 유클리드: 직각 H, 빗변 AB, 빗변 정사각형 ABKC
const g33 = recordRoles(byId.get('G33'))[0];
assert.equal(g33.right, 'H');
assert.deepEqual(sorted(g33.c), ['A', 'B']);
assert.deepEqual(sorted(g33.squares.c), ['A', 'B', 'C', 'K']);
assert.equal(g33.hypName, 'c');

// 르장드르: 해설이 BH=a, AH=b, AB=h 로 정한다
const a1 = recordRoles(byId.get('A1'))[0];
assert.equal(a1.right, 'H');
assert.deepEqual(sorted(a1.a), ['B', 'H']);
assert.deepEqual(sorted(a1.b), ['A', 'H']);
assert.equal(a1.hypName, 'h');

// 루미스의 기본 삼각형 ABH(H 직각)가 있으면 작은 닮은 삼각형보다 먼저 고른다
for (const id of ['A3', 'A9', 'A15', 'A55']) {
  const roles = recordRoles(byId.get(id))[0];
  assert.equal(roles.right, 'H', id);
  assert.deepEqual(sorted(roles.c), ['A', 'B'], id);
  assert.deepEqual(sorted(roles.a), ['B', 'H'], id);
}

// 해설에 대응이 없으면 짧은 직각변이 a
const plain = triangleRoles(
  { points: { P: [0, 0], Q: [4, 0], R: [0, 3] }, lines: ['PQ', 'QR', 'RP'], polygons: ['PQR'] },
  ['', '', ''],
);
assert.equal(plain.right, 'P');
assert.deepEqual(sorted(plain.a), ['P', 'R']);
assert.deepEqual(sorted(plain.b), ['P', 'Q']);

// 대응 없이 h²만 쓰는 해설이면 빗변 글자는 h
const hOnly = triangleRoles(
  { points: { P: [0, 0], Q: [4, 0], R: [0, 3] }, lines: ['PQ', 'QR', 'RP'], polygons: ['PQR'] },
  ['빗변 위의 정사각형 넓이는 h²이다.', '', ''],
);
assert.equal(hOnly.hypName, 'h');
// 해설에 c가 따로 쓰이면 c 유지
const both = triangleRoles(
  { points: { P: [0, 0], Q: [4, 0], R: [0, 3] }, lines: ['PQ', 'QR', 'RP'], polygons: ['PQR'] },
  ['h는 높이이고 c²는 빗변 위의 넓이이다.', '', ''],
);
assert.equal(both.hypName, 'c');

// 직각이 아닌 삼각형만 있으면 판정하지 않는다
assert.equal(
  triangleRoles({ points: { P: [0, 0], Q: [4, 0], R: [1, 3] }, lines: ['PQ', 'QR', 'RP'], polygons: ['PQR'] }, ['', '', '']),
  null,
);

// 371개 전부: 예외 없이, 판정했다면 실제로 직각·빗변이 맞아야 한다
const panelsOf = (r) => r.drawing.panels || [r.drawing];
let applied = 0;
for (const r of entries) {
  const id = r.group + r.number;
  const all = recordRoles(r);
  assert.equal(all.length, panelsOf(r).length, id);
  if (all.some(Boolean)) applied++;
  all.forEach((roles, i) => {
    if (!roles) return;
    const p = panelsOf(r)[i].points;
    const [u, v] = roles.a.filter((n) => n !== roles.right).concat(roles.b.filter((n) => n !== roles.right));
    const R = p[roles.right], U = p[u], V = p[v];
    const dot = (U[0] - R[0]) * (V[0] - R[0]) + (U[1] - R[1]) * (V[1] - R[1]);
    const cos = dot / (Math.hypot(U[0] - R[0], U[1] - R[1]) * Math.hypot(V[0] - R[0], V[1] - R[1]));
    assert(Math.abs(cos) < 0.01, id + ' 직각이 아님');
    assert.deepEqual(sorted(roles.c), sorted([u, v]), id + ' 빗변 불일치');
    for (const k of ['a', 'b', 'c']) if (roles.squares[k]) assert.equal(roles.squares[k].length, 4, id);
  });
}
console.log('roles applied: ' + applied + ' / ' + entries.length);
assert(applied >= 200, '적용 항목이 너무 적음: ' + applied);
console.log('Roles checked.');

// 원전 기본 삼각형이 주인공인 대수 증명, 빗변 글자는 a·b·c·h 중에서만
for (const id of ['A75', 'A83', 'A84']) {
  const roles = recordRoles(byId.get(id))[0];
  assert.equal(roles.right, 'H', id);
  assert.deepEqual(sorted(roles.c), ['A', 'B'], id);
  assert(['c', 'h'].includes(roles.hypName), id + ' ' + roles.hypName);
}
console.log('Loomis base triangles checked.');
