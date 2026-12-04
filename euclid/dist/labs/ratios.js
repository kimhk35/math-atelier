"use strict";

(() => {
  const paper = "#fbfaf3";
  const ink = "#263e33";
  const muted = "#50645a";
  const forest = "#246146";
  const teal = "#2d7470";
  const rust = "#a04528";
  const serif = "Georgia, 'Times New Roman', serif";
  const sans = "'Atlas Sans', 'Noto Sans KR', 'Malgun Gothic', sans-serif";

  function escape(value) {
    return String(value).replace(/[&<>"']/g, (c) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;",
    })[c]);
  }

  function attributes(values) {
    return Object.entries(values).map(([key, value]) => {
      const formatted = typeof value === "number" ? +value.toFixed(3) : value;
      return ` ${key}="${escape(formatted)}"`;
    }).join("");
  }

  function element(tag, values, content = "") {
    return `<${tag}${attributes(values)}>${content}</${tag}>`;
  }

  function label(x, y, words, options = {}) {
    return element("text", { x, y, fill: ink, "font-size": 17, ...options }, escape(words));
  }

  function rule(x1, y1, x2, y2, stroke, width, options = {}) {
    return element("line", { x1, y1, x2, y2, stroke, "stroke-width": width, ...options });
  }

  function box(x, y, width, height, options) {
    return element("rect", { x, y, width, height, ...options });
  }

  function diagram(title, body) {
    return `<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${escape(title)}" viewBox="0 0 600 320" font-family="${escape(sans)}"><title>${escape(title)}</title>${box(0, 0, 600, 320, { fill: paper })}${body}</svg>`;
  }

  function range(key, label, min, max, value, step = 1, unit = "") {
    return { key, label, type: "range", min, max, step, value, unit };
  }

  function valueOf(state, control) {
    const raw = Number(state?.[control.key] ?? control.value);
    if (!Number.isFinite(raw)) return control.value;
    const rounded = control.min + Math.round((raw - control.min) / control.step) * control.step;
    return Math.max(control.min, Math.min(control.max, rounded));
  }

  function commonDivisor(a, b) {
    while (b > 0) [a, b] = [b, a % b];
    return a;
  }

  function ratio(a, b) {
    const gcd = commonDivisor(a, b);
    return `${a / gcd} : ${b / gcd}`;
  }

  function fractionBar(y, name, unitLength, repeats, pixelUnit, shade, stroke) {
    const x = 96;
    const total = unitLength * repeats;
    let svg = label(52, y + 14, name, {
      "font-family": serif, "font-size": 21, "font-style": "italic", "text-anchor": "middle",
    });
    svg += box(x, y, total * pixelUnit, 16, { fill: shade, stroke, "stroke-width": 1.7 });
    for (let i = 1; i < total; i++) {
      const isBoundary = i % unitLength === 0;
      const px = x + i * pixelUnit;
      svg += rule(px, isBoundary ? y - 3 : y + 11, px, isBoundary ? y + 19 : y + 16,
        stroke, isBoundary ? 2 : 0.8);
    }
    svg += label(551, y + 14, total, {
      "text-anchor": "end", "font-family": serif, "font-size": 21, fill: stroke,
    });
    return svg;
  }

  const scaleControls = [
    range("c", "선분 C의 길이", 1, 9, 3),
    range("f", "선분 F의 길이", 1, 9, 5),
    range("multiple", "함께 늘이는 배수", 1, 5, 3, 1, "배"),
  ];

  function scaleModel(state) {
    const [c, f, m] = scaleControls.map((control) => valueOf(state, control));
    const unit = 405 / (5 * Math.max(c, f));
    const reduced = ratio(c, f);
    const headline = `두 선분을 각각 ${m}배로 늘였을 때의 길이비`;
    let body = label(32, 33, "처음 두 선분", { "font-weight": 700 });
    body += fractionBar(54, "C", c, 1, unit, "#bbd2ae", forest);
    body += fractionBar(91, "F", f, 1, unit, "#dfb191", rust);
    body += rule(31, 132, 569, 132, "#d3dacc", 1);
    body += label(32, 163, `같은 선분을 ${m}개씩 이은 길이`, { "font-weight": 700 });
    body += fractionBar(182, "AB", c, m, unit, "#bbd2ae", forest);
    body += fractionBar(219, "DE", f, m, unit, "#dfb191", rust);
    body += label(300, 284, `${c} : ${f} = ${c * m} : ${f * m}`, {
      "text-anchor": "middle", "font-size": 25, "font-family": serif, fill: forest,
    });
    return {
      svg: diagram(headline, body),
      facts: [
        { label: "원래 길이의 비 C : F", value: `${c} : ${f}` },
        { label: "늘인 길이의 비 AB : DE", value: `${c * m} : ${f * m}` },
        { label: "두 비의 기약비", value: reduced },
      ],
      description: `길이 ${c}인 선분과 길이 ${f}인 선분을 각각 ${m}개씩 이으면 첫 선분의 길이는 ${c * m}이고 둘째 길이는 ${f * m}이다. 두 비의 기약비는 모두 ${reduced}이다.`,
    };
  }

  const sectionControls = [
    range("left", "A에서 D까지의 위치", 15, 85, 40, 5, "%"),
    range("right", "A에서 E까지의 위치", 15, 85, 40, 5, "%"),
  ];

  function sectionModel(state) {
    const [left, right] = sectionControls.map((control) => valueOf(state, control));
    const A = { x: 284, y: 39 };
    const B = { x: 79, y: 244 };
    const C = { x: 517, y: 244 };
    const pointAt = (point, t) => ({
      x: A.x + (point.x - A.x) * t / 100,
      y: A.y + (point.y - A.y) * t / 100,
    });
    const D = pointAt(B, left);
    const E = pointAt(C, right);
    const guide = pointAt(C, left);
    const parallel = left === right;
    const name = (p, letter, dx, dy, colour = ink) => label(p.x + dx, p.y + dy, letter, {
      "font-family": serif, "font-style": "italic", "font-size": 21, fill: colour, "text-anchor": "middle",
    });
    const dot = (p, r, fill) => element("circle", { cx: p.x, cy: p.y, r, fill, stroke: paper, "stroke-width": 1.2 });
    const poly = (...points) => points.map((p) => `${p.x},${p.y}`).join(" ");
    const cutInk = parallel ? teal : rust;
    let body = element("polygon", { points: poly(A, B, C), fill: "#edf0e4" });
    body += element("polygon", { points: poly(A, D, E), fill: parallel ? "#c9dbcc" : "#ead2bd" });
    body += rule(B.x, B.y, E.x, E.y, "#86978c", 1.2, { "stroke-dasharray": "4 5" });
    body += rule(C.x, C.y, D.x, D.y, "#86978c", 1.2, { "stroke-dasharray": "4 5" });
    if (!parallel) {
      body += rule(D.x, D.y, guide.x, guide.y, teal, 1.7, { "stroke-dasharray": "7 4" });
      body += element("circle", { cx: guide.x, cy: guide.y, r: 4, fill: paper, stroke: teal, "stroke-width": 1.7 });
    }
    body += element("polyline", { points: poly(B, A, C), stroke: ink, fill: "none", "stroke-width": 2.4, "stroke-linejoin": "round" });
    body += rule(B.x, B.y, C.x, C.y, forest, 3);
    body += rule(D.x, D.y, E.x, E.y, cutInk, 3.6, { "stroke-linecap": "round" });
    body += dot(D, 4.5, cutInk) + dot(E, 4.5, cutInk);
    body += name(A, "A", 0, -11) + name(B, "B", -12, 17) + name(C, "C", 13, 17);
    body += name(D, "D", -16, 1, cutInk) + name(E, "E", 16, 1, cutInk);
    const explanation = parallel
      ? "두 점의 높이가 같으므로 DE는 밑변 BC에 평행하다."
      : "D를 지나는 가로 점선이 밑변과 평행한 자리이다.";
    body += label(300, 298, explanation, { fill: muted, "text-anchor": "middle", "font-size": 15 });
    const leftRatio = ratio(100 - left, left);
    const rightRatio = ratio(100 - right, right);
    return {
      svg: diagram(`삼각형의 두 변을 각각 ${left}% 및 ${right}% 위치에서 이은 선분`, body),
      facts: [
        { label: "왼쪽 분할비 BD : DA", value: leftRatio },
        { label: "오른쪽 분할비 CE : EA", value: rightRatio },
        { label: "선분 DE와 밑변 BC", value: parallel ? "평행" : "기울기가 다름" },
      ],
      description: `AD는 AB의 ${left}%이고 AE는 AC의 ${right}%이다. 왼쪽 분할비는 ${leftRatio}이고 오른쪽 분할비는 ${rightRatio}이다. ${explanation}`,
    };
  }

  const gcdControls = [
    range("a", "첫 번째 수", 2, 60, 48),
    range("b", "두 번째 수", 2, 60, 18),
  ];

  function gcdModel(state) {
    const [a, b] = gcdControls.map((control) => valueOf(state, control));
    const largest = Math.max(a, b);
    let dividend = largest;
    let divisor = Math.min(a, b);
    const divisions = [];
    while (divisor > 0) {
      const remainder = dividend % divisor;
      divisions.push({ dividend, divisor, quotient: Math.floor(dividend / divisor), remainder });
      [dividend, divisor] = [divisor, remainder];
    }
    const gcd = dividend;
    const scale = 299 / largest;
    const rowHeight = Math.min(49, 213 / divisions.length);
    const firstY = 155 - (divisions.length - 1) * rowHeight / 2;
    let body = label(30, 30, "나머지를 이어 가는 나눗셈", { "font-weight": 700 });
    body += box(348, 18, 12, 12, { fill: "#a8c4a7", stroke: forest });
    body += label(365, 29, "같은 묶음", { "font-size": 13, fill: muted });
    body += box(454, 18, 12, 12, { fill: "#d79066", stroke: rust });
    body += label(471, 29, "나머지", { "font-size": 13, fill: muted });
    divisions.forEach((row, index) => {
      const y = firstY + rowHeight * index;
      const x = 262;
      const blockWidth = row.divisor * scale;
      body += label(33, y + 5, `${row.dividend} = ${row.quotient} × ${row.divisor} + ${row.remainder}`, {
        "font-family": serif, "font-size": 20, fill: row.remainder ? ink : forest,
        "font-weight": row.remainder ? 400 : 700,
      });
      for (let j = 0; j < row.quotient; j++) {
        body += box(x + j * blockWidth, y - 10, blockWidth, 16, {
          fill: j % 2 ? "#ccdbc4" : "#a8c4a7", stroke: forest, "stroke-width": 0.95,
        });
      }
      if (row.remainder) {
        body += box(x + row.quotient * blockWidth, y - 10, row.remainder * scale, 16, {
          fill: "#d79066", stroke: rust, "stroke-width": 1.1,
        });
      }
    });
    body += rule(30, 276, 569, 276, "#d3dacc", 1);
    body += label(300, 299, `마지막으로 나눈 수 ${gcd} = 최대공약수`, {
      fill: forest, "font-weight": 700, "text-anchor": "middle",
    });
    const condition = a === b
      ? "두 수가 같으므로 그 수가 최대공약수이다."
      : gcd === 1
        ? "두 수가 서로소이다. 제7권 명제 1에 해당한다."
        : "두 수가 서로소가 아니므로 제7권 명제 2에 해당한다.";
    return {
      svg: diagram(`두 수 ${a} 및 ${b}의 최대공약수를 찾는 나눗셈 ${divisions.length}회`, body),
      facts: [
        { label: "최대공약수", value: String(gcd) },
        { label: "나눗셈 횟수", value: `${divisions.length}회` },
        { label: "두 수를 최대공약수로 나눈 몫", value: `첫째 ${a / gcd} / 둘째 ${b / gcd}` },
      ],
      description: `첫 나눗셈의 피제수는 ${largest}이다. ${condition}`,
    };
  }

  const squareControls = [
    range("c", "첫째 정사각형의 한 변 C", 2, 9, 3),
    range("d", "둘째 정사각형의 한 변 D", 2, 9, 5),
  ];

  function tileFigure(center, w, h, scale, name, dimensions, color, fill) {
    const left = center - w * scale / 2;
    const top = 207 - h * scale;
    let body = label(center, 35, name, { "font-weight": 700, fill: color, "text-anchor": "middle" });
    body += box(left, top, w * scale, h * scale, { fill, stroke: color, "stroke-width": 2 });
    for (let i = 1; i < w; i++) body += rule(left + i * scale, top, left + i * scale, 207, color, 0.75, { opacity: 0.72 });
    for (let i = 1; i < h; i++) body += rule(left, top + i * scale, left + w * scale, top + i * scale, color, 0.75, { opacity: 0.72 });
    body += label(center, 240, dimensions, {
      "font-family": serif, "font-size": 21, fill: color, "text-anchor": "middle",
    });
    return body;
  }

  function squareModel(state) {
    const [c, d] = squareControls.map((control) => valueOf(state, control));
    const a = c * c;
    const e = c * d;
    const b = d * d;
    const scale = 141 / Math.max(c, d);
    const reduced = ratio(c, d);
    let body = tileFigure(104, c, c, scale, "첫째 정사각형 A", `${c} × ${c} = ${a}`, forest, "#c0d4b4");
    body += tileFigure(300, c, d, scale, "중항 직사각형 E", `${c} × ${d} = ${e}`, teal, "#b9d8cb");
    body += tileFigure(496, d, d, scale, "둘째 정사각형 B", `${d} × ${d} = ${b}`, rust, "#e6bf9e");
    body += rule(52, 263, 548, 263, "#d3dacc", 1);
    body += label(300, 297, `${a} : ${e} = ${e} : ${b} = ${reduced}`, {
      "text-anchor": "middle", "font-family": serif, "font-size": 25, fill: forest,
    });
    return {
      svg: diagram(`두 제곱수 ${a} 및 ${b} 사이의 비례중항 ${e}`, body),
      facts: [
        { label: "제곱수 A와 B", value: `A = ${a} / B = ${b}` },
        { label: "비례중항 E", value: String(e) },
        { label: "두 제곱수의 비 A : B", value: ratio(a, b) },
      ],
      description: `가운데 직사각형은 ${c} × ${d}개의 단위 정사각형으로 이루어진다. 두 비 ${a} : ${e} 및 ${e} : ${b}의 기약비는 모두 ${reduced}이다.`,
    };
  }

  Object.assign(globalThis.EUCLID_LABS ||= {}, {
    "5.15": {
      title: "두 길이를 함께 늘이면",
      question: "두 선분을 각각 같은 개수만큼 이어 붙이면 길이의 비는 어떻게 될까?",
      instruction: "두 길이와 배수를 바꾸어 보세요. 긴 눈금은 원래 선분 한 개의 끝을 나타냅니다.",
      explanation: "히스판의 AB는 길이 C의 조각들로 나뉘고 DE는 길이 F의 조각들로 나뉩니다. 조각 수가 같으므로 한 쌍의 비 C : F는 각 조각을 모두 더한 비 AB : DE와 같습니다.",
      challenge: "C가 4이고 F가 6일 때 두 길이를 3배로 늘이면 두 새 길이와 기약비는 얼마일까요?",
      answer: "두 새 길이는 12와 18입니다. 12 : 18을 약분하면 원래의 4 : 6과 같은 2 : 3을 얻습니다.",
      controls: scaleControls, model: scaleModel,
    },
    "6.2": {
      title: "삼각형의 두 변을 같은 비로 나누기",
      question: "두 변을 나누는 점을 어떻게 잡아야 이은 선분이 밑변과 평행할까?",
      instruction: "왼쪽과 오른쪽 슬라이더를 각각 움직이세요. 위치는 꼭짓점 A에서 각 변의 끝까지 간 거리의 백분율입니다.",
      explanation: "DE가 BC에 평행하면 BDE와 CDE는 밑변 DE와 높이가 같아 넓이가 같습니다. 두 넓이를 각각 ADE의 넓이와 비교하면 BD : DA = CE : EA를 얻습니다. 거꾸로 두 분할비가 같으면 두 넓이가 같아져 DE와 BC가 평행해집니다.",
      challenge: "D를 35%에 놓으세요. E를 어디에 두어야 DE가 BC에 평행할까요? 그때 BD : DA를 구해 보세요.",
      answer: "E도 35%에 둡니다. BD : DA = 65 : 35 = 13 : 7이고 CE : EA도 13 : 7입니다.",
      controls: sectionControls, model: sectionModel,
    },
    "7.2": {
      title: "나머지를 따라 최대공약수 찾기",
      question: "큰 수를 작은 수로 나눈 뒤 왜 작은 수와 나머지로 계산을 계속해도 될까?",
      instruction: "두 수를 바꿔 보세요. 같은 색 계열의 묶음은 뺀 수를 나타내고 갈색 끝부분은 다음 나눗셈에 쓰는 나머지입니다.",
      explanation: "두 수의 공약수는 큰 수에서 작은 수의 배수를 빼고 남은 수도 나눕니다. 반대로 작은 수와 나머지의 공약수는 원래 큰 수도 나눕니다. 공약수들이 그대로이므로 마지막으로 나누어떨어지게 한 수가 최대공약수입니다. 히스판 명제 2는 서로소가 아닌 두 수를 다룹니다. 결과가 1이면 명제 1의 서로소 판정으로 읽을 수 있습니다.",
      challenge: "48과 18의 입력 순서를 바꿔 보세요. 다음에는 35와 24를 넣고 마지막으로 나누어떨어지게 한 수를 비교하세요.",
      answer: "48과 18은 어느 순서로 넣어도 6이 최대공약수입니다. 35와 24는 나머지 11과 2와 1을 거쳐 1로 나누어떨어지므로 서로소입니다.",
      controls: gcdControls, model: gcdModel,
    },
    "8.11": {
      title: "두 제곱수 사이의 비례중항",
      question: "두 정사각형의 한 변씩을 가져와 만든 직사각형 넓이는 두 제곱수와 어떤 비를 이룰까?",
      instruction: "두 변의 길이를 바꾸고 세 도형의 단위 정사각형 수를 비교하세요. 가운데 직사각형은 첫째의 가로와 둘째의 세로를 갖습니다.",
      explanation: "두 변의 길이를 C와 D라고 하면 세 넓이는 차례로 C² 및 CD 및 D²입니다. 처음 두 넓이에서는 공통 인수 C를 약분하고 뒤의 두 넓이에서는 D를 약분합니다. 두 비가 모두 C : D이므로 CD가 비례중항이고 두 제곱수의 비는 변의 비의 제곱입니다.",
      challenge: "두 변을 4와 9로 놓으세요. 16과 81 사이의 비례중항을 찾고 이웃한 두 비를 각각 약분해 보세요.",
      answer: "직사각형의 넓이 36이 비례중항입니다. 16 : 36과 36 : 81은 모두 4 : 9입니다.",
      controls: squareControls, model: squareModel,
    },
  });
})();
