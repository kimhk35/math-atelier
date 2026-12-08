import { ROLE_COLORS, BOARD_INK } from './palette.js';
const NS = 'http://www.w3.org/2000/svg';
const role3 = ['a', 'b', 'c'];
const LIGHT = {
  ink: '#285158',
  muted: '#839c99',
  accents: ['#0d7066', '#a26026', '#46668c'],
  fill: ['#97d9c7', '#f2c68c', '#b4c9df'],
};
const DARK = {
  ink: '#dfefea',
  muted: '#87a5a5',
  accents: ['#87e0ca', '#ffc982', '#b2c9f0'],
  fill: ['#66cbb1', '#eeb174', '#99b6e3'],
};

export function svgElement(name, attrs = {}, content) {
  const node = document.createElementNS(NS, name);
  Object.entries(attrs).forEach(([key, value]) => node.setAttribute(key, String(value)));
  if (content !== undefined) node.textContent = content;
  return node;
}
function svgRoot(width, height, label) {
  const svg = svgElement('svg', {
    viewBox: '0 0 ' + width + ' ' + height,
    role: 'img',
    'aria-label': label,
  });
  svg.append(svgElement('title', {}, label));
  return svg;
}
export function sequence(item, points) {
  if (Array.isArray(item)) return item;
  const value = String(item || '');
  if (/[\s>|/]/.test(value)) return value.trim().split(/[\s>|/]+/);
  return Array.from(value);
}
const pointString = (points) => points.map((p) => p.map((v) => v.toFixed(2)).join(' ')).join(' ');
const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
const distance = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
function project(vertices, w, h, pad) {
  const xx = vertices.map((p) => p[0]),
    yy = vertices.map((p) => p[1]);
  const left = Math.min(...xx),
    top = Math.min(...yy),
    dx = Math.max(...xx) - left,
    dy = Math.max(...yy) - top;
  const scale = Math.min((w - 2 * pad) / (dx || 1), (h - 2 * pad) / (dy || 1));
  return ([x, y]) => [(w - dx * scale) / 2 + (x - left) * scale, (h - dy * scale) / 2 + (y - top) * scale];
}
function nearSegment(p, a, b) {
  const dx = b[0] - a[0],
    dy = b[1] - a[1],
    len = dx * dx + dy * dy;
  const t = len ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / len)) : 0;
  return distance(p, [a[0] + dx * t, a[1] + dy * t]);
}
function labelPosition(p, center, strokes, placed, w, h, radius) {
  const theta = Math.atan2(p[1] - center[1], p[0] - center[0]);
  let best = p,
    value = -Infinity;
  for (const offset of [0, 0.55, -0.55, 1.1, -1.1, 1.65, -1.65, 2.2, -2.2, Math.PI]) {
    const x = p[0] + radius * Math.cos(theta + offset),
      y = p[1] + radius * Math.sin(theta + offset);
    if (x < 8 || x > w - 8 || y < 8 || y > h - 8) continue;
    const lineGap = Math.min(18, ...strokes.map(([a, b]) => nearSegment([x, y], a, b)));
    const labelGap = Math.min(24, ...placed.map((z) => distance([x, y], z)));
    const score = Math.min(lineGap, 12) + 1.3 * labelGap - 0.8 * Math.abs(offset);
    if (score > value) {
      best = [x, y];
      value = score;
    }
  }
  return best;
}
function references(sentence, points) {
  const regions = [],
    edges = new Set(),
    tokens = String(sentence || '').match(/[A-Z][A-Z0-9′']+/g) || [];
  for (const token of new Set(tokens)) {
    const names = sequence(token, points);
    if (names.length < 2 || names.length > 8 || names.some((n) => !points[n])) continue;
    if (names.length >= 3) regions.push(names);
    for (let i = 0; i < (names.length > 2 ? names.length : names.length - 1); i++)
      edges.add([names[i], names[(i + 1) % names.length]].sort().join('|'));
  }
  return { regions, edges };
}
// A flipped piece turns around its horizontal axis and is projected onto the page.
export function pieceAt(piece, fraction) {
  const centroid = (v) => v.reduce(([x, y], p) => [x + p[0] / v.length, y + p[1] / v.length], [0, 0]);
  const a = centroid(piece.from),
    b = centroid(piece.to);
  const origin = a.map((n, i) => n + (b[i] - n) * fraction);
  const ang = piece.angle * fraction,
    c = Math.cos(ang),
    sin = Math.sin(ang);
  const tilt = piece.flip ? Math.cos(Math.PI * fraction) : 1;
  return piece.from.map(([x, y]) => {
    const dx = x - a[0];
    const dy = (y - a[1]) * tilt;
    return [origin[0] + c * dx - sin * dy, origin[1] + sin * dx + c * dy];
  });
}
function drawPanel(d, w, h, opts) {
  const { mini, labels, sentence, dark, focusEdge } = opts;
  const colors = dark ? DARK : LIGHT;
  const points = d.points || {};
  const entries = Object.entries(points);
  const panel = svgElement('g');
  if (!entries.length) return panel;
  const extent = [...entries.map(([, point]) => point), ...(opts.extraExtent || [])];
  for (const circle of d.circles || []) {
    const [o, a] = sequence(circle, points);
    if (!points[o] || !points[a]) continue;
    const r = distance(points[o], points[a]),
      [x, y] = points[o];
    extent.push([x - r, y - r], [x + r, y + r]);
  }
  const map = project(extent, w, h, mini ? 7 : 23);
  const coords = Object.fromEntries(entries.map(([k, p]) => [k, map(p)]));
  const face = (names, shade, alpha, cls) => {
    if (names.length < 3 || names.some((n) => !coords[n])) return;
    const node = svgElement('polygon', {
      points: pointString(names.map((n) => coords[n])),
      fill: shade,
      'fill-opacity': alpha,
    });
    if (cls) node.setAttribute('class', cls);
    panel.append(node);
  };
  const area = (names) =>
    Math.abs(
      names.reduce((t, n, i) => {
        const p = coords[n],
          q = coords[names[(i + 1) % names.length]];
        return t + p[0] * q[1] - q[0] * p[1];
      }, 0),
    ) / 2;
  const role = opts.role && ['right', ...role3].every((k) => k === 'right' ? coords[opts.role.right] : opts.role[k]?.every((n) => coords[n])) ? opts.role : null;
  const rc = dark ? ROLE_COLORS.dark : ROLE_COLORS.light;
  const same = (x, y) => x.length === y.length && x.every((n) => y.includes(n));
  const roleSquares = role ? role3.filter((k) => role.squares?.[k]).map((k) => [k, role.squares[k]]) : [];
  (d.regions || d.polygons || []).forEach((region, i) => {
    const names = sequence(region, points);
    if (!role) return face(names, colors.fill[i % 3], mini ? 0.62 : 0.26);
    if (roleSquares.some(([, sq]) => same(sq, names))) return;
    if (same(names, [role.right, role.c[0], role.c[1]])) return face(names, rc.tri, mini ? 0.7 : 0.2);
    face(names, rc.neutral, mini ? 0.35 : 0.16);
  });
  for (const [k, sq] of roleSquares) face(sq, rc[k].fill, mini ? 0.78 : dark ? 0.42 : 0.32);
  const refs = references(sentence, points);
  // 이 단계 해설에 나온 도형 중 가장 큰 것 하나를 옅게 칠해 단계마다 그림이 달라 보이게 한다
  if (!mini && refs.regions.length) {
    const biggest = refs.regions.reduce((x, y) => (area(y) > area(x) ? y : x));
    face(biggest, dark ? '#f6e7b0' : '#e2b350', 0.3, 'step-face');
  }
  for (const circle of d.circles || []) {
    const [o, a] = sequence(circle, points);
    if (!coords[o] || !coords[a]) continue;
    panel.append(
      svgElement('circle', {
        cx: coords[o][0],
        cy: coords[o][1],
        r: distance(coords[o], coords[a]),
        fill: 'none',
        stroke: colors.muted,
        'stroke-width': mini ? 1.65 : 1.75,
      }),
    );
  }
  if (d.arcs)
    for (const arc of d.arcs) {
      const [on, an, bn, large = 0, sweep = 1] = Array.isArray(arc)
        ? arc
        : [arc.center, arc.start, arc.end, arc.large, arc.sweep];
      const o = coords[on],
        a = coords[an],
        b = coords[bn];
      if (!o || !a || !b) continue;
      const r = distance(o, a);
      panel.append(
        svgElement('path', {
          d: `M ${a.join(' ')} A ${r} ${r} 0 ${+!!large} ${+!!sweep} ${b.join(' ')}`,
          stroke: colors.ink,
          'stroke-width': mini ? 1.65 : 1.95,
          fill: 'none',
        }),
      );
    }
  const strokes = [];
  const roleSpots = [];
  const drawLines = (items, dashed = false) => {
    for (const raw of items || []) {
      const names = sequence(raw, points);
      for (let j = 1; j < names.length; j++) {
        const a = coords[names[j - 1]],
          b = coords[names[j]];
        if (!a || !b) continue;
        strokes.push([a, b]);
        const key = [names[j - 1], names[j]].sort().join('|');
        const selected = key === focusEdge,
          marked = refs.edges.has(key);
        const line = svgElement('line', {
          x1: a[0],
          y1: a[1],
          x2: b[0],
          y2: b[1],
          stroke: selected ? colors.accents[1] : marked ? colors.accents[0] : colors.ink,
          'stroke-width': mini ? 1.7 : selected ? 4.5 : marked ? 3.2 : 1.75,
          'stroke-linecap': 'round',
        });
        if (dashed) line.setAttribute('stroke-dasharray', '4 4');
        panel.append(line);
        if (opts.trace && marked) {
          panel.append(
            svgElement('line', {
              x1: a[0],
              y1: a[1],
              x2: b[0],
              y2: b[1],
              pathLength: 1,
              class: 'scene-trace',
              stroke: colors.accents[1],
              'stroke-width': 3.4,
              'stroke-linecap': 'round',
            }),
          );
        }
      }
    }
  };
  drawLines(d.lines);
  drawLines(d.dashed, true);
  if (role) {
    // 세 변을 역할 색으로 굵게, 변 바깥쪽에 a·b·빗변 글자(작은 그림은 색만)
    const corner = (k) => (k === 'c' ? role.right : role[k][1] === role.c[0] ? role.c[1] : role.c[0]);
    for (const k of role3) {
      const [p, q] = role[k].map((n) => coords[n]);
      panel.append(
        svgElement('line', {
          x1: p[0],
          y1: p[1],
          x2: q[0],
          y2: q[1],
          stroke: rc[k].edge,
          'stroke-width': mini ? 2.2 : 3,
          'stroke-linecap': 'round',
        }),
      );
      if (mini) continue;
      strokes.push([p, q]);
      const name = k === 'c' ? role.hypName || 'c' : k;
      const square = role.squares?.[k];
      let at, text, fontSize;
      if (square) {
        // 첫 화면처럼 정사각형 가운데에 a² b² c²
        const corners = square.map((n) => coords[n]);
        at = mid(corners[0], corners[2]);
        text = name + '²';
        fontSize = Math.max(13, Math.min(24, distance(p, q) * 0.3));
        // 가운데에 다른 점(페리갈의 중심 O 등)이 있으면 삼각형 반대쪽으로 비켜 쓴다
        const others = [
          ...Object.entries(coords)
            .filter(([n]) => !square.includes(n))
            .map(([, c]) => c),
          ...(d.marks || []).map((m) => m.at || m.point).filter(Array.isArray).map(map),
        ];
        const room = (c) => Math.min(Infinity, ...others.map((o) => distance(o, c)));
        if (room(at) < fontSize * 1.6) {
          // 가운데와 네 꼭짓점 쪽 1/4 지점 가운데 다른 점에서 가장 먼 곳
          const centre = at;
          const toward = (c, f) => [centre[0] + (c[0] - centre[0]) * f, centre[1] + (c[1] - centre[1]) * f];
          const edges = corners.map((c, i) => mid(c, corners[(i + 1) % 4]));
          const spots = [centre];
          for (const f of [0.25, 0.4]) for (const c of [...corners, ...edges]) spots.push(toward(c, f));
          at = spots.reduce((x, y) => (room(y) > room(x) ? y : x));
        }
      } else {
        const m = mid(p, q),
          o = coords[corner(k)],
          away = [m[0] - o[0], m[1] - o[1]],
          size = Math.hypot(...away) || 1;
        at = [m[0] + (away[0] / size) * 15, m[1] + (away[1] / size) * 15];
        text = name;
        fontSize = 15;
      }
      roleSpots.push(at);
      panel.append(
        svgElement(
          'text',
          {
            x: at[0],
            y: at[1],
            'text-anchor': 'middle',
            'dominant-baseline': 'central',
            'font-size': fontSize,
            'font-style': 'italic',
            'font-family': 'Georgia, serif',
            'font-weight': 700,
            fill: rc[k].edge,
            stroke: dark ? '#12343b' : '#ffffff',
            'stroke-width': 3,
            'paint-order': 'stroke',
            class: 'role-label',
          },
          text,
        ),
      );
    }
  }
  if (!mini) {
    for (const mark of d.marks || []) {
      const pos = mark.at || mark.point;
      if (!Array.isArray(pos)) continue;
      const xy = map(pos);
      panel.append(
        svgElement(
          'text',
          {
            x: xy[0],
            y: xy[1],
            'text-anchor': 'middle',
            'dominant-baseline': 'central',
            fill: colors.accents[1],
            'font-size': 12,
            'font-family': 'system-ui',
          },
          mark.text,
        ),
      );
    }
    if (d.pieces && opts.motion) {
      const palette = [
        '#8ed8c4',
        '#e6ae70',
        '#8facd7',
        '#df9aa6',
        '#adbb7e',
        '#baa1db',
        '#69bed0',
        '#e2be6a',
      ];
      for (const [i, piece] of d.pieces.entries()) {
        if (opts.motion.selection && opts.motion.selection !== piece.label) continue;
        const p = pieceAt(piece, opts.motion.fraction).map(map),
          tint = palette[i % palette.length];
        panel.append(
          svgElement('polygon', {
            points: pointString(piece.to.map(map)),
            fill: 'none',
            stroke: tint,
            'stroke-width': 1.2,
            'stroke-dasharray': '4 3',
          }),
        );
        panel.append(
          svgElement('polygon', {
            points: pointString(p),
            fill: tint,
            'fill-opacity': 0.77,
            stroke: '#e7f1ed',
            'stroke-width': 1.2,
          }),
        );
        const center = p.reduce(([x, y], q) => [x + q[0] / p.length, y + q[1] / p.length], [0, 0]);
        panel.append(
          svgElement(
            'text',
            {
              x: center[0],
              y: center[1],
              'text-anchor': 'middle',
              'dominant-baseline': 'central',
              fill: '#102e35',
              'font-size': 11.5,
              'font-weight': 700,
            },
            piece.label,
          ),
        );
      }
    }
    if (focusEdge) {
      const [u, v] = focusEdge.split('|');
      if (coords[u] && coords[v]) {
        panel.append(
          svgElement('polyline', {
            points: pointString([coords[u], coords[v]]),
            fill: 'none',
            stroke: colors.accents[1],
            'stroke-width': 3.4,
          }),
        );
        for (const pt of [coords[u], coords[v]])
          panel.append(svgElement('circle', { cx: pt[0], cy: pt[1], r: 3.4, fill: colors.accents[1] }));
      }
    }
  }
  if (!mini && opts.overlay) opts.overlay(panel, map);
  // 해설 글자를 가리키면 그 점·선분·도형을 강조한다
  const hl = (opts.highlight || []).every((n) => coords[n]) ? opts.highlight || [] : [];
  if (!mini && hl.length) {
    const ink = dark ? '#ffe08a' : '#b06a00';
    const at = hl.map((n) => coords[n]);
    if (hl.length >= 3)
      panel.append(
        svgElement('polygon', {
          points: pointString(at),
          fill: ink,
          'fill-opacity': 0.55,
          stroke: ink,
          'stroke-width': 3,
          'stroke-linejoin': 'round',
          class: 'hl-face',
        }),
      );
    else if (hl.length === 2)
      panel.append(
        svgElement('line', {
          x1: at[0][0],
          y1: at[0][1],
          x2: at[1][0],
          y2: at[1][1],
          stroke: ink,
          'stroke-width': 5,
          'stroke-linecap': 'round',
          class: 'hl-edge',
        }),
      );
    else
      panel.append(
        svgElement('circle', { cx: at[0][0], cy: at[0][1], r: 6, fill: ink, stroke: dark ? '#12343b' : '#fff', 'stroke-width': 2, class: 'hl-point' }),
      );
  }
  if (!mini && (labels || hl.length)) {
    const center = [w / 2, h / 2],
      placed = [...roleSpots];
    const extra = Object.keys(coords).filter((n) => /^[A-Z][0-9′']*$/.test(n) && sentence?.includes(n));
    const allow = new Set(
      labels
        ? [...(d.labels || Object.keys(coords)), ...extra, ...(focusEdge || '').split('|').filter(Boolean), ...hl]
        : hl,
    );
    // 장면이 끝에 보여 줄 이름은 시작 그림에서 숨긴다(본문에 나와도)
    for (const name of d.hidden || []) allow.delete(name);
    for (const name of allow) {
      const p = coords[name];
      if (!p) continue;
      const chosen = labelPosition(p, center, strokes, placed, w, h, 12.5);
      placed.push(chosen);
      const text = svgElement(
        'text',
        {
          x: chosen[0],
          y: chosen[1],
          'text-anchor': 'middle',
          'dominant-baseline': 'central',
          'font-size': 13.2,
          'font-family': 'Georgia, serif',
          'font-weight': 650,
          fill: colors.ink,
          stroke: dark ? '#12343b' : '#e7eeea',
          'stroke-width': 3,
          'paint-order': 'stroke',
        },
        name,
      );
      panel.append(text);
    }
  }
  return panel;
}
export function geometry(d, label, opts = {}) {
  const settings = { mini: false, labels: true, dark: true, sentence: '', ...opts };
  const panels = d.panels || [d];
  const roles = settings.roles || [];
  const shown = settings.mini ? null : roles.find((r) => r && r.hypName && r.hypName !== 'c');
  const w = settings.mini ? 115 : settings.width || 455,
    h = settings.mini ? 82 : 265;
  const svg = svgRoot(w, h + (shown ? 20 : 0), label);
  const cell = w / panels.length;
  panels.forEach((p, i) => {
    const g = drawPanel(p, cell, h, { ...settings, role: roles[i] || null });
    g.setAttribute('transform', `translate(${i * cell} 0)`);
    svg.append(g);
    if (i)
      svg.append(
        svgElement('path', {
          d: `M${i * cell} 15v${h - 30}`,
          stroke: settings.dark ? '#557174' : '#9daea9',
          'stroke-dasharray': '2 5',
        }),
      );
  });
  // 원전이 빗변을 다른 글자로 쓰면 그림 아래 한 줄로 알려 준다
  if (shown)
    svg.append(
      svgElement(
        'text',
        {
          x: w / 2,
          y: h + 8,
          'text-anchor': 'middle',
          'font-size': 12.5,
          fill: settings.dark ? '#cfe2dd' : '#36585c',
          'font-family': 'system-ui, sans-serif',
          class: 'role-note',
        },
        '빗변 = c (이 증명에서는 ' + shown.hypName + ')',
      ),
    );
  return svg;
}
function polygon(svg, points, fill, stroke, alpha = 0.75) {
  svg.append(
    svgElement('polygon', {
      points: pointString(points),
      fill,
      'fill-opacity': alpha,
      stroke,
      'stroke-width': 1.8,
      'stroke-linejoin': 'round',
    }),
  );
}
function centered(svg, p, str, color = '#f3f7f0', size = 18) {
  svg.append(
    svgElement(
      'text',
      {
        x: p[0],
        y: p[1],
        'text-anchor': 'middle',
        'dominant-baseline': 'central',
        fill: color,
        'font-size': size,
        'font-family': 'Georgia, serif',
        'font-weight': 600,
      },
      str,
    ),
  );
}
function outside(p, q) {
  const dx = q[0] - p[0],
    dy = q[1] - p[1];
  return [p, q, [q[0] + dy, q[1] - dx], [p[0] + dy, p[1] - dx]];
}
export function triangleRelation(a, b, degrees) {
  const angle = (degrees * Math.PI) / 180;
  const sum = a * a + b * b;
  const cSquared = degrees === 90 ? sum : sum - 2 * a * b * Math.cos(angle);
  return { angle, sum, cSquared, sign: degrees === 90 ? '=' : degrees < 90 ? '>' : '<' };
}
export function squares(a, b, degrees = 90, { dark = true } = {}) {
  const RC = ROLE_COLORS[dark ? 'dark' : 'light'],
    INK = BOARD_INK[dark ? 'dark' : 'light'];
  const { angle } = triangleRelation(a, b, degrees);
  const h = [0, 0],
    x = [a, 0],
    y = degrees === 90 ? [0, b] : [b * Math.cos(angle), b * Math.sin(angle)];
  const polys = [outside(h, x), outside(y, h), outside(x, y)];
  const w = 480,
    v = 258,
    scale = project(polys.flat(), w, v, 16);
  const svg = svgRoot(w, v, '변 a와 b 사이의 각 ' + degrees + '도와 세 변에 그린 정사각형');
  const fill = role3.map((k) => RC[k].fill),
    edge = role3.map((k) => RC[k].edge);
  polys.forEach((points, i) => {
    const p = points.map(scale);
    polygon(svg, p, fill[i], edge[i], 0.76);
    const length = distance(p[0], p[1]);
    if (length > 26)
      centered(
        svg,
        mid(p[0], p[2]),
        ['a²', 'b²', 'c²'][i],
        INK.label,
        Math.max(13, Math.min(25, length * 0.37)),
      );
  });
  polygon(svg, [h, x, y].map(scale), RC.tri, INK.triEdge, 0.95);
  const rr = Math.min(a, b) * 0.18;
  const right = (
    degrees === 90
      ? [
          [rr, 0],
          [rr, rr],
          [0, rr],
        ]
      : Array.from({ length: 19 }, (_, i) => [
          rr * Math.cos((angle * i) / 18),
          rr * Math.sin((angle * i) / 18),
        ])
  ).map(scale);
  svg.append(
    svgElement('polyline', {
      points: pointString(right),
      fill: 'none',
      stroke: '#34565b',
      'stroke-width': 1.6,
    }),
  );
  return svg;
}
export function altitude(t) {
  const A = [0, 0],
    B = [5, 0],
    H = [5 * t, -5 * Math.sqrt(t * (1 - t))],
    C = [H[0], 0];
  return { points: { A, B, H, C }, lines: ['AB', 'AH', 'BH', 'HC'], regions: ['AHC', 'BHC'] };
}
export function garfield(t) {
  const b = 5,
    a = b * t;
  return {
    points: { A: [0, -a], H: [0, 0], B: [b, 0], C: [b + a, -b], D: [b + a, 0] },
    lines: ['AH', 'HB', 'BA', 'AC', 'BC', 'CD', 'DB'],
    regions: ['AHB', 'ABC', 'BCD'],
  };
}
export function euclid(t) {
  const c = 5,
    p = c * t,
    y = c * Math.sqrt(t * (1 - t));
  return {
    points: {
      A: [0, 0],
      B: [c, 0],
      H: [p, -y],
      C: [0, c],
      K: [c, c],
      L: [p, c],
      M: [p, 0],
      G: [-y, -p],
      F: [p - y, -y - p],
      D: [c + y, p - c],
      E: [p + y, -y + p - c],
    },
    lines: [
      'AB',
      'BH',
      'HA',
      'AC',
      'CK',
      'KB',
      'AG',
      'GF',
      'FH',
      'HE',
      'ED',
      'DB',
      'HL',
      'HC',
      'HK',
      'AD',
      'BG',
    ],
    regions: ['AGFH', 'HBDE', 'AMLC', 'MBKL'],
  };
}
export function bhaskara(t) {
  const b = 4,
    a = b * t,
    h = Math.hypot(a, b);
  const H = [(b * b) / h, (-a * b) / h],
    o = [h / 2, -h / 2];
  const turn = ([x, y]) => [o[0] + y - o[1], o[1] - x + o[0]];
  const G = turn(H),
    E = turn(G),
    F = turn(E);
  const P = [h - H[0], -H[1]],
    Q = turn(P),
    R = turn(Q),
    S = turn(R);
  return {
    points: { A: [0, 0], B: [h, 0], C: [h, -h], D: [0, -h], H, G, E, F, P, Q, R, S },
    lines: [
      'AB',
      'BC',
      'CD',
      'DA',
      'AH',
      'HB',
      'BG',
      'GC',
      'CE',
      'ED',
      'DF',
      'FA',
      'HG',
      'GE',
      'EF',
      'FH',
      'PQ',
      'QR',
      'RS',
      'SP',
    ],
    regions: ['HGEF', 'ABH', 'BCG', 'CDE', 'DAF', 'ABP', 'BCQ', 'CDR', 'DAS'],
  };
}
export function gugu(t) {
  const b = 4,
    a = b * t,
    h = a + b;
  return {
    points: { A: [0, 0], B: [h, 0], C: [h, h], D: [0, h], P: [a, 0], Q: [h, a], R: [b, h], S: [0, b] },
    lines: ['AB', 'BC', 'CD', 'DA', 'PQ', 'QR', 'RS', 'SP'],
    regions: ['APS', 'BQP', 'CRQ', 'DSR', 'PQRS'],
  };
}

export function segmentChoices(d) {
  const keys = new Set();
  for (const panel of d.panels || [d])
    for (const line of [...(panel.lines || []), ...(panel.dashed || [])]) {
      const names = sequence(line, panel.points);
      for (let i = 1; i < names.length; i++)
        if (
          panel.points[names[i - 1]] &&
          panel.points[names[i]] &&
          [names[i - 1], names[i]].every((n) => panel.labels?.includes(n) || /^[A-Z][0-9′']*$/.test(n))
        )
          keys.add([names[i - 1], names[i]].sort().join('|'));
    }
  return [...keys].sort();
}
