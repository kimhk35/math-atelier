"use strict";

globalThis.EuclidLessonPractice = (() => {
  const inMemory = new Map();
  function mount(container, ctx, mode) {
    const {
      id,
      b,
      n,
      k,
      p,
      h,
      url,
      code,
      href,
      stepName,
      sources,
      external,
      sourceUrl,
      bank,
    } = ctx;
    const reasoning = mode === "reason";
    const questions = reasoning
      ? bank[id]
      : EuclidLessonSequence.build(id, p.en, k.steps);
    const modeName = reasoning ? "추론 문제" : "문장 잇기";
    const signature = JSON.stringify(
      questions.map((q) => [q.prev, q.step, q.correct, q.prompt, q.choices]),
    );
    let digest = 2166136261;
    for (const c of signature)
      digest = Math.imul(digest ^ c.charCodeAt(0), 16777619) >>> 0;
    const prefix = "euclid.class.v1." + id + "." + mode + "." + digest + ".";
    const viewKey = prefix + "view";
    const rowKeys = questions.map((_, i) => prefix + i);
    const blank = () => ({
      index: 0,
      lang: "ko",
      rows: questions.map(() => ({ first: null, pick: null, shown: false })),
    });
    let state = blank(),
      canSave = true,
      includeKey = false;
    function read(key) {
      let text = inMemory.get(key);
      try {
        if (text == null) text = localStorage.getItem(key);
      } catch {
        canSave = false;
      }
      try {
        return JSON.parse(text ?? "null");
      } catch {
        return null;
      }
    }
    function write(key, value) {
      const text = JSON.stringify(value);
      inMemory.set(key, text);
      try {
        localStorage.setItem(key, text);
        inMemory.delete(key);
      } catch {
        canSave = false;
      }
    }
    function readRow(i) {
      const saved = read(rowKeys[i]);
      const pick = (v) =>
        Number.isInteger(v) && v >= 0 && v < questions[i].choices.length
          ? v
          : null;
      return {
        first: pick(saved?.first),
        pick: pick(saved?.pick),
        shown: saved?.shown === true,
      };
    }
    const savedView = read(viewKey);
    if (savedView?.lang === "en") state.lang = "en";
    if (
      Number.isInteger(savedView?.index) &&
      savedView.index >= 0 &&
      savedView.index < questions.length
    )
      state.index = savedView.index;
    state.rows = questions.map((_, i) => readRow(i));
    // A separate record per answer keeps simultaneous tabs from overwriting other questions.
    function save(row) {
      write(viewKey, { index: state.index, lang: state.lang });
      if (row === "all") state.rows.forEach((v, i) => write(rowKeys[i], v));
      else if (Number.isInteger(row)) write(rowKeys[row], state.rows[row]);
    }
    const $ = (s) => container.querySelector(s);
    const textAt = (i) => (state.lang === "en" ? p.en[i] : k.steps[i]);
    const choices = (q) => (reasoning ? q.choices : q.choices.map(textAt));
    const solved = (i) => state.rows[i].pick === questions[i].correct;
    const finished = (i) => solved(i) || state.rows[i].shown;
    const number = (index) => String(index + 1);
    const topic = (q) =>
      reasoning
        ? q.prompt
        : q.prev === 0
          ? "이 명제의 증명은 어느 문장으로 시작할까요?"
          : "히스 판본에서 바로 다음에 나오는 문장은 무엇일까요?";
    const answer = (q) =>
      reasoning
        ? q.feedback[q.correct]
        : `${stepName(q.prev)} 다음 문단은 ${stepName(q.step)}입니다.`;
    const modes = `<nav class="lesson-modes" aria-label="연습 종류"><a href="${url("practice", id)}" ${!reasoning ? 'aria-current="page"' : ""}>문장 잇기</a>${bank[id] ? `<a href="${url("practice", id)}?mode=reason" ${reasoning ? 'aria-current="page"' : ""}>추론 문제</a>` : ""}</nav>`;
    container.innerHTML = `<div class="wrap practice-room"><div class="practice-screen"><header class="practice-heading"><div><div class="breadcrumb"><a href="${url("classroom", id)}">증명 교실</a><span aria-hidden="true">/</span>학생 연습</div><h1><i>${code(id)}</i> ${h(k.title)}</h1></div><a class="lesson-button" href="${url("board", id)}">수업 칠판</a></header><div class="practice-bar">${modes}<div class="worksheet-tools"><label><input type="checkbox" data-answer-key>활동지에 정답 포함</label><button type="button" class="lesson-button" data-print>활동지 인쇄</button><button type="button" class="lesson-button" data-worksheet-file>활동지 HTML 저장</button></div></div><div class="practice-grid"><section class="question-card" aria-label="현재 문제"><div data-question></div></section><aside class="practice-aside"><section class="practice-diagram"><h2>명제 도형</h2><div data-question-figure></div><a class="textlink" href="${href(id)}">이 명제의 원문 읽기</a></section><section class="practice-progress"><h2>나의 풀이</h2><div data-progress></div></section></aside></div><p class="practice-scope">${reasoning ? "이 탐구실에서 원론의 증명 근거를 바탕으로 새로 구성한 수업용 문항입니다." : "보기는 모두 같은 명제에서 가져왔습니다. 히스 판본에 인쇄된 문단 순서를 기준으로 채점합니다."}</p>${sources(p, n)}</div><div class="class-print-sheet" data-print-sheet></div></div>`;
    document.body.classList.add("has-class-sheet");
    function paper() {
      const figure = EuclidFigures.svg(b, n, "", { showLabels: true });
      const promptRows = questions
        .map(
          (q, i) =>
            `<section class="paper-question"><h3>${number(i)}. ${h(topic(q))}</h3>${!reasoning ? `<blockquote lang="${state.lang}">${h(textAt(q.prev))}</blockquote>` : ""}<ol lang="${reasoning ? "ko" : state.lang}">${choices(
              q,
            )
              .map((s) => `<li>${h(s)}</li>`)
              .join("")}</ol><p class="writing-line">선택한 까닭</p></section>`,
        )
        .join("");
      const key = includeKey
        ? `<section class="paper-key"><h2>정답과 근거</h2>${questions.map((q, i) => `<section><h3>문제 ${number(i)} / 정답 ${number(q.correct)}번</h3><p>${h(answer(q))}</p><p>${stepName(q.step)} <span lang="${reasoning ? "ko" : state.lang}">${h(reasoning ? k.steps[q.step] : textAt(q.step))}</span></p></section>`).join("")}</section>`
        : "";
      $("[data-print-sheet]").innerHTML =
        `<header class="sheet-title"><small>유클리드 원론 / ${modeName} 활동지</small><h1>${code(id)} ${h(k.title)}</h1><p>이름 __________________　 날짜 __________________</p></header><div class="sheet-intro"><div><h2>명제</h2><p lang="${reasoning ? "ko" : state.lang}">${h(reasoning ? k.steps[0] : textAt(0))}</p></div><figure>${figure}</figure></div>${promptRows}${key}<footer class="sheet-credits"><b>자료와 이용 조건</b><p>유클리드 원론 ${code(id)}. 그리스어 하이베르크 교감본. 영어 히스 1908. 전자 전사 Perseus Digital Library. 한국어는 히스판을 바탕으로 작성한 AI 보조 번역입니다. 본문과 한국어 번역 CC BY-SA 4.0. 도형은 İbrahim Sağıroğlu의 자료를 재구성했습니다. 도형 CC BY 4.0.</p><p>PerseusDL/canonical-greekLit ${h(EDITION.editionCommit.slice(0, 12))}. 그리스어 ${p.grLines.join("–")}행. 영어 ${p.enLines.join("–")}행.</p><p>${external(sourceUrl("en", p.enLines), "히스 전사본 해당 줄")} / ${external(sourceUrl("gr", p.grLines), "그리스어 전사본 해당 줄")} / ${external(EuclidFigures.source(b, n), "명제 도형 원자료")}</p></footer>`;
    }
    function progress() {
      const total = questions.length,
        done = questions.filter((q, i) => finished(i)).length,
        initial = questions.filter(
          (q, i) => state.rows[i].first === q.correct,
        ).length;
      const rowButtons = questions
        .map((q, i) => {
          const label = solved(i)
            ? "정답"
            : state.rows[i].shown
              ? "해설 확인"
              : state.rows[i].pick != null
                ? "풀이 중"
                : "시작 전";
          return `<button type="button" data-qindex="${i}" aria-current="${i === state.index ? "step" : "false"}"><b>${number(i)}</b><span>${label}</span></button>`;
        })
        .join("");
      $("[data-progress]").innerHTML =
        `<p class="progress-summary">확인한 문제 <b>${done} / ${total}</b></p><div class="progress-gauge" aria-hidden="true"><i style="width:${(done / total) * 100}%"></i></div><div class="question-jumps">${rowButtons}</div>${done === total ? `<p class="practice-finished">모든 문제를 확인했습니다. 첫 선택 정답은 ${initial}개입니다.</p>` : ""}<p class="save-state">${canSave ? "풀이는 이 브라우저에 저장됩니다." : "현재 창을 닫기 전까지 풀이가 유지됩니다."}</p><button class="reset-link" type="button" data-start-over>이 연습 다시 풀기</button><div data-reset-box hidden><p>이 명제의 ${modeName} 풀이를 처음부터 시작할까요?</p><button type="button" class="lesson-button" data-confirm-reset>처음부터</button> <button type="button" class="lesson-button" data-cancel-reset>취소</button></div>`;
      container
        .querySelectorAll("[data-qindex]")
        .forEach(
          (btn) => (btn.onclick = () => navigate(Number(btn.dataset.qindex))),
        );
      $("[data-start-over]").onclick = () => {
        $("[data-reset-box]").hidden = false;
        $("[data-cancel-reset]").focus();
      };
      $("[data-cancel-reset]").onclick = () => {
        $("[data-reset-box]").hidden = true;
        $("[data-start-over]").focus();
      };
      $("[data-confirm-reset]").onclick = () => {
        const lang = state.lang;
        state = blank();
        state.lang = lang;
        save("all");
        render(true);
      };
    }
    function feedback(q, r) {
      if (r.pick == null && !r.shown) return "";
      const correct = solved(state.index);
      const body =
        r.shown && !correct
          ? `정답은 ${number(q.correct)}번입니다. ${answer(q)}`
          : reasoning
            ? q.feedback[r.pick]
            : correct
              ? answer(q)
              : `고른 문장은 ${stepName(q.choices[r.pick])}에 있습니다. 앞 문장의 바로 다음 문단을 다시 찾아보세요.`;
      const title = correct
        ? "맞았습니다"
        : r.shown
          ? "풀이와 근거"
          : "다시 생각해 보세요";
      return `<div class="quiz-feedback ${correct || r.shown ? "answered" : "retry"}" role="status"><strong>${title}</strong><p>${h(body)}</p>${correct || r.shown ? `<a class="textlink" href="${href(id, q.step)}">근거 문장 / ${stepName(q.step)}</a>` : ""}</div>`;
    }
    function render(focusHeading = false) {
      const i = state.index,
        q = questions[i],
        r = state.rows[i],
        locked = finished(i);
      const langSwitch = reasoning
        ? ""
        : `<div class="practice-langs" role="group" aria-label="문단 언어"><button type="button" data-pr-lang="ko" aria-pressed="${state.lang === "ko"}">한국어</button><button type="button" data-pr-lang="en" aria-pressed="${state.lang === "en"}" lang="en">English</button></div>`;
      const options = choices(q)
        .map((s, j) => {
          const chosen = r.pick === j,
            expected = locked && q.correct === j;
          return `<button type="button" class="quiz-option${expected ? " expected" : chosen ? " picked" : ""}" data-choice="${j}" aria-pressed="${chosen}" ${locked ? "disabled" : ""}><span class="option-number">${number(j)}</span><span lang="${reasoning ? "ko" : state.lang}">${h(s)}</span>${expected ? "<small>정답</small>" : chosen ? "<small>내 선택</small>" : ""}</button>`;
        })
        .join("");
      $("[data-question]").innerHTML =
        `<div class="question-meta"><span>${modeName} / 문제 ${number(i)} / ${questions.length}</span>${langSwitch}</div><h2 tabindex="-1" data-prompt>${h(topic(q))}</h2>${reasoning ? "" : `<div class="given-paragraph"><span>${stepName(q.prev)}</span><p lang="${state.lang}">${h(textAt(q.prev))}</p></div>`}<div class="quiz-options" role="group" aria-label="답 선택">${options}</div>${feedback(q, r)}<div class="question-bottom">${!locked ? '<button type="button" class="reveal-answer" data-see>풀이 먼저 보기</button>' : "<span></span>"}<div><button type="button" class="lesson-button" data-prev ${i === 0 ? "disabled" : ""}>이전 문제</button><button type="button" class="lesson-button" data-next ${i === questions.length - 1 ? "disabled" : ""}>다음 문제</button></div></div>`;
      if (!reasoning)
        container.querySelectorAll("[data-pr-lang]").forEach(
          (btn) =>
            (btn.onclick = () => {
              state.lang = btn.dataset.prLang;
              save();
              render();
              paper();
              $(`[data-pr-lang="${state.lang}"]`).focus();
            }),
        );
      container.querySelectorAll("[data-choice]").forEach(
        (btn) =>
          (btn.onclick = () => {
            const v = Number(btn.dataset.choice);
            r.first ??= v;
            r.pick = v;
            save(i);
            render();
            const target = $(".quiz-feedback");
            target.tabIndex = -1;
            target.focus({ preventScroll: true });
          }),
      );
      if (!locked)
        $("[data-see]").onclick = () => {
          r.shown = true;
          save(i);
          render();
          const target = $(".quiz-feedback");
          target.tabIndex = -1;
          target.focus({ preventScroll: true });
        };
      $("[data-prev]").onclick = () => navigate(i - 1);
      $("[data-next]").onclick = () => navigate(i + 1);
      const diagramStep = reasoning ? 0 : q.prev;
      const ref = EuclidFigures.atStep(b, n, p.en, diagramStep);
      $("[data-question-figure]").innerHTML = EuclidFigures.svg(
        b,
        ref,
        reasoning ? "" : p.en[diagramStep],
        { showLabels: true },
      );
      progress();
      if (focusHeading) $("[data-prompt]").focus({ preventScroll: true });
    }
    function navigate(i) {
      if (i < 0 || i >= questions.length || i === state.index) return;
      state.index = i;
      save();
      render(true);
    }
    $("[data-answer-key]").onchange = (e) => {
      includeKey = e.target.checked;
      paper();
    };
    $("[data-worksheet-file]").onclick = () => {
      paper();
      const title =
        code(id) +
        " " +
        k.title +
        " / " +
        modeName +
        (includeKey ? " / 정답과 근거" : "");
      const html = EuclidWorksheet.html(
        title,
        $("[data-print-sheet]").innerHTML,
        h,
      );
      EuclidWorksheet.download(
        html,
        "Euclid_" +
          code(id).replace(".", "-") +
          "_" +
          mode +
          (includeKey ? "_key" : "") +
          ".html",
      );
    };
    $("[data-print]").onclick = () => {
      paper();
      window.print();
    };
    render();
    paper();
    function syncAnswers(event) {
      const i = rowKeys.indexOf(event.key);
      if (i < 0) return;
      inMemory.delete(rowKeys[i]);
      state.rows[i] = readRow(i);
      render();
    }
    window.addEventListener("storage", syncAnswers);
    return () => {
      window.removeEventListener("storage", syncAnswers);
      document.body.classList.remove("has-class-sheet");
    };
  }
  return { mount };
})();
