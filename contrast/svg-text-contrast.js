// 실험 그림(SVG) 속 글자 대비 보정 (2026-12-05)
// 자료마다 색을 달리 칠한 글자(면 1~6, 90명 같은 것)는 색이 그때그때 정해져 CSS로 다 잡을 수 없다.
// 그림이 다시 그려질 때마다 글자와 뒤 바탕의 밝기 대비를 재서, 모자라면 같은 색 계열을 지킨 채
// 어두운 화면에서는 밝게, 밝은 화면에서는 진하게 조금씩 옮긴다. 원래 그림 코드는 건드리지 않는다.
(() => {
  const parse = (c) => {
    const m = c && c.match(/rgba?\(([\d.]+)[ ,]+([\d.]+)[ ,]+([\d.]+)(?:[ ,/]+([\d.]+))?/);
    return m ? [+m[1], +m[2], +m[3], m[4] === undefined ? 1 : +m[4]] : null;
  };
  const lin = (v) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
  const lum = (c) => 0.2126 * lin(c[0]) + 0.7152 * lin(c[1]) + 0.0722 * lin(c[2]);
  const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  const mix = (a, b, t) => a.map((v, i) => (i < 3 ? Math.round(v + (b[i] - v) * t) : v));
  const pageBg = (el) => {
    for (let e = el; e && e.nodeType === 1; e = e.parentElement) {
      const c = parse(getComputedStyle(e).backgroundColor);
      if (c && c[3] > 0.5) return c;
    }
    return [255, 255, 255, 1];
  };
  // 글자 가운데가 같은 그림 안의 칠한 도형 위에 있으면 그 도형 색이 바탕
  const shapeBg = (t, svg) => {
    let box;
    try { box = t.getBBox(); } catch { return null; }
    const cx = box.x + box.width / 2, cy = box.y + box.height / 2;
    let hit = null;
    for (const s of svg.querySelectorAll("rect,circle,ellipse,polygon,path")) {
      if (s.compareDocumentPosition(t) & Node.DOCUMENT_POSITION_PRECEDING) continue; // 글자보다 뒤에 그려진 도형은 바탕이 아님
      const cs = getComputedStyle(s);
      const f = parse(cs.fill);
      if (!f || f[3] < 0.5 || +cs.fillOpacity < 0.5 || cs.display === "none") continue;
      let b;
      try { b = s.getBBox(); } catch { continue; }
      if (cx >= b.x && cx <= b.x + b.width && cy >= b.y && cy <= b.y + b.height && b.width * b.height < 400000) hit = f;
    }
    return hit;
  };
  const fix = () => {
    for (const svg of document.querySelectorAll(".ap-root svg")) {
      const wrapBg = pageBg(svg.parentElement);
      for (const t of svg.querySelectorAll("text")) {
        if (t.dataset.cfix) t.style.removeProperty("fill");
        const fill = parse(getComputedStyle(t).fill);
        if (!fill) continue;
        const bg = shapeBg(t, svg) || wrapBg;
        const size = parseFloat(getComputedStyle(t).fontSize) * (svg.getBoundingClientRect().width / (svg.viewBox?.baseVal?.width || svg.getBoundingClientRect().width || 1));
        const need = size >= 24 ? 3 : 4.5;
        if (ratio(fill, bg) >= need) { delete t.dataset.cfix; continue; }
        // 바탕이 어두우면 흰색 쪽으로, 밝으면 검은색 쪽으로
        const toward = lum(bg) < 0.25 ? [255, 255, 255] : [0, 0, 0];
        let c = fill;
        for (let k = 1; k <= 10 && ratio(c, bg) < need; k++) c = mix(fill, toward, k / 10);
        t.style.fill = `rgb(${c[0]},${c[1]},${c[2]})`;
        t.dataset.cfix = "1";
      }
    }
  };
  let queued = 0;
  const later = () => { if (!queued) queued = requestAnimationFrame(() => { queued = 0; fix(); }); };
  const start = () => {
    new MutationObserver((list) => {
      for (const m of list) {
        if (m.type === "attributes" && m.target === document.documentElement) return later();
        const t = m.target;
        if (t.nodeType === 1 && (t.closest?.(".ap-root") || t.querySelector?.(".ap-root"))) return later();
      }
    }).observe(document.documentElement, { subtree: true, childList: true, attributes: true, attributeFilter: ["data-theme"] });
    later();
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
