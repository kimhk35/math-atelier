"use strict";

globalThis.createEuclidActivities = function ({ books, byId, code, href, h }) {
  const labs = globalThis.EUCLID_LABS;
  const sections = [
    { key: "all", title: "전체", min: 1, max: 13 },
    { key: "plane", title: "평면기하", min: 1, max: 4 },
    { key: "ratio", title: "비와 비례", min: 5, max: 6 },
    { key: "number", title: "수와 무리량", min: 7, max: 10 },
    { key: "space", title: "입체기하", min: 11, max: 13 },
  ];
  const bookNumber = (id) => Number(id.split(".")[0]);
  const ids = Object.keys(labs).sort((a, b) => bookNumber(a) - bookNumber(b));
  const url = (id) => "#lab/" + id.replace(".", "/");
  const gallery = (key) => (key === "all" ? "#labs" : "#labs/" + key);
  const activeSection = (book) =>
    sections.slice(1).find((s) => book >= s.min && book <= s.max);
  const arrow = '<span class="link-arrow" aria-hidden="true">↗</span>';
  const preview = (id) =>
    labs[id].model(EuclidLabWidget.defaults(labs[id])).svg;
  function hub(container, filter) {
    const selection = sections.find((s) => s.key === filter);
    const visible = ids.filter(
      (id) =>
        bookNumber(id) >= selection.min && bookNumber(id) <= selection.max,
    );
    const cards = visible
      .map((id) => {
        const s = labs[id],
          group = activeSection(bookNumber(id));
        return `<a href="${url(id)}" class="lab-card ${group.key}"><div class="lab-card-art" aria-hidden="true">${preview(id)}</div><div class="lab-card-copy"><div class="lab-card-meta"><span>${code(id)}</span><span>${group.title}</span></div><h2>${h(s.title)}</h2><p>${h(s.question)}</p>${arrow}</div></a>`;
      })
      .join("");
    const tabs = sections
      .map(
        (g) =>
          `<a href="${gallery(g.key)}"${selection === g ? ' aria-current="page"' : ""}>${g.title}</a>`,
      )
      .join("");
    container.innerHTML = `<div class="wrap explore-page"><header class="page-title"><div class="breadcrumb"><a href="#home">탐구실 홈</a><span aria-hidden="true">/</span>권별 탐구</div><h1>도형과 수 실험실</h1><p>원론 열세 권에서 한 문제씩 골랐습니다. 먼저 결과를 예상하고 길이와 각도와 수를 바꾸며 확인해 보세요.</p></header><div class="gallery-bar"><nav class="activity-filters" aria-label="탐구 분야">${tabs}</nav><span>${visible.length}개 활동</span></div><section class="lab-gallery" aria-label="${selection.title} 활동 목록">${cards}</section></div>`;
  }
  function detail(container, id) {
    const s = labs[id],
      b = bookNumber(id),
      group = activeSection(b),
      i = ids.indexOf(id);
    const pdf = globalThis.EUCLID_ACTIVITY_PAGES?.[id];
    const linkBook = `<div class="activity-ebook"><strong>전자책의 같은 활동</strong><a href="downloads/Euclid_Elements_Trilingual.html#activity-${id.replace(".", "-")}" target="_blank" rel="noopener">HTML에서 실험</a>${pdf ? `<a href="downloads/Euclid_Elements_Trilingual.pdf#page=${pdf}" target="_blank" rel="noopener">PDF ${pdf}쪽 활동지</a>` : ""}</div>`;
    const nearby = [
      [ids[i - 1], "이전 활동"],
      [ids[i + 1], "다음 활동"],
    ]
      .filter(([other]) => other)
      .map(
        ([other, direction]) =>
          `<a href="${url(other)}"><small>${direction}</small><span><i>${code(other)}</i> ${h(labs[other].title)}</span></a>`,
      )
      .join("");
    container.innerHTML = `<div class="wrap explore-page activity-page"><header class="page-title"><div class="breadcrumb"><a href="#labs">탐구 활동</a><span aria-hidden="true">/</span><a href="${gallery(group.key)}">${group.title}</a><span aria-hidden="true">/</span>제${b}권</div><span class="activity-ref">${code(id)}</span><h1>${h(s.title)}</h1><p>${h(s.question)}</p></header><div data-lab-mount></div><div class="activity-discussion"><section><h2>관찰에서 증명으로</h2><p>${h(s.explanation)}</p><a class="textlink" href="${href(id)}">${code(id)} 증명 읽기</a></section><section><h2>한 걸음 더</h2><p>${h(s.challenge)}</p><details class="lab-answer"><summary>풀이 확인</summary><p>${h(s.answer)}</p></details></section></div><div class="activity-origin"><p>제${b}권 ${h(books[b - 1][1])}의 <a href="${href(id)}">${code(id)} ${h(byId.get(id).title)}</a>에서 구성한 수업용 활동입니다.</p><div class="activity-class-links"><a class="textlink" href="#practice/${id.replace(".", "/")}?mode=reason">추론 문제 풀기</a><a class="textlink" href="#map/${id.replace(".", "/")}">명제 연결 지도</a></div></div>${linkBook}<nav class="next-activity" aria-label="인접한 권의 탐구">${nearby}</nav></div>`;
    EuclidLabWidget.mount(container.querySelector("[data-lab-mount]"), id);
  }
  return {
    ids,
    url,
    has: (id) => ids.includes(id),
    validFilter: (key) => sections.some((s) => s.key === key),
    hub,
    detail,
  };
};
