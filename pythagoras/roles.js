// 증명 그림에서 직각삼각형과 a·b·c(빗변) 역할을 찾는다.
// 확실하지 않으면 null 을 돌려준다(잘못 가리키기보다 표시하지 않는 편이 낫다).
import { sequence } from './diagram.js';
import { ROLE_OVERRIDES } from './role-overrides.js';

const sub = (p, q) => [p[0] - q[0], p[1] - q[1]];
const len = (v) => Math.hypot(v[0], v[1]);
const key = (u, v) => [u, v].sort().join('|');

function edgeSet(panel) {
  const points = panel.points || {};
  const edges = new Set();
  for (const raw of [...(panel.lines || []), ...(panel.dashed || [])]) {
    const n = sequence(raw, points);
    for (let i = 1; i < n.length; i++) edges.add(key(n[i - 1], n[i]));
  }
  for (const raw of panel.polygons || panel.regions || []) {
    const n = sequence(raw, points);
    for (let i = 0; i < n.length; i++) edges.add(key(n[i], n[(i + 1) % n.length]));
  }
  return edges;
}

function rightVertex(points, tri) {
  for (let i = 0; i < 3; i++) {
    const r = points[tri[i]],
      u = sub(points[tri[(i + 1) % 3]], r),
      v = sub(points[tri[(i + 2) % 3]], r);
    const d = len(u) * len(v);
    if (!d) return null;
    if (Math.abs((u[0] * v[0] + u[1] * v[1]) / d) < 0.01) return tri[i];
  }
  return null;
}

// 변 PQ 위에 정사각형 PQRS 를 이루는 두 점을 찾는다(어느 쪽으로 그려져 있어도 된다).
function squareOn(points, P, Q) {
  const p = points[P],
    q = points[Q],
    d = sub(q, p),
    side = len(d),
    tol = side * 0.01;
  for (const s of [1, -1]) {
    const n = [-d[1] * s, d[0] * s];
    const find = (target) => {
      let best = null,
        gap = tol;
      for (const [name, pt] of Object.entries(points)) {
        if (name === P || name === Q) continue;
        const g = len(sub(pt, target));
        if (g <= gap) [best, gap] = [name, g];
      }
      return best;
    };
    const R = find([q[0] + n[0], q[1] + n[1]]),
      S = find([p[0] + n[0], p[1] + n[1]]);
    if (R && S && R !== S) return [P, Q, R, S];
  }
  return null;
}

const tokensOf = (text) => String(text || '').match(/[A-Z][A-Z0-9′']*/g) || [];

// 해설에서 "BH=a" 또는 "a=BH" 같은 대응을 찾는다.
function letterFor(steps, points, edge) {
  const text = steps.join(' ');
  // 글자 앞뒤에 계산 기호가 붙으면(BP=a/2, AB=x+r) 대응이 아니다
  const re =
    /([A-Z][A-Z0-9′']*)\s*=\s*([a-z])(?![a-zA-Z0-9²/+×·(−-])|(?<![a-zA-Z0-9²/+×·)−-])([a-z])\s*=\s*([A-Z][A-Z0-9′']*)(?![a-zA-Z0-9²/+×·(−-])/g;
  for (const m of text.matchAll(re)) {
    const token = m[1] || m[4],
      letter = m[2] || m[3];
    const names = sequence(token, points);
    if (names.length === 2 && key(names[0], names[1]) === key(...edge)) return letter;
  }
  return null;
}

export function triangleRoles(panel, steps = []) {
  const points = panel?.points;
  if (!points || Object.keys(points).length < 3) return null;
  const edges = edgeSet(panel);
  const faces = (panel.polygons || panel.regions || [])
    .map((raw) => sequence(raw, points))
    .filter((n) => n.length === 3 && n.every((x) => points[x]));
  const candidates = new Map();
  faces.forEach((tri, i) => candidates.set([...tri].sort().join(), { tri, first: i === 0, face: true }));
  const names = Object.keys(points);
  const adjacent = (u, v) => edges.has(key(u, v));
  for (let i = 0; i < names.length; i++)
    for (let j = i + 1; j < names.length; j++) {
      if (!adjacent(names[i], names[j])) continue;
      for (let k = j + 1; k < names.length; k++) {
        if (!adjacent(names[i], names[k]) || !adjacent(names[j], names[k])) continue;
        const tri = [names[i], names[j], names[k]];
        const id = [...tri].sort().join();
        if (!candidates.has(id)) candidates.set(id, { tri, first: false, face: false });
      }
    }
  const mentioned = new Set(tokensOf(steps.join(' ')).flatMap((t) => sequence(t, points)));
  // 후보마다 직각·정사각형을 먼저 구한다
  const scored = [];
  for (const { tri, first, face } of candidates.values()) {
    const right = rightVertex(points, tri);
    if (!right) continue;
    const [u, v] = tri.filter((n) => n !== right);
    const squares = { a: squareOn(points, right, u), b: squareOn(points, right, v), c: squareOn(points, u, v) };
    const count = Object.values(squares).filter(Boolean).length;
    // 해설이 변에 글자(a·b·c·h)를 붙인 삼각형은 그 증명의 주인공이다
    const lettered = [
      [right, u],
      [right, v],
      [u, v],
    ].filter((e) => 'abch'.includes(letterFor(steps, points, e) || '-')).length;
    // 루미스 원전의 기본 삼각형: ABH, H가 직각, AB가 빗변
    const loomis = right === 'H' && [u, v].sort().join() === 'A,B';
    if (!count && !face && lettered < 2 && !loomis) continue;
    scored.push({ tri, first, right, u, v, squares, count, lettered, loomis });
  }
  // 정사각형이 둘 이상 붙은 삼각형이 있으면 그 그림의 주인공은 정사각형 쪽이다.
  // 없을 때만 원전의 기본 삼각형 ABH를 크게 우선한다.
  const squaredFigure = scored.some((c) => c.count >= 2);
  let best = null,
    bestScore = -1,
    tie = false;
  for (const c of scored) {
    const score =
      c.count * 10 +
      c.lettered * 7 +
      (c.loomis ? (squaredFigure ? 12 : 25) : 0) +
      (c.first ? 5 : 0) +
      (c.tri.every((n) => mentioned.has(n)) ? 3 : 0);
    if (score > bestScore) [best, bestScore, tie] = [c, score, false];
    else if (score === bestScore) tie = true;
  }
  if (!best || tie) return null;
  const { right, u, v, squares } = best;
  // a·b: 해설의 대응 → 없으면 짧은 변이 a
  let legU = letterFor(steps, points, [right, u]),
    legV = letterFor(steps, points, [right, v]);
  let aEnd, bEnd;
  if (legU === 'a' || legV === 'b') [aEnd, bEnd] = [u, v];
  else if (legU === 'b' || legV === 'a') [aEnd, bEnd] = [v, u];
  else {
    const du = len(sub(points[u], points[right])),
      dv = len(sub(points[v], points[right]));
    if (Math.abs(du - dv) > 1e-9) [aEnd, bEnd] = du < dv ? [u, v] : [v, u];
    else {
      const text = steps.join(' ');
      const at = (n) => {
        const i = text.search(new RegExp(right + n + '|' + n + right));
        return i < 0 ? Infinity : i;
      };
      [aEnd, bEnd] = at(u) <= at(v) ? [u, v] : [v, u];
    }
  }
  const alone = (ch) => new RegExp('(?<![a-zA-Z])' + ch + '(?![a-zA-Z])').test(steps.join(' '));
  const hyp = letterFor(steps, points, [u, v]) || (alone('h') && !alone('c') ? 'h' : null);
  const pick = (end) => (end === u ? squares.a : squares.b);
  const sq = {};
  if (pick(aEnd)) sq.a = pick(aEnd);
  if (pick(bEnd)) sq.b = pick(bEnd);
  if (squares.c) sq.c = squares.c;
  return {
    right,
    a: [right, aEnd],
    b: [right, bEnd],
    c: [u, v],
    hypName: hyp === 'h' ? 'h' : 'c',
    squares: sq,
    source: 'auto',
  };
}

// 화면에 실제로 그리는 그림(움직이는 모형일 수도 있음)에 맞춘 역할. 손 지정은 원래 그림일 때만 쓴다.
export function rolesFor(record, drawing) {
  if (!drawing || drawing === record.drawing) return recordRoles(record);
  const id = record.group + record.number;
  if (Object.hasOwn(ROLE_OVERRIDES, id) && ROLE_OVERRIDES[id] === null)
    return (drawing.panels || [drawing]).map(() => null);
  return (drawing.panels || [drawing]).map((p) => triangleRoles(p, record.steps));
}

export function recordRoles(record) {
  const panels = record.drawing.panels || [record.drawing];
  const id = record.group + record.number;
  if (Object.hasOwn(ROLE_OVERRIDES, id)) {
    const o = ROLE_OVERRIDES[id];
    const list = o === null ? [] : Array.isArray(o) ? o : [o];
    return panels.map((_, i) => (list[i] ? { squares: {}, hypName: 'c', ...list[i], source: 'override' } : null));
  }
  return panels.map((p) => triangleRoles(p, record.steps));
}
