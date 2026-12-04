// 공통 실험 화면: 주제의 params로 입력칸·결과 그림·모의실험·범위 비교·반례 수사실을 만든다.
// params = {inputs, compute(values, random), render(result, values) → {metric, html, frames?, bind?},
//           note(result, values) → [조건,결과], live?, button?, sim?, range?, challenge?, extras?}
import {defaults, validate, esc, pct} from './lab-core.mjs';
import {createPlayer, playerControls, attachTips, axisChart} from './viz.mjs';
import {repeatedSample, seedField, trace, seededRandom} from './repeat.mjs';
import {firstWitness} from './challenges.mjs';
import {bars} from './common.mjs';

let uid = 0;
function field(i) {
  const id = 'f' + (++uid) + '-' + i.name;
  const unit = i.unit ? ' <span class="unit">' + esc(i.unit) + '</span>' : '';
  if (i.kind === 'select') return '<label class="fld" for="' + id + '">' + esc(i.label) + ' <select id="' + id + '" name="' + i.name + '">' + i.options.map(([v, n]) => '<option value="' + esc(v) + '"' + (String(v) === String(i.initial ?? i.options[0][0]) ? ' selected' : '') + '>' + esc(n) + '</option>').join('') + '</select></label>';
  if (i.kind === 'text') return '<label class="fld" for="' + id + '">' + esc(i.label) + ' <input id="' + id + '" name="' + i.name + '" type="text" value="' + esc(i.initial ?? '') + '" maxlength="' + (i.max || 40) + '"></label>';
  if (i.kind === 'range') return '<label class="fld" for="' + id + '">' + esc(i.label) + ' <input id="' + id + '" name="' + i.name + '" type="range" min="' + i.min + '" max="' + i.max + '" step="' + (i.step ?? 1) + '" value="' + i.initial + '"> <output>' + i.initial + '</output>' + unit + '</label>';
  return '<label class="fld" for="' + id + '">' + esc(i.label) + (i.hint ? ' <small>' + esc(i.hint) + '</small>' : '') + ' <input id="' + id + '" name="' + i.name + '" type="number" required min="' + i.min + '" max="' + i.max + '" step="' + (i.step ?? 1) + '" value="' + i.initial + '">' + unit + '</label>';
}
function read(form, inputs) {
  const v = {};
  for (const i of inputs) {
    const el = form.elements[i.name];
    if (i.kind === 'select') { const raw = el.value; v[i.name] = typeof i.options[0][0] === 'number' ? Number(raw) : raw; }
    else if (i.kind === 'text') v[i.name] = el.value;
    else v[i.name] = el.value === '' ? NaN : Number(el.value);
  }
  return v;
}

export function mountLab(panel, record, topic) {
  const P = topic.params, inputs = P.inputs || [];
  const cleanups = [];
  panel.innerHTML = (inputs.length ? '<form class="lab-form">' + inputs.map(field).join('') + (P.live ? '' : '<button class="primary">' + esc(P.button || '실행하기') + '</button>') + '</form>' : '')
    + '<div class="result lab-result" aria-live="polite"></div>';
  const form = panel.querySelector('form'), out = panel.querySelector('.lab-result');
  attachTips(out);
  let stopPlayer = null;
  const values = () => form ? read(form, inputs) : defaults(inputs);
  function run(save) {
    if (stopPlayer) { stopPlayer(); stopPlayer = null; }
    const v = values();
    form?.querySelectorAll('input[type=range]').forEach(r => { r.nextElementSibling.textContent = r.value; });
    const msg = validate(inputs, v);
    if (msg) { out.innerHTML = '<p class="warn" role="alert">' + esc(msg) + '</p>'; return; }
    const result = P.compute(v, seededRandom((v.seed ?? 2026) >>> 0));
    const o = P.render(result, v);
    out.innerHTML = (o.metric ? '<p class="metric">' + o.metric + '</p>' : '') + (o.frames ? '<div class="frame-wrap"><div class="frame"></div></div>' : '') + (o.html || '');
    if (o.frames) {
      const target = out.querySelector('.frame');
      const player = createPlayer(o.frames.count, k => { target.innerHTML = o.frames.draw(k); }, {interval: o.frames.interval || 70});
      stopPlayer = playerControls(out.querySelector('.frame-wrap'), player, o.frames.label);
      player[o.frames.autoplay === false ? 'finish' : 'play']();
    }
    o.bind?.(out, record, v);
    if (save && P.note) record(...P.note(result, v));
  }
  if (form) {
    form.onsubmit = e => { e.preventDefault(); run(true); };
    if (P.live) form.oninput = () => run(false);
    form.addEventListener('change', e => { if (P.live) run(true); });
  }
  run(false);
  if (P.sim) cleanups.push(addSim(panel, P.sim, values, record));
  if (P.range) addRange(panel, P.range, record);
  if (P.challenge) addChallenge(panel, P.challenge, record);
  for (const x of P.extras || []) {
    const box = document.createElement('details');
    box.className = 'range-box';
    box.innerHTML = '<summary>' + esc(x.summary) + '</summary><div class="extra"></div>';
    panel.append(box);
    const host = box.querySelector('.extra'); attachTips(host);
    box.addEventListener('toggle', () => { if (box.open && !host.hasChildNodes()) { const r = x.render(values()); host.innerHTML = typeof r === 'string' ? r : r.html; r.bind?.(host, record); } });
  }
  return () => { if (stopPlayer) stopPlayer(); cleanups.forEach(f => f && f()); };
}

// 모의실험: strategies [{name, trial(random, values) → true/false 또는 점수}], theory(values) → 비율(첫 전략), payoff: 점수 평균이면 true
function addSim(panel, S, values, record) {
  const box = document.createElement('details');
  box.className = 'range-box sim-box';
  if (S.open) box.open = true;
  const counts = S.counts || [100, 1000, 10000];
  box.innerHTML = '<summary>' + esc(S.summary || '많이 반복해 보기 (모의실험)') + '</summary>' + (S.intro ? '<p>' + S.intro + '</p>' : '') + '<form>' + seedField + '<div class="actions"><label>반복 횟수 <select name="count">' + counts.map(c => '<option' + (c === (S.initial || 1000) ? ' selected' : '') + '>' + c + '</option>').join('') + '</select></label> <button class="primary">실험하기</button></div></form><div class="sim-out" aria-live="polite"></div>';
  panel.append(box);
  const form = box.querySelector('form'), out = box.querySelector('.sim-out');
  attachTips(out);
  form.onsubmit = e => {
    e.preventDefault();
    const v = values(), count = Number(form.elements.count.value), seed = form.elements.seed.valueAsNumber;
    const msg = validate(S.inputs || [], v); if (msg) { out.textContent = msg; return; }
    const results = S.strategies.map((st, si) => {
      if (S.payoff) {
        const r = seededRandom(seed + si * 7919); let sum = 0; const cps = [];
        for (let i = 1; i <= count; i++) { sum += st.trial(r, v); if (i === 1 || i === count || i % Math.max(1, Math.floor(count / 20)) === 0) cps.push([i, sum / i]); }
        return {name: st.name, mean: sum / count, cps};
      }
      const {hits, checkpoints} = repeatedSample(count, seed + si * 7919, r => st.trial(r, v));
      return {name: st.name, hits, rate: hits / count, checkpoints};
    });
    const theory = S.theory?.(v);
    let html;
    if (S.payoff) {
      html = results.map(r => '<p><b>' + esc(r.name) + '</b> 평균 ' + r.mean.toFixed(2) + (S.unit || '') + '</p>').join('')
        + axisChart({series: results.map((r, i) => ({points: r.cps, label: r.name, alt: i % 2 === 1})), xLabel: '횟수', yLabel: '누적 평균' + (S.unit ? '(' + S.unit + ')' : ''), hline: theory != null ? {y: theory, label: '이론 ' + theory.toFixed(2)} : null});
    } else {
      html = results.map((r, i) => bars(esc(r.name) + ' ' + r.hits + '회 (' + pct(r.rate) + ')', 100 * r.rate, i % 2 === 1)).join('')
        + (theory != null ? bars('이론값 ' + pct(theory), 100 * theory) : '')
        + '<h3>' + esc(results[0].name) + '의 누적 비율</h3>' + trace(results[0].checkpoints, theory ?? results[0].rate);
    }
    out.innerHTML = html + (S.explain ? '<p>' + S.explain(v, results) + '</p>' : '');
    record(count + '회 / 재현 번호 ' + seed + (S.condition ? ' / ' + S.condition(v) : ''), results.map(r => r.name + ' ' + (S.payoff ? r.mean.toFixed(2) : pct(r.rate))).join(' / '));
  };
  return null;
}

// 범위 비교: {bounds:[최소,최대], start, end, step, label, measure(n), kind:'line'|'dots'|'bars', summary(rows)}
function addRange(panel, g, record) {
  const box = document.createElement('details');
  box.className = 'range-box';
  box.innerHTML = '<summary>범위를 정해 한눈에 비교하기</summary><p>최대 60개의 값을 비교합니다. 점에 마우스를 올리면 정확한 값이 보입니다.</p><form class="actions"><label>시작 <input name="start" type="number" required></label><label>끝 <input name="end" type="number" required></label><button>범위 비교</button></form><div class="scan-output" aria-live="polite"></div>';
  panel.append(box);
  const form = box.querySelector('form'), out = box.querySelector('.scan-output');
  attachTips(out);
  for (const input of form.querySelectorAll('input')) { [input.min, input.max] = g.bounds; input.step = g.step; input.value = g[input.name]; }
  function scan(save) {
    const s = form.elements.start.valueAsNumber, e = form.elements.end.valueAsNumber;
    if (!(e >= s) || (e - s) / g.step >= 60 || s < g.bounds[0] || e > g.bounds[1]) { out.textContent = g.bounds[0] + '부터 ' + g.bounds[1] + ' 사이에서 시작값 ≤ 끝값, 최대 60개가 되게 고르세요.'; return; }
    const rows = []; for (let n = s; n <= e; n += g.step) rows.push({n, value: g.measure(n)});
    const best = rows.reduce((a, b) => (a.value >= b.value ? a : b));
    const summary = g.summary ? g.summary(rows) : '가장 큰 값 ' + best.value + ' (입력 ' + best.n + ')';
    out.innerHTML = '<p class="metric">' + s + '부터 ' + e + '까지 ' + rows.length + '개</p><p>' + summary + '</p>'
      + (g.kind === 'bars' ? barChart(rows, g.label) : axisChart({series: [{points: rows.map(r => [r.n, r.value]), dots: true}], xLabel: '입력', yLabel: g.label, aria: g.label + ' 변화'}))
      + '<details><summary>정확한 값 표로 보기</summary><div class="scroll-table"><table><thead><tr><th>입력</th><th>' + esc(g.label) + '</th></tr></thead><tbody>' + rows.map(r => '<tr><td>' + r.n + '</td><td>' + r.value + '</td></tr>').join('') + '</tbody></table></div></details>';
    if (save) record(s + '부터 ' + e + '까지 ' + rows.length + '개', g.label + ' | ' + summary.replace(/<[^>]+>/g, ''));
  }
  box.addEventListener('toggle', () => { if (box.open && !out.hasChildNodes()) scan(false); });
  form.onsubmit = ev => { ev.preventDefault(); scan(true); };
}

// 0선 위아래 막대
export function barChart(rows, label) {
  const w = 520, h = 200, L = 46, R = 508, T = 12, B = 170;
  const vals = rows.map(r => r.value), hi = Math.max(0, ...vals), lo = Math.min(0, ...vals);
  const Y = v => B - (v - lo) * (B - T) / ((hi - lo) || 1), bw = (R - L) / rows.length;
  return '<figure class="viz"><svg class="chart viz-chart" viewBox="0 0 ' + w + ' ' + h + '" role="img" tabindex="0" aria-label="' + esc(label) + ' 막대그래프"><path class="axis" d="M' + L + ' ' + T + 'V' + B + '"/><path class="axis" d="M' + L + ' ' + Y(0) + 'H' + R + '"/>'
    + rows.map((r, i) => { const y = Math.min(Y(0), Y(r.value)), hh = Math.max(1, Math.abs(Y(r.value) - Y(0))); return '<rect class="bar-r ' + (r.value > 0 ? 'up' : r.value < 0 ? 'down' : 'zero') + '" x="' + (L + i * bw + 1).toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + Math.max(1, bw - 2).toFixed(1) + '" height="' + hh.toFixed(1) + '" data-tip="입력 ' + r.n + ' → ' + esc(label) + ' ' + r.value + '"/>'; }).join('')
    + '<g class="tick"><text x="' + (L - 5) + '" y="' + (T + 5) + '" text-anchor="end">' + hi + '</text><text x="' + (L - 5) + '" y="' + (B + 4) + '" text-anchor="end">' + lo + '</text><text x="' + L + '" y="' + (h - 10) + '">' + rows[0].n + '</text><text x="' + R + '" y="' + (h - 10) + '" text-anchor="end">' + rows.at(-1).n + '</text></g></svg><figcaption>가로축은 입력, 세로축은 ' + esc(label) + '입니다. 0보다 크면 주황, 작으면 청록입니다.</figcaption></figure>';
}

// 반례 수사실: {claim, boundary, min, step, initial, hint, evaluate(n) → 이유 문장|null}
function addChallenge(panel, rule, record) {
  const box = document.createElement('details');
  box.className = 'range-box challenge';
  box.innerHTML = '<summary>반례 수사실</summary><h3>이 예상은 항상 맞을까?</h3><p class="claim">' + rule.claim + '</p><p class="hint">' + (rule.hint || '') + '</p><form><label>검사할 수의 상한 <input type="number" required name="limit" min="' + rule.min + '" max="' + rule.boundary + '" step="' + rule.step + '" value="' + rule.initial + '"></label><fieldset><legend>먼저 예측하세요</legend><label><input type="radio" name="guess" value="yes" required> 반례가 있다</label><label><input type="radio" name="guess" value="no"> 반례가 없다</label></fieldset><button class="primary">검사하기</button></form><div class="verdict" aria-live="polite"></div>';
  panel.append(box);
  const form = box.querySelector('form'), out = box.querySelector('.verdict');
  form.onsubmit = e => {
    e.preventDefault();
    const limit = form.elements.limit.valueAsNumber, guess = form.elements.guess.value;
    const w = firstWitness(rule, limit);
    const found = w.n != null;
    out.innerHTML = '<p class="metric">' + (found ? '반례를 찾았습니다' : limit + '까지는 반례가 없습니다') + (((guess === 'yes') === found) ? ' · 예측 적중' : ' · 예측과 다름') + '</p><p>' + w.checked + '개를 검사했습니다. ' + (found ? w.reason : '') + '</p><p class="muted">' + (found ? '반례 하나만으로 이 예상은 거짓입니다.' : '반례가 없다는 것은 여기까지 확인했다는 뜻일 뿐, 모든 수에서 참이라는 증명은 아닙니다.') + '</p>';
    record('반례 수사실 · 상한 ' + limit, found ? '반례 ' + w.n : '반례 없음');
  };
}
