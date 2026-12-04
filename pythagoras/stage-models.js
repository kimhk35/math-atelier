// 상영관 새 대표 장면 4개의 도형 모델. 좌표는 유클리드 모델(euclid)과 같은 약속:
// 빗변 AB가 가로(A=(0,0), B=(c,0)), 직각 꼭짓점 H는 위쪽, 빗변 정사각형 ABKC는 아래쪽.
// t = AB 위에 내린 수선의 발의 위치 비(0.14~0.86).

const C = 5;
const sub = (p, q) => [p[0] - q[0], p[1] - q[1]];
const add = (p, q) => [p[0] + q[0], p[1] + q[1]];

function base(t) {
  const p = C * t,
    y = C * Math.sqrt(t * (1 - t));
  return {
    A: [0, 0],
    B: [C, 0],
    H: [p, -y],
    C: [0, C],
    K: [C, C],
    G: [-y, -p],
    F: [p - y, -y - p],
    D: [C + y, p - C],
    E: [p + y, -y + p - C],
  };
}
const SIDES = ['AB', 'BH', 'HA', 'AC', 'CK', 'KB', 'AG', 'GF', 'FH', 'HE', 'ED', 'DB'];

// 가로선 y = k 또는 세로선 x = k 와 다각형 변의 교점(두 개)
function chord(poly, axis, k) {
  const hits = [];
  poly.forEach((p, i) => {
    const q = poly[(i + 1) % poly.length];
    const a = p[axis] - k,
      b = q[axis] - k;
    if (a === 0) hits.push(p);
    else if (a * b < 0) {
      const s = a / (a - b);
      hits.push([p[0] + (q[0] - p[0]) * s, p[1] + (q[1] - p[1]) * s]);
    }
  });
  return hits.sort((u, v) => u[1 - axis] - v[1 - axis]);
}

// 페리갈(G9): 큰 직각변 정사각형의 중심 O를 지나 빗변과 평행(가로)·수직(세로)인 두 선으로 네 조각
export function perigal(t) {
  const pts = base(t);
  const left = Math.hypot(...sub(pts.H, pts.A)) >= Math.hypot(...sub(pts.B, pts.H));
  const square = left ? ['A', 'G', 'F', 'H'] : ['H', 'B', 'D', 'E'];
  const poly = square.map((n) => pts[n]);
  const O = [(poly[0][0] + poly[2][0]) / 2, (poly[0][1] + poly[2][1]) / 2];
  const [P, R] = chord(poly, 1, O[1]);
  const [Q, S] = chord(poly, 0, O[0]);
  return {
    points: { ...pts, O, P, R, Q, S },
    lines: [...SIDES, 'PR', 'QS'],
    regions: [],
    labels: ['A', 'B', 'H', 'C', 'K', 'O'],
  };
}

// 하우프의 두 번 밀기(G37): 수선 HL과 그 발 M
export function shear(t) {
  const pts = base(t);
  return {
    points: { ...pts, M: [pts.H[0], 0], L: [pts.H[0], C] },
    lines: [...SIDES, 'HM', 'ML'],
    regions: [],
    labels: ['A', 'B', 'H', 'C', 'K', 'M', 'L', 'G', 'F', 'D', 'E'],
  };
}

// 레오나르도(G46): 빗변 정사각형 아래에 ABH를 180° 돌린 삼각형 CLK
export function leonardo(t) {
  const pts = base(t);
  const L = [C - pts.H[0], C - pts.H[1]];
  return {
    points: { ...pts, L },
    lines: [...SIDES, 'CL', 'LK', 'FE', 'GD', 'HL'],
    regions: [],
    labels: ['A', 'B', 'H', 'C', 'K', 'G', 'F', 'D', 'E', 'L'],
  };
}

// 접어서 같은 넓이(A18): B에서 AB에 세운 수선과 AH 연장선의 교점 C, B를 AC에 대칭이동한 D
export function similar(t) {
  const A = [0, 0],
    B = [C, 0],
    H = [C * t, -C * Math.sqrt(t * (1 - t))];
  const Cpt = [C, (H[1] * C) / H[0]];
  const u = sub(Cpt, A),
    s = ((B[0] - A[0]) * u[0] + (B[1] - A[1]) * u[1]) / (u[0] ** 2 + u[1] ** 2);
  const foot = add(A, [u[0] * s, u[1] * s]);
  const D = [2 * foot[0] - B[0], 2 * foot[1] - B[1]];
  return {
    points: { A, B, H, C: Cpt, D },
    lines: ['AB', 'BH', 'HA', 'HC', 'CB', 'AD', 'DC'],
    regions: [],
  };
}
