"use strict";
// 내 손으로 작도하기: 컴퍼스와 눈금 없는 자로 제1권 작도 명제 10개를 직접 그린다.
// 규칙(원론과 같게): 점은 주어진 점과 선·원이 만나서 생긴 교점만 쓸 수 있다.
//   자 = 두 점을 지나는 직선(공준 1·2), 컴퍼스 = 한 점을 중심으로 다른 점을 지나는 원(공준 3).
//   길이 옮기기 컴퍼스는 I.2를 직접 완성한 뒤에 열린다(원론에서도 I.2·I.3 뒤부터 길이를 옮긴다).
globalThis.createEuclidConstruct = function ({ byId, code, h }) {
  const W = 1000, H = 600, TOL = 0.6, ATOL = 0.25; // 길이 허용 오차(그림 단위), 각 허용 오차(도)
  const STORE = "euclid-construct-v1";
  const load = () => { try { return JSON.parse(localStorage.getItem(STORE)) || {}; } catch { return {}; } };
  const save = (v) => { try { localStorage.setItem(STORE, JSON.stringify(v)); } catch {} };
  const solved = () => load().solved || {};
  const carryOpen = () => !!solved()["1.2"];

  // ── 기하 계산 ──
  const d = (p, q) => Math.hypot(p.x - q.x, p.y - q.y);
  const sub = (p, q) => ({ x: p.x - q.x, y: p.y - q.y });
  const angDeg = (u, v) => { const c = (u.x * v.x + u.y * v.y) / (Math.hypot(u.x, u.y) * Math.hypot(v.x, v.y)); return (Math.acos(Math.max(-1, Math.min(1, c))) * 180) / Math.PI; };
  const near = (a, b, t = TOL) => Math.abs(a - b) < t;
  function distToLine(p, a, b) { const u = sub(b, a); return Math.abs(u.x * (p.y - a.y) - u.y * (p.x - a.x)) / Math.hypot(u.x, u.y); }
  function lineLine(a1, a2, b1, b2) {
    const r = sub(a2, a1), s = sub(b2, b1), den = r.x * s.y - r.y * s.x;
    if (Math.abs(den) < 1e-9) return [];
    const q = sub(b1, a1), t = (q.x * s.y - q.y * s.x) / den, u = (q.x * r.y - q.y * r.x) / den;
    return [{ x: a1.x + t * r.x, y: a1.y + t * r.y, t, u }];
  }
  function lineCircle(a, b, c, r) {
    const u = sub(b, a), f = sub(a, c), A = u.x * u.x + u.y * u.y, B = 2 * (f.x * u.x + f.y * u.y), C = f.x * f.x + f.y * f.y - r * r, D = B * B - 4 * A * C;
    if (D < -1e-6) return [];
    const s = Math.sqrt(Math.max(0, D));
    return [(-B - s) / (2 * A), (-B + s) / (2 * A)].map((t) => ({ x: a.x + t * u.x, y: a.y + t * u.y, t }));
  }
  function circleCircle(c1, r1, c2, r2) {
    const D = d(c1, c2);
    if (D < 1e-9 || D > r1 + r2 + 1e-6 || D < Math.abs(r1 - r2) - 1e-6) return [];
    const a = (r1 * r1 - r2 * r2 + D * D) / (2 * D), hh = Math.sqrt(Math.max(0, r1 * r1 - a * a));
    const mx = c1.x + (a * (c2.x - c1.x)) / D, my = c1.y + (a * (c2.y - c1.y)) / D;
    return [{ x: mx + (hh * (c2.y - c1.y)) / D, y: my - (hh * (c2.x - c1.x)) / D }, { x: mx - (hh * (c2.y - c1.y)) / D, y: my + (hh * (c2.x - c1.x)) / D }];
  }

  // ── 과제 10개 ──
  // pts: 이름 → [x, y, 이름표 방향]; segs: 주어진 선분(유한), lines: 주어진 직선(무한)
  const T = [
    {
      id: "1.1", title: "정삼각형 세우기", goal: "선분 AB를 한 변으로 하는 정삼각형을 그리세요.",
      pts: { A: [390, 370, "sw"], B: [610, 370, "se"] }, segs: [["A", "B"]], par: 4,
      hints: ["A를 중심으로 B를 지나는 원을 그려 보세요.", "이번에는 B를 중심으로 A를 지나는 원을 그려요. 두 원이 만나는 점이 생겨요.", "두 원이 만난 점을 A와 B에 각각 이으면 세 변의 길이가 모두 같아요."],
      check: (S) => S.all.some((p) => !p.given && near(d(p, S.P.A), d(S.P.A, S.P.B)) && near(d(p, S.P.B), d(S.P.A, S.P.B)) && S.has(p, S.P.A) && S.has(p, S.P.B)),
    },
    {
      id: "1.2", title: "점 A로 선분 길이 옮기기", goal: "A를 한 끝으로 하고 길이가 BC와 같은 선분을 그리세요. (길이 옮기기 컴퍼스 없이!)",
      pts: { A: [380, 250, "nw"], B: [520, 380, "s"], C: [700, 450, "se"] }, segs: [["B", "C"]], par: 7, noCarry: true,
      hints: ["A와 B를 이은 뒤, 그 위에 정삼각형 DAB를 세워요(I.1처럼 원 두 개).", "D에서 A, D에서 B로 직선을 그어요(직선은 끝없이 늘어나요). B를 중심으로 C를 지나는 원을 그리면 직선 DB와 만나는 점 G가 생겨요.", "D를 중심으로 G를 지나는 원을 그리면 직선 DA와 만나는 점 L이 생겨요. AL이 BC와 같아요. A와 L이 한 직선 위에 있으면 완성!"],
      check: (S) => S.all.some((p) => !p.given && near(d(p, S.P.A), d(S.P.B, S.P.C)) && S.has(p, S.P.A)),
    },
    {
      id: "1.3", title: "긴 선분에서 짧은 길이 잘라 내기", goal: "긴 선분 AB에서 A부터 짧은 선분 C와 같은 길이를 잘라 내세요.",
      pts: { A: [220, 300, "w"], B: [780, 300, "e"], c1: [300, 470, "w"], c2: [520, 470, "e"] }, segs: [["A", "B"], ["c1", "c2", "C"]], par: 1, carry: true,
      hints: ["I.2를 완성했다면 「길이 옮기기」 컴퍼스를 쓸 수 있어요.", "길이 옮기기 컴퍼스로 선분 C의 두 끝을 차례로 누르고, 중심 A를 누르세요.", "그 원이 AB와 만나는 점 E에서 AE가 C와 같아요."],
      check: (S) => { const c = d(S.P.c1, S.P.c2); return S.all.some((p) => !p.given && S.onSeg(p, S.P.A, S.P.B) && (near(d(p, S.P.A), c) || near(d(p, S.P.B), c))); },
    },
    {
      id: "1.9", title: "각을 똑같이 둘로 나누기", goal: "각 BAC를 이등분하는 직선을 그리세요.",
      pts: { A: [260, 450, "sw"], B: [800, 450, "se"], C: [569, 82, "ne"], D: [420, 450, "s"] }, segs: [["A", "B"], ["A", "C"]], par: 4,
      hints: ["A를 중심으로 D를 지나는 원을 그려요. AC와 만나는 점 E가 생겨요(AD = AE).", "D를 중심으로 E를 지나는 원, E를 중심으로 D를 지나는 원을 그려요(정삼각형 DEF).", "두 원이 만난 점 F와 A를 이으면 각이 반으로 나뉘어요."],
      check: (S) => { const u = sub(S.P.B, S.P.A), v = sub(S.P.C, S.P.A); return S.linesThrough(S.P.A).some((w) => [w, { x: -w.x, y: -w.y }].some((x) => near(angDeg(x, u), angDeg(x, v), ATOL) && angDeg(x, u) < 90)); },
    },
    {
      id: "1.10", title: "선분을 똑같이 둘로 나누기", goal: "선분 AB의 한가운데 점을 찾으세요.",
      pts: { A: [380, 330, "w"], B: [620, 330, "e"] }, segs: [["A", "B"]], par: 3,
      hints: ["A를 중심으로 B를 지나는 원, B를 중심으로 A를 지나는 원을 그려요.", "두 원이 만나는 두 점을 직선으로 이어요.", "그 직선이 AB와 만나는 점이 한가운데예요."],
      check: (S) => S.all.some((p) => !p.given && S.onSeg(p, S.P.A, S.P.B) && near(d(p, S.P.A), d(p, S.P.B))),
    },
    {
      id: "1.11", title: "직선 위의 점에서 수직선 세우기", goal: "직선 AB 위의 점 C에서 AB에 수직인 직선을 그리세요.",
      pts: { A: [130, 400, "w"], B: [870, 400, "e"], C: [480, 400, "s"], D: [360, 400, "s"] }, lines: [["A", "B"]], par: 4,
      hints: ["C를 중심으로 D를 지나는 원을 그리면 AB 위에 CE = CD인 점 E가 생겨요.", "D를 중심으로 E를 지나는 원, E를 중심으로 D를 지나는 원을 그려요.", "두 원이 만난 점 F와 C를 이으면 AB에 수직이에요."],
      check: (S) => { const u = sub(S.P.B, S.P.A); return S.linesThrough(S.P.C).some((w) => near(angDeg(w, u), 90, ATOL)); },
    },
    {
      id: "1.12", title: "바깥의 점에서 수선 내리기", goal: "직선 AB 밖의 점 P에서 AB에 수직인 직선을 그리세요.",
      pts: { A: [100, 430, "w"], B: [900, 430, "e"], P: [520, 160, "n"], D: [470, 500, "s"] }, lines: [["A", "B"]], par: 4,
      hints: ["AB 반대편의 점 D를 지나도록, P를 중심으로 원을 그려요. AB와 두 점 G, E에서 만나요.", "G와 E를 중심으로 서로를 지나는 원 두 개를 그려 GE의 한가운데를 찾아요(I.10).", "P와 그 가운데 점(또는 두 원이 만난 점)을 이으면 수선이 돼요."],
      check: (S) => { const u = sub(S.P.B, S.P.A); return S.linesThrough(S.P.P).some((w) => near(angDeg(w, u), 90, ATOL)); },
    },
    {
      id: "1.22", title: "세 선분으로 삼각형 만들기", goal: "왼쪽 위 세 선분 a, b, c를 세 변으로 하는 삼각형을 그리세요.",
      pts: { a1: [70, 80, ""], a2: [250, 80, ""], b1: [70, 140, ""], b2: [300, 140, ""], c1: [70, 200, ""], c2: [340, 200, ""], D: [380, 470, "sw"], E: [940, 470, "se"] },
      segs: [["a1", "a2", "a"], ["b1", "b2", "b"], ["c1", "c2", "c"], ["D", "E"]], par: 5, carry: true,
      hints: ["길이 옮기기 컴퍼스로 a의 길이를 D에서 DE 위로 옮겨 점 F를 만들어요.", "D를 중심으로 반지름 b인 원, F를 중심으로 반지름 c인 원을 그려요.", "두 원이 만난 점 K를 D와 F에 이으면 삼각형 DFK 완성!"],
      check: (S) => {
        const L = [d(S.P.a1, S.P.a2), d(S.P.b1, S.P.b2), d(S.P.c1, S.P.c2)].sort((x, y) => x - y);
        const pts = S.all.filter((p) => !/^[abc][12]$/.test(p.key || ""));
        for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) for (let k = j + 1; k < pts.length; k++) {
          const [p, q, r] = [pts[i], pts[j], pts[k]], s = [d(p, q), d(q, r), d(p, r)].sort((x, y) => x - y);
          if (s.every((x, n) => near(x, L[n], 1)) && S.has(p, q) && S.has(q, r) && S.has(p, r)) return true;
        }
        return false;
      },
    },
    {
      id: "1.23", title: "각 옮기기", goal: "직선 AB 위의 점 A에, 각 DCE와 크기가 같은 각을 만드세요.",
      pts: { C: [150, 470, "sw"], D: [330, 470, "s"], E: [253, 323, "n"], A: [480, 470, "sw"], B: [920, 470, "se"] }, segs: [["C", "D"], ["C", "E"], ["A", "B"]], par: 3, carry: true,
      hints: ["길이 옮기기 컴퍼스로 CD의 길이를 A로 옮겨, AB 위에 점 F를 만들어요.", "D와 E 사이의 길이를 옮겨 F를 중심으로 원을 그려요. 앞의 원과 만나는 점 G가 생겨요.", "A와 G를 이으면 각 FAG가 각 DCE와 같아요(세 변이 같은 두 삼각형, I.8)."],
      check: (S) => { const t = angDeg(sub(S.P.D, S.P.C), sub(S.P.E, S.P.C)), u = sub(S.P.B, S.P.A); return S.linesThrough(S.P.A).some((w) => { const a = angDeg(w, u); return near(a, t, ATOL) || near(a, 180 - t, ATOL); }) ; },
    },
    {
      id: "1.31", title: "평행선 긋기", goal: "점 A를 지나고 직선 BC에 평행한 직선을 그리세요.",
      pts: { A: [480, 170, "n"], B: [180, 430, "sw"], C: [840, 430, "se"], D: [400, 430, "s"] }, lines: [["B", "C"]], par: 4, carry: true,
      hints: ["A와 D를 이어요.", "각 ADC를 A로 옮겨요(I.23): 길이 옮기기 컴퍼스로 같은 길이의 원을 A에 그리고, 현의 길이도 옮겨요.", "엇각이 같아지는 직선을 그으면 BC와 평행해요(I.27)."],
      check: (S) => { const u = sub(S.P.C, S.P.B); return S.linesThrough(S.P.A).some((w) => angDeg(w, u) < ATOL || angDeg(w, u) > 180 - ATOL); },
    },
  ];
  const byTask = new Map(T.map((t) => [t.id, t]));
  const url = (id) => (id ? "#construct/" + id.replace(".", "/") : "#construct");
  const has = (id) => byTask.has(id);

  // ── 상태 ──
  const LETTERS = "CDEFGHKLMNOPQRSTUVXYZ".split("");
  function fresh(task) {
    const pts = Object.entries(task.pts).map(([key, [x, y, at]]) => ({ x, y, key, label: at === "" ? "" : key, at, given: true }));
    const idx = (k) => pts.findIndex((p) => p.key === k);
    const segs = (task.segs || []).map(([a, b, name]) => ({ a: idx(a), b: idx(b), seg: true, given: true, name }));
    const lines = (task.lines || []).map(([a, b]) => ({ a: idx(a), b: idx(b), seg: false, given: true }));
    return { pts, lines: segs.concat(lines), circles: [], moves: 0 };
  }
  function ghosts(S) {
    const out = [], P = S.pts, add = (p) => {
      if (p.x < 4 || p.x > W - 4 || p.y < 4 || p.y > H - 4) return;
      if (P.some((q) => d(q, p) < 1.2) || out.some((q) => d(q, p) < 1.2)) return;
      out.push({ x: p.x, y: p.y });
    };
    const L = S.lines.map((l) => ({ a: P[l.a], b: P[l.b], seg: l.seg }));
    const inSeg = (l, t) => !l.seg || (t > -1e-6 && t < 1 + 1e-6);
    for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) lineLine(L[i].a, L[i].b, L[j].a, L[j].b).forEach((p) => inSeg(L[i], p.t) && inSeg(L[j], p.u) && add(p));
    for (const l of L) for (const c of S.circles) lineCircle(l.a, l.b, P[c.c], c.r).forEach((p) => inSeg(l, p.t) && add(p));
    for (let i = 0; i < S.circles.length; i++) for (let j = i + 1; j < S.circles.length; j++) circleCircle(P[S.circles[i].c], S.circles[i].r, P[S.circles[j].c], S.circles[j].r).forEach(add);
    return out;
  }
  function scope(task, S) {
    const P = {};
    S.pts.forEach((p) => p.key && (P[p.key] = p));
    const all = S.pts.concat(ghosts(S));
    const userLines = S.lines.map((l) => [S.pts[l.a], S.pts[l.b], l]);
    return {
      P, all,
      // p와 q가 함께 놓인 선(주어진 선분·직선 또는 내가 그은 직선)이 있는가
      has: (p, q) => d(p, q) > 1 && userLines.some(([a, b, l]) => distToLine(p, a, b) < TOL && distToLine(q, a, b) < TOL && (!l.seg || (onSeg(p, a, b) && onSeg(q, a, b)))),
      onSeg: (p, a, b) => onSeg(p, a, b),
      // 점 p를 지나는, 내가 그은 직선들의 방향
      linesThrough: (p) => userLines.filter(([a, b, l]) => !l.given && distToLine(p, a, b) < TOL).map(([a, b]) => sub(b, a)),
    };
  }
  function onSeg(p, a, b) { const L = d(a, b); return distToLine(p, a, b) < TOL && d(p, a) <= L + TOL && d(p, b) <= L + TOL; }

  // ── 그리기 ──
  const fmt = (n) => Math.round(n * 10) / 10;
  function far(a, b) { const u = sub(b, a), k = 3000 / Math.hypot(u.x, u.y); return [{ x: a.x - u.x * k, y: a.y - u.y * k }, { x: a.x + u.x * k, y: a.y + u.y * k }]; }
  const OFF = { n: [0, -24], s: [0, 40], e: [26, 9], w: [-26, 9], ne: [20, -18], nw: [-22, -18], se: [20, 36], sw: [-22, 36] };
  function drawStatic(S, { ghostsOn = true, small = false } = {}) {
    const P = S.pts;
    let s = "";
    for (const c of S.circles) s += `<circle class="cx-circle${c.carry ? " carry" : ""}" cx="${fmt(P[c.c].x)}" cy="${fmt(P[c.c].y)}" r="${fmt(c.r)}"/>`;
    for (const l of S.lines) {
      const a = P[l.a], b = P[l.b];
      if (l.seg) s += `<line class="cx-seg" x1="${fmt(a.x)}" y1="${fmt(a.y)}" x2="${fmt(b.x)}" y2="${fmt(b.y)}"/>` + (l.name ? `<text class="cx-name" x="${fmt((a.x + b.x) / 2)}" y="${fmt((a.y + b.y) / 2 - 10)}">${l.name}</text>` : "");
      else { const [p, q] = far(a, b); s += `<line class="cx-line${l.given ? " given" : ""}" x1="${fmt(p.x)}" y1="${fmt(p.y)}" x2="${fmt(q.x)}" y2="${fmt(q.y)}"/>`; }
    }
    if (ghostsOn) for (const g of ghosts(S)) s += `<circle class="cx-ghost" cx="${fmt(g.x)}" cy="${fmt(g.y)}" r="5"/>`;
    for (const p of P) {
      s += `<circle class="cx-pt${p.given ? " given" : ""}" cx="${fmt(p.x)}" cy="${fmt(p.y)}" r="${small ? 9 : 6}"/>`;
      if (p.label && !small) { const o = OFF[p.at] || [20, -18]; s += `<text class="cx-label" x="${fmt(p.x + o[0])}" y="${fmt(p.y + o[1])}">${p.label}</text>`; }
    }
    return s;
  }
  const thumb = (task) => `<svg viewBox="0 0 ${W} ${H}" aria-hidden="true" class="cx-svg">${drawStatic(fresh(task), { ghostsOn: false, small: true })}</svg>`;

  // ── 목록 화면 ──
  function hub(container) {
    const done = solved();
    const n = T.filter((t) => done[t.id]).length;
    container.innerHTML = `<div class="wrap explore-page cx-hub"><header class="page-title"><div class="breadcrumb"><a href="#home">탐구실 홈</a><span aria-hidden="true">/</span>직접 작도</div><h1>내 손으로 작도하기</h1><p>컴퍼스와 눈금 없는 자만으로 제1권의 작도 열 가지를 직접 그려 보세요. 점은 주어진 점과, 선·원이 만나서 생긴 점만 쓸 수 있어요. 원론과 같은 규칙이에요.</p></header>
<div class="cx-progress" role="status"><b>${n}</b> / ${T.length} 완성 ${carryOpen() ? '<span class="cx-badge">길이 옮기기 컴퍼스 열림</span>' : '<span class="cx-badge off">I.2를 완성하면 길이 옮기기 컴퍼스가 열려요</span>'}</div>
<div class="cx-grid">${T.map((t) => { const r = done[t.id], locked = t.carry && !carryOpen(); return `<a class="cx-card${r ? " done" : ""}${locked ? " locked" : ""}" href="${url(t.id)}"><div class="cx-card-art">${thumb(t)}</div><div class="cx-card-copy"><span class="cx-code">${code(t.id)}</span><h2>${h(t.title)}</h2><p>${r ? `✓ ${r}번 만에 완성 <small>(원론 ${t.par}번)</small>` : locked ? "🔒 I.2를 먼저 완성하세요" : `원론의 방법: ${t.par}번`}</p></div></a>`; }).join("")}</div>
<p class="cx-note">기록은 이 기기에만 저장돼요. <button type="button" class="btn light" id="cx-reset-all">작도 기록 지우기</button></p></div>`;
    container.querySelector("#cx-reset-all").onclick = () => { if (confirmReset()) { save({}); hub(container); } };
  }
  function confirmReset() { return window.confirm ? window.confirm("작도 기록을 모두 지울까요?") : true; }

  // ── 과제 화면 ──
  function task(container, id) {
    const t = byTask.get(id);
    const i = T.indexOf(t);
    let S = fresh(t), hist = [], tool = "circle", pick = [], won = !!solved()[id], hintN = 0, hover = null;
    const locked = () => t.carry && !carryOpen() && !t.noCarry;
    const tools = [["circle", "컴퍼스", "중심 → 지나는 점"], ["line", "자", "두 점을 지나는 직선"]].concat(t.noCarry ? [] : [["carry", "길이 옮기기", "길이의 두 끝 → 중심"]]);
    container.innerHTML = `<div class="wrap explore-page cx-page"><header class="page-title"><div class="breadcrumb"><a href="#construct">직접 작도</a><span aria-hidden="true">/</span>${code(id)}</div><h1>${h(t.title)}</h1><p>${h(t.goal)}</p></header>
<div class="cx-layout"><div class="cx-board paper"><svg class="cx-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${h(code(id) + " 작도판")}"><g class="cx-static"></g><g class="cx-preview"></g></svg></div>
<aside class="cx-panel"><div class="cx-tools" role="group" aria-label="작도 도구">${tools.map(([k, n, s]) => `<button type="button" class="cx-tool" data-tool="${k}"><b>${n}</b><small>${s}</small></button>`).join("")}</div>
<p class="cx-step" role="status" aria-live="polite"></p>
<div class="cx-count"><span>작도 <b class="cx-moves">0</b>번</span><span>원론의 방법 ${t.par}번</span></div>
<div class="cx-actions"><button type="button" class="btn light" data-act="undo">↶ 되돌리기</button><button type="button" class="btn light" data-act="reset">처음부터</button><button type="button" class="btn light" data-act="hint">힌트 보기</button></div>
<ol class="cx-hints"></ol><div class="cx-win" hidden></div>
<p class="cx-links"><a href="#p/${id.replace(".", "/")}">원론의 증명 읽기 ↗</a></p></aside></div>
<nav class="cx-nav">${T[i - 1] ? `<a href="${url(T[i - 1].id)}">← ${code(T[i - 1].id)} ${h(T[i - 1].title)}</a>` : "<span></span>"}<a href="#construct">작도 목록</a>${T[i + 1] ? `<a href="${url(T[i + 1].id)}">${code(T[i + 1].id)} ${h(T[i + 1].title)} →</a>` : "<span></span>"}</nav></div>`;
    const $ = (q) => container.querySelector(q);
    const svg = $(".cx-svg"), gS = $(".cx-static"), gP = $(".cx-preview");
    function say(text) { $(".cx-step").textContent = text; }
    function guide() {
      if (tool === "carry" && locked()) return say("🔒 길이 옮기기 컴퍼스는 I.2를 직접 완성하면 열려요.");
      const msg = {
        circle: ["원의 중심이 될 점을 누르세요.", "원이 지나갈 점을 누르세요."],
        line: ["직선이 지나갈 첫 점을 누르세요.", "두 번째 점을 누르세요."],
        carry: ["옮길 길이의 한 끝을 누르세요.", "옮길 길이의 다른 끝을 누르세요.", "그 길이를 반지름으로 할 원의 중심을 누르세요."],
      }[tool];
      say(msg[pick.length]);
    }
    function render() {
      gS.innerHTML = drawStatic(S);
      $(".cx-moves").textContent = S.moves;
      container.querySelectorAll("[data-tool]").forEach((b) => { b.setAttribute("aria-pressed", String(b.dataset.tool === tool)); b.classList.toggle("locked", b.dataset.tool === "carry" && locked()); });
      gS.querySelectorAll(".cx-pt, .cx-ghost").forEach((el) => { const x = +el.getAttribute("cx"), y = +el.getAttribute("cy"); if (pick.some((p) => near(p.x, x, 0.2) && near(p.y, y, 0.2))) el.classList.add("picked"); });
      preview();
      guide();
    }
    function toSvg(e) { const m = svg.getScreenCTM(), p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; const r = p.matrixTransform(m.inverse()); return { x: r.x, y: r.y, k: 1 / m.a }; }
    function nearest(pos) {
      const cands = S.pts.map((p, n) => ({ p, n })).concat(ghosts(S).map((p) => ({ p, n: -1 })));
      let best = null, bd = 26 * pos.k;
      for (const c of cands) { const dd = d(c.p, pos); if (dd < bd) { bd = dd; best = c; } }
      return best;
    }
    function realize(c) { // 교점을 눌러 쓰면 이름 붙은 점이 된다
      if (c.n >= 0) return c.n;
      const used = new Set(S.pts.map((p) => p.label));
      const label = LETTERS.find((L) => !used.has(L)) || "";
      S.pts.push({ x: c.p.x, y: c.p.y, label, at: "ne", given: false });
      return S.pts.length - 1;
    }
    function preview() {
      let s = "";
      const P = S.pts;
      if (hover) s += `<circle class="cx-hover" cx="${fmt(hover.p.x)}" cy="${fmt(hover.p.y)}" r="13"/>`;
      const cur = hover ? hover.p : null;
      if (cur && pick.length === 1 && tool === "circle") s += `<circle class="cx-circle ghosted" cx="${fmt(pick[0].x)}" cy="${fmt(pick[0].y)}" r="${fmt(d(pick[0], cur))}"/>`;
      if (cur && pick.length === 1 && tool === "line" && d(pick[0], cur) > 1) { const [a, b] = far(pick[0], cur); s += `<line class="cx-line ghosted" x1="${fmt(a.x)}" y1="${fmt(a.y)}" x2="${fmt(b.x)}" y2="${fmt(b.y)}"/>`; }
      if (pick.length === 1 && tool === "carry" && cur) s += `<line class="cx-measure" x1="${fmt(pick[0].x)}" y1="${fmt(pick[0].y)}" x2="${fmt(cur.x)}" y2="${fmt(cur.y)}"/>`;
      if (pick.length === 2 && tool === "carry") { s += `<line class="cx-measure" x1="${fmt(pick[0].x)}" y1="${fmt(pick[0].y)}" x2="${fmt(pick[1].x)}" y2="${fmt(pick[1].y)}"/>`; if (cur) s += `<circle class="cx-circle ghosted carry" cx="${fmt(cur.x)}" cy="${fmt(cur.y)}" r="${fmt(d(pick[0], pick[1]))}"/>`; }
      gP.innerHTML = s;
      void P;
    }
    function act(c) {
      if (tool === "carry" && locked()) { guide(); return; }
      hist.push(JSON.stringify({ S, pick: pick.map((p) => ({ x: p.x, y: p.y })) }));
      const n = realize(c), p = S.pts[n];
      pick.push(Object.assign({ n }, { x: p.x, y: p.y }));
      const need = tool === "carry" ? 3 : 2;
      if (pick.length < need) return render();
      if (tool === "circle") { const r = d(pick[0], pick[1]); if (r > 1) { S.circles.push({ c: pick[0].n, r }); S.moves++; } }
      if (tool === "line") { if (d(pick[0], pick[1]) > 1 && !S.lines.some((l) => !l.seg && distToLine(pick[0], S.pts[l.a], S.pts[l.b]) < TOL && distToLine(pick[1], S.pts[l.a], S.pts[l.b]) < TOL)) { S.lines.push({ a: pick[0].n, b: pick[1].n, seg: false }); S.moves++; } }
      if (tool === "carry") { const r = d(pick[0], pick[1]); if (r > 1) { S.circles.push({ c: pick[2].n, r, carry: true }); S.moves++; } }
      pick = [];
      render();
      verify();
    }
    function verify() {
      if (!t.check(scope(t, S))) return;
      const store = load(); store.solved = store.solved || {};
      const first = !store.solved[id];
      const best = Math.min(S.moves, store.solved[id] || Infinity);
      store.solved[id] = best; save(store);
      const opened = id === "1.2" && first;
      const box = $(".cx-win");
      box.hidden = false;
      box.innerHTML = `<b>완성!</b> ${S.moves}번 만에 작도했어요${S.moves <= t.par ? " — 원론만큼 짧아요!" : `. 원론은 ${t.par}번이에요.`}${opened ? "<br>🔓 이제 다른 작도에서 <b>길이 옮기기 컴퍼스</b>를 쓸 수 있어요." : ""}${T[i + 1] ? `<br><a class="btn primary" href="${url(T[i + 1].id)}">다음 작도: ${code(T[i + 1].id)}</a>` : `<br><a class="btn primary" href="#construct">작도 목록으로</a>`}`;
      svg.classList.add("won");
      won = true;
    }
    svg.addEventListener("pointermove", (e) => { hover = nearest(toSvg(e)); preview(); });
    svg.addEventListener("pointerleave", () => { hover = null; preview(); });
    svg.addEventListener("pointerdown", (e) => { const c = nearest(toSvg(e)); if (!c) { say("점이나 교점(작은 동그라미) 가까이를 눌러 주세요."); return; } e.preventDefault(); act(c); });
    container.querySelectorAll("[data-tool]").forEach((b) => (b.onclick = () => { tool = b.dataset.tool; pick = []; render(); }));
    const undo = () => { const last = hist.pop(); if (!last) return; const o = JSON.parse(last); S = o.S; pick = o.pick; render(); };
    container.querySelector('[data-act="undo"]').onclick = undo;
    container.querySelector('[data-act="reset"]').onclick = () => { S = fresh(t); hist = []; pick = []; $(".cx-win").hidden = true; svg.classList.remove("won"); render(); };
    container.querySelector('[data-act="hint"]').onclick = (e) => { if (hintN < t.hints.length) { $(".cx-hints").insertAdjacentHTML("beforeend", `<li>${h(t.hints[hintN++])}</li>`); } if (hintN >= t.hints.length) e.currentTarget.disabled = true; };
    const onKey = (e) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") { e.preventDefault(); undo(); } if (e.key === "Escape") { pick = []; render(); } };
    document.addEventListener("keydown", onKey);
    if (t.noCarry) say("");
    render();
    if (won) { const r = solved()[id]; $(".cx-win").hidden = false; $(".cx-win").innerHTML = `이미 ${r}번 만에 완성한 작도예요. 다시 해 볼 수 있어요.`; }
    return () => document.removeEventListener("keydown", onKey);
  }
  // 시험용: 과제의 판정을 바깥에서 돌려 본다
  const _test = { T, fresh, ghosts, scope, d };
  return { has, url, hub, task, list: T, solved, _test };
};
