export const PUZZLES = [
  'G7',
  'G25',
  'G16',
  'G17',
  'G12',
  'G18',
  'G22',
  'G62',
  'G26',
  'G19',
  'G23',
  'G28',
  'G24',
  'G27',
];
export const puzzleId = (id) => (id === 'G6' ? 'G7' : PUZZLES.includes(id) ? id : null);
export const TURN_STEP = Math.PI / 12;
export const slotNames = ['가', '나', '다', '라', '마', '바', '사', '아', '자', '차'];
export function area(poly) {
  const double = poly.reduce((v, [x, y], i) => {
    const [u, w] = poly[(i + 1) % poly.length];
    return v + x * w - u * y;
  }, 0);
  return Math.abs(double) / 2;
}
export function middle(poly) {
  return poly.reduce(([x, y], p) => [x + p[0] / poly.length, y + p[1] / poly.length], [0, 0]);
}
export function centered(poly) {
  const [cx, cy] = middle(poly);
  return poly.map(([x, y]) => [x - cx, y - cy]);
}
export function pose(points, angle, flip) {
  const c = Math.cos(angle),
    s = Math.sin(angle);
  return points.map(([x, rawY]) => {
    const y = flip ? -rawY : rawY;
    return [c * x - s * y, s * x + c * y];
  });
}
export function angleGap(a, b) {
  return Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
}
// Match every boundary vertex up to cyclic order. Distinct slots may be congruent.
export function orientations(from, to) {
  if (from.length !== to.length) return [];
  const source = centered(from),
    target = centered(to),
    n = from.length;
  const epsilon = Math.max(...source.map((p) => Math.hypot(...p)), 1) * 0.00006;
  const result = [];
  for (const flip of [false, true]) {
    const p = pose(source, 0, flip);
    for (const direction of [1, -1])
      for (let offset = 0; offset < n; offset++) {
        const q = p.map((_, i) => target[(offset + direction * i + n) % n]);
        let dot = 0,
          cross = 0;
        for (let i = 0; i < n; i++) {
          dot += p[i][0] * q[i][0] + p[i][1] * q[i][1];
          cross += p[i][0] * q[i][1] - p[i][1] * q[i][0];
        }
        const angle = Math.atan2(cross, dot);
        if (result.some((x) => x.flip === flip && angleGap(x.angle, angle) < 1e-6)) continue;
        const turned = pose(p, angle, false);
        if (turned.every(([x, y], i) => Math.hypot(x - q[i][0], y - q[i][1]) <= epsilon))
          result.push({ flip, angle });
      }
  }
  return result;
}
export function makePuzzle(pieces) {
  const parts = pieces.map((p) => ({ ...p, local: centered(p.from) }));
  const slots = pieces
    .map((p) => ({ key: p.label, points: p.to, center: middle(p.to), area: area(p.to) }))
    .sort((a, b) => a.center[1] - b.center[1] || a.center[0] - b.center[0]);
  slots.forEach((s, i) => {
    s.name = slotNames[i];
  });
  const solutions = new Map();
  for (const p of parts)
    solutions.set(p.label, new Map(slots.map((s) => [s.key, orientations(p.from, s.points)])));
  return { parts, slots, solutions, totalArea: slots.reduce((sum, s) => sum + s.area, 0) };
}
export function verdict(model, label, slotKey, angle, flip, mode) {
  const variants = model.solutions.get(label)?.get(slotKey) || [];
  if (!variants.length) return 'shape';
  if (mode !== 'turn') return 'fit';
  const sameFace = variants.filter((v) => v.flip === flip);
  if (!sameFace.length) return 'flip';
  return sameFace.some((v) => angleGap(v.angle, angle) <= TURN_STEP / 2 + 0.0001) ? 'fit' : 'rotate';
}
export function alignmentHint(variants, angle, flip) {
  if (!variants.length) return null;
  const sameSide = variants.filter((v) => v.flip === flip);
  const choices = sameSide.length ? sameSide : variants;
  const best = choices.reduce((a, b) => (angleGap(a.angle, angle) <= angleGap(b.angle, angle) ? a : b));
  const delta = Math.atan2(Math.sin(best.angle - angle), Math.cos(best.angle - angle));
  return { flip: best.flip !== flip, turns: Math.round(delta / TURN_STEP) };
}
export function validPlacements(model, raw) {
  const placed = new Map(),
    used = new Set();
  for (const pair of Array.isArray(raw) ? raw : []) {
    if (!Array.isArray(pair) || pair.length !== 2) continue;
    const [piece, slot] = pair;
    if (placed.has(piece) || used.has(slot) || !model.solutions.get(piece)?.get(slot)?.length) continue;
    placed.set(piece, slot);
    used.add(slot);
  }
  return placed;
}
export function bounds(points) {
  return [0, 1].map((k) => [Math.min(...points.map((p) => p[k])), Math.max(...points.map((p) => p[k]))]);
}
export function boardLayout(model, vertical) {
  const width = vertical ? 400 : 760,
    height = vertical ? 518 : 354;
  const zones = vertical
    ? [
        [12, 35, 376, 186],
        [28, 269, 344, 221],
      ]
    : [
        [22, 43, 346, 280],
        [401, 43, 337, 280],
      ];
  const sets = [model.parts.flatMap((p) => p.from), model.slots.flatMap((s) => s.points)];
  const boxes = sets.map(bounds);
  const scale =
    Math.min(
      ...boxes.flatMap((b, i) => [zones[i][2] / (b[0][1] - b[0][0]), zones[i][3] / (b[1][1] - b[1][0])]),
    ) * 0.94;
  function map(i, p) {
    return p.map(
      (v, k) => zones[i][k] + zones[i][k + 2] / 2 + scale * (v - (boxes[i][k][0] + boxes[i][k][1]) / 2),
    );
  }
  return { width, height, scale, map, vertical };
}
export function inside(point, polygon) {
  let hit = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const [x, y] = polygon[i],
      [u, v] = polygon[j];
    if (y > point[1] !== v > point[1] && point[0] < ((u - x) * (point[1] - y)) / (v - y) + x) hit = !hit;
  }
  return hit;
}
