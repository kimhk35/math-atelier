"use strict";

globalThis.AtlasArt = (() => {
  const captions = [
    "주어진 선분 AB에서 시작합니다.",
    "A와 B를 중심으로 반지름이 AB인 원을 각각 그립니다.",
    "두 원의 교점 가운데 하나를 C로 잡습니다.",
    "A와 B를 C에 이으면 세 변의 길이가 같은 삼각형이 됩니다.",
  ];
  function construction(step) {
    const s = Math.max(0, Math.min(3, step));
    const circles =
      s >= 1
        ? '<g fill="none" stroke-width="1.3"><circle cx="213" cy="181" r="120" stroke="#a9cfae"/><circle cx="333" cy="181" r="120" stroke="#e7af86"/></g>'
        : "";
    const sides =
      s >= 3
        ? '<path d="M213 181 273 77.077 333 181Z" fill="#a5c9a1" fill-opacity=".20" stroke="#f3e7cb" stroke-width="2.1"/>'
        : "";
    const apex =
      s >= 2
        ? '<circle cx="273" cy="77.077" r="4.1" fill="#f5e4c2"/><text x="273" y="60" text-anchor="middle">C</text>'
        : "";
    return (
      '<svg class="construction-art" viewBox="0 0 546 310" role="img" aria-label="' +
      captions[s] +
      '"><g fill="none" stroke="#a7beaa" stroke-opacity=".29" stroke-width=".8"><path d="M42 181H504M273 18V297" stroke-dasharray="4 6"/><path d="M22 36V25h11m480 0h11v11m0 244v11h-11m-480 0H22v-11"/></g>' +
      circles +
      sides +
      '<path d="M213 181H333" stroke="#eac79f" stroke-width="2.3"/><g fill="#f1e8cf" stroke="#214e42" stroke-width="1.4"><circle cx="213" cy="181" r="4.7"/><circle cx="333" cy="181" r="4.7"/></g><g fill="#f7edda" font-family="Georgia,serif" font-style="italic" font-size="23"><text x="195" y="204">A</text><text x="340" y="204">B</text>' +
      apex +
      "</g></svg>"
    );
  }
  function squares() {
    // Square coordinates come from rotating each side of the same 3–4–5 triangle by 90 degrees.
    const A = [0, 0],
      B = [51, 0],
      C = [0, 38.25];
    function sq(p, q) {
      const dx = q[0] - p[0],
        dy = q[1] - p[1];
      return [p, q, [q[0] + dy, q[1] - dx], [p[0] + dy, p[1] - dx]]
        .map((x) => x.join(" "))
        .join(" ");
    }
    return (
      '<svg viewBox="0 0 360 148" role="img" aria-label="직각삼각형의 세 변에 그린 세 정사각형"><g transform="translate(156 65) rotate(-10) scale(.79)" stroke="#376553" stroke-width="2.1" stroke-linejoin="round"><polygon points="' +
      sq(A, B) +
      '" fill="#a9c7ac"/><polygon points="' +
      sq(B, C) +
      '" fill="#89af99"/><polygon points="' +
      sq(C, A) +
      '" fill="#bed2a6"/><path d="M0 0H51L0 38.25Z" fill="#f7f6dd"/><path d="M7 0v7H0" fill="none" stroke-width="1.3"/></g></svg>'
    );
  }
  function measures() {
    const bars = [
      [5, 26, "A", "#bf8059"],
      [3, 59, "B", "#d79e71"],
      [2, 92, "C", "#e0b787"],
    ];
    let out =
      '<svg viewBox="0 0 360 148" role="img" aria-label="길이를 같은 단위로 나누어 비교하는 세 막대"><g transform="translate(86 0)">';
    bars.forEach(([n, y, letter, fill]) => {
      out +=
        '<text x="-2" y="' +
        (y + 17) +
        '" font-family="Georgia,serif" font-size="16" fill="#674934" font-style="italic">' +
        letter +
        "</text>";
      for (let i = 0; i < n; i++)
        out +=
          '<rect x="' +
          (22 + i * 31) +
          '" y="' +
          y +
          '" width="29" height="20" rx="1.8" stroke="#94613f" stroke-width="1" fill="' +
          fill +
          '"/>';
    });
    return out + "</g></svg>";
  }
  function solid() {
    const phi = (1 + Math.sqrt(5)) / 2;
    const v = [];
    for (const i of [-1, 1])
      for (const j of [-1, 1]) {
        for (const k of [-1, 1]) v.push([i, j, k]);
        v.push(
          [0, i / phi, j * phi],
          [i / phi, j * phi, 0],
          [i * phi, 0, j / phi],
        );
      }
    const seen = v.map(([x, y, z]) => {
      const a = 0.57,
        b = -0.24;
      const X = x * Math.cos(a) + z * Math.sin(a),
        Z = -x * Math.sin(a) + z * Math.cos(a);
      return [
        180 + 36 * X,
        75 - 36 * (y * Math.cos(b) - Z * Math.sin(b)),
        y * Math.sin(b) + Z * Math.cos(b),
      ];
    });
    const edges = [];
    const side = 2 / phi;
    v.forEach((p, i) =>
      v.slice(i + 1).forEach((q, j) => {
        if (Math.abs(Math.hypot(...p.map((n, k) => n - q[k])) - side) < 1e-6)
          edges.push([seen[i], seen[i + 1 + j]]);
      }),
    );
    edges.sort((a, b) => a[0][2] + a[1][2] - b[0][2] - b[1][2]);
    const lines = edges.map(([a, b]) => {
      const back = a[2] + b[2] < 0;
      return (
        '<path d="M' +
        a[0].toFixed(2) +
        " " +
        a[1].toFixed(2) +
        "L" +
        b[0].toFixed(2) +
        " " +
        b[1].toFixed(2) +
        '" fill="none" stroke="' +
        (back ? "#8993af" : "#4b577a") +
        '" stroke-width="' +
        (back ? "1" : "1.8") +
        '" ' +
        (back ? 'stroke-dasharray="3 3"' : "") +
        "/>"
      );
    });
    return (
      '<svg viewBox="0 0 360 148" role="img" aria-label="구에 내접하는 정십이면체의 모서리"><circle cx="180" cy="75" r="64" fill="none" stroke="#a8aec4" stroke-dasharray="3 5"/>' +
      lines.join("") +
      "</svg>"
    );
  }
  const cards = { pythagoras: squares, measures, solid };
  return { construction, captions, card: (name) => cards[name]() };
})();
