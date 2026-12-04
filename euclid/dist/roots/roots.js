"use strict";
// 증명의 뿌리 나무: 한 명제가 기대는 앞선 명제를 처음(다른 명제를 인용하지 않는 명제)까지 모두 펼친다.
// 층 = 그 명제에서 뿌리까지 가장 긴 인용 사슬의 길이. 맨 아래가 뿌리, 맨 위가 고른 명제.
globalThis.createEuclidRoots = function ({ books, data, byId, code, h }) {
  const C = globalThis.EUCLID_CONNECTIONS || {};
  const cites = (p) => Object.keys(C[p] || {});
  const memo = new Map();
  const level = (p) => {
    if (memo.has(p)) return memo.get(p);
    const c = cites(p);
    const v = c.length ? 1 + Math.max(...c.map(level)) : 0;
    memo.set(p, v);
    return v;
  };
  function ancestors(p) {
    const seen = new Set(), stack = [p];
    while (stack.length) for (const q of cites(stack.pop())) if (!seen.has(q)) { seen.add(q); stack.push(q); }
    return seen;
  }
  function chain(p) {
    const out = [p];
    while (cites(p).length) { p = cites(p).sort((a, b) => level(b) - level(a) || order(a) - order(b))[0]; out.push(p); }
    return out.reverse();
  }
  const idx = new Map(data.map((d, i) => [d.id, i]));
  const order = (p) => idx.get(p) ?? 0;
  const book = (p) => Number(p.split(".")[0]);
  const url = (id) => "#roots/" + id.replace(".", "/");
  const href = (id) => "#p/" + id.replace(".", "/");

  function render(container, id) {
    const anc = ancestors(id), nodes = [id, ...anc], top = level(id);
    const long = chain(id), longSet = new Set(long);
    const longEdge = new Set(long.slice(1).map((p, i) => long[i] + ">" + p));
    // 층별로 모으고, 위층에서 자기를 인용한 명제들의 가운데 쪽으로 정렬해 선이 덜 엉키게 한다
    const rows = Array.from({ length: top + 1 }, () => []);
    for (const p of nodes) rows[p === id ? top : level(p)].push(p);
    const X = new Map(), GAP = 88, ROW = 66, PAD = 56;
    const widest = Math.max(...rows.map((r) => r.length));
    const width = Math.max(760, widest * GAP + PAD * 2), height = (top + 1) * ROW + PAD;
    const users = new Map();
    for (const p of nodes) for (const q of cites(p)) if (anc.has(q)) (users.get(q) || users.set(q, []).get(q)).push(p);
    const place = (row) => row.forEach((p, i) => X.set(p, width / 2 + (i - (row.length - 1) / 2) * GAP));
    place(rows[top]);
    for (let L = top - 1; L >= 0; L--) {
      const key = (p) => { const u = (users.get(p) || []).filter((q) => X.has(q)); return u.length ? u.reduce((s, q) => s + X.get(q), 0) / u.length : width / 2; };
      rows[L].sort((a, b) => key(a) - key(b) || order(a) - order(b));
      place(rows[L]);
    }
    // 아래층부터 한 번 더: 자기가 인용한 명제들 쪽으로 (위층 정렬 다듬기)
    for (let L = 1; L < top; L++) {
      const key = (p) => { const c = cites(p).filter((q) => X.has(q)); return c.length ? c.reduce((s, q) => s + X.get(q), 0) / c.length : X.get(p); };
      rows[L].sort((a, b) => key(a) - key(b) || order(a) - order(b));
      place(rows[L]);
    }
    const Y = (p) => PAD / 2 + (top - (p === id ? top : level(p))) * ROW + 20;
    let edges = "";
    for (const p of nodes) for (const q of cites(p)) if (X.has(q)) {
      const k = p + ">" + q, x1 = X.get(p), y1 = Y(p) + 14, x2 = X.get(q), y2 = Y(q) - 14, my = (y1 + y2) / 2;
      edges += `<path class="rt-edge${longEdge.has(q + ">" + p) ? " long" : ""}" data-a="${p}" data-b="${q}" d="M${x1} ${y1} C${x1} ${my} ${x2} ${my} ${x2} ${y2}"/>`;
      void k;
    }
    let boxes = "";
    for (const p of nodes) {
      const t = byId.get(p)?.title || "";
      boxes += `<a href="${href(p)}" class="rt-node b${book(p)}${p === id ? " me" : ""}${longSet.has(p) ? " long" : ""}${!cites(p).length ? " root" : ""}" data-id="${p}" aria-label="${h(code(p) + " " + t)}"><title>${h(code(p) + " " + t)}</title><rect x="${X.get(p) - 38}" y="${Y(p) - 14}" width="76" height="28" rx="8"/><text x="${X.get(p)}" y="${Y(p) + 5}">${code(p)}</text></a>`;
    }
    const bookSet = [...new Set(nodes.map(book))].sort((a, b) => a - b);
    const roots = nodes.filter((p) => !cites(p).length);
    const sel = `<label>권<select data-rt-book>${books.map((b, i) => `<option value="${i + 1}"${i + 1 === book(id) ? " selected" : ""}>제${i + 1}권 ${h(b[1])}</option>`).join("")}</select></label><label>명제<select data-rt-prop>${data.filter((d) => book(d.id) === book(id)).map((d) => `<option value="${d.id}"${d.id === id ? " selected" : ""}>${code(d.id)} ${h(d.title)}</option>`).join("")}</select></label>`;
    container.innerHTML = `<div class="wrap explore-page rt-page"><header class="page-title"><div class="breadcrumb"><a href="#map/${id.replace(".", "/")}">명제 연결 지도</a><span aria-hidden="true">/</span>뿌리 나무</div><h1>증명의 뿌리 나무</h1><p>한 명제가 기대고 있는 앞선 명제를 맨 처음까지 모두 펼쳐 봅니다. 아래로 갈수록 더 먼저 증명된 뿌리예요.</p></header>
<div class="map-select rt-select">${sel}</div>
<section class="rt-facts" aria-label="요약"><div><b>${anc.size}</b><span>기대는 앞선 명제</span></div><div><b>${top}</b><span>층 (가장 긴 사슬)</span></div><div><b>${bookSet.length}</b><span>권에 걸쳐 있음</span></div><div><b>${roots.length}</b><span>뿌리 명제</span></div></section>
${anc.size ? `<p class="rt-q">${h(code(id))} ${h(byId.get(id)?.title || "")}은(는) 앞선 명제 <b>${anc.size}개</b> 위에 서 있어요. 그중 가장 긴 길은 <b>${long.length - 1}걸음</b>이에요.</p>` : `<p class="rt-q">${h(code(id))}은(는) 다른 명제를 인용하지 않고 정의·공준·공통개념만으로 증명돼요. 이 명제 자체가 뿌리예요.</p>`}
<div class="rt-chain" aria-label="가장 긴 인용 사슬">${long.map((p) => `<a href="${href(p)}"${p === id ? ' class="me"' : ""}>${code(p)}</a>`).join('<span aria-hidden="true">→</span>')}</div>
<div class="rt-legend"><span class="lg-long">가장 긴 사슬</span><span class="lg-root">뿌리(다른 명제 인용 없음)</span>${bookSet.map((b) => `<span class="lg-book b${b}">제${b}권</span>`).join("")}</div>
<div class="rt-scroll paper" tabindex="0" aria-label="뿌리 나무 그림, 옆으로 밀어 볼 수 있어요"><svg class="rt-svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-label="${h(code(id))}의 뿌리 나무">${edges}${boxes}</svg></div>
<p class="rt-note">명제 칸에 손가락이나 마우스를 올리면 그 명제가 바로 인용한 명제가 밝게 보여요. 누르면 그 명제의 증명으로 갑니다. 인용은 판본(히스 번역)에 적힌 것만 이었어요.</p></div>`;
    const svg = container.querySelector(".rt-svg");
    const lightOn = (p) => { svg.classList.add("focus"); svg.querySelectorAll(".rt-edge").forEach((e) => e.classList.toggle("on", e.dataset.a === p || e.dataset.b === p)); svg.querySelectorAll(".rt-node").forEach((n) => n.classList.toggle("on", n.dataset.id === p || cites(p).includes(n.dataset.id) || (users.get(p) || []).includes(n.dataset.id) || (p === id ? false : n.dataset.id === id && cites(id).includes(p)))); };
    const lightOff = () => { svg.classList.remove("focus"); svg.querySelectorAll(".on").forEach((e) => e.classList.remove("on")); };
    svg.querySelectorAll(".rt-node").forEach((n) => { n.addEventListener("pointerenter", () => lightOn(n.dataset.id)); n.addEventListener("focus", () => lightOn(n.dataset.id)); n.addEventListener("pointerleave", lightOff); n.addEventListener("blur", lightOff); });
    const sc = container.querySelector(".rt-scroll");
    sc.scrollLeft = (sc.scrollWidth - sc.clientWidth) / 2;
    container.querySelector("[data-rt-book]").onchange = (e) => { location.hash = url(data.find((d) => book(d.id) === +e.target.value).id); };
    container.querySelector("[data-rt-prop]").onchange = (e) => { location.hash = url(e.target.value); };
  }
  return { url, render, has: (id) => byId.has(id), size: (id) => ancestors(id).size };
};
