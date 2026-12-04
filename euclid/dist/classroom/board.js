"use strict";

globalThis.EuclidLessonBoard = (() => {
  const svgNS = "http://www.w3.org/2000/svg";
  function mount(container, ctx, start) {
    const { id, b, n, p, k, h, code, href, url, stepName, relations, sources } =
      ctx;
    const last = p.en.length - 1;
    let index = Math.max(0, Math.min(last, start)),
      shown = index === 0,
      language = "ko",
      pen = false,
      presenting = false;
    let canvas,
      strokesLayer,
      active = null,
      disposed = false,
      surfaceKey;
    const revealed = new Set([0]);
    const strokes = new Map();
    const $ = (selector) => container.querySelector(selector);
    const boardLink = () => url("board", id, index);
    if (index !== start) ctx.replaceRoute(boardLink());
    const inkKey = () => surfaceKey;
    const getStrokes = () => strokes.get(inkKey()) || [];
    container.innerHTML = `<section class="wrap board-room"><header class="board-heading"><div><div class="breadcrumb"><a href="${url("classroom", id)}">증명 교실</a><span aria-hidden="true">/</span>수업 칠판</div><h1><i>${code(id)}</i> ${h(k.title)}</h1></div><div class="board-actions"><button type="button" class="lesson-button" data-full aria-pressed="false">발표 화면</button><a class="lesson-button" data-reader>원문 보기</a></div></header><div class="chalkboard"><section class="chalk-figure"><div class="chalk-head"><span data-plate-name></span><div class="chalk-pen-tools" role="group" aria-label="판서 도구"><button type="button" data-pen aria-pressed="false">그리기 펜</button><button type="button" data-undo disabled>한 획 지우기</button></div></div><div class="chalk-surface" data-surface></div><p class="chalk-figcap" data-figure-info></p></section><section class="chalk-reading"><div class="chalk-read-head"><span data-counter></span><div class="chalk-langs" role="group" aria-label="칠판 문장 언어"><button type="button" data-board-lang="ko" aria-pressed="true">한국어</button><button type="button" data-board-lang="en" lang="en" aria-pressed="false">English</button></div></div><div class="chalk-message" data-message tabindex="0" aria-live="polite" aria-atomic="true"></div><div data-related class="chalk-related"></div><button type="button" data-reveal class="chalk-reveal" aria-expanded="true">문장 가리기</button></section></div><div class="board-transport"><button type="button" class="lesson-button" data-back>이전 단계</button><label><span>단계 이동</span><input type="range" data-timeline min="0" max="${last}" step="1" aria-label="칠판 증명 단계"></label><button type="button" class="btn primary" data-forward>다음 단계</button></div><div class="board-secondary"><p class="board-help">좌우 방향키로 단계를 옮깁니다. 빈 곳에서 스페이스 키를 누르면 문장을 열거나 가릴 수 있습니다.</p><a class="textlink" href="${url("practice", id)}">학생용 문장 잇기</a></div><details class="lesson-greek"><summary>그리스어 원문 대조</summary><p>아래는 이 명제 전체입니다. 그리스어 문단은 하이베르크 교감본의 구분을 따릅니다.</p><div lang="grc">${p.gr.map((line) => `<p>${h(line)}</p>`).join("")}</div></details><div data-sources></div></section>`;
    const surface = $("[data-surface]"),
      timeline = $("[data-timeline]"),
      reveal = $("[data-reveal]"),
      undo = $("[data-undo]"),
      full = $("[data-full]");
    function strokeNode(points) {
      const node = document.createElementNS(svgNS, "path");
      node.setAttribute("d", points.join(" "));
      node.setAttribute("fill", "none");
      node.setAttribute("stroke", "#783b92");
      node.setAttribute("stroke-width", "3.4");
      node.setAttribute("stroke-linecap", "round");
      node.setAttribute("stroke-linejoin", "round");
      node.setAttribute("vector-effect", "non-scaling-stroke");
      node.setAttribute("pointer-events", "none");
      return node;
    }
    function stopStroke() {
      if (!active) return;
      if (active.points.length === 1)
        active.points.push(active.points[0].replace("M", "L"));
      active.node.setAttribute("d", active.points.join(" "));
      strokes.set(inkKey(), [...getStrokes(), active.points]);
      active = null;
      undo.disabled = false;
    }
    function point(event) {
      if (!canvas) return null;
      const transform = canvas.getScreenCTM?.();
      if (!transform || !canvas.createSVGPoint) return null;
      const pos = canvas.createSVGPoint();
      pos.x = event.clientX;
      pos.y = event.clientY;
      const v = pos.matrixTransform(transform.inverse()),
        range = canvas.viewBox.baseVal;
      if (
        !Number.isFinite(v.x) ||
        v.x < range.x ||
        v.y < range.y ||
        v.x > range.x + range.width ||
        v.y > range.y + range.height
      )
        return null;
      return Number(v.x.toFixed(2)) + " " + Number(v.y.toFixed(2));
    }
    surface.onpointerdown = (e) => {
      if (!pen || active || e.button !== 0) return;
      const pos = point(e);
      if (!pos) return;
      e.preventDefault();
      const points = ["M" + pos];
      const node = strokeNode(points);
      strokesLayer.appendChild(node);
      active = { id: e.pointerId, points, node };
      surface.setPointerCapture?.(e.pointerId);
    };
    surface.onpointermove = (e) => {
      if (active?.id !== e.pointerId) return;
      const pos = point(e);
      if (pos && active.points.at(-1) !== "L" + pos) {
        active.points.push("L" + pos);
        active.node.setAttribute("d", active.points.join(" "));
      }
    };
    surface.onpointerup =
      surface.onpointercancel =
      surface.onlostpointercapture =
        (e) => {
          if (active?.id === e.pointerId) stopStroke();
        };
    function draw() {
      const diagramStep = shown ? index : Math.max(0, index - 1);
      const ref = EuclidFigures.atStep(b, n, p.en, diagramStep);
      const excerpt = !shown && !index ? "" : p.en[diagramStep];
      const meta = EuclidFigures.metadata(b, ref);
      const activeCase =
        meta.caseCount > 1
          ? EuclidFigures.analyze(b, ref, excerpt).caseNumber
          : 0;
      surfaceKey = index + ":" + ref + ":" + activeCase;
      surface.innerHTML = EuclidFigures.svg(b, ref, excerpt, {
        showLabels: true,
      });
      canvas = surface.querySelector("svg");
      strokesLayer = document.createElementNS(svgNS, "g");
      strokesLayer.setAttribute("aria-hidden", "true");
      canvas.appendChild(strokesLayer);
      getStrokes().forEach((points) =>
        strokesLayer.appendChild(strokeNode(points)),
      );
      undo.disabled = getStrokes().length === 0;
      $("[data-plate-name]").textContent = meta.auxiliary
        ? meta.figureName
        : "명제 " + code(id) + " 도형";
      $("[data-figure-info]").textContent = shown
        ? "공개한 문장의 표기를 도형에서 강조합니다."
        : index
          ? "직전 단계의 도형을 보며 다음 문장을 예상해 보세요."
          : "명제의 기본 도형입니다.";
      const label = stepName(index);
      $("[data-counter]").textContent = label + " / " + last + "단계";
      timeline.value = index;
      timeline.setAttribute("aria-valuetext", label);
      $("[data-back]").disabled = index === 0;
      $("[data-forward]").disabled = index === last;
      $("[data-reader]").href = href(id, index);
      $("[data-message]").innerHTML = shown
        ? `<p lang="${language}">${h(language === "ko" ? k.steps[index] : p.en[index])}</p>`
        : `<div class="chalk-covered"><span aria-hidden="true">◇</span><p>${index ? "다음 단계에서는 무엇을 보일까요?" : "도형에서 어떤 관계를 찾을 수 있을까요?"}</p></div>`;
      reveal.textContent = shown ? "문장 가리기" : "문장 공개";
      reveal.setAttribute("aria-expanded", String(shown));
      const refs = shown ? relations.references(id, index) : [];
      $("[data-related]").innerHTML = refs.length
        ? "<span>이 단계의 인용</span>" +
          refs.map((r) => `<a href="${href(r)}">${code(r)}</a>`).join("")
        : "";
      container
        .querySelectorAll("[data-board-lang]")
        .forEach((el) =>
          el.setAttribute(
            "aria-pressed",
            String(el.dataset.boardLang === language),
          ),
        );
      $("[data-sources]").innerHTML = sources(p, ref);
    }
    function move(next) {
      const target = Math.max(0, Math.min(last, Number(next)));
      if (target === index || !Number.isInteger(target)) return;
      stopStroke();
      index = target;
      shown = revealed.has(index);
      ctx.replaceRoute(boardLink());
      draw();
    }
    function toggleText() {
      stopStroke();
      shown = !shown;
      if (shown) revealed.add(index);
      else revealed.delete(index);
      draw();
    }
    function presentation(on) {
      presenting = on;
      document.body.classList.toggle("is-projecting", on);
      full.textContent = on ? "발표 화면 닫기" : "발표 화면";
      full.setAttribute("aria-pressed", String(on));
    }
    const room = $(".board-room");
    async function toggleFull() {
      if (presenting) {
        presentation(false);
        if (document.fullscreenElement === room) {
          try {
            await document.exitFullscreen?.();
          } catch {}
        }
        return;
      }
      presentation(true);
      if (room.requestFullscreen) {
        try {
          await room.requestFullscreen();
        } catch {
          /* CSS presentation remains available on devices without native fullscreen. */
        }
      }
    }
    const changed = () => {
      if (!disposed) presentation(document.fullscreenElement === room);
    };
    function key(e) {
      if (
        e.defaultPrevented ||
        e.ctrlKey ||
        e.metaKey ||
        e.altKey ||
        e.target?.isContentEditable ||
        document.querySelector("dialog[open]")
      )
        return;
      if (e.key === "Escape" && presenting && !document.fullscreenElement) {
        e.preventDefault();
        presentation(false);
        return;
      }
      if (/^(INPUT|SELECT|TEXTAREA)$/.test(e.target?.tagName)) return;
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        e.preventDefault();
        move(index + (e.key === "ArrowRight" ? 1 : -1));
      }
      if (
        !/^(BUTTON|A|SUMMARY)$/.test(e.target?.tagName) &&
        (e.code === "Space" || e.key === " ")
      ) {
        e.preventDefault();
        toggleText();
      }
    }
    $("[data-back]").onclick = () => move(index - 1);
    $("[data-forward]").onclick = () => move(index + 1);
    timeline.oninput = () => move(timeline.value);
    reveal.onclick = toggleText;
    full.onclick = toggleFull;
    $("[data-pen]").onclick = (e) => {
      stopStroke();
      pen = !pen;
      e.currentTarget.setAttribute("aria-pressed", String(pen));
      surface.classList.toggle("drawing", pen);
    };
    undo.onclick = () => {
      stopStroke();
      strokes.set(inkKey(), getStrokes().slice(0, -1));
      strokesLayer.lastElementChild?.remove();
      undo.disabled = !getStrokes().length;
    };
    container.querySelectorAll("[data-board-lang]").forEach(
      (el) =>
        (el.onclick = () => {
          stopStroke();
          language = el.dataset.boardLang;
          draw();
        }),
    );
    document.addEventListener("fullscreenchange", changed);
    document.addEventListener("keydown", key);
    draw();
    return () => {
      disposed = true;
      document.removeEventListener("keydown", key);
      document.removeEventListener("fullscreenchange", changed);
      presentation(false);
      if (document.fullscreenElement === room)
        document.exitFullscreen?.().catch(() => {});
    };
  }
  return { mount };
})();
