// 수업 모드 '밝은 배경'(#fbfaf3)에서 첫 화면 세 보기·도감 움직여 보기의 글자와 선이 보이는지
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

class Node {
  constructor(name) {
    this.name = name;
    this.attrs = {};
    this.nodes = [];
    this.textContent = '';
    this.style = { setProperty: () => {} };
  }
  setAttribute(k, v) {
    assert(!/NaN|Infinity|undefined/.test(String(v)), this.name + ' ' + k + ' ' + v);
    this.attrs[k] = String(v);
  }
  append(...n) {
    this.nodes.push(...n);
  }
  replaceChildren(...n) {
    this.nodes = n;
  }
}
globalThis.document = { createElementNS: (_ns, tag) => new Node(tag) };
const { contrast } = await import('../pythagoras/palette.js');
const { gridSquares, rearrangement } = await import('../pythagoras/hero-views.js');
const { squares } = await import('../pythagoras/diagram.js');
const { playScene, stageDrawing } = await import('../pythagoras/stage-geometry.js');

const PAPER = '#fbfaf3';
const walk = (n, out = []) => {
  out.push(n);
  for (const c of n.nodes || []) if (c && typeof c === 'object') walk(c, out);
  return out;
};
const hex = (v) => typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v);
function checkLight(svg, name) {
  for (const n of walk(svg)) {
    if (n.name === 'text' && hex(n.attrs.fill)) {
      // 글자 둘레(halo)가 있으면 둘레 색 위에서 읽힌다
      const ground = hex(n.attrs.stroke) && n.attrs['paint-order'] === 'stroke' ? n.attrs.stroke : PAPER;
      assert(contrast(n.attrs.fill, ground) >= 4.5, name + ' 글자 ' + n.textContent + ' ' + n.attrs.fill + '/' + ground);
    }
    if (n.name !== 'text' && hex(n.attrs.stroke) && n.attrs['stroke-opacity'] === undefined)
      assert(contrast(n.attrs.stroke, PAPER) >= 3, name + ' 선 ' + n.name + ' ' + n.attrs.stroke);
  }
}

// 첫 화면 세 보기
checkLight(gridSquares(3, 4, { dark: false }), '칸 세기 3·4');
checkLight(gridSquares(2, 3, { dark: false }), '칸 세기 2·3');
for (const t of [0, 1]) checkLight(rearrangement(3, 4, t, { dark: false }), '조각 옮기기 ' + t);
checkLight(squares(3, 4, 90, { dark: false }), '넓이 비교');

// 도감 움직여 보기(대표 10개 중 색 조각이 있는 장면)
const rows = ['algebra-1', 'algebra-2', 'geometry-1', 'geometry-2', 'geometry-3', 'geometry-4'].flatMap((f) =>
  JSON.parse(readFileSync(new URL('../pythagoras/data/' + f + '.json', import.meta.url), 'utf8')),
);
const byId = (id) => rows.find((r) => r.group + r.number === id);
for (const id of ['G33', 'G9', 'G46', 'A18', 'G37']) {
  const record = byId(id);
  assert(record && stageDrawing(record), id);
  for (let n = 0; n < 3; n++) {
    const box = new Node('div');
    playScene(box, record, n, { reduce: true, dark: false });
    checkLight(box.nodes[0], '움직여 보기 ' + id + ' ' + (n + 1));
  }
}

// 밝은 배경에서 남던 어두운 배경용 글자색 덮어쓰기
const css = readFileSync(new URL('../pythagoras/classroom.css', import.meta.url), 'utf8');
for (const sel of ['.board figcaption span', '.formula-note', '.hero-views button'])
  assert(css.includes("html[data-class-theme='light'] " + sel), '밝은 배경 덮어쓰기 없음: ' + sel);

// 움직여 보기 중에는 해설 단어를 가리켜도 장면을 다시 재생하지 않는다
const lab = readFileSync(new URL('../pythagoras/lab.js', import.meta.url), 'utf8');
const body = lab.slice(lab.indexOf('function showHighlight'), lab.indexOf('function setStep'));
assert(/if \(moving\) return;/.test(body), 'showHighlight 가 움직이는 중에도 다시 그림');
// 첫 화면 수업 모드도 밝은 배경을 고르면 다시 그린다
const heroEnter = lab.slice(lab.indexOf("classMode.enter('hero'"), lab.indexOf("classMode.enter('hero'") + 400);
assert(/theme:\s*hero/.test(heroEnter), '첫 화면 수업 모드에 theme 다시 그리기 없음');
// 나갈 때 어두운 그림판 색으로 다시 그린다
const heroExit = heroEnter.slice(heroEnter.indexOf('exit:'));
assert(heroExit.slice(0, heroExit.indexOf('}')).includes('hero()'), '첫 화면 수업 모드를 나갈 때 다시 그리지 않음');
console.log('Light board checked.');
