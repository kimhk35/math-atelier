// 종이접기 공방 고도화(원본 origami-v2/upgrade.js). app.js·visuals.js 다음에 실행된다.
// ① 언어 단추·화면 글 번역 ② 주제 지도 ③ 예측 먼저·발견 확인 ④ 휴대폰 아래 단추 띠 ⑤ 주제 학습지 인쇄
(() => {
  'use strict';
  const O = window.ORI2, D = O.data, en = O.lang === 'en', L = window.L;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const NEW = Date.now() < Date.parse(D.newUntil);
  const badge = () => (NEW ? '<em class="ori-new">NEW</em>' : '');
  const store = (k, f) => { try { return JSON.parse(localStorage.getItem('paper-' + k)) || f; } catch { return f; } };
  const keep = (k, v) => { try { localStorage.setItem('paper-' + k, JSON.stringify(v)); } catch {} };

  // ① 화면 글 번역: 앞뒤 빈칸을 뺀 글이 사전에 있으면 바꾼다(새로 그려지는 글도 지켜본다)
  function translate(root) {
    if (!en) return;
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    for (let n; (n = w.nextNode());) {
      const t = n.data.trim();
      if (!t || !/[가-힣]/.test(t) || n.parentElement?.closest('script,style,textarea,[data-keep]')) continue;
      const v = D.ui[t] ?? O.tr(t);
      if (v !== t) n.data = n.data.replace(t, v);
    }
    root.querySelectorAll?.('[placeholder],[aria-label]').forEach((el) => {
      for (const a of ['placeholder', 'aria-label']) { const v = el.getAttribute(a); if (v && D.ui[v.trim()]) el.setAttribute(a, D.ui[v.trim()]); }
    });
  }
  if (en) {
    $('search')?.setAttribute('placeholder', 'symmetry  fraction  parabola');
    document.title = 'Mathematical Origami Workshop | McKay Math Atelier';
  }
  document.querySelectorAll('[data-lang]').forEach((b) => {
    b.setAttribute('aria-pressed', String(b.dataset.lang === O.lang));
    b.onclick = () => { const u = new URL(location.href); u.searchParams.set('lang', b.dataset.lang); location.href = u.href; };
  });

  // ③ 예측 먼저: 질문과 내 예측만 보이고, 단계를 다 접어야 공식·해설이 열린다
  const preds = store('predict', {});
  const inq = $('inquiry'), left = inq.firstElementChild;
  const box = document.createElement('div');
  box.className = 'ori-predict';
  box.innerHTML = '<label for="ori-pred">' + L('내 예측') + badge() + ' <small>' + L('접기 전에 먼저 적어 보세요') + '</small></label><textarea id="ori-pred" rows="3"></textarea>' +
    '<div class="ori-lock" id="ori-lock"><span aria-hidden="true">🔒</span> ' + L('단계를 모두 접으면 「발견 확인」이 열려요') + ' <button type="button" id="ori-peek">' + L('답 미리 보기') + '</button></div>' +
    '<div class="ori-found" id="ori-found" hidden><b>' + L('발견 확인') + '</b><p class="ori-mine"></p></div>';
  $('question').before(Object.assign(document.createElement('p'), { className: 'ori-qlabel', textContent: L('질문') }));
  $('question').after(box);
  const found = $('ori-found');
  found.append($('formula'), left.querySelector('details'));
  $('ori-pred').oninput = () => { preds[act.id] = $('ori-pred').value; keep('predict', preds); };
  let peeked = null;
  $('ori-peek').onclick = () => { peeked = act.id; reveal(); };
  function reveal() {
    if (free) return;
    const doneAll = history.length >= act.steps.length || done.includes(act.id) || peeked === act.id;
    $('ori-lock').hidden = doneAll; found.hidden = !doneAll;
    const p = (preds[act.id] || '').trim();
    found.querySelector('.ori-mine').textContent = L('내가 한 예측') + ': ' + (p || L('예측을 적지 않았어요'));
  }
  const _select = window.select;
  window.select = function () { _select(); peeked = null; $('ori-pred').value = preds[act.id] || ''; reveal(); };
  const _sync = window.sync;
  window.sync = function () { _sync(); reveal(); dock(); mapProgress(); };

  // ② 주제 지도: 6갈래 × 주제, 주제마다 완료 점 10칸
  const modes = $('workshop-modes');
  const mapBtn = document.createElement('button');
  mapBtn.type = 'button'; mapBtn.id = 'ori-mapbtn';
  mapBtn.innerHTML = L('주제 지도') + badge();
  modes.querySelector('a[href="#library"]').before(mapBtn);
  const map = document.createElement('section');
  map.id = 'topicmap'; map.className = 'ori-map';
  map.innerHTML = '<h2>' + L('주제 지도 — 50주제를 6갈래로') + badge() + '</h2><p class="muted">' + L('주제를 누르면 아래 목록에 그 주제 10개가 나와요. 점 10칸은 완료한 활동이에요.') + '</p><div class="ori-branches">' +
    D.branches.map((b) => '<div class="ori-branch" style="--bc:' + b.c + '"><h3>' + esc(en ? b.en : b.ko) + ' <span class="ori-star" aria-label="난이도 ' + b.star + '">' + '★'.repeat(b.star) + '</span><small class="ori-bcount" data-b="' + b.t.join(',') + '"></small></h3><ul>' +
      b.t.map((t) => '<li><button type="button" class="ori-topic" data-t="' + t + '">' + esc(TOPICS[t - 1]) + '</button><span class="ori-dots" data-t="' + t + '" aria-hidden="true"></span><a class="ori-start" href="#" data-t="' + t + '">' + L('여기부터') + '</a><button type="button" class="ori-ws" data-t="' + t + '" title="' + L('주제 학습지') + '">' + L('학습지') + '</button></li>').join('') + '</ul></div>').join('') + '</div>';
  $('library').before(map);
  mapBtn.onclick = () => map.scrollIntoView({ behavior: 'smooth' });
  const inTopic = (t) => ACTS.filter((a) => a.group === t);
  function mapProgress() {
    map.querySelectorAll('.ori-dots').forEach((el) => { const L2 = inTopic(+el.dataset.t); el.innerHTML = L2.map((a) => '<i class="' + (done.includes(a.id) ? 'on' : '') + (a.id === act.id && !free ? ' cur' : '') + '"></i>').join(''); });
    map.querySelectorAll('.ori-bcount').forEach((el) => { const ids = el.dataset.b.split(',').flatMap((t) => inTopic(+t).map((a) => a.id)); el.textContent = ids.filter((id) => done.includes(id)).length + ' / ' + ids.length + ' ' + L('완료'); });
  }
  map.addEventListener('click', (ev) => {
    const t = +ev.target.closest('[data-t]')?.dataset.t; if (!t) return;
    if (ev.target.closest('.ori-topic')) { $('topic').value = String(t); page = 0; gallery(); $('library').scrollIntoView({ behavior: 'smooth' }); }
    else if (ev.target.closest('.ori-start')) { ev.preventDefault(); const a = inTopic(t).find((x) => !done.includes(x.id)) || inTopic(t)[0]; location.hash = a.id; $('bench').scrollIntoView({ behavior: 'smooth' }); }
    else if (ev.target.closest('.ori-ws')) worksheet(t);
  });

  // ④ 휴대폰: 작업대가 보일 때 화면 아래에 단추 띠
  const bar = document.createElement('div');
  bar.className = 'ori-dock'; bar.hidden = true;
  bar.innerHTML = '<button type="button" data-do="undo">' + L('◀ 이전') + '</button><button type="button" data-do="apply" class="primary">' + L('접기 확정') + '</button><button type="button" data-do="next">' + L('다음 활동 ▶') + '</button>';
  document.body.append(bar);
  let benchSeen = false;
  new IntersectionObserver((es) => { benchSeen = es[0].isIntersecting; dock(); }, { threshold: 0.3 }).observe($('paper'));
  function dock() {
    bar.hidden = !benchSeen || free;
    bar.querySelector('[data-do=undo]').disabled = $('undo').disabled;
    bar.querySelector('[data-do=apply]').disabled = $('apply').disabled;
  }
  bar.onclick = (ev) => {
    const d = ev.target.closest('[data-do]')?.dataset.do; if (!d) return;
    if (d === 'next') { const i = ACTS.indexOf(act); location.hash = ACTS[(i + 1) % ACTS.length].id; }
    else $(d).click();
  };

  // ⑤ 주제 학습지: 한 주제 10개를 A4로(학생용·교사용)
  const ws = document.createElement('section');
  ws.id = 'ori-ws'; ws.hidden = true;
  document.body.append(ws);
  const wsDlg = document.createElement('div');
  wsDlg.className = 'ori-wsdlg'; wsDlg.hidden = true;
  wsDlg.innerHTML = '<div role="dialog" aria-modal="true" aria-labelledby="ori-wst"><h3 id="ori-wst"></h3><button type="button" data-ws="s" class="primary">' + L('학생용 인쇄') + '</button> <button type="button" data-ws="t">' + L('교사용 인쇄(답 포함)') + '</button> <button type="button" data-ws="x">✕</button></div>';
  document.body.append(wsDlg);
  let wsTopic = 1;
  // 학습지 그림: 펼친 종이 + 기준점·보조선 + 접는 선(번호 붙은 점선)
  function sheetSvg(a) {
    const W = a.w / 2, H = a.h / 2, k = 70 / Math.max(W, H), X = (x) => (100 + x * k).toFixed(1), Y = (y) => (80 - y * k).toFixed(1);
    const clip = (l) => { // a·x + b·y = c 를 종이 사각형 안으로 자르기
      const px = l.a * l.c, py = l.b * l.c, dx = -l.b, dy = l.a; let t0 = -9, t1 = 9;
      for (const [p, q] of [[-dx, px + W], [dx, W - px], [-dy, py + H], [dy, H - py]]) { if (Math.abs(p) < 1e-9) { if (q < 0) return null; continue; } const r = q / p; if (p < 0) t0 = Math.max(t0, r); else t1 = Math.min(t1, r); }
      return t0 < t1 ? [[px + dx * t0, py + dy * t0], [px + dx * t1, py + dy * t1]] : null;
    };
    let s = '<svg viewBox="0 0 200 160" aria-hidden="true"><rect x="' + X(-W) + '" y="' + Y(H) + '" width="' + (2 * W * k).toFixed(1) + '" height="' + (2 * H * k).toFixed(1) + '" fill="#fbf4e2" stroke="#8a7650" stroke-width="1"/>';
    if (a.group >= 21 && a.group <= 23 && a.points.length >= 3) s += '<polygon points="' + a.points.slice(0, 3).map((p) => X(p.x) + ',' + Y(p.y)).join(' ') + '" fill="none" stroke="#276e78" stroke-width="1.4"/>';
    for (const g of a.guides || []) s += '<polyline points="' + g.map((p) => X(p.x) + ',' + Y(p.y)).join(' ') + '" fill="none" stroke="#276e78" stroke-width="1.1"/>';
    for (const r of a.rays || []) s += '<line x1="' + X(0) + '" y1="' + Y(0) + '" x2="' + X(Math.cos(r * Math.PI / 180) * .9) + '" y2="' + Y(Math.sin(r * Math.PI / 180) * .9) + '" stroke="#8b4735" stroke-width="1.6"/>';
    a.steps.forEach((st, i) => { const seg = clip(st.line); if (!seg) return; s += '<line x1="' + X(seg[0][0]) + '" y1="' + Y(seg[0][1]) + '" x2="' + X(seg[1][0]) + '" y2="' + Y(seg[1][1]) + '" stroke="#9a6219" stroke-width="1" stroke-dasharray="4 3"/><text x="' + X(seg[1][0]) + '" y="' + Y(seg[1][1]) + '" font-size="8" fill="#9a6219" dx="2" dy="-2">' + (i + 1) + '</text>'; });
    for (const p of a.points || []) s += '<circle cx="' + X(p.x) + '" cy="' + Y(p.y) + '" r="2.2" fill="#913e35"/><text x="' + X(p.x) + '" y="' + Y(p.y) + '" dx="3" dy="-3" font-size="9" font-weight="700" fill="#913e35">' + esc(p.label) + '</text>';
    return s + '</svg>';
  }
  function worksheet(t) { wsTopic = t; wsDlg.querySelector('h3').textContent = L('주제 학습지') + ' · ' + TOPICS[t - 1]; wsDlg.hidden = false; wsDlg.querySelector('[data-ws=s]').focus(); }
  wsDlg.onclick = (ev) => {
    const k = ev.target.closest('[data-ws]')?.dataset.ws; if (!k && ev.target !== wsDlg) return;
    wsDlg.hidden = true; if (!k || k === 'x') return;
    const teacher = k === 't';
    ws.innerHTML = '<header><h1>' + esc(TOPICS[wsTopic - 1]) + ' — ' + L('주제 학습지') + (teacher ? ' (' + L('해설') + ')' : '') + '</h1><p>' + L('이름') + ' ________________ &nbsp; ' + L('반·번호') + ' ________</p></header><div class="ori-wsgrid">' +
      inTopic(wsTopic).map((a) => '<article><h2>' + String(a.number).padStart(3, '0') + ' · ' + esc(a.title) + '</h2>' + sheetSvg(a) + '<ol>' + a.steps.map((s) => '<li>' + esc(s.text) + '</li>').join('') + '</ol><p><b>' + L('질문') + '</b> ' + esc(a.q) + '</p>' +
        (teacher ? '<p><b>' + L('수학 정리') + '</b> ' + esc(a.formula) + '</p><p class="ori-exp">' + esc(a.explain) + '</p>' : '<p>' + L('내 예측') + '</p><div class="ori-line"></div><p>' + L('접은 뒤 발견') + '</p><div class="ori-line"></div>') + '</article>').join('') + '</div>';
    document.body.classList.add('ori-printing'); ws.hidden = false;
    setTimeout(() => window.print(), 50);
  };
  addEventListener('keydown', (ev) => { if (ev.key === 'Escape') wsDlg.hidden = true; });
  addEventListener('afterprint', () => { document.body.classList.remove('ori-printing'); ws.hidden = true; });

  // 시작: 지금 활동에 맞춰 다시 그리고, 화면 글을 번역하고, 새로 그려지는 글도 번역
  window.select();
  translate(document.body);
  if (en) new MutationObserver((ms) => { for (const m of ms) for (const n of m.addedNodes) if (n.nodeType === 1) translate(n); else if (n.nodeType === 3 && n.parentElement) translate(n.parentElement); }).observe(document.body, { childList: true, subtree: true });
  if (en) { const b = document.querySelector('.atelier-theme'); if (b) new MutationObserver(() => translate(b)).observe(b, { childList: true, characterData: true, subtree: true }); }
})();
