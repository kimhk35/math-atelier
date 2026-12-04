// Atelier 검색창(Ctrl K)에서 원론 명제도 함께 찾아 준다. R·B·P는 integrate-euclid.cjs가 위에 붙인다.
// P: [권, 번호, 제목, 명제 진술]
let rows = null;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
function prepare(KS) {
  rows = P.map(([b, n, title, ko]) => {
    const code = R[b] + "." + n;
    return {
      b, n, title, code,
      codes: new Set([code.toLowerCase(), b + "." + n]),
      t: KS.prep(title),
      k: KS.prep("원론 유클리드 " + B[b - 1]),
      d: KS.prep(ko),
    };
  });
}
function style() {
  if (document.getElementById("euf-style")) return;
  const st = document.createElement("style");
  st.id = "euf-style";
  st.textContent =
    ".at-finder-list li.euf-head{padding:12px 12px 4px;font-size:14px;font-weight:700;color:var(--at-muted);border-top:1px solid var(--at-line,#d8dee8);margin-top:6px}" +
    ".at-finder-list li.euf a{display:grid;grid-template-columns:92px 1fr auto;align-items:baseline;gap:12px;padding:9px 12px;border-radius:10px;color:inherit;text-decoration:none}" +
    ".at-finder-list li.euf a:hover,.at-finder-list li.euf a:focus-visible{background:color-mix(in srgb,#1f4a3a 9%,var(--at-surface,#fff));box-shadow:inset 3px 0 0 #1f4a3a}" +
    ".at-finder-list li.euf .at-finder-c{color:#2c6a50}" +
    ".at-finder-list li.euf-more a{display:block;padding:8px 12px;font-size:14px;color:#2c6a50;font-weight:600}" +
    ":root[data-theme=dark] .at-finder-list li.euf .at-finder-c,:root[data-theme=dark] .at-finder-list li.euf-more a{color:#7fd6ad}" +
    ":root[data-theme=dark] .at-finder-list li.euf a:hover,:root[data-theme=dark] .at-finder-list li.euf a:focus-visible{background:color-mix(in srgb,#7fd6ad 12%,var(--at-surface));box-shadow:inset 3px 0 0 #7fd6ad}" +
    "@media (max-width:720px){.at-finder-list li.euf a{grid-template-columns:1fr;gap:2px}}";
  document.head.append(st);
}
export default function euclidFinder(ul, q, KS) {
  if (!rows) prepare(KS);
  style();
  const words = q.map((w) => KS.norm(w)).filter(Boolean);
  if (!words.length) return;
  const hits = [];
  for (const r of rows) {
    let sc = 0;
    for (const w of words) {
      // 명제 번호(I.47, 1.47)는 그대로 맞을 때만, 제목 > 권 이름 > 진술 순으로 점수
      const exact = r.codes.has(w) ? 10 : 0;
      const h = Math.max(exact, KS.hit(w, r.t, false) * 2, KS.hit(w, r.k, false), w.length >= 2 ? KS.hit(w, r.d, false) * 0.5 : 0);
      if (!h) { sc = 0; break; }
      sc += h;
    }
    if (sc) hits.push([sc, r]);
  }
  if (!hits.length) return;
  hits.sort((a, b) => b[0] - a[0] || a[1].b - b[1].b || a[1].n - b[1].n);
  const top = hits.slice(0, 6);
  const qs = encodeURIComponent(q.join(" "));
  // 실험 결과가 길면 스크롤해야 보이므로, 실험 4개 다음(번호로 찾으면 맨 위)에 끼워 넣는다
  const labs = ul.querySelectorAll("li[data-i]");
  const byCode = top[0][0] >= 10;
  const anchor = byCode ? null : labs[Math.min(3, labs.length - 1)];
  const where = byCode ? "afterbegin" : anchor ? "afterend" : "beforeend";
  (anchor || ul).insertAdjacentHTML(
    where,
    `<li class="euf-head">유클리드 원론에서 찾은 명제 ${hits.length}개</li>` +
      top.map(([, r]) => `<li class="euf"><a href="/euclid/#p/${r.b}/${r.n}"><span class="at-finder-c">원론 ${r.code}</span><span class="at-finder-t">${esc(r.title)}</span><span class="at-finder-u">제${r.b}권 ${esc(B[r.b - 1])}</span></a></li>`).join("") +
      (hits.length > top.length ? `<li class="euf-more"><a href="/euclid/#catalog/0?q=${qs}">원론에서 ${hits.length}개 모두 보기 →</a></li>` : ""),
  );
}
