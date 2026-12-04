"use strict";

(() => {
  const $ = (q, scope = document) => scope.querySelector(q);
  const $$ = (q, scope = document) => [...scope.querySelectorAll(q)];
  const main = $("#main");
  const { books, featured, aliases } = EDITION;
  const data = globalThis.ATLAS_CATALOG || [];
  const byId = new Map(data.map((item) => [item.id, item]));
  const indexes = new Map(data.map((item, i) => [item.id, i]));
  const scriptLoads = new Map();
  const relations = createEuclidRelations({ books, data, byId, code, href, h });
  const activities = createEuclidActivities({ books, byId, code, href, h });
  const construct = createEuclidConstruct({ byId, code, h });
  const roots = createEuclidRoots({ books, data, byId, code, h });
  const classroom = createEuclidClassroom({
    books,
    data,
    byId,
    h,
    code,
    href,
    sourceUrl,
    relations,
    replaceRoute,
  });
  let closeLesson = null;
  let current = null;
  let renderTicket = 0;
  let timer = 0;
  let playing = false;
  let language = "ko";
  let parallelView = window.matchMedia("(max-width:760px)").matches
    ? "ko"
    : "all";
  let highlight = true;
  let activeHero = 3;
  let listPage = 0;
  let stage = 0;
  let currentHash = "";
  const paths = {
    search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
    x: '<path d="m6 6 12 12M18 6 6 18"/>',
    diagram: '<path d="m3 20 9-16 9 16Z"/><circle cx="12" cy="4" r="1.6"/>',
    book: '<path d="M3 5c3-1 6-.5 9 1.4C15 4.5 18 4 21 5v14c-3-1-6-.5-9 1.4C9 18.5 6 18 3 19zM12 7v13"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1.3"/><rect x="14" y="3" width="7" height="7" rx="1.3"/><rect x="3" y="14" width="7" height="7" rx="1.3"/><rect x="14" y="14" width="7" height="7" rx="1.3"/>',
    expand: '<path d="M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5"/>',
    play: '<path d="m7 4 13 8-13 8z"/>',
    pause: '<path d="M8 5v14M16 5v14"/>',
    open: '<path d="M13 5h6v6M19 5l-9 9M10 6H5v13h13v-5"/>',
    layers: '<path d="m12 3 9 5-9 5-9-5zM3 12l9 5 9-5M3 16l9 5 9-5"/>',
  };
  function svgIcon(name) {
    return (
      '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">' +
      (paths[name] || "") +
      "</svg>"
    );
  }
  function addIcons(scope = document) {
    $$("[data-icon]", scope).forEach((n) => {
      n.innerHTML = svgIcon(n.dataset.icon);
    });
  }
  function h(value) {
    return String(value ?? "").replace(
      /[&<>"']/g,
      (c) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[c],
    );
  }
  function href(id, k = 0) {
    const [b, p] = id.split(".");
    return "#p/" + b + "/" + p + (k ? "/" + (k + 1) : "");
  }
  function code(id) {
    const [b, p] = id.split(".");
    return books[Number(b) - 1][0] + "." + p;
  }
  function sourceUrl(kind, lines) {
    const edition = kind === "gr" ? "grc2" : "eng2";
    const file = "tlg1799.tlg001.perseus-" + edition + ".xml";
    const fragment = lines ? "#L" + lines[0] + "-L" + lines[1] : "";
    return (
      EDITION.editionRepo +
      "/blob/" +
      EDITION.editionCommit +
      "/data/tlg1799/tlg001/" +
      file +
      fragment
    );
  }
  function external(url, label) {
    return (
      '<a href="' +
      h(url) +
      '" target="_blank" rel="noopener noreferrer">' +
      h(label) +
      "</a>"
    );
  }
  function loadScript(file) {
    if (scriptLoads.has(file)) return scriptLoads.get(file);
    const promise = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = file;
      script.onload = resolve;
      script.onerror = () => {
        script.remove();
        scriptLoads.delete(file);
        reject(new Error(file));
      };
      document.head.append(script);
    });
    scriptLoads.set(file, promise);
    return promise;
  }
  let figuresReady = null;
  function figures() {
    if (!figuresReady)
      figuresReady = loadScript("figures/data.js")
        .then(() => loadScript("figures/render.js"))
        .catch((e) => {
          figuresReady = null;
          throw e;
        });
    return figuresReady;
  }
  function setTitle(value) {
    document.title = (value ? value + " | " : "") + "유클리드 원론 증명 탐구실";
  }
  function setNav(name) {
    $$("[data-nav]").forEach((a) => {
      if (a.dataset.nav === name) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
  }
  function stopPlayback() {
    clearTimeout(timer);
    timer = 0;
    playing = false;
  }
  function exploreDoors() {
    return `<section class="explore-doors" aria-label="실험과 인용 관계 및 수업 도구"><a class="explore-door lab-door" href="#labs"><div class="door-symbol" aria-hidden="true">${svgIcon("diagram")}</div><div><h2>도형과 수 실험실</h2><p>직각변의 길이부터 내접다각형의 변 수까지 직접 바꾸어 보세요.</p></div><span class="door-arrow" aria-hidden="true">↗</span></a><a class="explore-door map-door" href="${relations.url("1.47", "1.1")}"><div class="door-symbol" aria-hidden="true"><svg viewBox="0 0 36 36"><path d="m7 8 12 10 10-10M19 18 6 28m13-10 11 11"/><circle cx="7" cy="8" r="2.5"/><circle cx="29" cy="8" r="2.5"/><circle cx="6" cy="28" r="2.5"/><circle cx="30" cy="29" r="2.5"/><circle cx="19" cy="18" r="3.8"/></svg></div><div><h2>명제 연결 지도</h2><p>첫 작도 I.1에서 피타고라스 정리 I.47까지 이어지는 인용을 따라가 보세요.</p></div><span class="door-arrow" aria-hidden="true">↗</span></a><a class="explore-door lesson-door" href="#classroom"><div class="door-symbol" aria-hidden="true">${svgIcon("book")}</div><div><h2>증명 교실</h2><p>칠판에 그림을 띄우고 다음 문장을 가린 뒤 학생과 함께 근거를 찾아보세요.</p></div></a></section>`;
  }
  function proofExploration(id) {
    const { uses, used } = relations.counts(id);
    return `<div class="proof-explore"><a href="${relations.url(id)}"><span class="proof-explore-label">명제 연결 지도 <b aria-hidden="true">↗</b></span><small>근거로 인용한 명제 ${uses}개 / 이 명제를 인용한 명제 ${used}개</small></a><a class="proof-roots" href="${roots.url(id)}"><span class="proof-explore-label">증명의 뿌리 <b aria-hidden="true">↗</b></span><small>앞선 명제 ${roots.size(id)}개</small></a>${construct.has(id) ? `<a class="proof-lab proof-construct" href="${construct.url(id)}"><span class="proof-explore-label">직접 작도해 보기 <b aria-hidden="true">↗</b></span><small>컴퍼스와 자로 그리기</small></a>` : ""}${activities.has(id) ? `<a class="proof-lab" href="${activities.url(id)}"><span class="proof-explore-label">이 명제로 실험하기 <b aria-hidden="true">↗</b></span><small>${h(EUCLID_LABS[id].title)}</small></a>` : ""}<a class="proof-class" id="open-proof-board" href="${classroom.url("board", id)}"><span class="proof-explore-label">수업 칠판</span></a><a class="proof-class" href="${classroom.url("practice", id)}"><span class="proof-explore-label">다음 문장 고르기</span></a></div>`;
  }
  function home() {
    current = null;
    setTitle("");
    setNav("home");
    main.innerHTML =
      '<div class="wrap"><section class="home-hero"><div class="hero-copy"><div class="kicker"><span class="greek" lang="grc">Στοιχεῖα</span><span class="rule"></span><span>기하학 고전 읽기</span></div><h1>유클리드 원론<span>증명 탐구실</span></h1><p class="intro">정삼각형을 그리는 첫 작도부터 다섯 정다면체까지. 도형을 따라 증명을 읽고 세 언어의 문장을 대조해 보세요.</p><div class="hero-actions"><a class="btn primary" href="#p/1/1">' +
      svgIcon("book") +
      '첫 증명 읽기</a><a class="btn light" href="#catalog">' +
      svgIcon("grid") +
      '전체 명제 보기</a></div><div class="facts"><span><b>13</b> 권</span><span><b>465</b> 명제</span><span><b>3</b> 언어</span></div></div><section class="exhibit" aria-label="정삼각형 작도 미리 보기"><div class="exhibit-head"><div class="exhibit-id"><b>I.1</b>작도 미리 보기</div><a class="exhibit-title" href="#p/1/1">정삼각형 작도</a></div><div id="hero-figure"></div><div class="exhibit-foot"><div class="exhibit-steps" role="group" aria-label="작도 단계">' +
      ["선분 AB", "두 원", "교점 C", "정삼각형"]
        .map(
          (l, i) =>
            '<button type="button" data-hero="' +
            i +
            '"><span>0' +
            (i + 1) +
            "</span>" +
            l +
            "</button>",
        )
        .join("") +
      '</div><p id="hero-caption" aria-live="polite"></p></div></section></section>' +
      exploreDoors() +
      '<section class="home-section"><div class="section-head"><h2>대표 증명</h2><a class="textlink" href="#catalog">전체 목록</a></div><div class="feature-grid">' +
      featured
        .map(
          (f) =>
            '<a class="feature-card" href="' +
            href(f.id) +
            '"><div class="mini-art ' +
            f.color +
            '">' +
            AtlasArt.card(f.art) +
            '</div><div class="feature-copy"><span class="ref-code">' +
            code(f.id) +
            "</span><h3>" +
            f.name +
            "</h3><p>" +
            f.description +
            "</p></div></a>",
        )
        .join("") +
      '</div></section><section class="home-section"><div class="section-head"><h2>권별 바로가기</h2><a class="textlink" href="#foundations">정의와 공준</a></div><div class="book-jumps">' +
      books
        .map(
          (b, i) =>
            '<a href="#catalog/' +
            (i + 1) +
            '" aria-label="제' +
            (i + 1) +
            "권 " +
            h(b[1]) +
            '">' +
            b[0] +
            "</a>",
        )
        .join("") +
      "</div></section></div>";
    const heroUpdate = (i) => {
      activeHero = i;
      $("#hero-figure").innerHTML = AtlasArt.construction(i);
      $("#hero-caption").textContent = AtlasArt.captions[i];
      $$(".exhibit-steps button").forEach((b, j) => {
        b.classList.toggle("active", i === j);
        b.setAttribute("aria-pressed", String(i === j));
      });
    };
    $$(".exhibit-steps button").forEach(
      (b) => (b.onclick = () => heroUpdate(Number(b.dataset.hero))),
    );
    heroUpdate(activeHero);
  }
  function fold(value) {
    return String(value)
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .normalize("NFC")
      .toLowerCase()
      .replace(/\s/g, "");
  }
  const cachedSearch = new Map();
  function matched(q, book) {
    const original = q.trim();
    let direct = original.match(
      /^(?:제\s*)?(\d+)\s*권\s*(?:명제\s*)?(?:제\s*)?(\d+)\s*(?:번|명제)?$/,
    );
    if (!direct) direct = original.match(/^(\d+)\s*[.\-:/]\s*(\d+)$/);
    const roman = original.match(/^([ivx]+)\s*[.\-:/ ]\s*(\d+)$/i);
    if (!direct && roman) {
      const j = books.findIndex((b) => b[0] === roman[1].toUpperCase());
      if (j >= 0) direct = [original, j + 1, roman[2]];
    }
    if (direct) {
      const item = byId.get(Number(direct[1]) + "." + Number(direct[2]));
      return item && (!book || Number(item.id.split(".")[0]) === book)
        ? [item]
        : [];
    }
    const terms = original.split(/\s+/).filter(Boolean).map(fold);
    return data.filter((item) => {
      if (book && Number(item.id.split(".")[0]) !== book) return false;
      if (!terms.length) return true;
      if (!cachedSearch.has(item.id))
        cachedSearch.set(
          item.id,
          fold(
            [
              item.title,
              item.ko,
              item.en,
              item.gr,
              aliases[item.id] || "",
              code(item.id),
              item.id,
            ].join(" "),
          ),
        );
      return terms.every((t) => cachedSearch.get(item.id).includes(t));
    });
  }
  function row(item) {
    return (
      '<a class="result-row" href="' +
      href(item.id) +
      '"><span class="ref-code">' +
      code(item.id) +
      "</span><div><h3>" +
      h(item.title) +
      "</h3><p>" +
      h(item.ko) +
      "</p></div>" +
      svgIcon("book") +
      "</a>"
    );
  }
  function catalog(book, q) {
    current = null;
    setNav("catalog");
    setTitle("명제 목록");
    listPage = 0;
    const bookLabel = book
      ? "제" + book + "권 " + books[book - 1][1]
      : "열세 권의 명제";
    main.innerHTML =
      '<div class="wrap"><header class="page-title"><div class="kicker">' +
      svgIcon("book") +
      "유클리드 원론</div><h1>명제 목록</h1><p>" +
      h(
        book
          ? books[book - 1][2]
          : "권을 고르거나 제목과 수학 용어와 명제 번호로 찾아보세요.",
      ) +
      '</p></header><div class="catalog-layout"><aside class="book-filter"><h2>권 선택</h2><a class="book-link top-all ' +
      (!book ? "active" : "") +
      '" href="#catalog">전체 명제 <small>465</small></a>' +
      books
        .map(
          (b, i) =>
            '<a class="book-link ' +
            (book === i + 1 ? "active" : "") +
            '" href="#catalog/' +
            (i + 1) +
            '"><span>' +
            b[0] +
            "</span><span>" +
            h(b[1]) +
            "</span><small>" +
            b[3] +
            "</small></a>",
        )
        .join("") +
      '</aside><section class="catalog-main" aria-label="' +
      h(bookLabel) +
      '"><label class="mobile-select">권 선택<select id="book-select"><option value="0">전체 465개 명제</option>' +
      books
        .map(
          (x, i) =>
            '<option value="' +
            (i + 1) +
            '" ' +
            (book === i + 1 ? "selected" : "") +
            ">제" +
            (i + 1) +
            "권 " +
            h(x[1]) +
            "</option>",
        )
        .join("") +
      '</select></label><label class="search-field">' +
      svgIcon("search") +
      '<input type="search" id="list-q" placeholder="예시  피타고라스 또는 I.47" aria-label="목록 검색"></label><div id="list-results"></div></section></div></div>';
    const input = $("#list-q");
    input.value = q || "";
    function draw() {
      const found = matched(input.value, book),
        limit = 24,
        total = Math.max(1, Math.ceil(found.length / limit));
      listPage = Math.max(0, Math.min(listPage, total - 1));
      $("#list-results").innerHTML =
        '<p class="result-status" role="status">' +
        h(bookLabel) +
        " <b>" +
        found.length +
        '</b>개</p><div class="result-list">' +
        (found.length
          ? found
              .slice(listPage * limit, (listPage + 1) * limit)
              .map(row)
              .join("")
          : '<p class="empty">해당 명제가 없습니다. 다른 용어나 명제 번호를 입력해 보세요.</p>') +
        "</div>" +
        (total > 1
          ? '<div class="pager"><button type="button" id="page-prev" ' +
            (!listPage ? "disabled" : "") +
            ">이전</button><span>" +
            (listPage + 1) +
            " / " +
            total +
            '</span><button type="button" id="page-next" ' +
            (listPage + 1 >= total ? "disabled" : "") +
            ">다음</button></div>"
          : "");
      const prev = $("#page-prev"),
        next = $("#page-next");
      if (prev)
        prev.onclick = () => {
          listPage--;
          draw();
          input.scrollIntoView({ block: "start" });
        };
      if (next)
        next.onclick = () => {
          listPage++;
          draw();
          input.scrollIntoView({ block: "start" });
        };
    }
    input.oninput = () => {
      listPage = 0;
      draw();
    };
    $("#book-select").onchange = (e) => {
      location.hash =
        e.target.value === "0" ? "#catalog" : "#catalog/" + e.target.value;
    };
    draw();
  }
  const searchDialog = $("#search-dialog");
  function drawQuick() {
    const q = $("#quick-query").value.trim();
    let found = q
      ? matched(q, 0)
      : ["1.1", "1.47", "7.2", "9.20", "13.17"]
          .map((k) => byId.get(k))
          .filter(Boolean);
    $("#quick-status").textContent = q
      ? "검색 결과 " + found.length + "개"
      : "바로 읽을 명제";
    $("#quick-results").innerHTML =
      found.slice(0, 8).map(row).join("") ||
      '<p class="empty">검색 결과가 없습니다.</p>';
    if (q && found.length > 8)
      $("#quick-results").insertAdjacentHTML(
        "beforeend",
        '<a class="textlink" href="#catalog/0?q=' +
          encodeURIComponent(q) +
          '">검색 결과 전체 보기</a>',
      );
  }
  $("#open-search").onclick = () => {
    if (searchDialog.open) return;
    $("#quick-query").value = "";
    drawQuick();
    searchDialog.showModal();
    $("#quick-query").focus();
  };
  $("#quick-query").oninput = drawQuick;
  $("#quick-results").onclick = (e) => {
    if (e.target.closest("a")) searchDialog.close();
  };
  $$("dialog").forEach((d) => {
    d.querySelector("[data-close]").onclick = () => d.close();
    d.addEventListener("click", (e) => {
      if (e.target === d) {
        const r = d.getBoundingClientRect();
        if (
          e.clientX < r.left ||
          e.clientX > r.right ||
          e.clientY < r.top ||
          e.clientY > r.bottom
        )
          d.close();
      }
    });
  });
  function bookLinks(id) {
    const page = EUCLID_EBOOK_PAGES[id];
    const html =
      "downloads/Euclid_Elements_Trilingual.html#p-" + id.replace(".", "-");
    const pdf = "downloads/Euclid_Elements_Trilingual.pdf#page=" + page;
    return (
      '<div class="ebook-proof-links"><span>' +
      svgIcon("book") +
      " 전자책에서 이 명제 읽기</span>" +
      external(html, "HTML") +
      " " +
      external(pdf, "PDF " + page + "쪽") +
      "</div>"
    );
  }
  function citeBlock(record) {
    const [b, n] = record.id.split(".");
    const meta = EuclidFigures.metadata(+b, +n);
    return (
      '<details class="source-box"><summary>이 명제의 출처와 판본</summary><dl><div><dt>그리스어 원문</dt><dd>유클리드 저술. J. L. Heiberg 교감. ' +
      external(sourceUrl("gr", record.grLines), "그리스어 전사본 해당 줄") +
      "</dd></div><div><dt>영어 번역</dt><dd>Thomas L. Heath 번역. 1908년 판본. " +
      external(sourceUrl("en", record.enLines), "영어 전사본 해당 줄") +
      "</dd></div><div><dt>한국어 번역</dt><dd>이 탐구실에서 히스의 영어 번역을 바탕으로 새로 작성한 AI 보조 학습용 번역. " +
      external(EDITION.bysa, "CC BY-SA 4.0") +
      "</dd></div><div><dt>도형</dt><dd>" +
      h(meta.author || "İbrahim Sağıroğlu") +
      "의 도형을 바탕으로 표시와 강조를 재구성했습니다. " +
      external(EuclidFigures.source(+b, +n), "이 명제의 도형 자료") +
      " / " +
      external(EDITION.by, "CC BY 4.0") +
      (meta.labelNote ? "<br>" + h(meta.labelNote) : "") +
      "</dd></div><div><dt>원전 대조</dt><dd>" +
      external(
        "https://www.claymath.org/library/historical/euclid/files/elem." +
          b +
          "." +
          n +
          ".html",
        "클레이 수학연구소 대조판",
      ) +
      ' / <a href="#sources">전체 자료와 편집 원칙</a></dd></div></dl></details>'
    );
  }
  async function loadProofRecord(id) {
    const [b, n] = id.split(".").map(Number);
    const nn = String(b).padStart(2, "0");
    await Promise.all([
      loadScript("texts/book-" + nn + ".js"),
      loadScript("ko/book-" + nn + ".js"),
      figures(),
    ]);
    const p = EUCLID_TEXTS[b].find((x) => x.id === id),
      k = EUCLID_KO[b][id];
    if (!p || !k) throw Error("Missing proposition " + id);
    return { b, n, id, p, k };
  }
  async function proof(id, wanted, ticket) {
    if (!byId.has(id)) return missing();
    setNav("catalog");
    setTitle(code(id) + " " + byId.get(id).title);
    main.innerHTML =
      '<div class="wrap load-status" role="status">증명과 도형을 여는 중입니다.</div>';
    const record = await loadProofRecord(id);
    if (ticket !== renderTicket) return;
    const { b, n, p, k } = record;
    current = record;
    stage = Math.min(Math.max(0, wanted), p.en.length - 1);
    const at = indexes.get(id);
    const prev = at
      ? '<a rel="prev" href="' + href(data[at - 1].id) + '">이전 명제</a>'
      : "";
    const next =
      at < data.length - 1
        ? '<a rel="next" href="' + href(data[at + 1].id) + '">다음 명제</a>'
        : "";
    main.innerHTML =
      '<div class="wrap"><header class="page-title proof-title"><div><div class="breadcrumb"><a href="#catalog">명제 목록</a><span aria-hidden="true">/</span><a href="#catalog/' +
      b +
      '">제' +
      b +
      "권 " +
      h(books[b - 1][1]) +
      '</a><span aria-hidden="true">/</span><span>명제 ' +
      n +
      "</span></div><h1>" +
      h(k.title) +
      '</h1><p class="lede">' +
      h(k.steps[0]) +
      '</p></div><div class="neighbor">' +
      prev +
      next +
      '</div></header><div class="proof-grid"><section class="plate"><div class="panel-heading"><h2>' +
      svgIcon("diagram") +
      '<span id="figure-title">명제 ' +
      code(id) +
      ' 도형</span></h2><div class="plate-tools"><label class="plate-toggle"><input type="checkbox" id="toggle-highlight" ' +
      (highlight ? "checked" : "") +
      '>단계 강조</label><button type="button" class="icon-btn" id="expand" aria-label="도형 크게 보기">' +
      svgIcon("expand") +
      '</button></div></div><div class="paper"><div id="figure" class="geom-mount"></div></div><div class="plate-foot"><span class="swatch"></span><span id="figure-label"></span><a id="active-figure-source" href="' +
      h(EuclidFigures.source(b, n)) +
      '" target="_blank" rel="noopener noreferrer">도형 출처</a></div></section><section class="stage-card"><div class="stage-top"><h2>단계별 읽기</h2><div class="language-switch"><button type="button" data-lang="ko">한국어</button><button type="button" data-lang="en" lang="en">English</button></div></div><div class="stage-counter"><span id="stage-label"></span><span id="stage-count" class="stage-frac"></span></div><div id="stage-text" class="stage-text" aria-live="polite"></div><div class="step-refs" id="step-refs"></div><div class="stage-navigation"><input type="range" id="step-range" class="stage-range" min="0" max="' +
      (p.en.length - 1) +
      '" aria-label="증명 단계 선택"><div class="stage-buttons"><button type="button" id="prev-step" class="btn light">이전 단계</button><button type="button" class="play-btn" id="play-step"></button><button type="button" id="next-step" class="btn primary">다음 단계</button></div></div></section></div>' +
      proofExploration(id) +
      (k.note
        ? '<aside class="note-box"><b>편집 주</b>' + h(k.note) + "</aside>"
        : "") +
      '<section class="text-study"><div class="section-head"><h2>세 언어로 읽기</h2><div class="segmented">' +
      [
        ["all", "나란히"],
        ["ko", "한국어"],
        ["en", "English"],
        ["gr", "그리스어"],
      ]
        .map(
          ([l, t]) =>
            '<button type="button" data-view="' + l + '">' + t + "</button>",
        )
        .join("") +
      '</div></div><p class="reading-info">한국어와 영어의 번호를 누르면 해당 단계의 도형을 볼 수 있습니다. 그리스어는 교감본의 문단 구분을 따릅니다.</p><div id="full-text"></div></section>' +
      bookLinks(id) +
      citeBlock(p) +
      "</div>";
    $("#toggle-highlight").onchange = (e) => {
      highlight = e.target.checked;
      drawFigure();
    };
    $("#expand").onclick = () => {
      const d = $("#figure-dialog");
      if (!d.open) d.showModal();
      drawLarge();
    };
    $("#prev-step").onclick = () => goStage(stage - 1);
    $("#next-step").onclick = () => goStage(stage + 1);
    $("#step-range").oninput = (e) => goStage(Number(e.target.value));
    $("#play-step").onclick = () => {
      if (playing) {
        stopPlayback();
        drawControls();
      } else {
        if (stage === p.en.length - 1) goStage(0);
        playing = true;
        drawControls();
        schedule();
      }
    };
    $$("[data-lang]").forEach(
      (btn) =>
        (btn.onclick = () => {
          language = btn.dataset.lang;
          drawStage();
        }),
    );
    $$("[data-view]").forEach(
      (btn) =>
        (btn.onclick = () => {
          parallelView = btn.dataset.view;
          drawTexts();
        }),
    );
    drawTexts();
    drawStage();
  }
  function drawFigure() {
    if (!current) return;
    const { b, n, p } = current;
    const ref = EuclidFigures.atStep(b, n, p.en, stage);
    const meta = EuclidFigures.metadata(b, ref);
    const result = EuclidFigures.render(
      $("#figure"),
      b,
      ref,
      highlight ? p.en[stage] : "",
      { showLabels: true },
    );
    $("#figure-title").textContent = meta.auxiliary
      ? meta.figureName
      : "명제 " + code(current.id) + " 도형";
    $("#active-figure-source").href = EuclidFigures.source(b, ref);
    $("#figure-label").textContent =
      highlight && result.highlighted
        ? "강조한 표기  " + result.tokens.join(" / ")
        : meta.kindLabel + " 전체";
  }
  function drawLarge() {
    const d = $("#figure-dialog");
    if (!d.open || !current) return;
    const { b, n, p, k, id } = current;
    $("#large-heading").textContent = code(id) + " " + k.title;
    const ref = EuclidFigures.atStep(b, n, p.en, stage);
    EuclidFigures.render(
      $(".geom-mount", d),
      b,
      ref,
      highlight ? p.en[stage] : "",
      { showLabels: true },
    );
    $(".large-reading", d).innerHTML =
      '<div class="kicker">' +
      (stage ? "증명 " + stage : "명제") +
      '</div><p lang="' +
      language +
      '">' +
      h(language === "en" ? p.en[stage] : k.steps[stage]) +
      "</p>";
    $(".move-prev", d).disabled = stage === 0;
    $(".move-next", d).disabled = stage === p.en.length - 1;
    $(".move-prev", d).onclick = () => goStage(stage - 1);
    $(".move-next", d).onclick = () => goStage(stage + 1);
  }
  function drawControls() {
    const len = current.p.en.length;
    $("#prev-step").disabled = !stage;
    $("#next-step").disabled = stage === len - 1;
    $("#play-step").innerHTML =
      svgIcon(playing ? "pause" : "play") + (playing ? "멈춤" : "자동 재생");
    $("#play-step").setAttribute("aria-pressed", String(playing));
    $("#step-range").value = stage;
    $("#step-range").setAttribute(
      "aria-valuetext",
      stage ? "증명 " + stage + "단계" : "명제 진술",
    );
  }
  function drawStage() {
    if (current) globalThis.EuclidProgress?.stage(current.id, stage, current.p.en.length);
    if (!current) return;
    const { p, k } = current,
      text = language === "en" ? p.en[stage] : k.steps[stage];
    $("#stage-label").textContent = stage
      ? "증명 " + stage + "단계"
      : "명제 진술";
    $("#stage-count").textContent = stage + 1 + " / " + p.en.length;
    const para = $("#stage-text");
    para.lang = language;
    para.textContent = text;
    para.scrollTop = 0;
    $$("[data-lang]").forEach((btn) =>
      btn.setAttribute("aria-pressed", String(language === btn.dataset.lang)),
    );
    $("#open-proof-board").href = classroom.url("board", current.id, stage);
    const refs = relations.references(current.id, stage);
    $("#step-refs").innerHTML = refs.length
      ? "<span>인용 명제</span>" +
        refs
          .map((id) => '<a href="' + href(id) + '">' + code(id) + "</a>")
          .join("")
      : "";
    drawControls();
    drawFigure();
    drawLarge();
    $$("#full-text [data-para]").forEach((p) =>
      p.classList.toggle("current", Number(p.dataset.para) === stage),
    );
  }
  function drawTexts() {
    if (!current) return;
    const { p, k } = current;
    const groups = [
      ["ko", "한국어", "학습용 번역", k.steps],
      ["en", "English", "Thomas L. Heath", p.en],
      ["gr", "그리스어", "J. L. Heiberg", p.gr],
    ];
    $$("[data-view]").forEach((btn) =>
      btn.setAttribute(
        "aria-pressed",
        String(parallelView === btn.dataset.view),
      ),
    );
    const active = groups.filter(
      (g) => parallelView === "all" || g[0] === parallelView,
    );
    $("#full-text").innerHTML =
      '<div class="text-columns ' +
      (active.length > 1 ? "multi" : "") +
      '">' +
      active
        .map(
          ([l, title, author, paras]) =>
            '<article class="text-col"><header><h3>' +
            title +
            "</h3><span>" +
            author +
            '</span></header><div class="text-body">' +
            paras
              .map(
                (t, i) =>
                  '<p lang="' +
                  (l === "gr" ? "grc" : l) +
                  '" class="' +
                  (!i ? "statement " : "") +
                  (l !== "gr" && i === stage ? "current" : "") +
                  '" ' +
                  (l !== "gr" ? 'data-para="' + i + '"' : "") +
                  ">" +
                  (l === "gr"
                    ? ""
                    : '<button type="button" data-jump="' +
                      i +
                      '" class="jump-step" aria-label="' +
                      (i ? "증명 " + i + "단계로 이동" : "명제 진술로 이동") +
                      '">' +
                      (i || "명제") +
                      "</button>") +
                  h(t) +
                  "</p>",
              )
              .join("") +
            "</div></article>",
        )
        .join("") +
      "</div>";
    $$("[data-jump]", $("#full-text")).forEach(
      (b) =>
        (b.onclick = () => {
          goStage(+b.dataset.jump);
          $(".proof-grid").scrollIntoView({ block: "start" });
        }),
    );
  }
  function schedule() {
    clearTimeout(timer);
    if (!playing || !current) return;
    if (stage >= current.p.en.length - 1) {
      stopPlayback();
      drawControls();
      return;
    }
    const len = (
      language === "en" ? current.p.en[stage] : current.k.steps[stage]
    ).length;
    timer = setTimeout(
      () => {
        if (!playing || !current) return;
        goStage(stage + 1, true);
        schedule();
      },
      Math.min(18000, Math.max(4800, len * 85)),
    );
  }
  function replaceRoute(target) {
    currentHash = target;
    if (location.hash === target) return;
    try {
      history.replaceState(null, "", target);
    } catch {
      location.replace(target);
    }
  }
  function goStage(value, auto = false) {
    if (!current) return;
    if (!auto) stopPlayback();
    stage = Math.min(current.p.en.length - 1, Math.max(0, Math.floor(value)));
    replaceRoute(href(current.id, stage));
    drawStage();
  }
  function ebooks() {
    current = null;
    setNav("ebooks");
    setTitle("세 언어 전자책");
    main.innerHTML =
      '<div class="wrap"><header class="page-title"><div class="kicker">' +
      svgIcon("book") +
      '유클리드 원론</div><h1>세 언어 전자책</h1><p>그리스어 원문과 한국어 번역과 히스의 영어 번역을 한 권에 담았습니다. 번호가 있는 465개 명제와 기초 항목 146개에 권별 탐구 활동 13개를 덧붙였습니다.</p></header><div class="ebook-grid"><article class="ebook-card"><span class="format-mark">PDF</span><div><h2>쪽을 넘기며 읽기</h2><p>권별 책갈피와 명제 목차를 이용해 원하는 증명으로 이동할 수 있습니다. 부록에는 교실에서 인쇄해 쓸 수 있는 활동지가 있습니다.</p><a class="btn primary" href="downloads/Euclid_Elements_Trilingual.pdf" download>PDF 내려받기</a></div></article><article class="ebook-card"><span class="format-mark">HTML</span><div><h2>화면에 맞추어 읽기</h2><p>본문과 도형을 하나의 파일에 담았습니다. 휴대전화나 컴퓨터에서 글을 검색하고 읽을 언어를 선택할 수 있습니다. 부록에서는 인터넷 없이 직접 실험할 수 있습니다.</p><div class="ebook-actions"><a class="btn primary" href="downloads/Euclid_Elements_Trilingual.html" target="_blank" rel="noopener noreferrer">HTML 열기</a><a class="btn light" href="downloads/Euclid_Elements_Trilingual.html" download>파일 저장</a></div></div></article></div><p class="reading-info ebook-credits"><a href="#sources">전자 전사와 번역 및 도형의 출처 보기</a></p></div>';
  }
  function sources() {
    current = null;
    setNav("sources");
    setTitle("판본과 출처");
    main.innerHTML =
      '<div class="wrap"><header class="page-title"><div class="kicker">' +
      svgIcon("layers") +
      '자료 안내</div><h1>판본과 출처</h1><p>어느 문장을 어떤 판본에서 읽고 있는지 각 명제의 출처에서 직접 확인할 수 있습니다.</p></header><div class="source-content"><section><h2>그리스어와 영어</h2><p>그리스어는 J. L. 하이베르크가 교감한 <i lang="la">Euclidis Elementa</i>를 따릅니다. 영어는 토머스 리틀 히스가 하이베르크의 텍스트에서 옮겨 1908년에 펴낸 <i lang="en">The Thirteen Books of Euclid’s Elements</i>입니다.</p><ul class="credit-table"><li><b>전자 전사</b><span>' +
      external(EDITION.perseus, "Perseus Digital Library") +
      "의 TEI 자료를 사용했습니다. 원문의 문단을 명제별로 나누고 인용한 앞선 명제를 연결했습니다. " +
      external(
        EDITION.editionRepo +
          "/tree/" +
          EDITION.editionCommit +
          "/data/tlg1799/tlg001",
        "사용한 자료 버전",
      ) +
      "</span></li><li><b>이용 조건</b><span>전자 전사 및 이를 바탕으로 편집한 본문과 한국어 번역에는 " +
      external(EDITION.bysa, "CC BY-SA 4.0") +
      "을 적용합니다. 저자와 판본 및 변경 사항을 밝혀 주세요.</span></li><li><b>판본 대조</b><span>" +
      external(EDITION.clay, "클레이 수학연구소의 권별 대조판") +
      "에서 그리스어와 영어 및 중세 필사본 영상을 살펴볼 수 있습니다.</span></li></ul></section><section><h2>이 판의 한국어 번역</h2><p>한국어는 이 탐구실을 위해 히스의 영어 본문을 바탕으로 새로 작성한 AI 보조 학습용 번역입니다. 증명에서 가리키는 점과 선분의 이름을 보존하고 일부 비례식과 넓이 관계는 현대 수학 기호로 나타냈습니다. 수학사 연구에서 인용할 때에는 같은 명제의 그리스어와 영어도 대조할 수 있습니다.</p><p>세 언어는 명제 단위로 대응합니다. 한국어의 증명 단계는 영어 문단을 따르며 그리스어의 문단 수는 다를 수 있습니다. 전사본에서 이웃 명제와 이어져 있던 그리스어는 증명의 경계를 확인해 나누었습니다. " +
      external("texts/SOURCES.txt", "전사와 편집 기록") +
      "</p></section><section><h2>도형과 작도</h2><p>명제별 도형은 이브라힘 사으롤루(İbrahim Sağıroğlu)의 공개 도형 자료를 바탕으로 다시 그렸습니다. 현재 영어 문단에 나오는 표지를 찾아 강조하며 일부 명제의 점 이름을 히스의 표기에 맞추었습니다. 첫 화면의 작도와 대표 명제 그림은 이 탐구실을 위해 별도로 그렸습니다.</p><p>" +
      external(
        "https://github.com/ibrahimsag/elements-data/tree/81580bef6ef5899f1af7494deb8b82e6a460eb6b/data",
        "원본 도형 자료",
      ) +
      " / " +
      external(EDITION.by, "CC BY 4.0") +
      " / " +
      external(
        "https://github.com/ibrahimsag/read/blob/f52a9cda2735203517868e8841ab9608e838470c/LICENSE",
        "저작자 이용 조건",
      ) +
      '</p></section><section><h2>인용 관계와 수업용 탐구</h2><p>명제 연결 지도는 히스 판본에 명시된 선행 명제 인용을 증명 문단과 연결합니다. 권별 탐구 13개는 이 탐구실에서 새로 구성했습니다. 활동마다 바탕이 된 명제와 같은 전자책 활동지를 연결했습니다. 증명 교실의 문장 잇기는 같은 판본의 인접한 문단에서 출제합니다. 추론 문제와 선택지별 해설은 이 탐구실에서 새로 작성했으며 각 문제에 근거 문장을 연결했습니다.</p><p><a href="texts/CONNECTIONS.txt" target="_blank" rel="noopener">인용 대조와 정정 기록</a> / <a href="#labs">수업용 탐구 목록</a></p></section><section><h2>수록 범위</h2><p>제1권부터 제13권까지의 번호가 있는 명제 465개를 수록했습니다. 전사본 본문 안의 따름정리와 보조정리는 해당 명제에 이어서 읽을 수 있습니다. 권마다 앞에 놓이는 정의와 제10권 중간의 정의 묶음 및 공준과 공통개념은 별도로 찾아볼 수 있습니다.</p><a class="textlink" href="#foundations">정의와 공준 열기</a></section><section><h2>글꼴</h2><p>Noto Sans KR과 나눔명조를 SIL Open Font License 1.1에 따라 이 판에 필요한 글자들로 묶었습니다. ' +
      external("assets/fonts/NotoSansKR-OFL.txt", "Noto 글꼴 이용 조건") +
      " / " +
      external("assets/fonts/NanumMyeongjo-OFL.txt", "나눔명조 이용 조건") +
      "</p></section></div></div>";
  }
  async function foundations(b, ticket) {
    current = null;
    setNav("sources");
    setTitle("정의와 공준");
    await loadScript("foundations.js");
    if (ticket !== renderTicket) return;
    const records = EUCLID_FOUNDATIONS;
    const names = {
      def: "정의",
      def_1: "첫째 정의 묶음",
      def_2: "둘째 정의 묶음",
      def_3: "셋째 정의 묶음",
      post: "공준",
      comm_not: "공통개념",
    };
    const ids = [...new Set(records.map((x) => x.book))];
    if (!ids.includes(b)) b = 1;
    main.innerHTML =
      '<div class="wrap"><header class="page-title"><div class="breadcrumb"><a href="#sources">판본과 출처</a><span aria-hidden="true">/</span>기초 개념</div><h1>정의와 공준</h1><p>각 항목을 열면 세 언어의 문장과 전사본 위치가 함께 표시됩니다.</p></header><div class="source-content"><div class="glossary-tabs">' +
      ids
        .map(
          (n) =>
            '<a class="btn ' +
            (b === n ? "primary" : "light") +
            '" href="#foundations/' +
            n +
            '">제' +
            n +
            "권</a>",
        )
        .join("") +
      '</div><div class="glossary-grid">' +
      records
        .filter((r) => r.book === b)
        .map(
          (r) =>
            "<details><summary>" +
            h(names[r.section] || r.section) +
            " " +
            r.number +
            "<br><small>" +
            h(r.ko.split(".")[0]) +
            "</small></summary><p>" +
            h(r.ko) +
            '</p><p lang="grc">' +
            h(r.gr.join(" ")) +
            '</p><p lang="en">' +
            h(r.en.join(" ")) +
            "</p>" +
            (r.enSupplement
              ? '<p lang="en">' + h(r.enSupplement) + "</p>"
              : "") +
            (r.enSource === "editorial"
              ? "<p>영문은 그리스어를 바탕으로 이 판에서 보완했습니다.</p>"
              : "") +
            "<p>" +
            external(sourceUrl("gr", r.grLines), "그리스어 출처") +
            (r.enLines
              ? " / " + external(sourceUrl("en", r.enLines), "영어 출처")
              : "") +
            "</p></details>",
        )
        .join("") +
      "</div></div></div>";
  }
  function missing() {
    current = null;
    setTitle("페이지 찾기");
    setNav("");
    main.innerHTML =
      '<div class="wrap message"><h1>해당 명제를 찾을 수 없습니다.</h1><a class="btn primary" href="#catalog">명제 목록 열기</a></div>';
  }
  async function route() {
    const hash = location.hash || "#home";
    if (hash === "#main") {
      main.focus();
      return;
    }
    if (hash === currentHash) return;
    currentHash = hash;
    const previous = current;
    const ticket = ++renderTicket;
    stopPlayback();
    if (searchDialog.open) searchDialog.close();
    if ($("#figure-dialog").open) $("#figure-dialog").close();
    const [path, query] = hash.slice(1).split("?");
    const bits = path.split("/");
    const wanted = Number(bits[3] || 1) - 1;
    if (
      bits[0] === "p" &&
      previous &&
      bits[1] + "." + bits[2] === previous.id &&
      Number.isInteger(wanted)
    ) {
      goStage(wanted);
      return;
    }
    if (closeLesson) {
      closeLesson();
      closeLesson = null;
    }
    current = null;
    if (hash !== "#main") window.scrollTo({ top: 0, behavior: "instant" });
    try {
      switch (bits[0]) {
        case "":
        case "home":
          home();
          break;
        case "p":
          if (
            !/^\d+$/.test(bits[1]) ||
            !/^\d+$/.test(bits[2]) ||
            !Number.isInteger(wanted)
          )
            return missing();
          await proof(bits[1] + "." + bits[2], wanted, ticket);
          break;
        case "catalog": {
          const b = Number(bits[1] || 0);
          if (!Number.isInteger(b) || b < 0 || b > 13) return missing();
          catalog(b, new URLSearchParams(query || "").get("q"));
          break;
        }
        case "classroom": {
          const id = bits.length === 1 ? "1.47" : bits[1] + "." + bits[2];
          if (bits.length > 3 || !byId.has(id)) return missing();
          setNav("classroom");
          setTitle("증명 교실");
          classroom.hub(main, id);
          break;
        }
        case "board":
        case "practice": {
          const board = bits[0] === "board";
          const id = bits[1] + "." + bits[2];
          const mode = new URLSearchParams(query || "").get("mode") || "order";
          if (
            !byId.has(id) ||
            (board
              ? bits.length > 4 || !Number.isInteger(wanted) || wanted < 0
              : bits.length !== 3 ||
                !["order", "reason"].includes(mode) ||
                (mode === "reason" && !EUCLID_CLASS_QUESTIONS[id]))
          )
            return missing();
          setNav("classroom");
          setTitle(
            code(id) +
              " " +
              (board
                ? "수업 칠판"
                : mode === "reason"
                  ? "추론 문제"
                  : "문장 잇기"),
          );
          main.innerHTML =
            '<div class="wrap load-status" role="status">수업 자료를 여는 중입니다.</div>';
          const record = await loadProofRecord(id);
          if (ticket !== renderTicket) return;
          closeLesson = board
            ? classroom.board(main, record, wanted)
            : classroom.practice(main, record, mode);
          break;
        }
        case "map": {
          const id = bits.length === 1 ? "1.47" : bits[1] + "." + bits[2];
          if (bits.length > 3 || !byId.has(id)) return missing();
          const asked = new URLSearchParams(query || "").get("from");
          const from = asked === null && bits.length === 1 ? "1.1" : asked;
          setNav("map");
          setTitle(code(id) + " 명제 연결 지도");
          relations.render(main, id, byId.has(from) ? from : "");
          main.querySelector(".page-title")?.insertAdjacentHTML("beforeend", `<p><a class="roots-link" href="${roots.url(id)}">${code(id)}의 뿌리 나무 보기 — 앞선 명제 ${roots.size(id)}개를 맨 처음까지 펼치기 →</a></p>`);
          break;
        }
        case "labs": {
          const filter = bits[1] || "all";
          if (bits.length > 2 || !activities.validFilter(filter))
            return missing();
          setNav("labs");
          setTitle("도형과 수 실험실");
          activities.hub(main, filter);
          break;
        }
        case "lab": {
          const id = bits[1] + "." + bits[2];
          if (bits.length !== 3 || !activities.has(id)) return missing();
          setNav("labs");
          setTitle(code(id) + " " + EUCLID_LABS[id].title);
          activities.detail(main, id);
          break;
        }
        case "roots": {
          const id = bits[1] + "." + bits[2];
          if (bits.length !== 3 || !byId.has(id)) return missing();
          setNav("map");
          setTitle(code(id) + " 증명의 뿌리 나무");
          roots.render(main, id);
          break;
        }
        case "construct": {
          const id = bits.length === 1 ? "" : bits[1] + "." + bits[2];
          if (bits.length > 3 || (id && !construct.has(id))) return missing();
          setNav("construct");
          setTitle(id ? code(id) + " 직접 작도" : "내 손으로 작도하기");
          if (id) closeLesson = construct.task(main, id);
          else construct.hub(main);
          break;
        }
        case "sources":
          sources();
          break;
        case "ebooks":
          ebooks();
          break;
        case "foundations":
          await foundations(Number(bits[1] || 1), ticket);
          break;
        default:
          missing();
      }
    } catch (e) {
      if (ticket !== renderTicket) return;
      main.innerHTML =
        '<div class="wrap message"><h1>자료를 열 수 없습니다.</h1><p>압축을 모두 푼 뒤 열었는지 확인해 주세요.</p><button id="retry" class="btn primary" type="button">다시 열기</button></div>';
      $("#retry").onclick = () => {
        currentHash = "";
        route();
      };
      console.error(e);
    }
  }
  document.addEventListener("keydown", (e) => {
    if (
      e.ctrlKey ||
      e.metaKey ||
      e.altKey ||
      /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) ||
      e.target.isContentEditable
    )
      return;
    if (
      e.key === "/" &&
      !document.body.classList.contains("is-projecting") &&
      !document.querySelector("dialog[open]")
    ) {
      e.preventDefault();
      $("#open-search").click();
      return;
    }
    if (!current || searchDialog.open) return;
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      goStage(stage + (e.key === "ArrowRight" ? 1 : -1));
    }
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && current && playing) {
      stopPlayback();
      drawControls();
    }
  });
  window.addEventListener("hashchange", route);
  $(".skip").onclick = (e) => {
    e.preventDefault();
    main.focus();
    main.scrollIntoView();
  };
  addIcons();
  route();
})();
