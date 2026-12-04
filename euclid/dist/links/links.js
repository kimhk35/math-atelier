"use strict";
// 원론 명제 화면에 「교과서 연결」과 「Atelier에서 실험하기」를 붙인다.
// 자료(EUCLID_LINKS)는 Atelier 빌드 때 links-data.js로 만들어진다. 자료가 없으면(원론만 따로 열 때) 아무것도 하지 않는다.
(() => {
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  function decorate() {
    const L = globalThis.EUCLID_LINKS;
    const box = document.querySelector("#main .proof-explore");
    if (!L || !box || box.nextElementSibling?.classList.contains("eu-links")) return;
    const m = /#p\/(\d+)\/(\d+)/.exec(location.hash);
    const v = m && L[m[1] + "." + m[2]];
    if (!v) return;
    box.insertAdjacentHTML(
      "afterend",
      `<section class="eu-links" aria-label="교과서와 Atelier 실험 연결">${v.std.length ? `<div class="eu-std"><h3>교과서 연결 <small>2022 개정 교육과정</small></h3>${v.std.map(([c, t, s]) => `<p><b>[${esc(c)}]</b> <span class="eu-subj">${esc(s)}</span> ${esc(t)}</p>`).join("")}</div>` : ""}<div class="eu-labs"><h3>Atelier에서 실험하기</h3>${v.labs.map(([id, t]) => `<a href="${id === "pythagoras-proof-lab" ? "/pythagoras/" : "/#/lab/" + esc(id)}">${esc(t)} <span aria-hidden="true">↗</span></a>`).join("")}</div></section>`,
    );
  }
  const start = () => {
    const main = document.getElementById("main");
    if (!main) return;
    new MutationObserver(decorate).observe(main, { childList: true, subtree: true });
    decorate();
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
