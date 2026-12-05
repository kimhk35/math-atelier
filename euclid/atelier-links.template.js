// Atelier 실험 화면 제목 아래에 「원론에서 원문 읽기」를 붙인다. M은 integrate-euclid.cjs가 위에 붙인다.
// M: 실험 id → [[원론 id, 번호, 제목], ...]
// S: 성취기준 번호 → [[원론 id, 번호, 제목], ...] — 「성취기준으로 찾기」(#/standards) 화면 각 성취기준 아래에 붙인다
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
function style() {
  if (document.getElementById("eul-style")) return;
  const st = document.createElement("style");
  st.id = "eul-style";
  st.textContent =
    "body.at .eul{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin:6px 0 2px;font-size:14px}" +
    "body.at .eul small{color:var(--at-muted)}" +
    "body.at .eul a{display:inline-flex;gap:6px;align-items:baseline;border:1px solid color-mix(in srgb,#2c6a50 45%,transparent);border-radius:999px;padding:3px 11px;color:var(--at-ink);text-decoration:none;font-weight:600;background:color-mix(in srgb,#2c6a50 8%,var(--at-surface,#fff))}" +
    "body.at .eul a i{font-style:italic;font-family:Georgia,serif;color:color-mix(in srgb,#2c6a50 50%,var(--at-ink))}" +
    "body.at .std-item .eul{margin:8px 0 0;font-size:13.5px}" +
    "body.at .eul a:hover,body.at .eul a:focus-visible{background:color-mix(in srgb,#2c6a50 18%,var(--at-surface,#fff))}";
  document.head.append(st);
}
const chips = (list) => list.map(([id, code, t]) => `<a href="/euclid/#p/${id.replace(".", "/")}"><i>${esc(code)}</i>${esc(t)}</a>`).join("");
function decorateStd() {
  if (!location.hash.startsWith("#/standards")) return;
  const items = document.querySelectorAll("#content li.std-item:not([data-eul])");
  if (!items.length) return;
  style();
  for (const li of items) {
    li.dataset.eul = "1";
    const list = S[li.id.slice(4)];
    if (list) li.insertAdjacentHTML("beforeend", `<p class="eul"><small>원론에서 원문 읽기</small>${chips(list)}</p>`);
  }
}
function decorate() {
  decorateStd();
  const m = /^#\/lab\/([^?/]+)/.exec(location.hash);
  const list = m && M[m[1]];
  const host = document.querySelector("#content .v3-labtitle");
  if (!list || !host || host.querySelector(".eul")) return;
  style();
  host.insertAdjacentHTML("beforeend", `<p class="eul"><small>원론에서 원문 읽기</small>${chips(list)}</p>`);
}
const start = () => {
  const c = document.getElementById("lab-app") || document.body;
  new MutationObserver(decorate).observe(c, { childList: true, subtree: true });
  addEventListener("hashchange", decorate);
  decorate();
};
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
