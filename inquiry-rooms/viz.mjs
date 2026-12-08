// 공통 그래프 도구: 좌표 변환, 한 단계씩 그리기(재생기), 축 그래프, 점 말풍선.
export const linear = (d0, d1, r0, r1) => v => d1 === d0 ? (r0 + r1) / 2 : r0 + (v - d0) * (r1 - r0) / (d1 - d0);

const prefersReduced = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

// frames개 장면을 draw(k)로 차례로 그린다. schedule/cancel은 시험에서 가짜 시계로 바꿔 끼운다.
export function createPlayer(frames, draw, {interval = 60, schedule, cancel, reduced} = {}) {
  schedule ??= fn => setTimeout(fn, interval);
  cancel ??= id => clearTimeout(id);
  reduced ??= prefersReduced();
  let k = 0, timer = null, state = 'idle';
  const tick = () => {
    timer = null;
    draw(k);
    if (k >= frames - 1) { state = 'done'; return; }
    k++; timer = schedule(tick);
  };
  const halt = () => { if (timer != null) cancel(timer); timer = null; };
  return {
    play() {
      if (reduced || frames <= 1) { halt(); k = frames - 1; draw(k); state = 'done'; return; }
      if (state === 'done') k = 0;
      state = 'playing'; halt(); tick();
    },
    pause() { halt(); if (state === 'playing') state = 'paused'; },
    replay() { halt(); k = 0; state = 'idle'; this.play(); },
    finish() { halt(); k = frames - 1; draw(k); state = 'done'; },
    stop() { halt(); state = 'stopped'; },
    state: () => state
  };
}

// 재생기 단추를 host에 붙인다. 정리 함수를 돌려준다.
export function playerControls(host, player, label = '그리는 과정') {
  const box = document.createElement('div');
  box.className = 'player';
  box.setAttribute('role', 'group');
  box.setAttribute('aria-label', label);
  box.innerHTML = '<button type="button" data-p="play">▶ 재생</button><button type="button" data-p="pause">❚❚ 멈춤</button><button type="button" data-p="replay">↺ 처음부터</button><button type="button" data-p="finish">끝 장면</button>';
  box.onclick = e => { const b = e.target.closest('[data-p]'); if (b) player[b.dataset.p](); };
  host.append(box);
  return () => { player.stop(); box.remove(); };
}

const fmt = v => Math.abs(v) >= 1e6 || (Math.abs(v) < 1e-3 && v !== 0) ? v.toPrecision(3) : String(Math.round(v * 1000) / 1000);
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));

// series: [{points:[[x,y],...], label, alt?, updown?, dots?, noLine?(점만)}], 선택: xLabel, yLabel, log(세로 로그), yZero(0선), hline:{y,label}
export function axisChart({series = [], xLabel = '', yLabel = '', log = false, hline, domain, width = 520, height = 210, aria = ''} = {}) {
  const all = series.flatMap(s => s.points);
  if (!all.length) return '<p class="muted">그릴 자료가 없습니다. 값을 넣고 다시 계산해 보세요.</p>';
  const ty = v => log ? Math.log10(Math.max(v, 1)) : v;
  const xs = all.map(p => p[0]), ys = all.map(p => ty(p[1])).concat(hline ? [ty(hline.y)] : []);
  let x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(0, ...ys), y1 = Math.max(...ys);
  if (log) y0 = Math.min(...ys);
  if (domain) { [x0, x1] = domain.x; [y0, y1] = domain.y.map(ty); }
  const L = 54, R = width - 14, T = 14, B = height - 38;
  const X = linear(x0, x1, L, R), Y = linear(y0, y1 === y0 ? y0 + 1 : y1, B, T);
  const lines = series.map((s, si) => {
    const cls = s.alt || si % 2 ? 'alt' : 'main';
    const pts = s.points.map(([x, y]) => [X(x), Y(ty(y)), x, y]);
    let path;
    if (s.updown) path = pts.slice(1).map((p, i) => '<line class="seg ' + (p[3] > pts[i][3] ? 'up' : 'down') + '" x1="' + pts[i][0].toFixed(1) + '" y1="' + pts[i][1].toFixed(1) + '" x2="' + p[0].toFixed(1) + '" y2="' + p[1].toFixed(1) + '"/>').join('');
    else if (s.noLine) path = '';
    else path = '<polyline class="ln ' + cls + '" points="' + pts.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ') + '"/>';
    const step = Math.max(1, Math.ceil(pts.length / 160));
    const dots = (s.dots !== false) ? pts.filter((_, i) => i % step === 0 || i === pts.length - 1).map(p => '<circle class="pt ' + cls + '" r="' + (pts.length > 60 ? 2.2 : 3.4) + '" cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" data-tip="' + esc((s.label ? s.label + ' · ' : '') + (xLabel || 'x') + ' ' + fmt(p[2]) + ' → ' + (yLabel || 'y') + ' ' + fmt(p[3])) + '"/>').join('') : '';
    return '<g class="series">' + path + dots + '</g>';
  }).join('');
  const yTop = log ? 10 ** y1 : y1, yBot = log ? 10 ** y0 : y0;
  const legend = series.filter(s => s.label).map((s, si) => '<tspan class="lg ' + (s.alt || si % 2 ? 'alt' : 'main') + '">■ ' + esc(s.label) + '</tspan>').join('  ');
  return '<figure class="viz"><svg class="chart viz-chart" viewBox="0 0 ' + width + ' ' + height + '" role="img" tabindex="0" aria-label="' + esc(aria || (yLabel + ' 그래프')) + '">'
    + '<path class="axis" d="M' + L + ' ' + T + 'V' + B + 'H' + R + '"/>'
    + (y0 < 0 && y1 > 0 ? '<path class="axis zero" d="M' + L + ' ' + Y(0).toFixed(1) + 'H' + R + '"/>' : '')
    + (hline ? '<path class="hline" d="M' + L + ' ' + Y(ty(hline.y)).toFixed(1) + 'H' + R + '"/><text class="hl" x="' + (R - 4) + '" y="' + (Y(ty(hline.y)) - 5).toFixed(1) + '" text-anchor="end">' + esc(hline.label || '') + '</text>' : '')
    + '<g class="tick"><text x="' + (L - 6) + '" y="' + (T + 5) + '" text-anchor="end">' + fmt(yTop) + '</text><text x="' + (L - 6) + '" y="' + (B + 4) + '" text-anchor="end">' + fmt(yBot) + '</text>'
    + '<text x="' + L + '" y="' + (B + 17) + '">' + fmt(x0) + '</text>' + (x1 !== x0 ? '<text x="' + R + '" y="' + (B + 17) + '" text-anchor="end">' + fmt(x1) + '</text>' : '')
    + '<text x="' + ((L + R) / 2) + '" y="' + (B + 17) + '" text-anchor="middle">' + esc(xLabel) + '</text>' + (legend ? '<text x="' + L + '" y="' + (height - 4) + '">' + legend + '</text>' : '') + '</g>'
    + lines + '</svg><figcaption>' + esc(yLabel) + (log ? ' (세로축은 10배마다 같은 높이인 로그 눈금)' : '') + '. 점에 마우스·손가락을 올리거나, 그림을 누른 뒤 ←→ 키로 값을 볼 수 있습니다.</figcaption></figure>';
}

// root 안 SVG의 [data-tip] 요소에 말풍선과 키보드 이동을 붙인다.
export function attachTips(root) {
  let tip = root.querySelector(':scope > .tip');
  if (!tip) {
    tip = document.createElement('div'); tip.className = 'tip'; tip.hidden = true; tip.setAttribute('aria-live', 'polite');
    if (getComputedStyle(root).position === 'static') root.style.position = 'relative';
    root.append(tip);
  }
  const show = el => {
    if (!el) { tip.hidden = true; return; }
    root.querySelectorAll('.tip-on').forEach(x => x.classList.remove('tip-on'));
    el.classList.add('tip-on');
    tip.textContent = el.dataset.tip; tip.hidden = false;
    const a = el.getBoundingClientRect(), b = root.getBoundingClientRect();
    const left = Math.min(Math.max(a.left - b.left + a.width / 2, 70), b.width - 70);
    tip.style.left = left + 'px'; tip.style.top = (a.top - b.top - 8) + 'px';
  };
  root.addEventListener('pointerover', e => { const el = e.target.closest?.('[data-tip]'); if (el) show(el); });
  root.addEventListener('pointerleave', () => show(null));
  root.addEventListener('keydown', e => {
    const svg = e.target.closest?.('svg'); if (!svg || !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
    const els = [...svg.querySelectorAll('[data-tip]')]; if (!els.length) return;
    let i = els.indexOf(svg.querySelector('.tip-on'));
    i = e.key === 'Home' ? 0 : e.key === 'End' ? els.length - 1 : Math.min(els.length - 1, Math.max(0, i + (e.key === 'ArrowRight' ? 1 : -1)));
    e.preventDefault(); show(els[i]);
  });
  root.addEventListener('focusout', e => { if (!root.contains(e.relatedTarget)) show(null); });
}
