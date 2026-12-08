// 첫 화면의 두 가지 보기: 칸 세기, 조각 옮기기(중국 구고도식 재배열)
import { svgElement } from './diagram.js';
import { boardColors } from './palette.js';

let RC = boardColors(true); // 그릴 때마다 배경(어두움·밝음)에 맞춰 바꾼다
const W = 480,
  V = 258;
const pts = (list) => list.map((p) => p.map((v) => v.toFixed(2)).join(' ')).join(' ');
const mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
const lerp = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
const nice = (x) => String(Number(x.toFixed(3)));
const isWhole = (x) => Math.abs(x - Math.round(x)) < 1e-9;

function root(label, height = V) {
  const svg = svgElement('svg', { viewBox: '0 0 ' + W + ' ' + height, role: 'img', 'aria-label': label });
  svg.append(svgElement('title', {}, label));
  return svg;
}
function project(vertices, h, pad) {
  const xx = vertices.map((p) => p[0]),
    yy = vertices.map((p) => p[1]);
  const left = Math.min(...xx),
    top = Math.min(...yy),
    dx = Math.max(...xx) - left,
    dy = Math.max(...yy) - top;
  const scale = Math.min((W - 2 * pad) / (dx || 1), (h - 2 * pad) / (dy || 1));
  return ([x, y]) => [(W - dx * scale) / 2 + (x - left) * scale, (h - dy * scale) / 2 + (y - top) * scale];
}
function poly(svg, list, fill, stroke, alpha, cls) {
  const attrs = {
    points: pts(list),
    fill,
    'fill-opacity': alpha,
    stroke,
    'stroke-width': 1.8,
    'stroke-linejoin': 'round',
  };
  if (cls) attrs.class = cls;
  svg.append(svgElement('polygon', attrs));
}
function text(svg, at, str, color, size, cls) {
  const attrs = {
    x: at[0],
    y: at[1],
    'text-anchor': 'middle',
    'dominant-baseline': 'central',
    fill: color,
    stroke: RC.ink.halo,
    'stroke-width': 3,
    'paint-order': 'stroke',
    'font-size': size,
    'font-weight': 700,
  };
  if (cls) attrs.class = cls;
  svg.append(svgElement('text', attrs, str));
}
// 선분 pq 바깥쪽에 세운 정사각형(첫 화면 squares()와 같은 방향)
function outside(p, q) {
  const dx = q[0] - p[0],
    dy = q[1] - p[1];
  return [p, q, [q[0] + dy, q[1] - dx], [p[0] + dy, p[1] - dx]];
}

// 칸 세기: a²·b² 에 1×1 칸, c 가 정수면 빗변 정사각형에도 기울어진 칸
export function gridSquares(a, b, { dark = true } = {}) {
  RC = boardColors(dark);
  const h = [0, 0],
    x = [a, 0],
    y = [0, b];
  const squares = [outside(h, x), outside(y, h), outside(x, y)];
  const sides = [a, b, Math.hypot(a, b)];
  const c2 = a * a + b * b;
  const fitsC = isWhole(sides[2]);
  const height = fitsC ? V : V + 26;
  const map = project(squares.flat(), V, 16);
  const svg = root('직각변 ' + nice(a) + '와 ' + nice(b) + '의 정사각형을 한 칸짜리 정사각형으로 세기', height);
  ['a', 'b', 'c'].forEach((k, i) => {
    const corners = squares[i].map(map);
    poly(svg, corners, RC[k].fill, RC[k].edge, 0.55);
    const n = sides[i];
    if (k !== 'c' || fitsC) {
      // 변을 1씩 나누는 줄(마지막 칸이 모자라도 칸 줄은 1 간격)
      for (let j = 1; j < n - 1e-9; j++) {
        const s = j / n;
        for (const [p, q] of [
          [lerp(corners[0], corners[3], s), lerp(corners[1], corners[2], s)],
          [lerp(corners[0], corners[1], s), lerp(corners[3], corners[2], s)],
        ])
          svg.append(
            svgElement('line', {
              x1: p[0],
              y1: p[1],
              x2: q[0],
              y2: q[1],
              stroke: RC[k].edge,
              'stroke-opacity': 0.55,
              'stroke-width': 1,
              class: 'grid-line-' + k,
            }),
          );
      }
    }
    const centre = mid(corners[0], corners[2]);
    const size = Math.max(12, Math.min(22, Math.hypot(...corners[1].map((v, j) => v - corners[0][j])) * 0.22));
    if (isWhole(n)) text(svg, centre, Math.round(n * n) + '칸', RC.ink.label, size);
    else text(svg, centre, k + '²', RC.ink.label, size);
  });
  poly(svg, [h, x, y].map(map), RC.tri, RC.ink.triEdge, 0.95);
  if (!fitsC)
    text(svg, [W / 2, V + 10], 'c² = ' + nice(c2) + ' (칸이 딱 맞지 않아도 넓이는 같아요)', RC.c.edge, 14, 'grid-note');
  return svg;
}

// 조각 옮기기: 한 변 a+b 인 큰 정사각형 둘. 왼쪽은 가운데 c² 빈칸, 오른쪽은 네 삼각형이 옮겨 가 a²·b² 빈칸
export function rearrangement(a, b, t, { dark = true } = {}) {
  RC = boardColors(dark);
  const s = a + b,
    gap = s * 0.22,
    off = s + gap;
  const map = project(
    [
      [0, 0],
      [off + s, s],
    ],
    V - 24,
    14,
  );
  const shift = ([x, y]) => [x + off, y];
  const svg = root('한 변 a+b 인 정사각형 두 개에서 네 삼각형을 옮겨 빈 곳의 넓이 비교하기', V);
  const triangles = [
    // [처음 자리, 옮기는 거리]
    [[[0, 0], [a, 0], [0, b]], [0, a]],
    [[[s, 0], [s, a], [a, 0]], [0, 0]],
    [[[s, s], [b, s], [s, a]], [-b, 0]],
    [[[0, s], [0, b], [b, s]], [a, -b]],
  ];
  const square = [
    [0, 0],
    [s, 0],
    [s, s],
    [0, s],
  ];
  // 왼쪽: 가운데 빗변 정사각형
  poly(svg, square.map(map), 'none', RC.ink.frame, 0, 'frame-left');
  const inner = [
    [a, 0],
    [s, a],
    [b, s],
    [0, b],
  ];
  poly(svg, inner.map(map), RC.c.fill, RC.c.edge, 0.62, 'gap-c');
  for (const [tri] of triangles) poly(svg, tri.map(map), RC.tri, RC.ink.triEdge, 0.85);
  text(svg, map(mid(inner[0], inner[2])), 'c²', RC.ink.label, 20);
  // 오른쪽: 빈칸 a²(왼쪽 위)·b²(오른쪽 아래)가 t 에 따라 드러난다
  poly(svg, square.map(shift).map(map), 'none', RC.ink.frame, 0, 'frame-right');
  const gapA = [
    [0, 0],
    [a, 0],
    [a, a],
    [0, a],
  ].map(shift);
  const gapB = [
    [a, a],
    [s, a],
    [s, s],
    [a, s],
  ].map(shift);
  poly(svg, gapA.map(map), RC.a.fill, RC.a.edge, 0.62 * t, 'gap-a');
  poly(svg, gapB.map(map), RC.b.fill, RC.b.edge, 0.62 * t, 'gap-b');
  for (const [tri, move] of triangles)
    poly(
      svg,
      tri.map(([x, y]) => shift([x + move[0] * t, y + move[1] * t])).map(map),
      RC.tri,
      RC.ink.triEdge,
      0.85,
    );
  if (t > 0.6) {
    text(svg, map(mid(gapA[0], gapA[2])), 'a²', RC.ink.label, 18);
    text(svg, map(mid(gapB[0], gapB[2])), 'b²', RC.ink.label, 20);
  }
  if (t >= 1 - 1e-9) text(svg, [W / 2, V - 12], '빈 곳의 넓이는 같아요: a² + b² = c²', RC.ink.note, 16, 'move-note');
  return svg;
}
