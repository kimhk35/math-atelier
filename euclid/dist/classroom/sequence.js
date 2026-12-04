"use strict";

/* Build a printed-order exercise from actual adjacent passages in this edition.
   All candidate answers come from the same proposition before its first closing or appendix. */
globalThis.EuclidLessonSequence = (() => {
  const formula = /\bQ\s*\.\s*E\s*\.\s*[DF]\s*\.?/i;
  const explicitEnd =
    /(?:\(Being\)|Being)\s+what it was (?:required|proposed) to (?:do|prove)\.?/i;
  const heading =
    /^\s*\[?\s*(?:porism|lemma|corollary|aliter|alternative proof)\b/i;
  const citations =
    /\[(?:(?:[ivx]+\.\s*(?:\d|def\.|post\.|lemma|por\.)|(?:c\.\s*n\.|post\.|def\.|id\.|cf\.|see\b|deduction\b|lemma\b|converse\b))[^\]]*?)\]/gi;
  function key(value) {
    return value
      .normalize("NFC")
      .replace(/\s+/g, " ")
      .trim()
      .replace(/[.!?]+$/, "")
      .toLowerCase();
  }
  function plain(value) {
    return key(
      value
        .replace(formula, "")
        .replace(explicitEnd, "")
        .replace(citations, ""),
    );
  }
  function ordinary(s) {
    return (
      s &&
      !/^(?:(?:if )?therefore\s+etc|(?:and |but )?for the same reason|but by hypothesis|case (?:i|ii|1|2))\.?$/i.test(
        s,
      )
    );
  }
  function seed(id) {
    let result = 0;
    for (const char of id) result = (result * 31 + char.charCodeAt(0)) >>> 0;
    return result;
  }
  function build(id, en, ko) {
    const valid = [];
    const keys = en.map((s, i) => [plain(s), key(ko[i])]);
    for (let i = 1; i < en.length; i++) {
      if (heading.test(en[i])) break;
      if (ordinary(keys[i][0]) && keys[i][1]) valid.push(i);
      if (
        formula.test(en[i]) ||
        explicitEnd.test(en[i]) ||
        !keys[i][0] ||
        /^(?:if )?therefore etc$/.test(keys[i][0])
      )
        break;
    }
    const same = (i, j) =>
      keys[i][0] === keys[j][0] || keys[i][1] === keys[j][1];
    function pool(t) {
      const previous = t - 1;
      if (previous && !valid.includes(previous)) return null;
      if (same(t, previous)) return null;
      const close = valid
        .filter(
          (i) => i !== previous && i !== t && !same(i, previous) && !same(i, t),
        )
        .sort((a, b) => {
          const rank = (i) =>
            Math.abs(t - i) + Math.max(0, ko[i].length - 160) * 0.2;
          return rank(a) - rank(b) || a - b;
        });
      const distractors = [];
      for (const d of close) {
        if (distractors.every((other) => !same(other, d))) distractors.push(d);
        if (distractors.length === 2) break;
      }
      return distractors.length
        ? { prev: previous, step: t, distractors }
        : null;
    }
    const available = valid.map(pool).filter(Boolean);
    const middle = available.filter((x) => x.prev > 0);
    // In the very shortest proof the enunciation provides context for its first proof step.
    const candidates = middle.length ? middle : available;
    const count = Math.min(3, candidates.length),
      selected = [];
    for (let j = 0; j < count; j++) {
      const target = ((j + 0.55) / count) * (valid.at(-1) || 1);
      const rank = (q) => {
        const longest = Math.max(
          ...[q.prev, q.step, ...q.distractors].map((i) => ko[i].length),
        );
        return Math.abs(q.step - target) + Math.max(0, longest - 155) * 0.13;
      };
      const pick = candidates
        .filter((q) => !selected.includes(q))
        .sort((a, b) => rank(a) - rank(b) || a.step - b.step)[0];
      selected.push(pick);
    }
    return selected
      .sort((a, b) => a.step - b.step)
      .map((q, i) => {
        const choices = q.distractors.slice();
        if ((seed(id) + q.step) % 2) choices.reverse();
        const correct = (seed(id) + i) % (choices.length + 1);
        choices.splice(correct, 0, q.step);
        return { prev: q.prev, step: q.step, choices, correct };
      });
  }
  return { build };
})();
