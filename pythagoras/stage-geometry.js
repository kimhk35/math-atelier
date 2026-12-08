import { altitude, bhaskara, euclid, garfield, geometry, gugu, pieceAt, svgElement } from './diagram.js';
import { idOf } from './elements.js';
import { perigal, shear, leonardo, similar } from './stage-models.js';
import { ROLE_COLORS, BOARD_INK } from './palette.js';
import { moreFrames, moreBase, moreCaptions, moreFormulas, ptolemy } from './stage-more.js';

// 상영관 대표 증명(도감에서 '움직여 보기'가 되는 증명)
export const STAGE_IDS = ['G33', 'G253', 'G231', 'A1', 'A36', 'G16', 'G9', 'G37', 'G46', 'A18', 'G7', 'G12', 'G25', 'G19', 'G24', 'G27', 'G56', 'A82', 'G82', 'A66'];

const palette = ['#76e1c8', '#ffc781', '#a8c8ff', '#eba5ba', '#c1d38b', '#c9b7ee', '#80cfe5', '#f1d77e'];
// 밝은 배경용: 같은 색 계열을 어둡게(선 대비 3:1 이상)
const lightPalette = ['#1f7a66', '#9a5a14', '#3a5d93', '#a3405a', '#5b6b1f', '#6a4c9c', '#1f6f86', '#86650a'];
const clamp = (x) => Math.max(0, Math.min(1, x));
const during = (t, start, end) => clamp((t - start) / (end - start));
const eased = (t) => t * t * (3 - 2 * t);
const between = (p, q, t) => p.map((v, i) => v + t * (q[i] - v));
const distance = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
const lengthSquared = (p, q) => distance(p, q) ** 2;
const compact = (x) => Number(x.toFixed(3));
const points = (p, names) => Array.from(names, (n) => p[n]);
const face = (pts, ink = 0, opacity = 0.48, role) => ({ kind: 'polygon', pts, ink, opacity, role });
const note = (at, text = '넓이 그대로') => ({ kind: 'text', pts: [at], text, note: true });
const centroid = (pts) => pts.reduce((a, v) => a.map((n, j) => n + v[j] / pts.length), [0, 0]);
// 직각 꼭짓점 R에서 뻗은 두 변 RX, RY 가운데 짧은 쪽이 a (역할 판정과 같은 약속)
const legRoles = (p, R, X, Y) =>
  distance(p[R], p[X]) <= distance(p[R], p[Y]) ? { [X]: 'a', [Y]: 'b' } : { [X]: 'b', [Y]: 'a' };
const line = (pts, ink = 0) => ({ kind: 'polyline', pts, ink });
// 장면이 끝날 때 나타나는 점 이름(질문 화면에서 답을 미리 보여 주지 않게)
// offset: 화면 단위로 점에서 떨어뜨릴 거리 [가로, 세로]
const nameAt = (at, text, offset = [0, -14]) => ({ kind: 'text', pts: [at], text, point: true, offset });
const outline = (p, names, ink) => line(points(p, names + names[0]), ink);

function turn(point, pivot, angle) {
  const x = point[0] - pivot[0];
  const y = point[1] - pivot[1];
  return [
    pivot[0] + x * Math.cos(angle) - y * Math.sin(angle),
    pivot[1] + x * Math.sin(angle) + y * Math.cos(angle),
  ];
}

const models = {
  A1: altitude,
  G33: euclid,
  G231: garfield,
  G253: gugu,
  A36: bhaskara,
  G9: perigal,
  G37: shear,
  G46: leonardo,
  A18: similar,
};
const RATIO = { G33: 0.64, A1: 0.64, G9: 0.64, G37: 0.64, G46: 0.64, A18: 0.64 };

// 상영관 장면 전용 그림(논증 도전 등 다른 방은 원래 그림을 쓴다)
const sceneOnly = { A66: ptolemy };
export function sceneDrawing(r) {
  const id = idOf(r);
  return sceneOnly[id] ? sceneOnly[id]() : stageDrawing(r);
}
// 그림 말풍선·화면 읽기 이름: 원전 문장은 질문의 답이 될 수 있어 장면 번호만 쓴다
export function sceneTitle(r, n) {
  return r.title + ' / ' + (n + 1) + '장면';
}

export function stageDrawing(r) {
  const id = idOf(r);
  return models[id] ? models[id](RATIO[id] || 0.75) : r.drawing;
}

function stageExtent(id, d, n) {
  if (d.pieces)
    return d.pieces.flatMap((piece) => Array.from({ length: 13 }, (_, i) => pieceAt(piece, i / 12)).flat());
  // 두 번 밀기: 밀린 평행사변형이 빗변 위로 c만큼 올라간다
  if (id === 'G37') {
    const top = d.points.H[1] - d.points.B[0];
    return [
      [0, top],
      [d.points.B[0], top],
    ];
  }
  if (id !== 'G253' || n !== 0) return [];
  const s = d.points.B[0];
  const over = ((Math.SQRT2 - 1) * s) / 2;
  return [
    [-over, -over],
    [s + over, s + over],
  ];
}

const captions = {
  G9: [
    '큰 직각변 정사각형의 중심 O를 지나도록 빗변과 평행한 선과 수직인 선을 긋습니다. 네 조각이 생깁니다.',
    '네 조각을 돌리지 않고 그대로 밀어서 빗변 정사각형의 네 모서리로 옮깁니다.',
    '가운데 빈 곳에 작은 직각변 정사각형을 밀어 넣으면 빗변 정사각형이 꼭 찹니다.',
  ],
  G37: [
    'H에서 빗변 정사각형까지 수선을 내리면 빗변 정사각형이 두 직사각형으로 나뉩니다.',
    '정사각형의 한 변을 고정한 채 옆으로 밉니다. 밑변과 높이가 그대로라 평행사변형의 넓이도 그대로입니다.',
    '한 번 더 밀어 직사각형으로 만들고 아래로 옮기면 빗변 정사각형 안의 직사각형과 꼭 겹칩니다.',
  ],
  G46: [
    '직각변 정사각형 둘에 삼각형 두 개를 붙이고 빗변 정사각형에도 삼각형 두 개를 붙여 육각형 두 개를 만듭니다.',
    '아래 육각형의 왼쪽 반쪽을 A를 중심으로 90° 돌리면 위 육각형의 반쪽과 꼭 겹칩니다. 각 육각형은 대칭이라 나머지 반쪽끼리도 합동입니다. 그래서 두 육각형의 넓이는 같습니다.',
    '두 육각형에서 똑같은 삼각형 두 개씩을 빼면 한쪽에는 빗변 정사각형이 다른 쪽에는 두 직각변 정사각형이 남습니다.',
  ],
  A18: [
    'B에서 빗변에 수직인 선을 세워 AH의 연장선과 만나는 점을 C라 합니다.',
    '삼각형 ABC를 AC를 따라 접으면 B는 D에 닿습니다.',
    '접어서 겹친 두 삼각형은 넓이가 같습니다. 두 넓이를 각각 계산해 같다고 놓습니다.',
  ],
  A1: [
    'H에서 빗변에 닿는 수선을 따라가세요.',
    '빗변의 양 끝을 각각 고정하고 원래 삼각형의 복사본을 뒤집어 줄이면 두 작은 삼각형에 포개집니다.',
    'AC와 CB를 차례로 이으면 AB가 됩니다. 두 식의 오른쪽에도 같은 덧셈이 나타납니다.',
  ],
  G33: [
    'H에서 내린 수선이 빗변 정사각형을 어디에서 나눌지 살펴보세요.',
    '녹색 삼각형은 A 주위로 돌고 주황색 삼각형은 B 주위로 돕니다. 두 회전의 크기는 각각 90°입니다.',
    '같은 색의 두 영역은 넓이가 같습니다. 빗변 위에서 두 직사각형을 합쳐 보세요.',
  ],
  G231: [
    '밑변을 D까지 연장한 뒤 DC를 세워 사다리꼴을 닫습니다.',
    '녹색 삼각형의 복사본을 돌려 옮겨 보세요. B에 표시되는 작은 직각은 가운데 삼각형의 각입니다.',
    '두 끝의 삼각형은 각각 ab/2입니다. 가운데 삼각형은 c²/2입니다.',
  ],
  G253: [
    '삼각형의 복사본을 큰 정사각형의 중심 주위로 90°씩 돌려 네 모서리에 놓습니다.',
    '네 빗변이 같은 길이로 이어집니다. 각 모서리에서 두 예각의 합은 90°이므로 안쪽 도형도 정사각형입니다.',
    '같은 네 삼각형을 옮겨 봅시다. 처음 빈칸은 c²입니다. 옮긴 뒤 두 빈칸의 넓이는 a²와 b²입니다.',
  ],
  A36: [
    '바깥 정사각형에서 네 삼각형을 차례로 짚어 보세요. 남는 정사각형은 ABCD입니다.',
    '안쪽 정사각형 HGEF에 네 삼각형을 더해도 같은 ABCD를 얻습니다.',
    '같은 넓이 c²를 두 번 셉니다. 두 식을 더하면 부호가 반대인 2ab가 사라집니다.',
  ],
};
export function sceneCaption(r, n) {
  const id = idOf(r);
  if (captions[id]) return captions[id][n];
  if (moreCaptions[id]) return moreCaptions[id][n];
  if (r.drawing.pieces)
    return [
      '숫자가 같은 조각의 출발 위치와 도착 자리를 찾아보세요.',
      '색과 번호가 같은 조각을 따라가세요. 점선은 조각이 도착할 자리입니다.',
      '도착한 조각들의 경계를 따라가며 빗변 정사각형이 어떻게 채워졌는지 확인하세요.',
    ][n];
  return '';
}

export function sceneFormula(r, n, d) {
  const p = d.points;
  if (moreFormulas[idOf(r)]) return moreFormulas[idOf(r)][n];
  switch (idOf(r)) {
    case 'A1':
      return ['HC ⟂ AB', 'BH² = AB × BC\nAH² = AB × AC', 'BH² + AH² = AB × (BC + AC) = AB²'][n];
    case 'G33':
      return [
        'HL ⟂ AB',
        '△HAC ≅ △GAB\n△HBK ≅ △DBA',
        'AB = ' +
          compact(distance(p.A, p.B)) +
          '　AH = ' +
          compact(distance(p.A, p.H)) +
          '　BH = ' +
          compact(distance(p.B, p.H)) +
          '\n[AGFH] = [AMLC] = ' +
          compact(lengthSquared(p.A, p.H)) +
          '\n[HBDE] = [MBKL] = ' +
          compact(lengthSquared(p.H, p.B)),
      ][n];
    case 'G231':
      return ['BD = AH　 DC = BH', '△AHB ≅ △BDC\nAB = BC　 ∠ABC = 90°', r.visual][n];
    case 'G9':
      return ['O = 큰 정사각형의 중심', '네 조각은 평행이동만 한다', r.visual][n];
    case 'G37':
      return ['HL ⟂ AB', '밑변과 높이가 같으면 넓이도 같다', r.visual][n];
    case 'G46':
      return ['육각형 = 정사각형 + 삼각형 2개', '반쪽 사각형끼리 합동', r.visual][n];
    case 'A18':
      return ['BC ⟂ AB', 'D = B를 AC에 대칭이동한 점', r.visual][n];
    case 'G253':
      return ['네 삼각형의 넓이 합 = 4 × ab/2', '[PQRS] = h²', 'h² = (a + b)² − 2ab = a² + b²'][n];
    case 'A36':
      return ['h² = (a + b)² − 2ab', 'h² = (b − a)² + 2ab', '2h² = (a + b)² + (b − a)² = 2a² + 2b²'][n];
    default:
      return n === 2 ? r.visual : '';
  }
}

function altitudeFrame(p, scene, t) {
  const leg = legRoles(p, 'H', 'A', 'B');
  if (scene === 0) return [line([p.H, between(p.H, p.C, t)])];
  if (scene === 1) {
    return [
      [p.A, p.B],
      [p.B, p.A],
    ].map(([pivot, other], i) => {
      const unitTowards = (q) => q.map((v, j) => (v - pivot[j]) / distance(q, pivot));
      const a = unitTowards(other),
        b = unitTowards(p.H);
      const sum = a.map((v, j) => v + b[j]);
      const axis = sum.map((v) => v / Math.hypot(...sum));
      const scale = 1 + (distance(p.H, pivot) / distance(other, pivot) - 1) * t;
      const projected = points(p, 'AHB').map((point) => {
        const delta = point.map((v, j) => v - pivot[j]);
        const along = delta[0] * axis[0] + delta[1] * axis[1];
        return axis.map(
          (v, j) => pivot[j] + scale * (along * v + (delta[j] - along * v) * Math.cos(t * Math.PI)),
        );
      });
      return face(projected, i, 0.48, i === 0 ? leg.A : leg.B);
    });
  }
  return [
    face(points(p, 'AHC'), 0, 0.28, leg.A),
    face(points(p, 'BHC'), 1, 0.28, leg.B),
    line([p.A, between(p.A, p.C, during(t, 0, 0.5))]),
    line([p.C, between(p.C, p.B, during(t, 0.5, 1))], 1),
    // 르장드르는 넓이 이동이 아니라 두 식의 합: 빗변 위 두 조각이 합쳐진다
    ...(t >= 0.97 ? [note(centroid(points(p, 'AHB')), 'AC + CB = AB')] : []),
  ];
}

function euclidFrame(p, scene, t) {
  const leg = legRoles(p, 'H', 'A', 'B');
  if (scene === 0)
    return [line([p.H, between(p.H, p.L, t)]), ...(t >= 0.97 ? [nameAt(p.M, 'M', [-11, 13]), nameAt(p.L, 'L', [0, 14])] : [])];
  if (scene === 1)
    return [
      face(
        points(p, 'HAC').map((v) => turn(v, p.A, (-t * Math.PI) / 2)),
        0,
        0.48,
        leg.A,
      ),
      face(
        points(p, 'HBK').map((v) => turn(v, p.B, (t * Math.PI) / 2)),
        1,
        0.48,
        leg.B,
      ),
    ];
  return [
    ...['AGFH', 'AMLC', 'HBDE', 'MBKL'].map((names, i) =>
      face(
        points(p, names),
        Math.floor(i / 2),
        0.15 + 0.48 * during(t, i * 0.18, 0.44 + i * 0.18),
        i < 2 ? leg.A : leg.B,
      ),
    ),
    ...(t >= 0.97 ? [note(between(p.A, p.K, 0.5))] : []),
  ];
}

function garfieldFrame(p, scene, t) {
  if (scene === 0)
    return [
      line([p.B, between(p.B, p.D, during(t, 0, 0.3))]),
      line([p.D, between(p.D, p.C, during(t, 0.3, 0.58))], 1),
      line([p.C, between(p.C, p.B, during(t, 0.58, 0.8))], 2),
      line([p.C, between(p.C, p.A, during(t, 0.8, 1))], 2),
    ];
  if (scene === 1) {
    const transform = { from: points(p, 'AHB'), to: points(p, 'BDC'), angle: -Math.PI / 2 };
    const side = distance(p.A, p.B);
    const ba = between(p.B, p.A, 0.13);
    const bc = between(p.B, p.C, (0.13 * side) / distance(p.C, p.B));
    const corner = ba.map((v, i) => v + bc[i] - p.B[i]);
    return [
      face(points(p, 'AHB'), 0, 0.23, 'tri'),
      face(pieceAt(transform, t), 0, 0.48, 'tri'),
      ...(t >= 0.97 ? [line([ba, corner, bc], 1)] : []),
    ];
  }
  return [
    ...['AHB', 'BCD', 'ABC'].map((s, i) =>
      face(points(p, s), i === 2 ? 1 : 0, 0.15 + 0.45 * during(t, i * 0.25, 0.5 + i * 0.25), i === 2 ? 'c' : 'tri'),
    ),
    ...(t >= 0.97 ? [note(centroid(points(p, 'ABC')))] : []),
  ];
}

function guguFrame(p, scene, t) {
  const corners = ['APS', 'BQP', 'CRQ', 'DSR'];
  if (scene === 0) {
    const center = between(p.A, p.C, 0.5);
    const completed = Math.min(3, Math.floor(3 * t));
    const shapes = corners.slice(0, completed + 1).map((s, i) => face(points(p, s), i, 0.48, 'tri'));
    if (completed < 3) {
      const partial = 3 * t - completed;
      shapes.push(
        face(
          points(p, corners[completed]).map((v) => turn(v, center, (partial * Math.PI) / 2)),
          completed + 1,
          0.48,
          'tri',
        ),
      );
    }
    return shapes;
  }
  if (scene === 1) return [face(points(p, 'PQRS'), 0, 0.2 + 0.42 * t, 'c'), outline(p, 'PQRS', 1)];
  const a = p.P[0],
    b = p.S[1],
    s = p.B[0];
  const shifts = [
    [0, a],
    [0, 0],
    [-b, 0],
    [a, -b],
  ];
  const moving = corners.map((names, i) =>
    face(
      points(p, names).map(([x, y]) => [x + shifts[i][0] * t, y + shifts[i][1] * t]),
      i,
      0.66,
      'tri',
    ),
  );
  return [
    face(
      [
        [0, 0],
        [a, 0],
        [a, a],
        [0, a],
      ],
      0,
      0.45 * t,
      'a',
    ),
    face(
      [
        [a, a],
        [s, a],
        [s, s],
        [a, s],
      ],
      1,
      0.45 * t,
      'b',
    ),
    ...moving,
    ...(t > 0.83
      ? [
          { kind: 'text', pts: [[a / 2, a / 2]], text: 'a²', light: true },
          { kind: 'text', pts: [[(a + s) / 2, (a + s) / 2]], text: 'b²', light: true },
        ]
      : []),
    ...(t >= 0.97 ? [note([(a + s) / 2, (a + s) / 2 + (s - a) * 0.28])] : []),
  ];
}

function bhaskaraFrame(p, scene, t) {
  if (scene === 2)
    return [
      outline(p, 'PQRS', 1),
      outline(p, 'HGEF', 0),
      outline(p, 'ABCD', 2),
      ...(t >= 0.97 ? [note(between(p.A, p.C, 0.5))] : []),
    ];
  const triangles = scene === 0 ? ['ABP', 'BCQ', 'CDR', 'DAS'] : ['ABH', 'BCG', 'CDE', 'DAF'];
  return [
    outline(p, scene === 0 ? 'PQRS' : 'ABCD', 1),
    face(points(p, scene === 0 ? 'ABCD' : 'HGEF'), 0, 0.3, scene === 0 ? 'c' : undefined),
    ...triangles.map((s, i) => face(points(p, s), 1, 0.1 + 0.52 * during(t, i / 5, (i + 2) / 5), 'tri')),
  ];
}

const plus = (p, q, k = 1) => [p[0] + q[0] * k, p[1] + q[1] * k];
const minus = (p, q) => [p[0] - q[0], p[1] - q[1]];
// 축에 나란한 반평면(axis 좌표가 k 이상·이하)으로 다각형 자르기
function clipHalf(poly, axis, k, sign) {
  const out = [];
  poly.forEach((v, i) => {
    const w = poly[(i + 1) % poly.length];
    const a = sign * (v[axis] - k),
      b = sign * (w[axis] - k);
    if (a >= 0) out.push(v);
    if (a >= 0 !== b >= 0) {
      const s = a / (a - b);
      out.push([v[0] + (w[0] - v[0]) * s, v[1] + (w[1] - v[1]) * s]);
    }
  });
  return out;
}

// 페리갈(G9): 큰 정사각형의 네 조각을 돌리지 않고 밀어서 빗변 정사각형 네 모서리로, 작은 정사각형은 가운데로
function perigalFrame(p, scene, t) {
  const leg = legRoles(p, 'H', 'A', 'B');
  const leftBig = distance(p.A, p.H) >= distance(p.H, p.B);
  const bigRole = leftBig ? leg.A : leg.B,
    smallRole = leftBig ? leg.B : leg.A;
  const square = points(p, leftBig ? 'AGFH' : 'HBDE');
  const pieces = [
    [1, 1],
    [-1, 1],
    [1, -1],
    [-1, -1],
  ].map(([sx, sy]) => {
    const part = clipHalf(clipHalf(square, 0, p.O[0], sx), 1, p.O[1], sy);
    const corner = [sx > 0 ? p.A[0] : p.K[0], sy > 0 ? p.A[1] : p.K[1]];
    return { from: part, to: part.map((v) => plus(v, minus(corner, p.O))), angle: 0 };
  });
  const piece = (pts, i, opacity) => ({ ...face(pts, i, opacity, bigRole), piece: true });
  if (scene === 0)
    return [
      ...pieces.map((pc, i) => piece(pc.from, i, 0.2 + 0.42 * during(t, 0.5, 1))),
      line([p.P, between(p.P, p.R, during(t, 0, 0.5))], 2),
      line([p.Q, between(p.Q, p.S, during(t, 0, 0.5))], 2),
    ];
  if (scene === 1)
    return [
      ...pieces.map((pc, i) => piece(pieceAt(pc, during(t, i * 0.2, 0.4 + i * 0.2)), i, 0.62)),
      ...pieces.map((pc) => ({ ...line([...pc.to, pc.to[0]], 0), dashed: true })),
    ];
  const small = points(p, leftBig ? 'HBDE' : 'AGFH');
  const shift = minus(between(p.A, p.K, 0.5), centroid(small));
  return [
    ...pieces.map((pc, i) => piece(pc.to, i, 0.62)),
    { ...face(small.map((v) => plus(v, shift, t)), 0, 0.62, smallRole), small: true },
    ...(t >= 0.97 ? [note(plus(between(p.C, p.K, 0.5), [0, distance(p.A, p.B) * 0.1]))] : []),
  ];
}

// 하우프(G37): 정사각형을 한 변을 고정한 채 밀어 평행사변형으로, 다시 밀고 내려서 빗변 정사각형 안의 직사각형으로
function shearFrame(p, scene, t) {
  const leg = legRoles(p, 'H', 'A', 'B');
  const up = [0, -distance(p.A, p.B)];
  const Gp = plus(p.A, up),
    Dp = plus(p.B, up);
  const sL = minus(Gp, p.G),
    sR = minus(Dp, p.D);
  if (scene === 0)
    return [
      face(points(p, 'AGFH'), 0, 0.48, leg.A),
      face(points(p, 'HBDE'), 1, 0.48, leg.B),
      line([p.H, between(p.H, p.L, t)], 2),
    ];
  if (scene === 1)
    return [
      face([p.A, plus(p.G, sL, t), plus(p.F, sL, t), p.H], 0, 0.48, leg.A),
      face([p.H, p.B, plus(p.D, sR, t), plus(p.E, sR, t)], 1, 0.48, leg.B),
      line([p.H, p.L], 2),
    ];
  const u1 = during(t, 0, 0.5),
    down = [0, distance(p.A, p.B) * during(t, 0.5, 1)];
  const toM = minus(p.M, p.H);
  const left = [p.A, Gp, plus(plus(p.F, sL), toM, u1), plus(p.H, toM, u1)].map((v) => plus(v, down));
  const right = [plus(p.H, toM, u1), p.B, Dp, plus(plus(p.E, sR), toM, u1)].map((v) => plus(v, down));
  return [
    face(left, 0, 0.55, leg.A),
    face(right, 1, 0.55, leg.B),
    ...(t >= 0.97 ? [note(between(p.A, p.K, 0.5))] : []),
  ];
}

// 레오나르도(G46): 두 육각형, 아래 육각형의 반쪽 AHLC를 A 중심으로 90° 돌리면 위 육각형의 반쪽 AGDB에 겹친다
function leonardoFrame(p, scene, t) {
  const leg = legRoles(p, 'H', 'A', 'B');
  const grow = scene === 0 ? t : 1;
  const tri = scene === 2 ? 0.4 * (1 - t) : 0.4 * grow;
  const dim = scene === 1 ? 0.6 : 1;
  const shapes = [
    face(points(p, 'AGFH'), 0, 0.5 * grow * dim, leg.A),
    face(points(p, 'HBDE'), 1, 0.5 * grow * dim, leg.B),
    face(points(p, 'ABKC'), 2, 0.5 * grow * dim, 'c'),
    face(points(p, 'ABH'), 0, tri * dim, 'tri'),
    face(points(p, 'FHE'), 0, tri * dim, 'tri'),
    face(points(p, 'CLK'), 0, tri * dim, 'tri'),
    line(points(p, 'AGFEDBA'), 1),
    line(points(p, 'AHBKLCA'), 2),
  ];
  if (scene === 1)
    shapes.push(
      ...(t >= 0.97 ? [{ ...line(points(p, 'AGDBA'), 3), dashed: true }] : []),
      { ...face(points(p, 'AHLC').map((v) => turn(v, p.A, (-t * Math.PI) / 2)), 3, 0.62), moving: true },
    );
  if (scene === 2 && t >= 0.97) shapes.push(note(between(p.A, p.K, 0.5)));
  return shapes;
}

// 접어서 같은 넓이(A18): 삼각형 ABC를 AC를 따라 접으면 B가 D에 닿는다
function foldFrame(p, scene, t) {
  if (scene === 0)
    return [
      face(points(p, 'ABH'), 0, 0.3, 'tri'),
      line([p.B, between(p.B, p.C, t)], 1),
      line([p.H, between(p.H, p.C, t)], 2),
    ];
  if (scene === 1) {
    const u = minus(p.C, p.A),
      s = ((p.B[0] - p.A[0]) * u[0] + (p.B[1] - p.A[1]) * u[1]) / (u[0] ** 2 + u[1] ** 2);
    const foot = plus(p.A, u, s);
    const Bt = plus(foot, minus(p.B, foot), Math.cos(Math.PI * t));
    return [
      face(points(p, 'ABC'), 0, 0.18),
      { ...face([p.A, Bt, p.C], 0, 0.55), moving: true },
      ...(t >= 0.97 ? [nameAt(p.D, 'D')] : []),
    ];
  }
  return [
    face(points(p, 'ABC'), 0, 0.2 + 0.35 * t),
    face(points(p, 'ADC'), 0, 0.2 + 0.35 * t),
    ...(t >= 0.97 ? [note(centroid(points(p, 'ADC')))] : []),
  ];
}

const frames = {
  G9: perigalFrame,
  G37: shearFrame,
  G46: leonardoFrame,
  A18: foldFrame,
  A1: altitudeFrame,
  G33: euclidFrame,
  G231: garfieldFrame,
  G253: guguFrame,
  A36: bhaskaraFrame,
  ...moreFrames,
};
export function sceneShapes(id, d, scene, fraction) {
  const t = eased(clamp(fraction));
  if (frames[id]) return frames[id](d.points, scene, t);
  if (!d.pieces) return [];
  const progress = scene === 1 ? t : scene === 0 ? 0 : 1;
  const all = d.pieces.flatMap((piece) => piece.to);
  // 조각 번호와 겹치지 않게 빗변 정사각형 바깥 아래쪽에 쓴다
  const xs = all.map((v) => v[0]),
    ys = all.map((v) => v[1]);
  const below = [(Math.min(...xs) + Math.max(...xs)) / 2, Math.max(...ys) + (Math.max(...ys) - Math.min(...ys)) * 0.1];
  const tail = scene === 2 && t >= 0.97 ? [note(below)] : [];
  return [...d.pieces.flatMap((piece, i) => {
    const pts = pieceAt(piece, progress);
    const centroid = pts.reduce((a, v) => a.map((n, j) => n + v[j] / pts.length), [0, 0]);
    return [
      { ...line([...piece.to, piece.to[0]], i), dashed: true },
      face(pts, i, 0.82),
      { kind: 'text', pts: [centroid], ink: i, text: piece.label },
    ];
  }), ...tail];
}

function paint(panel, map, shapes, dark = true) {
  const ink = BOARD_INK[dark ? 'dark' : 'light'];
  const nodes = shapes.map((shape) => {
    const rc = ROLE_COLORS[dark ? 'dark' : 'light'];
    const tints = dark ? palette : lightPalette;
    const color = shape.role ? (shape.role === 'tri' ? rc.tri : rc[shape.role].fill) : tints[shape.ink % tints.length];
    const edge = shape.role ? (shape.role === 'tri' ? rc.neutral : rc[shape.role].edge) : color;
    const mapped = shape.pts.map(map);
    if (shape.note)
      return svgElement(
        'text',
        {
          x: mapped[0][0],
          y: mapped[0][1],
          fill: ink.label,
          stroke: ink.halo,
          'stroke-width': 4,
          'paint-order': 'stroke',
          'text-anchor': 'middle',
          'dominant-baseline': 'central',
          'font-weight': '700',
          'font-size': 16,
          class: 'scene-note',
        },
        shape.text,
      );
    // 장면 끝에 나타나는 점 이름: 원래 그림의 점 이름과 같은 모양
    if (shape.point)
      return svgElement(
        'text',
        {
          x: mapped[0][0] + shape.offset[0],
          y: mapped[0][1] + shape.offset[1],
          'text-anchor': 'middle',
          'dominant-baseline': 'central',
          'font-size': 13.2,
          'font-family': 'Georgia, serif',
          'font-weight': 650,
          fill: ink.label,
          stroke: ink.halo,
          'stroke-width': 3,
          'paint-order': 'stroke',
        },
        shape.text,
      );
    if (shape.kind === 'text')
      return svgElement(
        'text',
        {
          x: mapped[0][0],
          y: mapped[0][1],
          fill: shape.light && dark ? '#fff5df' : '#102e35',
          'text-anchor': 'middle',
          'dominant-baseline': 'central',
          'font-weight': '700',
          'font-size': shape.light ? 18 : 12,
        },
        shape.text,
      );
    const node = svgElement(shape.kind, {
      points: mapped.map((v) => v.join(' ')).join(' '),
      fill: shape.kind === 'polygon' ? color : 'none',
      'fill-opacity': (shape.opacity ?? 0) * (shape.role === 'tri' ? 0.55 : 1),
      stroke: edge,
      'stroke-width': shape.kind === 'polygon' ? 1.25 : 3,
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
    });
    if (shape.dashed) {
      node.setAttribute('stroke-dasharray', '4 4');
      node.setAttribute('stroke-width', 1.2);
    }
    return node;
  });
  panel.replaceChildren(...nodes);
}

export function sceneIllustration(r, d, n, compactView = false, dark = true) {
  const id = idOf(r);
  let updateMotion;
  const dynamic = !!(frames[id] || d.pieces);
  let base = moreFrames[id] ? moreBase(id, d, n) : d;
  if (id === 'G253' && n !== 1)
    base = { ...d, lines: ['AB', 'BC', 'CD', 'DA'], regions: [], labels: ['A', 'B', 'C', 'D'] };
  if (id === 'A1' && n === 0) base = { ...d, lines: ['AB', 'BH', 'HA'], regions: [] };
  if (id === 'G33' && n === 0)
    base = {
      ...d,
      lines: d.lines.filter((s) => s !== 'HL'),
      labels: Object.keys(d.points).filter((k) => k !== 'M' && k !== 'L'),
      regions: (d.regions || []).filter((s) => !/[ML]/.test(s)),
      hidden: ['M', 'L'],
    };
  if (id === 'A18' && n === 1)
    base = {
      ...d,
      lines: d.lines.filter((s) => !s.includes('D')),
      labels: Object.keys(d.points).filter((k) => k !== 'D'),
      hidden: ['D'],
    };
  if (id === 'G231' && n === 0) base = { ...d, lines: ['AH', 'HB', 'BA'], regions: ['AHB'] };
  if (id === 'A36' && n < 2) {
    const inner = n === 0 ? 'ABCD' : 'HGEF';
    const outer = n === 0 ? 'PQRS' : 'ABCD';
    base = { ...d, lines: [], regions: [], labels: Array.from(outer + inner) };
  }
  const svg = geometry(base, sceneTitle(r, n), {
    sentence: base.sentence ?? r.steps[n],
    dark,
    trace: !dynamic,
    extraExtent: stageExtent(id, d, n),
    width: compactView && !d.panels ? 340 : 455,
    overlay: dynamic
      ? (panel, map) => {
          const overlay = svgElement('g', { 'aria-hidden': 'true' });
          panel.append(overlay);
          updateMotion = (t) => paint(overlay, map, sceneShapes(id, d, n, t), dark);
        }
      : undefined,
  });
  return {
    svg,
    update(t) {
      if (updateMotion) updateMotion(t);
      else svg.style.setProperty('--scene-trace', String(1 - eased(t)));
    },
  };
}

// 도감 그림 자리에서 한 장면을 2.4초 동안 움직여 보인다. 움직임 줄이기 설정이면 바로 끝 장면.
export function playScene(container, record, n, { reduce = false, dark = true } = {}) {
  const scene = sceneController(container, record, n, { reduce, dark });
  scene.play();
  return scene.stop;
}

// 장면을 시작 모습(t=0)에 멈춰 그려 두고, play() 하면 2.4초 재생 뒤 onDone() 을 한 번 부른다.
// 움직임 줄이기거나 프레임 함수가 없으면 바로 끝 장면. stop() 뒤에는 아무것도 하지 않는다.
export function sceneController(container, record, n, { reduce = false, dark = true, onDone = () => {} } = {}) {
  const illustration = sceneIllustration(record, sceneDrawing(record), n, false, dark);
  container.replaceChildren(illustration.svg);
  illustration.update(0);
  let handle = 0,
    stopped = false,
    played = false;
  const end = () => {
    if (!stopped) onDone();
  };
  return {
    play() {
      if (stopped || played) return;
      played = true;
      if (reduce || typeof requestAnimationFrame !== 'function') {
        illustration.update(1);
        return end();
      }
      let start = 0;
      const tick = (now) => {
        if (stopped) return;
        if (!start) start = now;
        const t = Math.min(1, (now - start) / 2400);
        illustration.update(t);
        if (t < 1) handle = requestAnimationFrame(tick);
        else end();
      };
      handle = requestAnimationFrame(tick);
    },
    stop() {
      stopped = true;
      if (typeof cancelAnimationFrame === 'function') cancelAnimationFrame(handle);
    },
  };
}
