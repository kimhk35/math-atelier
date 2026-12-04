import assert from 'node:assert/strict';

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
const { gridSquares, rearrangement } = await import('../pythagoras/hero-views.js');
const walk = (n, out = []) => {
  out.push(n);
  for (const c of n.nodes || []) if (typeof c === 'object') walk(c, out);
  return out;
};
const texts = (svg) => walk(svg).filter((n) => n.name === 'text').map((n) => n.textContent);

// 칸 세기: 3·4·5 는 9칸·16칸·25칸, 빗변 정사각형에도 기울어진 칸
const g34 = gridSquares(3, 4);
for (const label of ['9칸', '16칸', '25칸']) assert(texts(g34).includes(label), label);
assert(walk(g34).filter((n) => n.attrs.class === 'grid-line-c').length > 0);
// 2·3 이면 c 가 정수가 아니라 빗변 정사각형에는 칸 대신 안내 문구
const g23 = gridSquares(2, 3);
assert(texts(g23).includes('4칸') && texts(g23).includes('9칸'));
assert(texts(g23).some((t) => t.includes('칸이 딱 맞지 않아도') && t.includes('13')));
assert.equal(walk(g23).filter((n) => n.attrs.class === 'grid-line-c').length, 0);
// 반 칸 길이(2.5)는 칸 수를 쓰지 않는다
assert(!texts(gridSquares(2.5, 6)).some((t) => /^6\.25칸$/.test(t)));

// 조각 옮기기: 어느 순간에도 좌표가 깨지지 않고, 끝에서 두 빈칸 넓이 합 = 왼쪽 빈칸 넓이
const area = (pts) =>
  Math.abs(
    pts.reduce((s, p, i) => {
      const q = pts[(i + 1) % pts.length];
      return s + p[0] * q[1] - q[0] * p[1];
    }, 0),
  ) / 2;
const polyOf = (svg, cls) => {
  const n = walk(svg).find((x) => x.attrs.class === cls);
  assert(n, cls);
  const v = n.attrs.points.trim().split(/[\s,]+/).map(Number);
  return Array.from({ length: v.length / 2 }, (_, i) => [v[2 * i], v[2 * i + 1]]);
};
for (const [a, b] of [
  [3, 4],
  [1, 9],
  [4.5, 6],
]) {
  for (const t of [0, 0.5, 1]) rearrangement(a, b, t);
  const end = rearrangement(a, b, 1);
  const gaps = area(polyOf(end, 'gap-a')) + area(polyOf(end, 'gap-b'));
  const left = area(polyOf(end, 'gap-c'));
  assert(Math.abs(gaps - left) / left < 1e-3, a + ',' + b + ' ' + gaps + ' vs ' + left);
  assert(texts(end).some((t) => t.includes('빈 곳의 넓이는 같아요')));
  assert(!texts(rearrangement(a, b, 0.5)).some((t) => t.includes('빈 곳의 넓이는 같아요')));
}
console.log('Hero views checked.');
