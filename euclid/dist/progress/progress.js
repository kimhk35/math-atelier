"use strict";
// 내 읽기 기록: 끝까지 읽은 명제 ✓, 별표 ☆, 이어 읽기, 권별 진도. 로그인 없이 이 기기에만 저장한다.
// 화면 코드(atlas.js)는 단계가 바뀔 때 EuclidProgress.stage(id, 단계, 전체 단계 수)만 알려 준다.
// 나머지 표시는 화면이 바뀔 때마다 이 파일이 덧붙인다.
(() => {
  const KEY = "euclid-progress-v1";
  const ROMAN = ["", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII"];
  let mem = null;
  const load = () => { if (mem) return mem; try { mem = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { mem = {}; } mem.read ||= {}; mem.star ||= {}; return mem; };
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch {} };
  const code = (id) => { const [b, n] = id.split("."); return ROMAN[+b] + "." + n; };
  const idOf = (href) => { const m = /#p\/(\d+)\/(\d+)/.exec(href || ""); return m ? m[1] + "." + m[2] : null; };
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const cat = () => globalThis.ATLAS_CATALOG || [];
  const title = (id) => cat().find((x) => x.id === id)?.title || "";
  const constructDone = () => { try { return Object.keys(JSON.parse(localStorage.getItem("euclid-construct-v1"))?.solved || {}).length; } catch { return 0; } };

  function stage(id, s, len) {
    const m = load();
    m.last = { id, stage: s, len, t: Date.now() };
    if (s >= len - 1 && !m.read[id]) { m.read[id] = Date.now(); toast(code(id) + " 끝까지 읽었어요 ✓"); }
    save();
    const box = document.querySelector(".pg-star");
    if (box) markStarBtn(box, id);
  }
  function toggleStar(id) { const m = load(); if (m.star[id]) delete m.star[id]; else m.star[id] = Date.now(); save(); }
  function toast(text) {
    let t = document.querySelector(".pg-toast");
    if (!t) { t = document.createElement("div"); t.className = "pg-toast"; t.setAttribute("role", "status"); document.body.append(t); }
    t.textContent = text; t.classList.add("on");
    clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove("on"), 2400);
  }
  function markStarBtn(btn, id) {
    const on = !!load().star[id], read = !!load().read[id];
    btn.setAttribute("aria-pressed", String(on));
    btn.innerHTML = (on ? "★ 별표 함" : "☆ 별표") + (read ? '<span class="pg-read">✓ 읽음</span>' : "");
  }
  function decorate() {
    const main = document.getElementById("main");
    if (!main) return;
    const m = load();
    // 명제 화면: 별표 단추
    const nb = main.querySelector(".proof-title .neighbor");
    if (nb && !nb.querySelector(".pg-star")) {
      const id = idOf(location.hash);
      if (id) {
        const b = document.createElement("button");
        b.type = "button"; b.className = "pg-star";
        markStarBtn(b, id);
        b.onclick = () => { toggleStar(id); markStarBtn(b, id); toast(load().star[id] ? "별표에 담았어요" : "별표를 뺐어요"); };
        nb.prepend(b);
      }
    }
    // 목록: 줄마다 ✓·★
    main.querySelectorAll(".result-row:not([data-pg])").forEach((a) => {
      a.dataset.pg = "1";
      const id = idOf(a.getAttribute("href"));
      if (!id) return;
      const tag = (m.read[id] ? '<span class="pg-mark read" title="끝까지 읽음">✓</span>' : "") + (m.star[id] ? '<span class="pg-mark star" title="별표">★</span>' : "");
      if (tag) a.querySelector(".ref-code")?.insertAdjacentHTML("beforeend", tag);
      if (m.read[id]) a.classList.add("pg-is-read");
    });
    // 목록: 권별 진도 막대
    main.querySelectorAll(".book-link:not([data-pg])").forEach((a) => {
      a.dataset.pg = "1";
      const mm = /#catalog\/(\d+)/.exec(a.getAttribute("href") || "");
      const ids = cat().filter((x) => !mm || x.id.startsWith(mm[1] + ".")).map((x) => x.id);
      const n = ids.filter((id) => m.read[id]).length;
      if (!n) return;
      a.insertAdjacentHTML("beforeend", `<span class="pg-bar" role="img" aria-label="${ids.length}개 중 ${n}개 읽음"><i style="width:${Math.max(4, (n / ids.length) * 100)}%"></i></span>`);
    });
    // 첫 화면: 이어 읽기와 내 기록
    const hero = main.querySelector(".home-hero");
    if (hero && !main.querySelector(".pg-home")) {
      const reads = Object.keys(m.read).length, stars = Object.keys(m.star), cd = constructDone();
      const last = m.last && cat().some((x) => x.id === m.last.id) ? m.last : null;
      if (!last && !reads && !stars.length && !cd) return;
      const [b, n] = last ? last.id.split(".") : [];
      hero.insertAdjacentHTML(
        "afterend",
        `<section class="pg-home" aria-label="내 읽기 기록">${last ? `<a class="pg-resume" href="#p/${b}/${n}/${last.stage + 1}"><small>이어 읽기</small><b>${code(last.id)} ${esc(title(last.id))}</b><span>${last.stage + 1} / ${last.len}단계에서 이어서</span></a>` : ""}<div class="pg-stats"><div><b>${reads}</b><span>끝까지 읽은 명제</span></div><div><b>${stars.length}</b><span>별표</span></div><div><b>${cd}</b><span>/ 10 직접 작도</span></div></div>${stars.length ? `<div class="pg-stars"><small>별표한 명제</small>${stars.sort((x, y) => m.star[y] - m.star[x]).slice(0, 12).map((id) => `<a href="#p/${id.replace(".", "/")}">★ ${code(id)} ${esc(title(id))}</a>`).join("")}</div>` : ""}<button type="button" class="pg-clear">읽기 기록 지우기</button></section>`,
      );
      main.querySelector(".pg-clear").onclick = () => {
        if (window.confirm && !window.confirm("읽기 기록(✓·별표·이어 읽기)을 지울까요? 작도 기록은 남아요.")) return;
        mem = { read: {}, star: {} }; save(); main.querySelector(".pg-home")?.remove(); toast("읽기 기록을 지웠어요");
      };
    }
  }
  const start = () => {
    const main = document.getElementById("main");
    if (!main) return;
    new MutationObserver(() => decorate()).observe(main, { childList: true, subtree: true });
    decorate();
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
  globalThis.EuclidProgress = { stage, toggleStar, data: load };
})();
