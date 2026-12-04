/* Plane geometry investigations. The models return standalone SVG for screen and print. */
(function installPlaneInvestigations(root) {
  'use strict';

  const paper = '#faf8ef';
  const ink = '#234a3f';
  const faint = '#8a9c89';
  const rust = '#9d432b';
  const rustFill = '#f1c5ab';
  const teal = '#1e6a67';
  const tealFill = '#b5d7ce';
  const gold = '#89651d';
  const goldFill = '#f1df9c';

  function numeric(state, key, fallback, min, max) {
    const value = Number(state?.[key]);
    return Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : fallback;
  }

  function label(x, y, value, size = 16, color = ink, anchor = 'middle') {
    return root.EuclidLabKit.text(x, y, value, {
      fill: color, 'font-size': size, 'font-weight': 600, 'text-anchor': anchor
    });
  }

  function edge(a, b, color = ink, width = 2, extras = {}) {
    return root.EuclidLabKit.line(a[0], a[1], b[0], b[1], {
      stroke: color, 'stroke-width': width, 'stroke-linecap': 'round', ...extras
    });
  }

  function face(points, fill, stroke = ink, width = 1.8) {
    return root.EuclidLabKit.polygon(points, {
      fill, stroke, 'stroke-width': width, 'stroke-linejoin': 'round'
    });
  }

  function dot(p, color = ink, r = 3.1) {
    return root.EuclidLabKit.circle(p[0], p[1], r, {fill: color, stroke: paper, 'stroke-width': 1.1});
  }

  function picture(title, description, body) {
    const kit = root.EuclidLabKit;
    return kit.svg(title, '<desc>' + kit.esc(description) + '</desc>' +
      kit.rect(0, 0, 600, 320, {fill: paper, stroke: 'none'}) +
      '<g font-family="system-ui, sans-serif">' + body.join('') + '</g>');
  }

  function renderPythagoras(state) {
    const kit = root.EuclidLabKit;
    const a = numeric(state, 'a', 3, 2, 8);
    const b = numeric(state, 'b', 4, 2, 8);
    const divided = numeric(state, 'split', 1, 0, 1) === 1;
    const a2 = a * a;
    const b2 = b * b;
    const total = a2 + b2;
    const c = Math.sqrt(total);
    const scale = Math.min(331 / (a + 2 * b), 266 / (2 * a + b));
    const ox = 183 - (a * scale) / 2;
    const oy = 159 + (b * scale) / 2;
    const p = (x, y) => [ox + x * scale, oy + y * scale];
    const A = p(0, 0);
    const B = p(a, 0);
    const C = p(0, -b);
    const D = p(a + b, -a);
    const E = p(b, -b - a);
    const t = a2 / total;
    const kx = a * (1 - t);
    const ky = -b * t;
    const K = p(kx, ky);
    const L = p(kx + b, ky - a);
    const body = [
      face([A, B, p(a, a), p(0, a)], rustFill, rust),
      face([A, C, p(-b, -b), p(-b, 0)], tealFill, teal)
    ];

    if (divided) {
      body.push(face([B, D, L, K], rustFill, rust), face([C, K, L, E], tealFill, teal));
    } else {
      body.push(face([B, D, E, C], goldFill));
    }
    body.push(face([A, B, C], paper), edge(B, D), edge(D, E), edge(E, C), edge(C, B));
    const mark = Math.min(a, b) * 0.17;
    body.push(edge(p(0, -mark), p(mark, -mark), faint, 1.5), edge(p(mark, -mark), p(mark, 0), faint, 1.5));
    if (divided) {
      body.push(edge(A, L, ink, 1.6, {'stroke-dasharray': '5 4'}), dot(L),
        label(L[0] + 6, L[1] - 6, 'L', 14));
    }
    body.push(dot(A), dot(B), dot(C), label(A[0] - 8, A[1] + 14, 'A', 14),
      label(B[0] + 8, B[1] + 15, 'B', 14), label(C[0] - 8, C[1] - 5, 'C', 14));
    const centerA = p(a / 2, a / 2);
    const centerB = p(-b / 2, -b / 2);
    body.push(label(centerA[0], centerA[1] + 5, kit.num(a2), 15, rust),
      label(centerB[0], centerB[1] + 5, kit.num(b2), 15, teal));

    const x = 379;
    const width = 191;
    body.push(label(x, 70, '넓이 비교', 19, ink, 'start'),
      label(x, 113, '두 직각변의 정사각형', 14, ink, 'start'),
      kit.rect(x, 123, width * a2 / total, 19, {fill: rustFill, stroke: rust}),
      kit.rect(x + width * a2 / total, 123, width * b2 / total, 19, {fill: tealFill, stroke: teal}),
      label(x, 166, kit.num(a2) + ' + ' + kit.num(b2), 17, ink, 'start'),
      label(x, 214, '빗변의 정사각형', 14, ink, 'start'),
      kit.rect(x, 224, width, 19, {fill: divided ? tealFill : goldFill, stroke: divided ? teal : gold}));
    if (divided) body.push(kit.rect(x, 224, width * a2 / total, 19, {fill: rustFill, stroke: rust}));
    body.push(label(x, 267, kit.num(total), 17, ink, 'start'));
    const description = '직각변 BA의 길이는 ' + kit.num(a) + '이고 AC의 길이는 ' + kit.num(b) +
      '이다. 그 위의 정사각형 넓이의 합과 빗변 위의 정사각형 넓이는 모두 ' + kit.num(total) + '이다.';
    return {
      svg: picture('직각삼각형의 세 변에 세운 정사각형', description, body),
      facts: [
        {label: 'BA²', value: kit.num(a2)},
        {label: 'AC²', value: kit.num(b2)},
        {label: 'BC²', value: kit.num(total)},
        {label: '빗변 BC', value: Number.isInteger(c) ? kit.num(c) : '√' + kit.num(total) + ' ≈ ' + kit.num(c, 3)}
      ],
      description
    };
  }

  function renderSquareSum(state) {
    const kit = root.EuclidLabKit;
    const a = numeric(state, 'a', 4, 1, 9);
    const b = 10 - a;
    const x = 56;
    const y = 43;
    const side = 236;
    const u = side / 10;
    const splitX = x + u * a;
    const splitY = y + u * b;
    const bottom = y + side;
    const right = x + side;
    const tile = (left, top, width, height, fill, stroke) =>
      kit.rect(left, top, width, height, {fill, stroke, 'stroke-width': 1.7});
    const body = [
      tile(x, y, a * u, b * u, goldFill, gold),
      tile(splitX, y, b * u, b * u, tealFill, teal),
      tile(x, splitY, a * u, a * u, rustFill, rust),
      tile(splitX, splitY, b * u, a * u, goldFill, gold),
      edge([right, y], [x, bottom], faint, 1.4, {'stroke-dasharray': '5 4'}),
      edge([splitX, y], [splitX, bottom], ink, 2), edge([x, splitY], [right, splitY], ink, 2),
      label(x + a * u / 2, splitY + a * u / 2 + 5, 'a²', 16, rust),
      label(splitX + b * u / 2, y + b * u / 2 + 5, 'b²', 16, teal),
      label(x + a * u / 2, y + b * u / 2 + 5, 'ab', 15, ink),
      label(splitX + b * u / 2, splitY + a * u / 2 + 5, 'ab', 15, ink),
      face([[splitX, y], [splitX - 5, y - 8], [splitX + 5, y - 8]], rust, rust, 1),
      label(splitX, y - 13, 'C', 15, rust), dot([splitX, splitY]),
      label(x - 11, y - 3, 'A', 15), label(right + 10, y - 3, 'B', 15),
      label(x - 10, bottom + 12, 'D', 15), label(right + 9, bottom + 12, 'E', 15)
    ];
    const x0 = 328;
    body.push(label(x0, 58, '네 조각의 넓이', 19, ink, 'start'));
    [
      [rust, 'a²', kit.num(a * a)],
      [teal, 'b²', kit.num(b * b)],
      [gold, 'ab + ab', kit.num(a * b) + ' + ' + kit.num(a * b)]
    ].forEach(([color, symbol, value], i) => {
      const row = 102 + 41 * i;
      body.push(kit.rect(x0, row - 11, 13, 13, {fill: color}),
        label(x0 + 24, row, symbol, 17, ink, 'start'), label(560, row, value, 17, ink, 'end'));
    });
    body.push(edge([x0, 203], [560, 203], faint, 1),
      label(x0, 241, '(a + b)²', 19, ink, 'start'), label(560, 241, '100', 21, ink, 'end'),
      label(x0, 278, 'a = ' + kit.num(a) + '   b = ' + kit.num(b), 15, ink, 'start'));
    const description = '한 변의 길이는 10이다. 분할점 C를 기준으로 AC의 길이는 ' + kit.num(a) + '이고 CB의 길이는 ' +
      kit.num(b) + '이다. 넓이가 ' + kit.num(a * b) + '인 직사각형 두 개가 생긴다.';
    return {
      svg: picture('분할점에 따라 바뀌는 정사각형의 네 부분', description, body),
      facts: [
        {label: 'AC = a', value: kit.num(a)},
        {label: 'CB = b', value: kit.num(b)},
        {label: '두 직사각형 2ab', value: kit.num(2 * a * b)},
        {label: '전체 넓이', value: '100'}
      ],
      description
    };
  }

  const radians = angle => angle * Math.PI / 180;
  const degrees = angle => angle * 180 / Math.PI;
  function polar(center, radius, angle) {
    return [center[0] + radius * Math.cos(radians(angle)), center[1] - radius * Math.sin(radians(angle))];
  }
  function bearing(origin, target) {
    return degrees(Math.atan2(origin[1] - target[1], target[0] - origin[0]));
  }
  function arcD(center, radius, start, sweep) {
    const a = polar(center, radius, start);
    const b = polar(center, radius, start + sweep);
    return 'M ' + a.join(' ') + ' A ' + radius + ' ' + radius + ' 0 ' +
      (Math.abs(sweep) > 180 ? '1' : '0') + ' ' + (sweep < 0 ? '1' : '0') + ' ' + b.join(' ');
  }

  function renderAngles(state) {
    const kit = root.EuclidLabKit;
    const central = numeric(state, 'angle', 120, 40, 280);
    const position = numeric(state, 'position', 50, 25, 75) / 100;
    const center = [163, 159];
    const radius = 109;
    const thetaB = -90 - central / 2;
    const thetaC = thetaB + central;
    const thetaA = thetaC + position * (360 - central);
    const B = polar(center, radius, thetaB);
    const C = polar(center, radius, thetaC);
    const A = polar(center, radius, thetaA);
    const startB = bearing(A, B);
    const startC = bearing(A, C);
    const delta = (startC - startB + 360) % 360;
    const inscribed = delta <= 180 ? delta : 360 - delta;
    const startInner = delta <= 180 ? startB : startC;
    const innerRadius = Math.min(23, Math.hypot(B[0] - A[0], B[1] - A[1]) * 0.36,
      Math.hypot(C[0] - A[0], C[1] - A[1]) * 0.36);
    const sectorPath = (origin, radiusValue, start, sweep, fill, color) => {
      const d = arcD(origin, radiusValue, start, sweep) + ' L ' + origin.join(' ') + ' Z';
      return kit.path(d, {fill, stroke: color, 'stroke-width': 1.2});
    };
    const body = [
      kit.circle(...center, radius, {fill: 'none', stroke: faint, 'stroke-width': 1.9}),
      kit.path(arcD(center, radius, thetaB, central), {fill: 'none', stroke: rust, 'stroke-width': 5}),
      edge(center, B, rust), edge(center, C, rust),
      sectorPath(center, 23, thetaB, central, rustFill, rust),
      edge(A, B, teal, 2.4), edge(A, C, teal, 2.4),
      sectorPath(A, innerRadius, startInner, inscribed, tealFill, teal), dot(center),
      label(center[0], center[1] - 7, 'E', 14)
    ];
    [[A, thetaA, 'A', teal], [B, thetaB, 'B', ink], [C, thetaC, 'C', ink]].forEach(([v, angle, name, color]) => {
      const q = polar(center, radius + 16, angle);
      body.push(dot(v, color, 3.8), label(q[0], q[1] + 5, name, 17, color));
    });
    const x = 325;
    const width = 240;
    const degreeText = v => kit.num(v) + '°';
    body.push(label(x, 70, '같은 호 BC', 19, ink, 'start'));
    [[central, '호 BC 쪽 중심각', rustFill, rust], [inscribed, '원주각 BAC', tealFill, teal]].forEach(([v, name, fill, color], i) => {
      const y = 119 + 76 * i;
      body.push(label(x, y, name, 15, ink, 'start'), label(x + width, y, degreeText(v), 18, color, 'end'),
        kit.rect(x, y + 12, width, 10, {fill: '#e4e5d9', rx: 2}),
        kit.rect(x, y + 12, width * v / 360, 10, {fill, stroke: color, rx: 2}));
    });
    body.push(label(x, 253, '원주각 × 2 = 중심각', 17, ink, 'start'));
    const description = 'A는 강조한 호 BC의 반대쪽 호에 있다. 같은 호 BC를 보는 중심각은 ' +
      degreeText(central) + '이고 A에서 직접 잰 원주각은 ' + degreeText(inscribed) + '이다.';
    return {
      svg: picture('같은 호를 보는 중심각과 원주각', description, body),
      facts: [
        {label: '선택한 호의 크기', value: degreeText(central)},
        {label: '호 BC 쪽 중심각', value: degreeText(central)},
        {label: '원주각 BAC', value: degreeText(inscribed)}
      ],
      description
    };
  }

  function renderHexagon(state) {
    const kit = root.EuclidLabKit;
    const steps = Math.round(numeric(state, 'steps', 3, 0, 6));
    const radius = numeric(state, 'radius', 5, 3, 6);
    const center = [165, 161];
    const R = 18 * radius;
    const names = ['A', 'B', 'C', 'D', 'E', 'F'];
    const vertex = (origin, size, index) => polar(origin, size, 90 - index * 60);
    const points = names.map((_, i) => vertex(center, R, i));
    const body = [kit.circle(...center, R, {fill: 'none', stroke: faint, 'stroke-width': 2})];
    for (let i = 0; i < steps; i++) {
      const p0 = points[i];
      const p1 = points[(i + 1) % 6];
      body.push(face([center, p0, p1], i % 2 ? '#e0ebe0' : '#d4e5d9', faint, 1));
    }
    for (let i = 0; i < steps; i++) body.push(edge(points[i], points[(i + 1) % 6], teal, 3));
    if (steps < 6) {
      const here = points[steps];
      const next = points[(steps + 1) % 6];
      const direction = bearing(here, next);
      body.push(kit.path(arcD(here, R, direction - 13, 26), {fill: 'none', stroke: rust, 'stroke-width': 2.1}),
        edge(here, next, rust, 1.6, {'stroke-dasharray': '5 4'}), dot(next, rust));
    }
    const last = Math.min(steps + 1, 5);
    for (let i = 0; i <= last; i++) {
      const active = steps < 6 && i === (steps + 1) % 6;
      const pos = vertex(center, R + 17, i);
      body.push(dot(points[i], active ? rust : ink), label(pos[0], pos[1] + 5, names[i], 16, active ? rust : ink));
    }
    body.push(dot(center), label(center[0] - 9, center[1] - 7, 'G', 14));
    const small = [450, 149];
    const r = 48;
    const h = names.map((_, i) => vertex(small, r, i));
    body.push(label(450, 46, '원론의 두 원 작도', 19),
      kit.circle(...small, r, {fill: 'none', stroke: ink, 'stroke-width': 1.6}),
      kit.circle(...h[3], r, {fill: 'none', stroke: rust, 'stroke-width': 1.7, 'stroke-dasharray': '4 3'}),
      edge(h[0], h[3], faint, 1.2), edge(h[1], h[4], faint, 1.2), edge(h[2], h[5], faint, 1.2),
      edge(small, h[2], teal, 1.7), edge(small, h[4], teal, 1.7),
      edge(h[3], h[2], teal, 2), edge(h[3], h[4], teal, 2),
      dot(h[3], rust), dot(h[2], teal), dot(h[4], teal), dot(small),
      label(small[0], small[1] - 6, 'G', 13), label(h[3][0] + 9, h[3][1] + 14, 'D', 13, rust),
      label(h[0][0], h[0][1] - 6, 'A', 13), label(h[1][0] + 10, h[1][1], 'B', 13),
      label(h[5][0] - 10, h[5][1], 'F', 13),
      label(h[2][0] + 12, h[2][1] + 6, 'C', 13, teal), label(h[4][0] - 12, h[4][1] + 6, 'E', 13, teal),
      label(450, 280, '두 원의 반지름 = DG', 15));
    const description = '반지름 ' + kit.num(radius) + '인 원에서 현을 ' + steps +
      '개 이었다. 지금까지 돈 중심각은 ' + steps * 60 + '°이다.' +
      (steps === 6 ? ' 마지막 현이 출발점 A에 닿아 정육각형이 닫혔다.' : ' 점선은 다음에 그을 현이다.');
    return {
      svg: picture('반지름으로 현을 옮기는 정육각형 작도', description, body),
      facts: [
        {label: '이은 현', value: steps + ' / 6'},
        {label: '한 변의 길이', value: kit.num(radius)},
        {label: '이은 현의 길이 합', value: kit.num(steps * radius)},
        {label: '지금까지의 중심각', value: (steps * 60) + '°'}
      ],
      description
    };
  }

  Object.assign(root.EUCLID_LABS ||= {}, {
    '1.47': {
      title: '직각삼각형의 세 정사각형',
      question: '두 직각변의 길이를 바꾸어도 빗변 위의 정사각형을 두 직각변의 제곱에 맞게 나눌 수 있을까?',
      instruction: '직각변 BA와 AC의 길이를 바꾸어 보자. 분할선을 켜고 빗변 정사각형 안의 두 조각을 같은 색의 정사각형과 비교해 보자.',
      explanation: 'A에서 빗변 정사각형의 옆변과 평행하게 그은 AL이 두 직사각형을 만든다. 유클리드는 합동인 삼각형을 이용해 각 직사각형의 넓이가 대응하는 작은 정사각형의 넓이와 같음을 보였다. 두 넓이를 더하면 BC² = BA² + AC²이다.',
      challenge: 'BA를 6으로 하고 AC를 8로 하면 두 직사각형의 넓이는 얼마일까? 빗변의 길이도 구해 보자.',
      answer: 'BA 쪽 직사각형의 넓이는 36이고 AC 쪽 직사각형의 넓이는 64이다. 두 넓이의 합은 100이므로 빗변은 10이다.',
      controls: [
        {key: 'a', label: '직각변 BA', type: 'range', min: 2, max: 8, step: 1, value: 3},
        {key: 'b', label: '직각변 AC', type: 'range', min: 2, max: 8, step: 1, value: 4},
        {key: 'split', label: '넓이 분할선', type: 'select', value: 1, options: [
          {value: 1, label: '보이기'}, {value: 0, label: '숨기기'}
        ]}
      ],
      model: renderPythagoras
    },
    '2.4': {
      title: '한 정사각형과 네 조각',
      question: '한 변을 두 부분으로 나누면 왜 곱 ab가 두 번 나타날까?',
      instruction: '한 변의 길이는 10이다. 분할점 C를 움직여 두 정사각형과 두 직사각형의 넓이가 어떻게 달라지는지 살펴보자.',
      explanation: 'C에서 맞은편 변에 평행하게 그은 선이 대각선을 만난다. 그 교점을 지나 밑변과 평행한 선을 그으면 한 변이 a인 정사각형과 한 변이 b인 정사각형이 생긴다. 남은 두 직사각형은 각각 가로와 세로가 a와 b이므로 (a + b)² = a² + 2ab + b²이다.',
      challenge: 'C를 옮겨 AC가 3이 되게 하자. 넓이가 같은 두 직사각형의 합은 얼마이며 나머지 두 조각의 넓이는 얼마일까?',
      answer: 'CB는 7이다. 두 직사각형의 합은 21 + 21 = 42이고 두 정사각형의 넓이는 9와 49이다. 네 조각을 더하면 100이다.',
      controls: [{key: 'a', label: '분할점 C까지의 길이 AC', type: 'range', min: 1, max: 9, step: 0.5, value: 4}],
      model: renderSquareSum
    },
    '3.20': {
      title: '같은 호를 보는 두 각',
      question: '같은 호를 바라보면서 꼭짓점 A만 옮기면 원주각이 달라질까?',
      instruction: '먼저 호 BC의 크기를 고정하고 반대쪽 호 위에서 A를 옮겨 보자. 다음으로 호의 크기를 180°보다 크게 하여 어느 쪽 중심각을 재야 하는지 확인해 보자.',
      explanation: 'B와 C를 잇는 두 호 중 A가 놓이지 않은 호가 원주각 BAC가 보는 호이다. 중심과 A를 이으면 반지름 두 개를 변으로 하는 이등변삼각형들이 생긴다. 밑각의 크기를 더하거나 빼면 선택한 호 쪽 중심각이 원주각의 두 배가 된다.',
      challenge: '호 BC를 240°로 맞추고 A를 반대쪽 호의 서로 다른 두 곳에 놓아 보자. 두 위치에서 원주각은 각각 몇 도일까?',
      answer: '두 위치에서 모두 120°이다. 선택한 긴 호에 대응하는 중심각 240°의 절반이다.',
      controls: [
        {key: 'angle', label: '호 BC의 크기', type: 'range', min: 40, max: 280, step: 10, value: 120, unit: '°'},
        {key: 'position', label: '반대쪽 호에서 C부터 A까지의 위치', type: 'range', min: 25, max: 75, step: 5, value: 50, unit: '%'}
      ],
      model: renderAngles
    },
    '4.15': {
      title: '컴퍼스 여섯 걸음',
      question: '컴퍼스를 반지름 길이로 고정하면 몇 걸음 뒤 출발점에 돌아올까?',
      instruction: 'A에서 출발한다. 한 걸음씩 늘려 현재 꼭짓점을 중심으로 그린 컴퍼스의 원호가 다음 꼭짓점을 정하는 과정을 살펴보자. 반지름을 바꾸어도 같은 횟수가 필요한지 확인해 보자.',
      explanation: '반지름과 길이가 같은 현은 중심과 함께 정삼각형을 이룬다. 한 걸음의 중심각은 60°이므로 여섯 걸음이면 원을 한 바퀴 돈다. 변의 길이가 모두 같고 내각도 각각 120°이다. 원론의 작도는 D를 중심으로 같은 반지름의 원을 그려 C와 E를 얻고 두 반지름을 연장해 다른 꼭짓점을 찾는다.',
      challenge: '반지름을 5로 두고 네 걸음까지 진행해 보자. 몇 걸음이 더 필요하며 완성된 육각형의 둘레는 얼마일까?',
      answer: '네 걸음이면 240°를 돌았다. 두 걸음을 더 가면 360°가 되어 A로 돌아온다. 여섯 변이 모두 5이므로 둘레는 30이다.',
      controls: [
        {key: 'steps', label: '컴퍼스로 옮긴 걸음', type: 'range', min: 0, max: 6, step: 1, value: 3},
        {key: 'radius', label: '원의 반지름', type: 'range', min: 3, max: 6, step: 1, value: 5}
      ],
      model: renderHexagon
    }
  });
})(globalThis);
