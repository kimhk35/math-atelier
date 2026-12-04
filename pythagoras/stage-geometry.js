import { altitude, bhaskara, euclid, garfield, geometry, gugu, pieceAt, svgElement } from './diagram.js';
import { idOf } from './elements.js';
import { ROLE_COLORS } from './palette.js';

// 상영관 대표 증명(도감에서 '움직여 보기'가 되는 증명)
export const STAGE_IDS = ['G33', 'G253', 'G231', 'A1', 'A36', 'G16'];

const palette = ['#76e1c8', '#ffc781', '#a8c8ff', '#eba5ba', '#c1d38b', '#c9b7ee', '#80cfe5', '#f1d77e'];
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
const outline = (p, names, ink) => line(points(p, names + names[0]), ink);

function turn(point, pivot, angle) {
  const x = point[0] - pivot[0];
  const y = point[1] - pivot[1];
  return [
    pivot[0] + x * Math.cos(angle) - y * Math.sin(angle),
    pivot[1] + x * Math.sin(angle) + y * Math.cos(angle),
  ];
}

const models = { A1: altitude, G33: euclid, G231: garfield, G253: gugu, A36: bhaskara };

export function stageDrawing(r) {
  const id = idOf(r);
  return models[id] ? models[id](id === 'G33' || id === 'A1' ? 0.64 : 0.75) : r.drawing;
}

function stageExtent(id, d, n) {
  if (d.pieces)
    return d.pieces.flatMap((piece) => Array.from({ length: 13 }, (_, i) => pieceAt(piece, i / 12)).flat());
  if (id !== 'G253' || n !== 0) return [];
  const s = d.points.B[0];
  const over = ((Math.SQRT2 - 1) * s) / 2;
  return [
    [-over, -over],
    [s + over, s + over],
  ];
}

const captions = {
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
    '두 끝의 삼각형은 각각 ab/2입니다. 가운데 삼각형은 h²/2입니다.',
  ],
  G253: [
    '삼각형의 복사본을 큰 정사각형의 중심 주위로 90°씩 돌려 네 모서리에 놓습니다.',
    '네 빗변이 같은 길이로 이어집니다. 각 모서리에서 두 예각의 합은 90°이므로 안쪽 도형도 정사각형입니다.',
    '같은 네 삼각형을 옮겨 봅시다. 처음 빈칸은 h²입니다. 옮긴 뒤 두 빈칸의 넓이는 a²와 b²입니다.',
  ],
  A36: [
    '바깥 정사각형에서 네 삼각형을 차례로 짚어 보세요. 남는 정사각형은 ABCD입니다.',
    '안쪽 정사각형 HGEF에 네 삼각형을 더해도 같은 ABCD를 얻습니다.',
    '같은 넓이 h²를 두 번 셉니다. 두 식을 더하면 부호가 반대인 2ab가 사라집니다.',
  ],
};
export function sceneCaption(r, n) {
  const id = idOf(r);
  if (captions[id]) return captions[id][n];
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
  if (scene === 0) return [line([p.H, between(p.H, p.L, t)])];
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
      line([ba, corner, bc], 1),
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

const frames = {
  A1: altitudeFrame,
  G33: euclidFrame,
  G231: garfieldFrame,
  G253: guguFrame,
  A36: bhaskaraFrame,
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

function paint(panel, map, shapes) {
  const nodes = shapes.map((shape) => {
    const rc = ROLE_COLORS.dark;
    const color = shape.role ? (shape.role === 'tri' ? rc.tri : rc[shape.role].fill) : palette[shape.ink % palette.length];
    const edge = shape.role ? (shape.role === 'tri' ? rc.neutral : rc[shape.role].edge) : color;
    const mapped = shape.pts.map(map);
    if (shape.note)
      return svgElement(
        'text',
        {
          x: mapped[0][0],
          y: mapped[0][1],
          fill: '#fff5df',
          stroke: '#12343b',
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
    if (shape.kind === 'text')
      return svgElement(
        'text',
        {
          x: mapped[0][0],
          y: mapped[0][1],
          fill: shape.light ? '#fff5df' : '#102e35',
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

export function sceneIllustration(r, d, n, compactView = false) {
  const id = idOf(r);
  let updateMotion;
  const dynamic = !!(frames[id] || d.pieces);
  let base = d;
  if (id === 'G253' && n !== 1)
    base = { ...d, lines: ['AB', 'BC', 'CD', 'DA'], regions: [], labels: ['A', 'B', 'C', 'D'] };
  if (id === 'A1' && n === 0) base = { ...d, lines: ['AB', 'BH', 'HA'], regions: [] };
  if (id === 'G33' && n === 0) base = { ...d, lines: d.lines.filter((s) => s !== 'HL') };
  if (id === 'G231' && n === 0) base = { ...d, lines: ['AH', 'HB', 'BA'], regions: ['AHB'] };
  if (id === 'A36' && n < 2) {
    const inner = n === 0 ? 'ABCD' : 'HGEF';
    const outer = n === 0 ? 'PQRS' : 'ABCD';
    base = { ...d, lines: [], regions: [], labels: Array.from(outer + inner) };
  }
  const svg = geometry(base, r.title + ' / ' + r.steps[n], {
    sentence: r.steps[n],
    trace: !dynamic,
    extraExtent: stageExtent(id, d, n),
    width: compactView && !d.panels ? 340 : 455,
    overlay: dynamic
      ? (panel, map) => {
          const overlay = svgElement('g', { 'aria-hidden': 'true' });
          panel.append(overlay);
          updateMotion = (t) => paint(overlay, map, sceneShapes(id, d, n, t));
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
export function playScene(container, record, n, { reduce = false } = {}) {
  const illustration = sceneIllustration(record, stageDrawing(record), n);
  container.replaceChildren(illustration.svg);
  if (reduce || typeof requestAnimationFrame !== 'function') {
    illustration.update(1);
    return () => {};
  }
  let handle = 0,
    start = 0,
    stopped = false;
  illustration.update(0);
  const tick = (now) => {
    if (stopped) return;
    if (!start) start = now;
    const t = Math.min(1, (now - start) / 2400);
    illustration.update(t);
    if (t < 1) handle = requestAnimationFrame(tick);
  };
  handle = requestAnimationFrame(tick);
  return () => {
    stopped = true;
    cancelAnimationFrame(handle);
  };
}
