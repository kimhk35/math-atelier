"use strict";

/* Draw a neighbourhood on demand. Edges in the reading direction run from a cited
   proposition to the proof that uses it. Full evidence remains in the stage lists. */
globalThis.createEuclidRelations = function ({
  books,
  data,
  byId,
  code,
  href,
  h,
}) {
  const records = globalThis.EUCLID_CONNECTIONS;
  const forward = globalThis.EUCLID_CONNECTION_INFO?.forward || [];
  const order = new Map(data.map((p, i) => [p.id, i]));
  const reverse = new Map(data.map((p) => [p.id, []]));
  for (const [citing, uses] of Object.entries(records)) {
    for (const cited of Object.keys(uses)) reverse.get(cited).push(citing);
  }
  const sorted = (ids) =>
    ids.slice().sort((a, b) => order.get(a) - order.get(b));
  const edgeCount = Object.values(records).reduce(
    (sum, r) => sum + Object.keys(r).length,
    0,
  );
  for (const [id, list] of reverse) reverse.set(id, sorted(list));
  function url(id, from) {
    return (
      "#map/" +
      id.replace(".", "/") +
      (from ? "?from=" + encodeURIComponent(from) : "")
    );
  }
  function counts(id) {
    return {
      uses: Object.keys(records[id]).length,
      used: reverse.get(id).length,
    };
  }
  function references(id, step) {
    return Object.entries(records[id])
      .filter(([, indices]) => indices.includes(step))
      .map(([to]) => to)
      .concat(
        forward
          .filter((r) => r.from === id && r.steps.includes(step))
          .map((r) => r.to),
      );
  }
  function pathBetween(start, end) {
    if (!byId.has(start) || !byId.has(end)) return null;
    const previous = new Map([[start, null]]);
    const queue = [start];
    for (let i = 0; i < queue.length && !previous.has(end); i++) {
      for (const next of reverse.get(queue[i])) {
        if (previous.has(next)) continue;
        previous.set(next, queue[i]);
        queue.push(next);
      }
    }
    if (!previous.has(end)) return null;
    const route = [];
    for (let id = end; id !== null; id = previous.get(id)) route.push(id);
    return route.reverse();
  }
  function stageText(n) {
    return n ? "증명 " + n + "단계" : "명제 진술";
  }
  function svgEdges(points, mobile) {
    const lines = points.map(({ x, y, direction }) => {
      const [cx, cy] = [50, 50],
        left = direction === "uses";
      const [x1, y1, x2, y2] = left ? [x, y, cx, cy] : [cx, cy, x, y];
      const dh = (x2 - x1) / 2,
        dv = (y2 - y1) / 2;
      const path = mobile
        ? "M" +
          x1 +
          " " +
          y1 +
          " C" +
          x1 +
          " " +
          (y1 + dv) +
          " " +
          x2 +
          " " +
          (y2 - dv) +
          " " +
          x2 +
          " " +
          y2
        : "M" +
          x1 +
          " " +
          y1 +
          " C" +
          (x1 + dh) +
          " " +
          y1 +
          " " +
          (x2 - dh) +
          " " +
          y2 +
          " " +
          x2 +
          " " +
          y2;
      return (
        '<path d="' +
        path +
        '" vector-effect="non-scaling-stroke" fill="none" stroke="' +
        (left ? "#85a48d" : "#b38d71") +
        '" stroke-width="1.65"/>'
      );
    });
    return (
      '<svg aria-hidden="true" class="network-lines ' +
      (mobile ? "network-mobile" : "network-wide") +
      '" viewBox="0 0 100 100" preserveAspectRatio="none">' +
      lines.join("") +
      "</svg>"
    );
  }
  function positions(ids) {
    if (ids.length <= 1) return [50];
    return ids.map((_, i) => (ids.length === 2 ? 31 + i * 38 : 18 + i * 32));
  }
  function network(id, before, after, from) {
    const groups = [
      ["uses", before.slice(0, 3)],
      ["used", after.slice(0, 3)],
    ];
    const desktop = [],
      mobile = [],
      nodes = [];
    for (const [direction, ids] of groups) {
      const inbound = direction === "uses";
      const coords = positions(ids);
      ids.forEach((other, i) => {
        const dy = coords[i],
          dx = inbound ? 15 : 85,
          my = inbound ? 16 : 84,
          mx =
            ids.length === 3
              ? [17, 50, 83][i]
              : ids.length === 2
                ? [28, 72][i]
                : 50;
        desktop.push({ x: dx, y: dy, direction });
        mobile.push({ x: mx, y: my, direction });
        nodes.push(
          '<a class="net-node ' +
            direction +
            '" style="--cx:' +
            dx +
            "%;--cy:" +
            dy +
            "%;--mx:" +
            mx +
            "%;--my:" +
            my +
            '%" href="' +
            url(other, from) +
            '" aria-label="' +
            h(code(other) + " " + byId.get(other).title + " 중심으로 보기") +
            '"><span>' +
            code(other) +
            "</span><b>" +
            h(byId.get(other).title) +
            "</b></a>",
        );
      });
    }
    return (
      '<div class="network-wrap"><div class="network-key"><span class="key-uses">인용한 명제 ' +
      before.length +
      '개</span><span class="key-used">이 명제를 인용한 명제 ' +
      after.length +
      '개</span></div><div class="network-board">' +
      svgEdges(desktop, false) +
      svgEdges(mobile, true) +
      nodes.join("") +
      '<a class="net-node center" href="' +
      href(id) +
      '" aria-label="' +
      h(code(id) + " " + byId.get(id).title + " 증명 열기") +
      '"><span>' +
      code(id) +
      "</span><b>" +
      h(byId.get(id).title) +
      '</b><small>증명 열기</small></a></div><p class="network-caption">초록 선은 중심 명제가 인용한 명제를 잇습니다. 갈색 선은 중심 명제를 인용한 다른 증명을 잇습니다. 양쪽에 세 개까지 표시합니다.</p></div>'
    );
  }
  function stageLinks(citing, steps) {
    return steps
      .map(
        (n) =>
          '<a class="evidence-link" href="' +
          href(citing, n) +
          '" aria-label="' +
          h(code(citing) + " " + stageText(n) + "에서 인용 확인") +
          '">' +
          h(stageText(n)) +
          "</a>",
      )
      .join("");
  }
  function selectBook(book) {
    return books
      .map(
        (b, i) =>
          '<option value="' +
          (i + 1) +
          '" ' +
          (i + 1 === book ? "selected" : "") +
          ">제" +
          (i + 1) +
          "권 " +
          h(b[1]) +
          "</option>",
      )
      .join("");
  }
  function optionsFor(book, selected) {
    return data
      .filter((r) => Number(r.id.split(".")[0]) === book)
      .map(
        (r) =>
          '<option value="' +
          r.id +
          '" ' +
          (r.id === selected ? "selected" : "") +
          ">" +
          h(code(r.id) + " " + r.title) +
          "</option>",
      )
      .join("");
  }
  function allOptions(selected) {
    return (
      '<option value="">출발 명제 선택</option>' +
      books
        .map(
          (b, i) =>
            '<optgroup label="제' +
            (i + 1) +
            "권 " +
            h(b[1]) +
            '">' +
            optionsFor(i + 1, selected) +
            "</optgroup>",
        )
        .join("")
    );
  }
  function trail(id, from) {
    if (!from)
      return '<p class="muted-note">출발 명제를 선택하면 인용이 이어지는 순서를 볼 수 있습니다.</p>';
    const chain = pathBetween(from, id);
    if (!chain)
      return (
        '<p class="relation-empty">' +
        code(from) +
        "에서 " +
        code(id) +
        "까지 이어지는 선행 인용 경로가 없습니다.</p>"
      );
    if (chain.length === 1)
      return '<p class="relation-empty">출발 명제와 도착 명제가 같습니다. 다른 출발 명제를 선택해 보세요.</p>';
    return (
      '<p class="muted-note">' +
      h(
        code(from) +
          "에서 " +
          code(id) +
          "까지 인용 " +
          (chain.length - 1) +
          "회로 이어지는 최단 경로입니다.",
      ) +
      '</p><ol class="proof-trail">' +
      chain
        .map((p, i) => {
          const evidence = i ? records[p][chain[i - 1]][0] : 0;
          return (
            '<li><a href="' +
            href(p, evidence) +
            '"><i>' +
            code(p) +
            "</i><span>" +
            h(byId.get(p).title) +
            "</span></a>" +
            (i
              ? '<span class="trail-stage">' + stageText(evidence) + "</span>"
              : '<span class="trail-stage">출발</span>') +
            "</li>"
          );
        })
        .join("") +
      "</ol>"
    );
  }
  function render(container, id, from) {
    const book = Number(id.split(".")[0]);
    const before = sorted(Object.keys(records[id])),
      after = reverse.get(id);
    const linkExtras = forward.filter((c) => c.from === id || c.to === id);
    const extras = linkExtras.length
      ? '<details class="forward-note"><summary>뒤 명제를 가리키는 편집 인용</summary>' +
        linkExtras
          .map(
            (c) =>
              "<p>" +
              code(c.from) +
              "의 편집 인용은 " +
              code(c.to) +
              "를 가리킵니다. " +
              stageLinks(c.from, c.steps) +
              "</p>",
          )
          .join("") +
        "</details>"
      : "";
    container.innerHTML =
      '<div class="wrap explore-page"><header class="page-title"><div class="breadcrumb"><a href="#catalog">명제 목록</a><span aria-hidden="true">/</span>인용 관계</div><h1>명제 연결 지도</h1><p>한 명제의 근거를 거슬러 읽거나 그 결과를 활용한 증명으로 건너가 보세요.</p></header><div class="map-select"><h2>중심 명제</h2><label>권<select data-map-book>' +
      selectBook(book) +
      "</select></label><label>명제<select data-map-target>" +
      optionsFor(book, id) +
      "</select></label></div>" +
      network(id, before, after, from) +
      '<div class="relation-layout"><section class="relation-records"><h2>인용 문장 찾기</h2><div class="relation-switch"><button type="button" data-side="uses">인용한 명제 <b>' +
      before.length +
      '</b></button><button type="button" data-side="used">이 명제를 인용한 명제 <b>' +
      after.length +
      '</b></button></div><div data-relation-list></div></section><section class="path-card"><div class="path-title"><h2>증명이 이어지는 길</h2><span class="ref-code">' +
      code(id) +
      "</span></div><p>도착 명제는 " +
      code(id) +
      "입니다. 각 고리를 누르면 바로 앞 명제를 인용한 문장이 열립니다.</p><label>출발 명제<select data-map-from>" +
      allOptions(from) +
      "</select></label><div data-trail>" +
      trail(id, from) +
      "</div></section></div>" +
      extras +
      '<details class="source-box map-source"><summary>연결 지도의 자료 기준</summary><p>히스 영어판의 본문에서 앞선 번호 명제를 명시한 인용을 모았습니다. 같은 두 명제를 여러 번 인용한 경우에는 각 단계를 한 연결에 묶었습니다. 465개 명제 사이에서 ' +
      edgeCount +
      '개 연결을 확인할 수 있습니다. <a href="texts/CONNECTIONS.txt" target="_blank" rel="noopener">편집 기록</a> / <a href="#sources">판본과 출처</a></p></details></div>';
    const pickBook = container.querySelector("[data-map-book]"),
      pickTarget = container.querySelector("[data-map-target]"),
      pickFrom = container.querySelector("[data-map-from]");
    pickBook.onchange = () => {
      location.hash = url(pickBook.value + ".1", from);
    };
    pickTarget.onchange = () => {
      location.hash = url(pickTarget.value, from);
    };
    pickFrom.onchange = () => {
      location.hash = url(id, pickFrom.value);
    };
    const list = container.querySelector("[data-relation-list]");
    let side = before.length || !after.length ? "uses" : "used",
      page = 0;
    const pageSize = 7;
    function drawList() {
      const entries = side === "uses" ? before : after;
      container
        .querySelectorAll("[data-side]")
        .forEach((button) =>
          button.setAttribute(
            "aria-pressed",
            String(button.dataset.side === side),
          ),
        );
      if (!entries.length) {
        list.innerHTML =
          '<p class="relation-empty">' +
          (side === "uses"
            ? "이 증명에는 앞선 번호 명제를 명시한 인용이 없습니다."
            : "이 명제를 명시해 인용한 뒤의 번호 명제가 없습니다.") +
          "</p>";
        return;
      }
      const items = entries.slice(page * pageSize, (page + 1) * pageSize);
      list.innerHTML =
        "<ul>" +
        items
          .map((other) => {
            const citing = side === "uses" ? id : other;
            const cited = side === "uses" ? other : id;
            const steps = records[citing][cited];
            return (
              '<li><a class="relation-item-title" href="' +
              url(other, from) +
              '"><i>' +
              code(other) +
              "</i><b>" +
              h(byId.get(other).title) +
              '</b></a><div class="evidence"><span>' +
              code(citing) +
              "에서 인용</span>" +
              stageLinks(citing, steps) +
              "</div></li>"
            );
          })
          .join("") +
        "</ul>";
      if (entries.length > pageSize) {
        const count = Math.ceil(entries.length / pageSize);
        list.insertAdjacentHTML(
          "beforeend",
          '<div class="pager"><button type="button" data-prev ' +
            (!page ? "disabled" : "") +
            ">이전</button><span>" +
            (page + 1) +
            " / " +
            count +
            '</span><button type="button" data-next ' +
            (page + 1 === count ? "disabled" : "") +
            ">다음</button></div>",
        );
        list.querySelector("[data-prev]").onclick = () => {
          page--;
          drawList();
        };
        list.querySelector("[data-next]").onclick = () => {
          page++;
          drawList();
        };
      }
    }
    container.querySelectorAll("[data-side]").forEach(
      (button) =>
        (button.onclick = () => {
          side = button.dataset.side;
          page = 0;
          drawList();
        }),
    );
    drawList();
  }
  return Object.freeze({ url, counts, references, pathBetween, render });
};
