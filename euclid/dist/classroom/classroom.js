"use strict";

/* The same local editions power the reader, the projector and the student tasks. */
globalThis.createEuclidClassroom = function (api) {
  const { books, data, byId, h, code, href, sourceUrl } = api;
  const bank = globalThis.EUCLID_CLASS_QUESTIONS;
  const url = (mode, id, stage = 0) =>
    "#" +
    mode +
    "/" +
    id.replace(".", "/") +
    (mode === "board" && stage ? "/" + (stage + 1) : "");
  const stepName = (i) => (i ? "증명 " + i + "단계" : "명제 진술");
  const external = (link, name) =>
    `<a href="${h(link)}" target="_blank" rel="noopener noreferrer">${h(name)}</a>`;
  function sources(record, figure) {
    const [book, n] = record.id.split(".").map(Number);
    return `<p class="lesson-sources"><b>자료 출처</b> ${external(sourceUrl("gr", record.grLines), "하이베르크 그리스어 교감본")} / ${external(sourceUrl("en", record.enLines), "히스 영어판 원문")} / ${external(EuclidFigures.source(book, figure || n), "İbrahim Sağıroğlu 도형")} / <a href="#sources">한국어 번역과 이용 조건</a></p>`;
  }
  function hub(container, id) {
    const chosen = byId.has(id) ? id : "1.47";
    const options = (selected) =>
      data
        .filter((p) => p.id.split(".")[0] === selected.split(".")[0])
        .map(
          (p) =>
            `<option value="${p.id}" ${p.id === selected ? "selected" : ""}>${h(code(p.id) + " " + p.title)}</option>`,
        )
        .join("");
    const initialBook = Number(chosen.split(".")[0]);
    const links = (selected) =>
      `<a class="btn primary" href="${url("board", selected)}">수업 칠판 열기</a><a class="btn light" href="${url("practice", selected)}">문장 잇기 풀기</a>${bank[selected] ? `<a class="btn light" href="${url("practice", selected)}?mode=reason">추론 문제 풀기</a>` : ""}`;
    const cards = Object.keys(bank)
      .sort((a, b) => Number(a.split(".")[0]) - Number(b.split(".")[0]) || Number(a.split(".")[1]) - Number(b.split(".")[1]))
      .map(
        (id) =>
          `<a class="lesson-topic" href="${url("practice", id)}?mode=reason"><i>${code(id)}</i><span><strong>${h(byId.get(id).title)}</strong><small>제${id.split(".")[0]}권 / ${bank[id].length}문제</small></span></a>`,
      )
      .join("");
    container.innerHTML = `<div class="wrap classroom-hub"><header class="page-title"><div class="breadcrumb"><a href="#home">탐구실 홈</a><span aria-hidden="true">/</span>수업 도구</div><h1>증명 교실</h1><p>칠판에 도형을 띄우고 다음 문장을 가려 보세요. 학생은 원문의 순서를 복원하고 근거가 되는 단계를 찾아볼 수 있습니다.</p></header><section class="lesson-launch" aria-labelledby="launch-title"><div class="launch-copy"><span class="chalk-tag">465개 명제</span><h2 id="launch-title">수업할 명제 고르기</h2><p>같은 명제를 칠판으로 설명하거나 학생용 문제지로 열 수 있습니다.</p></div><div class="launch-form"><div class="lesson-selects"><label>권<select data-class-book>${books.map((b, i) => `<option value="${i + 1}" ${i + 1 === initialBook ? "selected" : ""}>제${i + 1}권 ${h(b[1])}</option>`).join("")}</select></label><label>명제<select data-class-prop>${options(chosen)}</select></label></div><div data-launch-links class="lesson-launch-links">${links(chosen)}</div></div></section><section class="lesson-topics"><div class="section-head"><h2>권별 추론 문제</h2><span>${Object.keys(bank).length}개 명제 / ${Object.values(bank).reduce((n, q) => n + q.length, 0)}문제</span></div><p>어떤 작도가 필요한지 또는 어떤 결론이 따라오는지 골라 보세요. 선택지마다 이유와 근거 문장을 확인할 수 있습니다.</p><div class="lesson-topic-grid">${cards}</div></section></div>`;
    const book = container.querySelector("[data-class-book]"),
      prop = container.querySelector("[data-class-prop]");
    const update = () => {
      container.querySelector("[data-launch-links]").innerHTML = links(
        prop.value,
      );
      api.replaceRoute(url("classroom", prop.value));
    };
    book.onchange = () => {
      prop.innerHTML = options(book.value + ".1");
      update();
    };
    prop.onchange = update;
  }
  const context = (record) => ({
    ...api,
    ...record,
    bank,
    url,
    stepName,
    sources,
    external,
  });
  return {
    url,
    hub,
    board: (el, r, start) => EuclidLessonBoard.mount(el, context(r), start),
    practice: (el, r, mode) => EuclidLessonPractice.mount(el, context(r), mode),
  };
};
