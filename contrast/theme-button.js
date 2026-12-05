// 자기 밝기 단추가 없는 하위 화면(입체 수업실·개선 안내)에 「밝은 화면/어두운 화면」 단추를 붙인다.
// Atelier와 같은 저장값(mckay-theme)을 쓰므로 한쪽에서 바꾸면 다른 쪽도 따라간다.
(() => {
  // <script data-slot="선택자" data-place="before|append">: 그 자리에 넣는다. 자리가 없으면 화면 왼쪽 아래에 띄운다
  const me = document.currentScript;
  if (document.querySelector(".mk-theme-btn")) return;
  const root = document.documentElement;
  const st = document.createElement("style");
  st.textContent =
    ".mk-theme-btn{position:fixed;left:14px;bottom:14px;z-index:9999;display:inline-flex;align-items:center;gap:6px;font:600 14px/1 system-ui,sans-serif;padding:9px 14px;border-radius:999px;border:1px solid #b9c6d3;background:#fff;color:#13233f;box-shadow:0 2px 10px rgba(0,0,0,.12);cursor:pointer}" +
    ".mk-theme-btn:hover{background:#eef3f8}.mk-theme-btn:focus-visible{outline:3px solid #2a7de1;outline-offset:2px}" +
    "html[data-theme=dark] .mk-theme-btn{background:#13243f;color:#e6edf7;border-color:#3a557e;box-shadow:0 2px 10px rgba(0,0,0,.5)}" +
    "html[data-theme=dark] .mk-theme-btn:hover{background:#1b3152}" +
    ".mk-theme-btn.inline{position:static;box-shadow:none;margin:0 10px 0 0;padding:7px 12px;font-size:13px}" +
    "@media print{.mk-theme-btn{display:none}}";
  document.head.append(st);
  const b = document.createElement("button");
  b.type = "button";
  b.className = "mk-theme-btn";
  const label = () => {
    const dark = root.dataset.theme === "dark";
    b.textContent = dark ? "☀ 밝은 화면" : "☾ 어두운 화면";
    b.setAttribute("aria-label", dark ? "밝은 화면으로 바꾸기" : "어두운 화면으로 바꾸기");
  };
  b.addEventListener("click", () => {
    const next = root.dataset.theme === "dark" ? "light" : "dark";
    root.dataset.theme = next;
    try { localStorage.setItem("mckay-theme", next); } catch {}
    label();
  });
  new MutationObserver(label).observe(root, { attributes: true, attributeFilter: ["data-theme"] });
  label();
  const slot = me?.dataset.slot && document.querySelector(me.dataset.slot);
  if (slot) { b.classList.add("inline"); if (me.dataset.place === "append") slot.append(b); else slot.before(b); }
  else document.body.append(b);
})();
