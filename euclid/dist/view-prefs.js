"use strict";
// 보기 설정: Atelier와 같은 저장값을 써서 어두운/밝은 화면과 글자 크기를 맞춘다.
//  - 테마: localStorage "mckay-theme" = dark | light (없으면 컴퓨터 설정을 따름)
//  - 글자 크기: localStorage "atelier-reading:v1" = standard | large | extra
// <head>에서 바로 실행되어 화면이 번쩍이지 않게 하고, 단추는 문서가 다 읽힌 뒤 연결한다.
(() => {
  const root = document.documentElement;
  const SIZES = { standard: 16, large: 18, extra: 20 };
  const get = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
  const set = (k, v) => { try { localStorage.setItem(k, v); } catch {} };
  const saved = get("mckay-theme");
  const dark = saved === "dark" || (saved !== "light" && matchMedia("(prefers-color-scheme: dark)").matches);
  root.dataset.theme = dark ? "dark" : "light";
  const size = SIZES[get("atelier-reading:v1")] ? get("atelier-reading:v1") : "standard";
  root.dataset.size = size;
  root.style.fontSize = SIZES[size] + "px";

  function sync() {
    const t = document.querySelector("[data-view='theme']");
    if (t) {
      const isDark = root.dataset.theme === "dark";
      t.textContent = isDark ? "☀ 밝은 화면" : "☾ 어두운 화면";
      t.setAttribute("aria-label", (isDark ? "밝은" : "어두운") + " 화면으로 바꾸기");
    }
    document.querySelectorAll("[data-view-size]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.viewSize === root.dataset.size)));
  }
  document.addEventListener("click", (e) => {
    const t = e.target.closest("[data-view='theme']");
    if (t) {
      root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
      set("mckay-theme", root.dataset.theme);
      sync();
      document.dispatchEvent(new Event("euclid-theme"));
      return;
    }
    const s = e.target.closest("[data-view-size]");
    if (s) {
      root.dataset.size = s.dataset.viewSize;
      root.style.fontSize = SIZES[root.dataset.size] + "px";
      set("atelier-reading:v1", root.dataset.size);
      sync();
    }
  });
  // 다른 탭(Atelier)에서 바꾸면 따라간다
  addEventListener("storage", (e) => {
    if (e.key === "mckay-theme" && (e.newValue === "dark" || e.newValue === "light")) { root.dataset.theme = e.newValue; sync(); }
    if (e.key === "atelier-reading:v1" && SIZES[e.newValue]) { root.dataset.size = e.newValue; root.style.fontSize = SIZES[e.newValue] + "px"; sync(); }
  });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", sync); else sync();
})();
