// 해설 문장 속 점·선분·삼각형 이름을 찾아 그림의 점과 잇는다.
// 그림에 없는 이름은 잇지 않는다(잘못 가리키기보다 그냥 글자로 두는 편이 낫다).
import { sequence } from './diagram.js';

const TOKEN = /[A-Z][A-Z0-9′']*/g;
const sub = (p, q) => [p[0] - q[0], p[1] - q[1]];
const len = (v) => Math.hypot(v[0], v[1]);

// "정사각형 HG"처럼 마주 보는 두 꼭짓점으로 부른 사각형의 네 꼭짓점을 찾는다.
function rectangleFrom(panel, x, y, square) {
  const pts = panel.points,
    X = pts[x],
    Y = pts[y],
    diag = len(sub(X, Y)),
    tol = diag * 0.01;
  const drawn = new Set();
  for (const raw of [...(panel.lines || []), ...(panel.polygons || panel.regions || [])]) {
    const n = sequence(raw, pts);
    for (let i = 0; i < n.length; i++) drawn.add([n[i], n[(i + 1) % n.length]].sort().join('|'));
  }
  let best = null,
    bestDrawn = -1;
  for (const [p, P] of Object.entries(pts)) {
    if (p === x || p === y) continue;
    const u = sub(X, P),
      v = sub(Y, P);
    if (!len(u) || !len(v) || Math.abs((u[0] * v[0] + u[1] * v[1]) / (len(u) * len(v))) > 0.01) continue;
    if (square && Math.abs(len(u) - len(v)) > tol) continue;
    const target = [X[0] + Y[0] - P[0], X[1] + Y[1] - P[1]];
    const q = Object.keys(pts).find((n) => n !== p && n !== x && n !== y && len(sub(pts[n], target)) <= tol);
    if (!q) continue;
    const names = [x, p, y, q];
    const count = names.filter((n, i) => drawn.has([n, names[(i + 1) % 4]].sort().join('|'))).length;
    if (count > bestDrawn) [best, bestDrawn] = [names, count];
  }
  return bestDrawn >= 2 ? best : null;
}

function resolve(token, before, panels) {
  for (const panel of panels) {
    const pts = panel.points || {};
    const names = sequence(token, pts);
    if (!names.length || names.length > 8 || !names.every((n) => pts[n])) continue;
    if (new Set(names).size !== names.length) continue;
    const shape = before.match(/(정사각형|직사각형)\s*$/);
    if (shape && names.length === 2) {
      const quad = rectangleFrom(panel, names[0], names[1], shape[1] === '정사각형');
      if (quad) return quad;
      continue;
    }
    return names;
  }
  return null;
}

export function linkSentence(sentence, panels) {
  const text = String(sentence || '');
  const parts = [];
  let last = 0;
  for (const m of text.matchAll(TOKEN)) {
    const names = resolve(m[0], text.slice(Math.max(0, m.index - 8), m.index), panels);
    if (!names) continue;
    if (m.index > last) parts.push({ text: text.slice(last, m.index) });
    parts.push({ text: m[0], names });
    last = m.index + m[0].length;
  }
  if (last < text.length) parts.push({ text: text.slice(last) });
  return parts;
}
