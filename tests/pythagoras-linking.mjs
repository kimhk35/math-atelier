import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { linkSentence } from '../pythagoras/linking.js';
import { geometry } from '../pythagoras/diagram.js';
import { recordRoles } from '../pythagoras/roles.js';

const root = path.dirname(fileURLToPath(new URL('../package.json', import.meta.url)));
const dataDir = path.join(root, 'pythagoras/data');
const entries = fs.readdirSync(dataDir).flatMap((f) => JSON.parse(fs.readFileSync(path.join(dataDir, f), 'utf8')));
const byId = new Map(entries.map((r) => [r.group + r.number, r]));
const panelsOf = (r) => r.drawing.panels || [r.drawing];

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

const g33 = byId.get('G33');
const parts = linkSentence(g33.steps[0], panelsOf(g33));
// 원래 문장이 그대로 이어 붙는다
assert.equal(parts.map((p) => p.text).join(''), g33.steps[0]);
const linked = Object.fromEntries(parts.filter((p) => p.names).map((p) => [p.text, p.names]));
assert.deepEqual(linked.H, ['H']);
assert.deepEqual(linked.CK, ['C', 'K']);

// 삼각형 이름은 세 점, 정사각형 HG 는 마주 보는 꼭짓점 → 네 점
const step2 = linkSentence(g33.steps[1], panelsOf(g33));
assert.deepEqual(step2.find((p) => p.text === 'HAC').names, ['H', 'A', 'C']);
const step3 = linkSentence(g33.steps[2], panelsOf(g33));
const hg = step3.find((p) => p.text === 'HG');
assert.equal(hg.names.length, 4);
assert.deepEqual([...hg.names].sort(), ['A', 'F', 'G', 'H']);

// 그림에 없는 이름, 소문자 글자는 연결하지 않는다
const none = linkSentence('삼각형 XYZ와 a, b, h를 본다.', panelsOf(g33));
assert(none.every((p) => !p.names));

// 강조: 세 점 이상 → 강조 다각형 하나, 두 점 → 굵은 선, 한 점 → 원
const tri = geometry(g33.drawing, '', { highlight: ['H', 'A', 'C'] });
assert.equal(walk(tri).filter((n) => n.attrs.class === 'hl-face').length, 1);
const seg = geometry(g33.drawing, '', { highlight: ['C', 'K'] });
assert.equal(walk(seg).filter((n) => n.attrs.class === 'hl-edge').length, 1);
const dot = geometry(g33.drawing, '', { highlight: ['H'] });
assert.equal(walk(dot).filter((n) => n.attrs.class === 'hl-point').length, 1);
// 강조된 점은 이름표가 원래 없더라도 보인다
const g9 = byId.get('G9');
const hidden = Object.keys(g9.drawing.points).find((n) => !g9.drawing.labels.includes(n));
const shown = geometry(g9.drawing, '', { highlight: [hidden] });
assert(walk(shown).some((n) => n.name === 'text' && n.textContent === hidden));

// 단계 자동 강조: 해설에 나온 다각형 중 가장 큰 것 하나만
const auto = geometry(g33.drawing, '', { sentence: g33.steps[1] });
assert.equal(walk(auto).filter((n) => n.attrs.class === 'step-face').length, 1);

// 371개 × 3단계 전수: 연결된 이름은 반드시 한 패널에 좌표가 있다(잘못 가리키기 0)
let tokens = 0,
  links = 0;
for (const r of entries)
  for (const s of r.steps) {
    const ps = linkSentence(s, panelsOf(r));
    tokens += (s.match(/[A-Z][A-Z0-9′']*/g) || []).length;
    assert.equal(ps.map((p) => p.text).join(''), s, r.group + r.number);
    for (const p of ps) {
      if (!p.names) continue;
      links++;
      assert(
        panelsOf(r).some((panel) => p.names.every((n) => panel.points[n])),
        r.group + r.number + ' ' + p.text,
      );
      geometry(r.drawing, '', { highlight: p.names, sentence: s });
    }
  }
// 정사각형 가운데에 다른 점·숫자가 있으면 a² b² c² 글자가 비켜 선다(페리갈 G9)
const g9svg = walk(geometry(g9.drawing, '', { roles: recordRoles(g9) })).filter((n) => n.name === 'text');
const roleTexts = g9svg.filter((n) => n.attrs.class === 'role-label');
const otherTexts = g9svg.filter((n) => n.attrs.class !== 'role-label');
for (const r of roleTexts)
  for (const o of otherTexts)
    assert(Math.hypot(r.attrs.x - o.attrs.x, r.attrs.y - o.attrs.y) > 12, r.textContent + ' vs ' + o.textContent);
console.log('linked ' + links + ' / ' + tokens + ' capital tokens');
assert(links / tokens > 0.6);
console.log('Linking checked.');
