if (e[0] === "rooms") {
    // 탐구관: 따로 만든 탐구실과 특별관을 한 쪽에 모은다(원본 rooms/route.js, integrate-rooms.cjs가 끼워 넣음)
    const RM = __ROOMS__;
    const nw = (o) => o.until && Date.now() < Date.parse(o.until);
    const cnt = (o) => o.hall ? g.filter((x) => x.grade === o.hall).length + "개 실험" : o.n;
    const nm = (o) => o.hall ? COURSES[o.hall].name : o.t;
    const card = (o) => `<div class="rm-cell" style="--rc:${o.c}"><a class="rm-card${nw(o) ? " is-new" : ""}" href="${o.u}"><span class="rm-ic" aria-hidden="true">${o.i}</span><span class="rm-tx"><b>${nm(o)}${nw(o) ? '<em class="rm-new">NEW</em>' : ""}</b><small>${o.d}</small></span><span class="rm-n">${cnt(o)}</span></a>${o.also ? `<a class="rm-also" href="${o.also[0]}">${o.also[1]}</a>` : ""}</div>`;
    const newOnes = RM.flatMap((G) => G.r).filter(nw);
    d("#content").innerHTML = `<section class="rm-hero"><div class="rm-hero-in"><p class="v3-eyebrow">탐구관</p><h1>교과 과정 밖에서 더 깊이 —<br>탐구실을 골라 들어가 보세요</h1><p>원론과 피타고라스 증명을 읽고, 난제와 역설을 실험하고, 종이와 큐브로 직접 만들어 봅니다. 교사용 활동지와 학습지도 여기서 찾을 수 있어요.</p><nav class="rm-jump" aria-label="묶음 바로가기">${RM.map((G, k) => `<a href="#rm-g${k}">${G.g}</a>`).join("")}</nav></div></section><div class="rm-body">${newOnes.length ? `<section class="rm-group rm-fresh"><h2>새로 열린 곳 <small>${newOnes.length}곳</small></h2><div class="rm-grid">${newOnes.map(card).join("")}</div></section>` : ""}${RM.map((G, k) => `<section class="rm-group" id="rm-g${k}"><h2>${G.g} <small>${G.s}</small></h2><div class="rm-grid">${G.r.map(card).join("")}</div></section>`).join("")}</div>`;
    d("#content").querySelectorAll(".rm-jump a").forEach((a) => (a.onclick = (ev) => { ev.preventDefault(); d(a.getAttribute("href"))?.scrollIntoView({ behavior: "smooth" }); }));    document.title = "탐구관 · " + TITLE;
    return;
  }
