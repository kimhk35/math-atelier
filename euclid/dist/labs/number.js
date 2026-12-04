'use strict';

(() => {
  const ink = '#243b32';
  const green = '#315f49';
  const rust = '#934a2c';
  const teal = '#216771';
  const rule = '#abb9a8';
  const paper = '#faf7ed';
  const font = 'system-ui, sans-serif';
  const primeList = [2, 3, 5, 7, 11, 13];
  const superDigits = '⁰¹²³⁴⁵⁶⁷⁸⁹';

  function integerInRange(raw, min, max, fallback) {
    if (raw === null || raw === undefined || raw === '') return fallback;
    const number = Number(raw);
    if (!Number.isFinite(number)) return fallback;
    return Math.max(min, Math.min(max, Math.round(number)));
  }

  function factorInteger(number) {
    const factors = [];
    let remainder = number;
    for (let prime = 2; prime * prime <= remainder; prime += 1) {
      if (remainder % prime !== 0) continue;
      let power = 0;
      while (remainder % prime === 0) {
        remainder /= prime;
        power += 1;
      }
      factors.push([prime, power]);
    }
    if (remainder > 1) factors.push([remainder, 1]);
    return factors;
  }

  function factorText([prime, power]) {
    return String(prime) + (power === 1 ? '' : Array.from(String(power), digit => superDigits[digit]).join(''));
  }

  function gcd(a, b) {
    while (b > 0) [a, b] = [b, a % b];
    return a;
  }

  function simplifyRoot(number) {
    let coefficient = 1;
    let radicand = 1;
    for (const [prime, power] of factorInteger(number)) {
      coefficient *= prime ** Math.floor(power / 2);
      if (power % 2 !== 0) radicand *= prime;
    }
    const text = radicand === 1 ? String(coefficient) : (coefficient === 1 ? '' : coefficient) + '√' + radicand;
    return { coefficient, radicand, text };
  }

  function xml(value) {
    return String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function pointText(x, y, label, color = ink, size = 15, anchor = 'middle', weight = 500) {
    return `<text x="${x}" y="${y}" text-anchor="${anchor}" fill="${color}" font-size="${size}" font-weight="${weight}">${xml(label)}</text>`;
  }

  function line(x1, y1, x2, y2, color = rule, width = 1.5) {
    return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${width}"/>`;
  }

  function box(x, y, w, h, fill, stroke, radius = 0) {
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${radius}" fill="${fill}" stroke="${stroke}" stroke-width="1.4"/>`;
  }

  function frame(title, contents) {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 320" role="img" aria-label="${xml(title)}"><title>${xml(title)}</title><rect width="600" height="320" fill="${paper}"/><g font-family="${font}">${contents.join('')}</g></svg>`;
  }

  function primeModel(state = {}) {
    const count = integerInRange(state.count, 2, 6, 3);
    const selected = primeList.slice(0, count);
    const product = selected.reduce((a, b) => a * b, 1);
    const candidate = product + 1;
    const factors = factorInteger(candidate);
    const factorization = factors.map(factorText).join(' × ');
    const locations = selected.map((_, i) => 58 + (484 * (i + 0.5)) / count);
    const factorX = factors.length === 1 ? [413] : factors.map((_, i) => 350 + 126 * i);
    const svg = [];

    svg.push(pointText(28, 26, '처음에 고른 소수', green, 16, 'start', 650));
    svg.push(line(Math.min(169, locations[0]), 87, locations[locations.length - 1], 87));
    svg.push(line(169, 87, 169, 111));
    selected.forEach((prime, i) => {
      const x = locations[i];
      svg.push(line(x, 69, x, 87));
      svg.push(box(x - 22, 38, 44, 32, '#e7eddf', '#809a7f', 6));
      svg.push(pointText(x, 61, prime, green, 20, 'middle', 700));
    });

    svg.push(box(90, 110, 158, 61, '#e8eedd', '#78936e', 8));
    svg.push(pointText(169, 131, '모두 곱한 수', green, 14));
    svg.push(pointText(169, 157, product, green, 23, 'middle', 700));
    svg.push(line(248, 141, 271, 141));
    svg.push(pointText(291, 147, '+1', ink, 20, 'middle', 650));
    svg.push(line(311, 141, 334, 141));
    svg.push(box(334, 110, 158, 61, '#f2e4d6', '#b48362', 8));
    svg.push(pointText(413, 131, '1을 더한 수', rust, 14));
    svg.push(pointText(413, 157, candidate, rust, 23, 'middle', 700));

    svg.push(line(413, 172, 413, 213, '#809da0'));
    svg.push(line(factorX[0], 213, factorX[factorX.length - 1], 213, '#809da0'));
    svg.push(pointText(28, 224, '새로 찾은 소인수', teal, 16, 'start', 650));
    factors.forEach((factor, i) => {
      const x = factorX[i];
      svg.push(line(x, 213, x, 237, '#809da0'));
      svg.push(box(x - 48, 237, 96, 37, '#e1efeb', '#6e9d97', 7));
      svg.push(pointText(x, 263, factorText(factor), teal, 21, 'middle', 700));
    });
    svg.push(line(28, 287, 572, 287, '#d0d7c8', 1));
    svg.push(pointText(300, 309, `처음 소수로 ${candidate} 나누기   |   나머지는 모두 1`, ink, 14));

    const title = `처음 고른 소수의 곱은 ${selected.join(' × ')} = ${product}이다. 여기에 1을 더한 ${candidate}의 소인수 분해는 ${factorization}이다.`;
    return {
      svg: frame(title, svg),
      facts: [
        { label: '소수들의 곱', value: `${selected.join(' × ')} = ${product}` },
        { label: '1을 더한 수의 소인수 분해', value: factors.length === 1 ? `${candidate} 자체가 소수` : `${candidate} = ${factorization}` },
        { label: '처음 목록 밖의 소수', value: factors.map(([p]) => p).join(' / ') }
      ],
      description: title + ' 곱은 처음 소수 각각의 배수이므로 1을 더하면 각각으로 나눈 나머지가 1이다.'
    };
  }

  function squarePanel(x, name, area, side, gridCount, cellName, color, fill) {
    const y = 186 - side;
    const left = x - side / 2;
    const parts = [
      pointText(x, 28, `정사각형 ${name}   |   넓이 ${area}`, color, 17, 'middle', 650),
      box(left, y, side, side, fill, color)
    ];
    for (let i = 1; i < gridCount; i += 1) {
      const spacing = side * i / gridCount;
      parts.push(line(left + spacing, y, left + spacing, 186, color, 0.8));
      parts.push(line(left, y + spacing, left + side, y + spacing, color, 0.8));
    }
    parts.push(line(left, 194, left + side, 194, color));
    parts.push(line(left, 190, left, 198, color));
    parts.push(line(left + side, 190, left + side, 198, color));
    parts.push(pointText(x, 220, `변의 길이  ${simplifyRoot(area).text}`, color, 16, 'middle', 650));
    parts.push(pointText(x, 244, `가로 ${gridCount}칸   |   한 칸의 변 ${cellName}`, ink, 14));
    return parts.join('');
  }

  function squareModel(state = {}) {
    const a = integerInRange(state.areaA, 1, 100, 18);
    const b = integerInRange(state.areaB, 1, 100, 8);
    const divisor = gcd(a, b);
    const m = a / divisor;
    const n = b / divisor;
    const rootM = simplifyRoot(m);
    const rootN = simplifyRoot(n);
    const commensurable = rootM.radicand === 1 && rootN.radicand === 1;
    const lengthRatio = `${rootM.text} : ${rootN.text}`;
    const scale = 132 / Math.sqrt(Math.max(a, b));

    // In the positive case one common tile exactly fills both squares.
    // Otherwise each panel independently uses the square-free part of its own area.
    const rootA = simplifyRoot(a);
    const rootB = simplifyRoot(b);
    const gridA = commensurable ? rootM.coefficient : rootA.coefficient;
    const gridB = commensurable ? rootN.coefficient : rootB.coefficient;
    const commonCell = simplifyRoot(divisor).text;
    const cellA = commensurable ? commonCell : simplifyRoot(rootA.radicand).text;
    const cellB = commensurable ? commonCell : simplifyRoot(rootB.radicand).text;

    const description = commensurable
      ? `두 넓이의 비는 ${a} : ${b}이고 기약비는 ${m} : ${n}이다. 두 항이 모두 제곱수라서 변의 비는 ${lengthRatio}이다. 길이 ${commonCell}인 단위가 두 변에 각각 ${gridA}번과 ${gridB}번 들어간다.`
      : `두 넓이의 비는 ${a} : ${b}이고 기약비는 ${m} : ${n}이다. 약분한 두 항 중 제곱수가 아닌 항이 있으므로 두 변의 비는 ${lengthRatio}이다. 이를 두 자연수의 비로 나타낼 수 없다.`;
    const svg = [
      line(300, 20, 300, 248, '#d0d7c8', 1),
      squarePanel(151, 'A', a, Math.sqrt(a) * scale, gridA, cellA, green, '#dce8d6'),
      squarePanel(449, 'B', b, Math.sqrt(b) * scale, gridB, cellB, rust, '#f0dfce'),
      box(23, 264, 554, 42, '#edf0e6', '#c7d2c2', 8),
      pointText(300, 291, commensurable ? `공통 단위 ${commonCell}   |   변의 비 ${lengthRatio}` : `두 변의 정확한 비   ${lengthRatio}   |   길이로 통약 불가능`, commensurable ? green : teal, 16, 'middle', 650)
    ];
    return {
      svg: frame(description, svg),
      facts: [
        { label: '약분한 넓이비', value: `${m} : ${n}` },
        { label: '두 변의 정확한 비', value: lengthRatio },
        { label: '길이의 통약성', value: commensurable ? '통약 가능' : '통약 불가능' }
      ],
      description
    };
  }

  Object.assign(globalThis.EUCLID_LABS ||= {}, {
    '9.20': {
      title: '소수 목록 바깥의 약수',
      question: '소수를 몇 개 골라도 그 목록에 없는 소수를 찾을 수 있을까요?',
      instruction: '처음 몇 개의 소수를 쓸지 바꾸고 곱에 1을 더한 수와 그 소인수를 비교하세요.',
      explanation: '히스 판본에서 유클리드는 주어진 소수들의 최소공배수에 1을 더한다. 서로 다른 소수의 최소공배수는 그 곱이다. 여기에 1을 더한 수는 처음 고른 어느 소수로도 나누어떨어지지 않으므로 그 소인수는 모두 처음 목록의 바깥에 있다.',
      challenge: '2부터 처음 여섯 소수를 고르면 곱에 1을 더한 수가 소수일까요? 새로운 소수를 찾아보세요.',
      answer: '2 × 3 × 5 × 7 × 11 × 13 + 1 = 30031 = 59 × 509이다. 30031은 합성수이며 59와 509는 모두 처음 여섯 소수 목록에 없는 소수이다.',
      controls: [{ key: 'count', label: '처음에 고를 소수의 개수', type: 'range', min: 2, max: 6, step: 1, value: 3, unit: '개' }],
      model: primeModel
    },
    '10.9': {
      title: '넓이비로 변의 길이 판정하기',
      question: '두 정사각형의 넓이를 알면 두 변을 재는 공통 길이가 있는지 판정할 수 있을까요?',
      instruction: '두 넓이를 각각 바꾸세요. 같은 축척으로 그린 두 정사각형에서 칸의 변과 약분한 넓이비를 함께 확인하세요.',
      explanation: '히스 판본의 증명은 두 변의 비가 두 자연수의 비이면 넓이비가 그 자연수들의 제곱비라는 사실을 쓴다. 거꾸로 기약분수로 만든 넓이비의 두 항이 모두 제곱수이면 두 변의 비는 그 제곱근인 두 자연수의 비이다. 이렇게 공통 길이로 두 변을 정수 번씩 잴 수 있으면 길이로 통약 가능하다고 한다.',
      challenge: '넓이가 18과 8일 때와 18과 12일 때를 비교하세요. 어느 쪽의 두 변을 같은 길이 단위로 정수 번씩 잴 수 있을까요?',
      answer: '18 : 8 = 9 : 4이므로 변의 비는 3 : 2이다. 길이 √2인 단위가 두 변에 각각 3번과 2번 들어간다. 18 : 12 = 3 : 2는 두 제곱수의 비가 아니므로 두 번째 쌍의 변은 길이로 통약 불가능하다.',
      controls: [
        { key: 'areaA', label: '정사각형 A의 넓이', type: 'range', min: 1, max: 100, step: 1, value: 18 },
        { key: 'areaB', label: '정사각형 B의 넓이', type: 'range', min: 1, max: 100, step: 1, value: 8 }
      ],
      model: squareModel
    }
  });
})();
