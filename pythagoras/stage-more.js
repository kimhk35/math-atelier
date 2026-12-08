// 4차 확장: 예측 질문용 새 움직이는 장면 4개
//   G56 같은 큰 정사각형에서 네 삼각형 빼기 / A82 한 직각변을 반지름으로 한 원과 접선
//   G82 파푸스의 평행사변형 / A66 프톨레마이오스 정리를 직사각형에 적용
// 장면 모양은 stage-geometry.js 의 frames 와 같은 약속(face·line·note·nameAt)을 따른다.

const clamp = (x) => Math.max(0, Math.min(1, x));
const during = (t, start, end) => clamp((t - start) / (end - start));
const between = (p, q, t) => p.map((v, i) => v + t * (q[i] - v));
const centroid = (pts) => pts.reduce((a, v) => a.map((n, j) => n + v[j] / pts.length), [0, 0]);
const pick = (p, names) => Array.from(names, (n) => p[n]);
const face = (pts, ink = 0, opacity = 0.48, role) => ({ kind: 'polygon', pts, ink, opacity, role });
const line = (pts, ink = 0) => ({ kind: 'polyline', pts, ink });
const note = (at, text = '넓이 그대로') => ({ kind: 'text', pts: [at], text, note: true });
const nameAt = (at, text, offset = [0, -14]) => ({ kind: 'text', pts: [at], text, point: true, offset });
const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
const legRoles = (p, R, X, Y) => (dist(p[R], p[X]) <= dist(p[R], p[Y]) ? { [X]: 'a', [Y]: 'b' } : { [X]: 'b', [Y]: 'a' });

function rotate(v, c, angle) {
  const x = v[0] - c[0],
    y = v[1] - c[1];
  return [c[0] + x * Math.cos(angle) - y * Math.sin(angle), c[1] + x * Math.sin(angle) + y * Math.cos(angle)];
}
// 합동이고 방향이 같은 두 삼각형: 출발 삼각형을 무게중심 둘레로 돌리며 밀어 도착 삼각형에 겹친다(넓이 그대로)
function glide(from, to, s) {
  const dir = (tri) => Math.atan2(tri[1][1] - tri[0][1], tri[1][0] - tri[0][0]);
  let angle = dir(to) - dir(from);
  angle = Math.atan2(Math.sin(angle), Math.cos(angle));
  const c0 = centroid(from),
    c1 = centroid(to);
  const shift = between(c0, c1, s);
  return from.map((v) => {
    const r = rotate(v, c0, angle * s);
    return [r[0] - c0[0] + shift[0], r[1] - c0[1] + shift[1]];
  });
}
// 꼭짓점 pivot 의 두 반직선을 맞바꾸는 축으로 뒤집으며 k배 늘인다(닮음)
function flipScale(pivot, pts, rayA, rayB, k, t) {
  const unit = (q) => {
    const v = [q[0] - pivot[0], q[1] - pivot[1]];
    const n = Math.hypot(...v);
    return [v[0] / n, v[1] / n];
  };
  const a = unit(rayA),
    b = unit(rayB);
  const sum = [a[0] + b[0], a[1] + b[1]];
  const axis = sum.map((v) => v / Math.hypot(...sum));
  const scale = 1 + (k - 1) * t;
  return pts.map((point) => {
    const delta = [point[0] - pivot[0], point[1] - pivot[1]];
    const along = delta[0] * axis[0] + delta[1] * axis[1];
    return axis.map((v, j) => pivot[j] + scale * (along * v + (delta[j] - along * v) * Math.cos(t * Math.PI)));
  });
}

// G56: [직각 꼭짓점, 긴 직각변 끝, 짧은 직각변 끝] 순서로 짝지은 세 삼각형(모두 같은 방향이라 뒤집지 않는다)
const G56_MOVES = [
  ['LCA', 'PBA'],
  ['MKC', 'FHO'],
  ['NBK', 'EOH'],
];
function g56Frame(p, scene, t) {
  const leg = legRoles(p, 'H', 'A', 'B');
  const first = ['ALC', 'CMK', 'KNB'];
  if (scene === 0)
    return [face(pick(p, 'ABKC'), 2, 0.5 * t, 'c'), face(pick(p, 'ABH'), 0, 0.48 * t, 'tri'), ...first.map((n) => face(pick(p, n), 0, 0.48 * t, 'tri'))];
  if (scene === 1)
    return [
      face(pick(p, 'ABKC'), 2, 0.22, 'c'),
      face(pick(p, 'ABH'), 0, 0.48, 'tri'),
      ...(t >= 0.97 ? G56_MOVES.map(([, to], i) => ({ ...line([...pick(p, to), p[to[0]]], i + 1), dashed: true })) : []),
      ...G56_MOVES.map(([from, to], i) => ({
        ...face(glide(pick(p, from), pick(p, to), during(t, i * 0.2, 0.4 + i * 0.2)), i + 1, 0.62),
        moving: true,
      })),
    ];
  const fade = 0.48 * (1 - t);
  return [
    face(pick(p, 'ABKC'), 2, 0.5, 'c'),
    face(pick(p, 'AGFH'), 0, 0.5, leg.A),
    face(pick(p, 'HBDE'), 1, 0.5, leg.B),
    ...['ABH', 'ALC', 'CMK', 'KNB', 'ABP', 'HFO', 'HEO'].map((n) => face(pick(p, n), 0, fade, 'tri')),
    ...(t >= 0.97 ? [note(centroid(pick(p, 'ABKC')))] : []),
  ];
}

// A82: A 중심, 반지름 AH = b 인 원. BH는 접선, 삼각형 BHC ∽ 삼각형 BDH
function a82Frame(p, scene, t) {
  if (scene === 0) {
    const out = [p.H[0] + (p.H[0] - p.B[0]) * t, p.H[1] + (p.H[1] - p.B[1]) * t];
    return [line([p.A, p.H], 0), line([out, between(p.H, p.B, Math.max(t, 0.001))], 1), ...(t >= 0.97 ? [nameAt(p.C, 'C', [0, 14]), nameAt(p.D, 'D', [0, 14])] : [])];
  }
  // 질문 화면(t=0)에는 도착 삼각형 BDH를 그리지 않는다
  if (scene === 1)
    return [
      ...(t >= 0.97 ? [{ ...line([...pick(p, 'BDH'), p.B], 1), dashed: true }] : []),
      { ...face(flipScale(p.B, pick(p, 'BHC'), p.A, p.H, dist(p.B, p.H) / dist(p.B, p.C), t), 0, 0.6), moving: true },
    ];
  // BD를 먼저 그리고 그 위에 BC를 그려 짧은 BC가 가려지지 않게 한다
  return [
    line([p.B, between(p.B, p.H, during(t, 0, 0.3))], 0),
    line([p.B, between(p.B, p.D, during(t, 0.6, 0.95))], 3),
    line([p.B, between(p.B, p.C, during(t, 0.3, 0.6))], 2),
    ...(t >= 0.97 ? [note([(p.A[0] + p.B[0]) / 2, p.A[1] + dist(p.A, p.H) * 0.62], 'a² = c² − b²')] : []),
  ];
}

// G82(파푸스): 원전 순서대로
//   장면 1: GF·DE 연장선의 교점 L과 선분 HL
//   장면 2: 육각형 AHBKLC의 꼭대기 삼각형 CLK를 ABH 자리로 내리면 빗변 정사각형 → 육각형은 HL로 두 평행사변형
//   장면 3: 두 직각변 정사각형을 밀어 두 평행사변형과 겹친다(넓이 그대로)
function g82Frame(p, scene, t) {
  const leg = legRoles(p, 'H', 'A', 'B');
  if (scene === 0)
    return [
      line([p.F, between(p.F, p.L, during(t, 0, 0.6))], 0),
      line([p.E, between(p.E, p.L, during(t, 0, 0.6))], 1),
      ...(t >= 0.6 ? [line([p.H, between(p.H, p.L, during(t, 0.6, 0.95))], 2)] : []),
      ...(t >= 0.97 ? [nameAt(p.L, 'L')] : []),
    ];
  if (scene === 1) {
    const drop = [p.H[0] - p.L[0], p.H[1] - p.L[1]];
    const slide = (v) => [v[0] + drop[0] * t, v[1] + drop[1] * t];
    return [
      face(pick(p, 'AHLC'), 0, 0.3 * (1 - t), leg.A),
      face(pick(p, 'HBKL'), 1, 0.3 * (1 - t), leg.B),
      face(pick(p, 'ABKC'), 2, 0.42 * t, 'c'),
      { ...face(pick(p, 'CLK').map(slide), 2, 0.62 * (1 - t), 'c'), moving: true },
      ...(t >= 0.97 ? [line([...pick(p, 'ABKC'), p.A], 2)] : []),
    ];
  }
  const s1 = during(t, 0, 0.45),
    s2 = during(t, 0.55, 1);
  const left = [p.A, p.H, between(p.F, p.L, s1), between(p.G, p.C, s1)];
  const right = [p.H, p.B, between(p.D, p.K, s2), between(p.E, p.L, s2)];
  return [
    { ...line([...pick(p, 'AHFG'), p.A], 0), dashed: true },
    { ...line([...pick(p, 'HBDE'), p.H], 1), dashed: true },
    { ...face(left, 0, 0.55, leg.A), moving: true },
    { ...face(right, 1, 0.55, leg.B), moving: true },
    ...(t >= 0.97 ? [note(between(between(p.C, p.K, 0.5), between(p.A, p.B, 0.5), 0.3))] : []),
  ];
}

// A66(프톨레마이오스): 반지름 2.5인 원에 내접한 직사각형 ABCD(가로 4, 세로 3). 원전 순서대로
//   장면 1: 원에 내접한 사각형과 두 대각선 / 장면 2: 마주 보는 변의 두 짝 / 장면 3: 직사각형으로 바꿔 결론
const RADIUS = 2.5;
const CENTER = [2, 1.5];
const BASE_ANGLES = { A: Math.atan2(-1.5, -2), B: Math.atan2(-1.5, 2), C: Math.atan2(1.5, 2), D: Math.atan2(1.5, -2) };
const SHIFT = { A: 0, B: 0.42, C: -0.3, D: 0.36 };
export function ptolemy() {
  const on = (a) => [CENTER[0] + RADIUS * Math.cos(a), CENTER[1] + RADIUS * Math.sin(a)];
  return {
    points: { A: on(BASE_ANGLES.A), B: on(BASE_ANGLES.B), C: on(BASE_ANGLES.C), D: on(BASE_ANGLES.D), O: CENTER },
    lines: ['AB', 'BC', 'CD', 'DA', 'AC', 'BD'],
    circles: [['O', 'A']],
    regions: [],
    labels: ['A', 'B', 'C', 'D'],
  };
}
function quadAt(k) {
  return ['A', 'B', 'C', 'D'].map((n) => {
    const a = BASE_ANGLES[n] + SHIFT[n] * k;
    return [CENTER[0] + RADIUS * Math.cos(a), CENTER[1] + RADIUS * Math.sin(a)];
  });
}
function a66Frame(p, scene, t) {
  const outward = (v) => {
    const d = [v[0] - CENTER[0], v[1] - CENTER[1]];
    const n = Math.hypot(...d);
    return [(d[0] / n) * 16, (d[1] / n) * 16];
  };
  const q = scene === 2 ? quadAt(1 - during(t, 0, 0.6)) : quadAt(1);
  const grow = scene === 0 ? t : 1;
  const [A, B, C, D] = q;
  const shapes = [
    { ...face(q, 0, 0.12), quad: true },
    line([A, between(A, C, grow)], 1),
    line([B, between(B, D, grow)], 1),
    line([...q, A], 0),
  ];
  if (scene === 1)
    shapes.push(
      line([A, between(A, D, during(t, 0, 0.45))], 2),
      line([B, between(B, C, during(t, 0, 0.45))], 2),
      line([A, between(A, B, during(t, 0.5, 0.95))], 3),
      line([D, between(D, C, during(t, 0.5, 0.95))], 3),
    );
  if (scene === 2) {
    const end = during(t, 0.6, 1);
    shapes.push(face([A, B, C], 0, 0.3 * end, 'tri'), line([A, C], 1));
    if (t >= 0.97) shapes.push(nameAt(CENTER, 'O', [14, -10]), note([CENTER[0], 3.55], 'AC² = BC² + AB²'));
  }
  return [...shapes, ...q.map((v, i) => nameAt(v, 'ABCD'[i], outward(v)))];
}

export const moreFrames = { G56: g56Frame, A82: a82Frame, G82: g82Frame, A66: a66Frame };

// 질문 화면(장면 시작)에서 답이 될 선·점 이름을 숨긴 바탕 그림
export function moreBase(id, d, n) {
  const keep = (names) => d.lines.filter((s) => [...s].every((k) => names.includes(k)));
  if (id === 'G56' && n === 0)
    return { ...d, lines: keep('ABHCKLMN'), labels: ['A', 'B', 'H', 'C', 'K', 'L', 'M', 'N'], hidden: ['G', 'F', 'D', 'E', 'O', 'P'] };
  // 2장면 질문(남는 빈칸)의 답인 직각변 정사각형 선은 숨기고 둘째 큰 정사각형 GODP의 테두리만 둔다
  if (id === 'G56' && n === 1)
    return { ...d, lines: [...keep('ABHCKLMN'), ['G', 'O'], ['O', 'D'], ['D', 'P'], ['P', 'G']], labels: [...d.labels, 'G', 'D'], hidden: ['F', 'E'] };
  if (id === 'G56') return { ...d, labels: [...d.labels, 'G', 'F', 'D', 'E'] };
  if (id === 'A82' && n === 0) return { ...d, lines: [['A', 'H'], ['H', 'B'], ['A', 'B']], polygons: [], labels: ['A', 'B', 'H'], hidden: ['C', 'D'] };
  // 원전 문장에 나온 삼각형 BDH를 자동으로 칠하면 답이 보이므로 문장 강조를 끈다
  if (id === 'A82' && n === 1) return { ...d, polygons: [], sentence: '' };
  if (id === 'G82' && n === 0)
    return { ...d, lines: d.lines.filter((s) => !s.includes('L')), regions: [], labels: d.labels.filter((k) => k !== 'L'), hidden: ['L', 'M', 'N'] };
  if (id === 'G82') return { ...d, regions: [] };
  // 꼭짓점이 움직이므로 바탕에는 원만 둔다(원전 문장의 '사각형 ABCD'가 직사각형을 칠하지 않게)
  if (id === 'A66') return { ...d, lines: [], labels: [], hidden: ['A', 'B', 'C', 'D', 'O'], sentence: '' };
  return d;
}

export const moreCaptions = {
  G56: [
    '네 점 H·L·M·N을 꼭짓점으로 하는 큰 정사각형 안에 빗변 정사각형과 직각삼각형 네 개가 꼭 들어갑니다.',
    '삼각형 ABH는 그 자리에 두고 나머지 세 삼각형을 옆의 같은 크기 정사각형 GODP로 옮깁니다.',
    '두 큰 정사각형에서 같은 네 삼각형을 빼면 한쪽에는 빗변 정사각형이 다른 쪽에는 두 직각변 정사각형이 남습니다.',
  ],
  A82: [
    'A를 중심으로 반지름 AH인 원을 그립니다. 반지름 AH와 수직인 BH가 원과 어떻게 만나는지 보세요.',
    '삼각형 BHC를 B에서 뒤집고 늘이면 삼각형 BDH와 꼭 겹칩니다. 두 삼각형은 닮음입니다.',
    'BC는 c − b이고 BD는 c + b입니다. 닮음비에서 얻은 BH² = BC × BD를 정리합니다.',
  ],
  G82: [
    'GF와 DE를 늘여 만나는 점을 L이라 하고 H와 잇습니다.',
    '육각형 AHBKLC에서 위쪽 삼각형 CLK를 아래 빈자리 ABH로 옮기면 빗변 정사각형이 됩니다. 육각형은 HL을 따라 두 평행사변형으로 나뉩니다.',
    '두 직각변 정사각형을 한 변을 고정한 채 밀면 두 평행사변형과 꼭 겹칩니다. 밑변과 높이가 그대로라 넓이도 그대로입니다.',
  ],
  A66: [
    '원 위의 네 점으로 사각형 ABCD를 만들고 두 대각선 AC와 BD를 긋습니다.',
    '프톨레마이오스 정리에 따르면 두 대각선의 곱은 마주 보는 변끼리 곱한 두 값의 합과 같습니다.',
    '꼭짓점을 원 위에서 움직여 직사각형을 만들면 두 대각선은 원의 중심을 지나는 지름이 되어 길이가 같습니다. 정리에 넣으면 피타고라스 정리가 됩니다.',
  ],
};

export const moreFormulas = {
  G56: ['[HLMN] = (a + b)²', '[GODP] = (a + b)²', 'c² = (a + b)² − 4 × ab/2 = a² + b²'],
  A82: ['AH ⟂ BH　BH는 원의 접선', '△BHC ∽ △BDH\nBC : BH = BH : BD', 'a² = BC × BD = (c − b)(c + b) = c² − b²'],
  G82: ['HL = FE = AB', '[AHBKLC] = [ABKC]\n[AHBKLC] = [AHLC] + [HBKL]', '[AHFG] = [AHLC]　[HBDE] = [HBKL]\nb² + a² = c²'],
  A66: ['원에 내접한 사각형 ABCD', 'AC × BD = AD × BC + AB × CD', 'AC = BD = 지름\nAC² = BC² + AB²'],
};
