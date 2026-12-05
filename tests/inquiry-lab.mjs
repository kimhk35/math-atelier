// 주제 실험 설정(params) 전수 시험 + 새 계산 함수 시험. 실행: node tests/inquiry-lab.mjs
import assert from 'node:assert/strict';
const model = await import('../inquiry-rooms/model.mjs');
const {seededRandom} = await import('../inquiry-rooms/repeat.mjs');
const {topics: conj} = await import('../inquiry-rooms/conjecture-topics.mjs');
const {topics: para} = await import('../inquiry-rooms/paradox-topics.mjs');
const {defaults, validate} = await import('../inquiry-rooms/lab-core.mjs');

// --- 새 계산 함수 ---
assert.deepEqual(model.collatzTree(5).at(-1), [5, 32]);
assert.deepEqual(model.collatzTree(3), [[1], [2], [4], [8]]);
{
  const steps = model.sieveSteps(30);
  assert.equal(steps[0].p, 2);
  assert.equal(steps[0].removed.length, 14);
  const removed = new Set(steps.flatMap(s => s.removed));
  const left = Array.from({length: 29}, (_, i) => i + 2).filter(n => !removed.has(n));
  assert.deepEqual(left, [2, 3, 5, 7, 11, 13, 17, 19, 23, 29]);
}
{
  const r = seededRandom(2026);
  let switchWins = 0;
  for (let i = 0; i < 1000; i++) {
    const prize = Math.floor(r() * 100), pick = Math.floor(r() * 100);
    const {open, other} = model.playDoors(prize, pick, 100, r);
    assert.equal(open.length, 98);
    assert.ok(!open.includes(prize) && !open.includes(pick));
    if (other === prize) switchWins++;
  }
  assert.ok(switchWins / 1000 > 0.95, '문 100개 변경 성공률 ' + switchWins);
  const three = model.playDoors(0, 1, 3, () => 0.3);
  assert.deepEqual(three, {open: [2], other: 0});
}
{
  const {days, pairs} = model.birthdayClass(23, seededRandom(1));
  assert.equal(days.length, 23);
  for (const [i, j] of pairs) assert.equal(days[i], days[j]);
}

// --- 준비된 주제 전수: 기본값·경계값에서 계산과 그림이 깨지지 않고 빨리 끝남 ---
const ready = [...conj, ...para].filter(t => t.params);
assert.ok(ready.length >= 8, '준비된 주제 ' + ready.length);
const bad = /NaN|Infinity|undefined/;
function check(t, values, tag) {
  const t0 = performance.now();
  const result = t.params.compute(values, seededRandom(7));
  const out = t.params.render(result, values);
  const ms = performance.now() - t0;
  assert.ok(ms < 500, t.id + ' ' + tag + ' 느림 ' + ms.toFixed(0) + 'ms');
  for (const part of [out.metric, out.html]) assert.doesNotMatch(String(part ?? ''), bad, t.id + ' ' + tag + ' 그림 이상');
  if (out.frames) {
    assert.ok(out.frames.count >= 1);
    for (const k of [0, out.frames.count - 1]) assert.doesNotMatch(out.frames.draw(k), bad, t.id + ' 장면 ' + k);
  }
  if (t.params.note) { const n = t.params.note(result, values); assert.equal(n.length, 2); assert.doesNotMatch(n.join(' '), bad); }
}
for (const t of ready) {
  for (const key of ['title', 'rule', 'prompt', 'source']) assert.ok(t[key], t.id + ' ' + key);
  const base = defaults(t.params.inputs || []);
  check(t, base, '기본값');
  for (const input of t.params.inputs || []) {
    if (input.kind === 'select' || input.kind === 'text') continue;
    for (const edge of [input.min, input.max]) check(t, {...base, [input.name]: edge}, input.name + '=' + edge);
    assert.ok(validate(t.params.inputs, {...base, [input.name]: input.max + input.step}), t.id + ' 범위 밖 안내');
  }
  if (t.params.range) {
    const g = t.params.range;
    const t0 = performance.now();
    for (let n = g.end; n > g.end - 60 * g.step && n >= g.bounds[0]; n -= g.step) assert.ok(Number.isFinite(g.measure(n)), t.id + ' 범위 ' + n);
    assert.ok(performance.now() - t0 < 800, t.id + ' 범위 비교 느림');
  }
  if (t.params.sim) {
    const s = t.params.sim, r = seededRandom(3), v = base;
    const t0 = performance.now();
    for (const st of s.strategies) for (let i = 0; i < 10000; i++) { const x = st.trial(r, v); assert.ok(typeof x === 'boolean' || Number.isFinite(x)); }
    assert.ok(performance.now() - t0 < 1500, t.id + ' 모의실험 느림');
    const th = s.theory?.(v); if (th != null) assert.ok(th >= 0 && (s.payoff || th <= 1), t.id + ' 이론값');
  }
}
console.log('inquiry lab: ' + ready.length + ' topics passed');

// --- 난제 1묶음 수학 값 ---
{
  const m = model;
  const mers = []; for (let p = 2; p <= 127; p++) if (m.isPrime(p) && m.lucasLehmer(p)) mers.push(p);
  assert.deepEqual(mers, [2, 3, 5, 7, 13, 17, 19, 31, 61, 89, 107, 127], '메르센 지수');
  assert.equal(m.smallFactorMersenne(11), 23n);
  assert.equal(m.smallFactorMersenne(29), 233n);
  assert.equal(m.fermatNumber(5), 4294967297n);
  assert.equal(m.pepin(4), true); assert.equal(m.pepin(5), false); assert.equal(m.pepin(11), false);
  assert.equal(m.smallFactorFermat(5), 641n); assert.equal(m.smallFactorFermat(6), 274177n);
  const pr = m.primesUpTo(100); assert.equal(pr.length, 25); assert.equal(pr.at(-1), 97);
  assert.deepEqual(m.primesBetween(25, 36), [29, 31]);
  assert.deepEqual(m.landauList(20), [1, 2, 4, 6, 10, 14, 16, 20]);
  assert.deepEqual(m.sophieGermain(50), [2, 3, 5, 11, 23, 29, 41]);
  assert.deepEqual(m.cunningham(2), [2, 5, 11, 23, 47]);
  assert.equal(m.gapPairs(100, 2).length, 8); assert.equal(m.gapPairs(100, 4).length, 7);
}

// --- 난제 2묶음 수학 값 ---
{
  const m = model;
  const an = m.andricaMax(1000); assert.equal(an.p, 7); assert.ok(Math.abs(an.d - (Math.sqrt(11) - Math.sqrt(7))) < 1e-12);
  assert.deepEqual(m.recordGaps(1400).map(r => [r.p, r.gap]), [[2, 1], [3, 2], [7, 4], [23, 6], [89, 8], [113, 14], [523, 18], [887, 20], [1129, 22], [1327, 34]]);
  const g = m.gilbreathRows(30, 10); assert.ok(g.slice(1).every(r => r[0] === 1)); assert.deepEqual(g[1].slice(0, 5), [1, 2, 2, 4, 2]);
  assert.equal(m.reverseAdd(89, 100).steps, 24); assert.equal(m.reverseAdd(196, 100).steps, null); assert.equal(m.reverseAdd(56, 10).steps, 1);
  assert.deepEqual(m.brocard(50), [4, 5, 7]);
  const es = m.erdosStraus(5, 3); assert.ok(es.length >= 1); for (const [x, y, z] of es) assert.equal(4 * x * y * z, 5 * (x * y + y * z + z * x));
  assert.deepEqual(m.amicablePairs(10000).map(p => p[0]), [220, 1184, 2620, 5020, 6232]);
  assert.deepEqual(m.aliquot(12, 50).values, [12, 16, 15, 9, 4, 3, 1, 0]);
  assert.equal(m.aliquot(220, 50).end, 'cycle'); assert.equal(m.aliquot(6, 50).end, 'cycle');
  assert.deepEqual(m.weirdUpTo(1000), [70, 836]);
  assert.deepEqual(m.fullReptend(100), [7, 17, 19, 23, 29, 47, 59, 61, 97]);
  assert.equal(m.decimalPeriod(7), 6); assert.equal(m.decimalPeriod(3), 1); assert.equal(m.decimalPeriod(11), 2);
}
{
  const m = model;
  assert.equal(m.isqrt(10n ** 40n), 10n ** 20n); assert.equal(m.isqrt(10n ** 40n - 1n), 10n ** 20n - 1n); assert.equal(m.isqrt(5041n), 71n);
  assert.deepEqual(m.weirdUpTo(10000), [70, 836, 4030, 5830, 7192, 7912, 9272]);
  const pick = m.semiperfectSubset(12); assert.equal(pick.reduce((a, b) => a + b, 0), 12); assert.equal(new Set(pick).size, pick.length);
  assert.equal(m.semiperfectSubset(70), null);
  assert.deepEqual(m.decimalDigits(7, 6), [1, 4, 2, 8, 5, 7]);
  assert.equal(m.amicablePairs(20000).find(p => p[0] % 2)?.[0], 12285);
  assert.equal(m.aliquot(276, 120).end, 'big');
  console.log('inquiry lab: batch 2 math passed');
}
// --- 난제 3묶음 수학 값 ---
{
  const m = model;
  assert.equal(m.piDigits(20), '14159265358979323846'); assert.equal(m.piDigits(800).indexOf('999999') + 1, 762);
  assert.deepEqual(m.ulamCoords(4), [[0, 0], [1, 0], [1, -1], [0, -1]]);
  assert.ok(Math.abs(m.logIntegral(1e6) - 78627.549) < 0.01);
  assert.deepEqual(m.primeCountCurve(100, 4).at(-1), [100, 25]);
  const r = m.primeRace(30000); let first = 0; for (let n = 1; n <= 30000; n++) if (r.one[n] > r.three[n]) { first = n; break; } assert.equal(first, 26861);
  assert.deepEqual(m.eulerBricks(300).map(b => [b.a, b.b, b.c]), [[44, 117, 240], [240, 252, 275]]);
  const cong = []; for (let n = 1; n <= 30; n++) if (m.squarefreePart(n) === n && m.tunnell(n).congruent) cong.push(n);
  assert.deepEqual(cong, [5, 6, 7, 13, 14, 15, 21, 22, 23, 29, 30]);
  assert.equal(m.squarefreePart(20), 5); assert.equal(m.squarefreePart(72), 2);
  for (const n of [5, 6, 7, 20]) { const [[a1, a2], [b1, b2], [c1, c2]] = m.congruentTriangle(n); assert.ok(Math.abs(a1 / a2 * b1 / b2 / 2 - n) < 1e-9); assert.ok(Math.abs((a1 / a2) ** 2 + (b1 / b2) ** 2 - (c1 / c2) ** 2) < 1e-6); }
  assert.equal(m.congruentTriangle(1), null);
  const beal = m.bealSearch(10, 5); assert.ok(beal.length > 5 && beal.every(s => s.g > 1 && s.a ** s.x + s.b ** s.y === s.c ** s.z));
  const g = m.unitGraph('moser'); for (const [a, b] of g.edges) assert.ok(Math.abs(Math.hypot(g.pts[a][0] - g.pts[b][0], g.pts[a][1] - g.pts[b][1]) - 1) < 1e-9);
  assert.equal(m.colorGraph(7, g.edges, 3), null); assert.ok(m.colorGraph(7, g.edges, 4));
  assert.deepEqual([5, 6].map(m.triangleFreeColorings), [12, 0]);
  const circle = Array.from({length: 120}, (_, i) => [Math.cos(i * Math.PI / 60), Math.sin(i * Math.PI / 60)]);
  assert.ok(Math.abs(m.inscribedSquare(circle, 0.01).diag - 2) < 1e-9);
  console.log('inquiry lab: batch 3 math passed');
}
// --- 난제 4묶음 수학 값 ---
{
  const m = model;
  // 볼록 위치 확인(무작위 9점은 늘 오각형, 알려진 8점은 사각형까지)과 전수 조사 비교
  const inConvex = (pts, idx) => idx.every((i, a) => { const o = pts[i], p = pts[idx[(a + 1) % idx.length]], q = pts[idx[(a + 2) % idx.length]]; return (p[0] - o[0]) * (q[1] - o[1]) - (p[1] - o[1]) * (q[0] - o[0]) > 0; });
  const brute = pts => { let best = 0; const n = pts.length; for (let mask = 1; mask < 1 << n; mask++) { const idx = []; for (let i = 0; i < n; i++) if (mask >> i & 1) idx.push(i); if (idx.length <= best) continue; const c = idx.reduce((s, i) => [s[0] + pts[i][0], s[1] + pts[i][1]], [0, 0]).map(v => v / idx.length); idx.sort((a, b) => Math.atan2(pts[a][1] - c[1], pts[a][0] - c[0]) - Math.atan2(pts[b][1] - c[1], pts[b][0] - c[0])); if (idx.length < 3 || inConvex(pts, idx)) best = idx.length; } return best; };
  const r = seededRandom(11);
  for (let t = 0; t < 30; t++) { const pts = Array.from({length: 9}, () => [Math.floor(r() * 1000), Math.floor(r() * 1000)]); if (m.hasCollinear(pts)) continue; const b = m.largestConvex(pts); assert.equal(b.length, brute(pts)); assert.ok(inConvex(pts, b)); assert.ok(b.length >= 5); }
  const no5 = [[50, 10], [37, 25], [29, 28], [24, 34], [23, 20], [33, 20], [59, 39], [10, 13]]; assert.equal(m.hasCollinear(no5), false); assert.equal(m.largestConvex(no5).length, 4);
  assert.deepEqual([2, 3, 4, 10].map(m.gridDistinct), [2, 5, 9, 50]);
  assert.equal(m.distanceCounts(Array.from({length: 9}, (_, i) => [Math.cos(2 * Math.PI * i / 9), Math.sin(2 * Math.PI * i / 9)])).size, 4);
  assert.deepEqual([2, 3, 4, 5, 6, 7, 8].map(n => m.golombOptimal(n).at(-1)), [1, 3, 6, 11, 17, 25, 34]);
  assert.deepEqual(m.golombDiffs([0, 1, 2, 4]).dup, [1, 2]);
  assert.deepEqual([1, 2, 3, 15, 127, 191].map(m.chainLength), [0, 1, 2, 5, 10, 11]);
  assert.equal(m.additionChain(15).length - 1, 5); assert.equal(m.binaryChainLength(15), 6);
  for (let k = 1; k <= 11; k++) assert.ok(m.chainLength(2 ** k - 1) <= k - 1 + m.chainLength(k));
  assert.deepEqual(m.primesUpTo(400).filter(p => m.isProbablePrime(m.repunit(p))), [2, 19, 23, 317]);
  assert.deepEqual(m.primesUpTo(130).filter(p => m.isProbablePrime(m.repunit(p, 2))), [2, 3, 5, 7, 13, 17, 19, 31, 61, 89, 107, 127]);
  assert.equal(m.repunitSmallFactor(3), 3); assert.equal(m.repunitSmallFactor(11, 2), 23);
  assert.equal(m.isProbablePrime(561n), false); assert.equal(m.isProbablePrime(2n ** 89n - 1n), true);
  assert.ok(Math.abs(m.sofaArea(2 / Math.PI) - (Math.PI / 2 + 2 / Math.PI)) < 1e-12);
  const near3 = m.fermatNear(3, 20); assert.ok(near3.some(s => s.x === 9 && s.y === 10 && s.z === 12 && s.d === 1n)); assert.ok(near3.every(s => s.d !== 0n));
  assert.equal(m.fermatNear(2, 20).filter(s => s.d === 0n).length, 7);
  assert.ok(m.fermatNear(4, 60).every(s => s.d !== 0n));
  const w5 = m.makeMap('wheel5', 0, 36, 22), w6 = m.makeMap('wheel6', 0, 36, 22);
  assert.equal(w5.n, 6); assert.equal(m.colorMap(w5.n, w5.edges, 3), null); assert.ok(m.colorMap(w5.n, w5.edges, 4)); assert.ok(m.colorMap(w6.n, w6.edges, 3));
  for (let s = 0; s < 20; s++) { const mp = m.makeMap('random', 30, 36, 22, seededRandom(s)); const c = m.colorMap(mp.n, mp.edges, 4); assert.ok(c && mp.edges.every(([a, b]) => c[a] !== c[b])); }
  assert.deepEqual([2, 8, 10].map(n => [m.squarePack(n, n).length, m.hexPack(n, n).length]), [[4, 3], [64, 68], [100, 105]]);
  const rp = m.randomPack(8, 8, 2000, seededRandom(2)); for (let i = 0; i < rp.length; i++) for (let j = i + 1; j < rp.length; j++) assert.ok(Math.hypot(rp[i][0] - rp[j][0], rp[i][1] - rp[j][1]) >= 1 - 1e-9);
  const pp = m.perfectPowers(1e10); const ones = []; for (let i = 1; i < pp.length; i++) if (pp[i] - pp[i - 1] === 1) ones.push(pp[i - 1]); assert.deepEqual(ones, [8]);
  assert.deepEqual(m.perfectPowers(50), [4, 8, 9, 16, 25, 27, 32, 36, 49]); assert.deepEqual(m.powerForm(64), [2, 6]); assert.deepEqual(m.powerForm(12), [12, 1]);
  console.log('inquiry lab: batch 4 math passed');
}
// --- 난제 5묶음 수학 값 ---
{
  const m = model;
  const kb = m.eulerPath(4, [[0, 2], [0, 2], [1, 2], [1, 2], [0, 3], [1, 3], [2, 3]]); assert.equal(kb.path, null); assert.equal(kb.odd.length, 4);
  const house = [[0, 1], [1, 2], [2, 3], [3, 0], [0, 2], [1, 3], [2, 4], [3, 4]], hp = m.eulerPath(5, house);
  assert.equal(hp.order.length, 8); assert.equal(new Set(hp.order).size, 8); for (let s = 0; s < 8; s++) { const [a, b] = house[hp.order[s]]; assert.ok((a === hp.path[s] && b === hp.path[s + 1]) || (b === hp.path[s] && a === hp.path[s + 1])); }
  assert.equal(m.eulerPath(4, [[0, 1], [2, 3]]).path, null);
  assert.deepEqual(Array.from({length: 30}, (_, i) => i + 3).filter(m.constructibleNgon), [3, 4, 5, 6, 8, 10, 12, 15, 16, 17, 20, 24, 30, 32]);
  assert.equal(m.pythTriples(100).length, 52);
  const pc = m.pythColoring(1000, seededRandom(1)); assert.equal(pc.bad.length, 0); assert.ok(pc.triples.every(([a, b, c]) => !(pc.colors[a] === pc.colors[b] && pc.colors[b] === pc.colors[c])));
  assert.deepEqual(m.powerSums(5, 4, 150), [[27, 84, 110, 133, 144]]); assert.deepEqual(m.powerSums(3, 3, 6), [[3, 4, 5, 6]]); assert.equal(m.powerSums(4, 3, 150).length, 0);
  const {lam, mu} = m.liouvilleMobius(100000); let L = 0, M = 0, maxL = -Infinity; for (let n = 1; n <= 100000; n++) { L += lam[n]; M += mu[n]; if (n >= 2) maxL = Math.max(maxL, L); if (n === 10) assert.equal(L, 0); if (n === 10) assert.equal(M, -1); if (n === 100) assert.equal(M, 1); }
  assert.equal(maxL, 0);
  const r = seededRandom(5); for (let t = 0; t < 5; t++) { const pts = Array.from({length: 8}, () => [r() * 100, r() * 60]); const opt = m.tourLength(pts, m.heldKarp(pts)); assert.ok(opt <= m.tourLength(pts, m.twoOpt(pts, m.nearestTour(pts))) + 1e-9); assert.equal(new Set(m.heldKarp(pts)).size, 8); }
  const lows = new Set(); for (let n = 1; n <= 3000; n++) { const o = m.cousinOrbit(3, -1, n); lows.add(o.end === 'cycle' ? o.low : o.end); } assert.deepEqual([...lows].sort((a, b) => a - b), [1, 5, 17]);
  assert.equal(m.cousinOrbit(5, 1, 13).low, 13); assert.equal(m.cousinOrbit(5, 1, 7).end, 'big'); assert.equal(m.cousinOrbit(3, 1, 27).end, 'one');
  assert.deepEqual(Array.from({length: 7}, (_, i) => m.smallestFactor(m.primorial(i + 1) + 1n)), [3n, 7n, 31n, 211n, 2311n, 59n, 19n]);
  assert.deepEqual(m.euclidMullin(10), [2n, 3n, 7n, 43n, 13n, 53n, 5n, 6221671n, 38709183810571n, 139n]);
  console.log('inquiry lab: batch 5 math passed');
}

// --- 역설 5a 수학 값 ---
{
  const m = model;
  const e = m.twoChildExact('any'); assert.equal(e.both / e.kept, 1 / 3, '두 아이 1/3');
  const o = m.twoChildExact('older'); assert.equal(o.both / o.kept, 1 / 2);
  const t = m.twoChildExact('tuesday'); assert.deepEqual([t.kept, t.both], [27, 13], '화요일 아들 13/27');
  const bs = m.boxSample(60000, seededRandom(5)); assert.ok(Math.abs(bs.both / bs.gold - 2 / 3) < 0.01, '베르트랑 상자 2/3');
  for (const [k, th] of Object.entries(m.CHORD_THEORY)) { const r = seededRandom(9); let L = 0; for (let i = 0; i < 40000; i++) if (m.randomChord(k, r).long) L++; assert.ok(Math.abs(L / 40000 - th) < 0.012, '현 ' + k); }
  assert.equal(m.stPeteExpect(2 ** 20), 21, '상트페테르부르크 한도 기댓값');
  assert.equal(m.stPeteExpect(Infinity), Infinity);
  const br = m.baseRate(1000, .01, .99, .99); assert.deepEqual([br.tp, br.fp], [10, 10]); assert.equal(br.ppv, .5, '기저율 50%');
  assert.ok(Math.abs(m.ppvAfter(.01, .99, .99) - .5) < 1e-12); assert.ok(Math.abs(m.ppvAfter(.01, .99, .99, 2) - .99) < 1e-12);
  const sb = m.sleepingBeauty(50000, 2, seededRandom(4)); assert.ok(Math.abs(sb.wH / (sb.wH + sb.wT) - 1 / 3) < 0.01, '잠자는 공주 1/3');
  let k = 0, s = 0; const r = seededRandom(8); for (let i = 0; i < 50000; i++) { const g = m.envelopeGame(r, 10); k += g.mine; s += g.other; } assert.ok(Math.abs(k - s) / 50000 < 0.15, '두 봉투 평균 같음');
  console.log('inquiry lab: paradox 5a math passed');
}

// --- 역설 5b 수학 값 ---
{
  const m = model;
  const cs = m.coinStreaks(200000, 5, seededRandom(1)); const r5 = cs.rows[4]; assert.ok(Math.abs(r5.next / r5.seen - .5) < .03, '도박사: 연속 뒤도 반반');
  assert.equal(m.penneyProb('HHH', 'THH'), 7 / 8, '페니 HHH 대 THH');
  assert.equal(m.penneyProb('HTH', 'HHT'), 2 / 3); assert.equal(m.penneyReply('HHT'), 'THH'); assert.equal(m.penneyProb('HHT', 'THH'), 3 / 4);
  for (const p of ['HHH', 'HHT', 'HTH', 'HTT', 'THH', 'THT', 'TTH', 'TTT']) assert.ok(m.penneyProb(p, m.penneyReply(p)) >= 2 / 3, '페니 대응 ' + p);
  const E = m.EFRON; for (const [a, b] of [['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'A']]) assert.equal(m.diceDuel(E[a], E[b]).win, 2 / 3, '에프론 ' + a + b);
  const avg = (k, eps) => { const r = seededRandom(2); let s = 0; for (let i = 0; i < 2000; i++) s += m.parrondoRun(k, 400, eps, r)[400]; return s / 2000; };
  assert.ok(avg('A', .005) < 0 && avg('B', .005) < 0 && avg('rand', .005) > 0, '파론도: 섞으면 이김');
  const fs = m.friendStats(m.makeNetwork(200, 6, 'popular', seededRandom(3))); assert.ok(fs.ff > fs.mean, '친구 역설');
  assert.equal(m.busTheory('regular', 10), 5); assert.equal(m.busTheory('random', 10), 10);
  const bs = m.busSim('random', 10, 50000, seededRandom(4)); assert.ok(Math.abs(bs.wait - 10) < .6 && Math.abs(bs.gap - 20) < 1.2, '버스: 무작위면 기다림 m, 겪는 간격 2m');
  const pr = m.planeRaid(5000, 3, .6, seededRandom(5)); assert.ok(pr.back[0] / pr.back.reduce((s, x) => s + x) < .15, '생존 편향: 엔진 구멍 적음');
  const bk = m.berksonData(3000, .15, seededRandom(6)); assert.ok(Math.abs(bk.rAll) < .06 && bk.rSel < -.4, '버크슨');
  const rg = m.regressionData(3000, .5, .1, seededRandom(7)); assert.ok(rg.hi2 < rg.hi1 - 5 && rg.lo2 > rg.lo1 + 5, '평균으로의 회귀');
  assert.ok(Math.abs(10 * m.harmonic(10) - 29.29) < .01, '쿠폰 10종 29.3');
  { const r = seededRandom(8); let s = 0; for (let i = 0; i < 5000; i++) s += m.couponRun(6, r).draws; assert.ok(Math.abs(s / 5000 - 14.7) < .4, '쿠폰 6종 14.7'); }
  console.log('inquiry lab: paradox 5b math passed');
}

// --- 역설 5c 수학 값 ---
{
  const m = model;
  const b2 = m.benfordData('pow2', 1000, seededRandom(1)).counts; assert.equal(b2[1], 301, '2의 거듭제곱 1000개 중 첫 자리 1은 301개');
  assert.ok(Math.abs(m.benfordP(1) - .30103) < 1e-5 && Math.abs(m.benfordP(9) - .04576) < 1e-5);
  const fb = m.benfordData('fib', 1000, seededRandom(1)).counts; assert.ok(Math.abs(fb[1] / 1000 - .301) < .01, '피보나치 벤포드');
  const un = m.benfordData('uniform', 9000, seededRandom(2)).counts; assert.ok(Math.abs(un[1] / 9000 - 1 / 9) < .015, '고른 수는 벤포드 아님');
  const ps = m.prisonerSample(60000, .5, seededRandom(3)); assert.ok(Math.abs(ps.aB / ps.saidB - 1 / 3) < .012 && Math.abs(ps.cB / ps.saidB - 2 / 3) < .012, '세 죄수 1/3, 2/3');
  assert.equal(m.prisonerTheory(1).a, .5); assert.equal(m.prisonerTheory(0).a, 0);
  assert.ok(Math.abs(m.elevatorTheory1(15, 2) - 13 / 14) < 1e-12);
  { const r = seededRandom(4); let d = 0; for (let i = 0; i < 30000; i++) if (m.elevatorTrial(15, 2, 1, r).down) d++; assert.ok(Math.abs(d / 30000 - 13 / 14) < .01, '엘리베이터 1대'); }
  { const r = seededRandom(5); let d = 0; for (let i = 0; i < 30000; i++) if (m.elevatorTrial(15, 2, 10, r).down) d++; assert.ok(d / 30000 < .7 && d / 30000 > .5, '엘리베이터 10대는 1/2에 가까워짐'); }
  assert.equal(m.condorcetWinner([{order: 'ABC', n: 40}, {order: 'BCA', n: 35}, {order: 'CAB', n: 25}], ['A', 'B', 'C']), null, '콩도르세 순환');
  assert.equal(m.condorcetWinner([{order: 'ABC', n: 70}, {order: 'BCA', n: 35}, {order: 'CAB', n: 25}], ['A', 'B', 'C']), 'A');
  { const r = seededRandom(6); let c = 0; for (let i = 0; i < 20000; i++) if (m.randomElectionCycle(101, r)) c++; assert.ok(Math.abs(c / 20000 - .085) < .012, '무작위 순환 약 8.5%'); }
  const V = [['ADECB', 18], ['BEDCA', 12], ['CBEDA', 10], ['DCEBA', 9], ['EBDCA', 4], ['ECDBA', 2]].map(([order, n]) => ({order, n})), w = m.votingWinners(V, ['A', 'B', 'C', 'D', 'E']);
  assert.deepEqual([w.plurality, w.runoff, w.irv, w.borda, w.condorcet], ['A', 'B', 'C', 'D', 'E'], '다섯 방법 다섯 당선자');
  assert.deepEqual(m.hamilton([6, 6, 2], 10).seats, [4, 4, 2]); assert.deepEqual(m.hamilton([6, 6, 2], 11).seats, [5, 5, 1], '앨라배마 역설');
  assert.deepEqual(m.apportionScan([5300, 3200, 1100, 400], 'hamilton', 10, 11).drops, [{H: 11, state: 3}]);
  assert.equal(m.apportionScan([5300, 3200, 1100, 400], 'webster', 2, 61).drops.length, 0, '웹스터는 역설 없음');
  assert.equal(m.braessEq(4000, false).avg, 65, '브라에스 지름길 없음 65분'); assert.equal(m.braessEq(4000, true, 0).avg, 80, '지름길 있음 80분');
  assert.ok(m.braessEq(1000, true, 0).avg < m.braessEq(1000, false).avg, '차가 적으면 지름길이 도움');
  const g = m.pdGame('tft', 'alld', 10, 0, seededRandom(7)); assert.deepEqual([g.sa, g.sb], [9, 14], '맞대응 대 늘 배신');
  const t = m.pdTournament(200, 0, seededRandom(8)); assert.ok(t.wins.tft === 0 && t.total.tft > t.total.alld, '맞대응은 못 이기지만 총점이 높음');
  const a = m.achillesStages(100, 10, 10, 30); assert.ok(Math.abs(a.catchT - 100 / 9) < 1e-12 && Math.abs(a.stages.at(-1).t - a.catchT) < 1e-9, '아킬레스 등비급수');
  console.log('inquiry lab: paradox 5c math passed');
}

// --- 역설 5d 수학 값 ---
{
  const m = model;
  const ar = m.arrowRows('accel', 2, 6).rows; assert.ok(Math.abs(ar.at(-1).avg - 20) < 1e-4 && ar[0].avg === 25, '화살: 평균 속도 → 순간 속도 20');
  for (const e of ['one', 'k', 'bus', 'buses']) { const R = m.hilbertRooms(e, 7, 300); assert.ok(R.slice(1).every(Boolean), '힐베르트 ' + e + ': 빈 방 없음'); }
  { const R = m.hilbertRooms('buses', 1, 300), seen = new Set(); for (const g of R.slice(1)) seen.add(g.kind + g.bus + '.' + (g.seat ?? g.from)); assert.equal(seen.size, 300, '힐베르트: 한 방에 한 명'); }
  assert.equal(m.galileoCount('squares', 1000000), 1000); assert.equal(m.galileoCount('cubes', 1000), 10); assert.equal(m.galileoCount('primes', 1000), 168);
  assert.equal(m.pointNineBeat('0.9999995').k, 7); assert.equal(m.pointNineBeat('0.5').k, 1); assert.equal(m.pointNineBeat('0.999').k, 4); assert.ok(m.pointNineBeat('1.0').ge1); assert.ok(!m.pointNineBeat('abc').ok);
  const gr = m.grandi(1000); assert.deepEqual(gr.S.slice(0, 4), [1, 0, 1, 0]); assert.ok(Math.abs(gr.C.at(-1) - .5) < 1e-9, '그란디 체사로 1/2');
  assert.ok(Math.abs(m.riemannGreedy(1.5, 20000).S.at(-1) - 1.5) < 1e-3 && Math.abs(m.riemannGreedy(-1, 20000).S.at(-1) + 1) < 1e-3, '리만 재배열');
  assert.ok(Math.abs(m.riemannPattern(1, 2, 5000).at(-1) - Math.log(2) / 2) < 1e-4 && Math.abs(m.altHarmonic(10000).at(-1) - Math.log(2)) < 1e-4);
  assert.deepEqual([m.booksFor(1), m.booksFor(2), m.booksFor(3)], [4, 31, 227], '책 쌓기 4·31·227권'); assert.ok(Math.abs(m.bookStack(4).over - 25 / 24) < 1e-12);
  const an = m.antRope(4, 4, 1); assert.ok(Math.abs(an.T - Math.expm1(4)) < 1e-9 && Math.abs(an.frac(an.T) - 1) < 1e-12, '고무줄 개미 e⁴−1초');
  const gb = m.gabriel(1e6); assert.ok(Math.abs(gb.V - Math.PI * (1 - 1e-6)) < 1e-12 && gb.A > gb.lowA && gb.A < gb.lowA + 1, '가브리엘 나팔');
  assert.equal(m.kochPoints(2).length, 49); assert.equal(m.kochStats(1).perim, 4); assert.ok(Math.abs(m.kochStats(40).area - 1.6) < 1e-9, '코흐 넓이 8/5');
  console.log('inquiry lab: paradox 5d math passed');
}

// --- 역설 5e 수학 값 ---
{
  const m = model;
  { const P = m.coastPoints('smooth', seededRandom(1)), d = m.divider(P, .01); assert.ok(Math.abs(d.L - Math.PI / 2) < .002, '매끈한 반원은 π/2'); }
  { const P = m.coastPoints('koch', seededRandom(1)); assert.ok(m.divider(P, 1 / 27).L > 1.8 && m.divider(P, 1 / 243).L > m.divider(P, 1 / 27).L * 1.6, '코흐 해안은 자를 줄이면 길어짐'); }
  { const c = m.cantorTable(12, 10, seededRandom(2)); assert.ok(c.rows.every(r => r.join() !== c.diag.join()) && c.differ.every(Boolean), '대각선 수는 목록에 없음'); }
  assert.equal(m.staircase(64).len, 2); assert.ok(m.staircase(64).gap < .012);
  for (const n of [4, 5, 6, 7]) assert.equal(Math.abs(m.curryPuzzle(n).diff), 1, '커리 퍼즐 한 칸 차이');
  assert.equal(m.curryPuzzle(5).rectB - m.curryPuzzle(5).pieces, 1);
  assert.equal(m.coinTurns(1, false), 2); assert.equal(m.coinTurns(3, true), 2); assert.equal(m.coinTurns(3, false), 4);
  assert.ok(Math.abs(m.wheelPathLen(1) - 8) < 1e-5 && Math.abs(m.wheelPathLen(0) - 2 * Math.PI) < 1e-9, '사이클로이드 길이 8');
  { const e = m.ropeLift(6371000, 1), b = m.ropeLift(.11, 1); assert.ok(Math.abs(e.even - 1 / (2 * Math.PI)) < 1e-12 && e.even === b.even, '틈은 크기와 무관'); assert.ok(Math.abs(e.peak - 121.5) < .5, '지구 한 점 당기면 약 121 m'); }
  assert.deepEqual(['liar', 'truth', 'card', 'barber', 'russell', 'friends'].map(k => m.selfRefCheck(k).filter(o => o.fixed).length), [0, 2, 0, 0, 0, 2], '자기 지시 문장 고정점');
  assert.ok(m.surpriseKnown(5, 5) && !m.surpriseKnown(4, 5)); assert.equal(m.surpriseSim(5, 'noLast', 2000, seededRandom(3)), 1);
  assert.ok(Math.abs(m.heapFuzzy(100, 100) - .5) < 1e-12 && m.heapFuzzy(1000, 100) > .95 && m.heapFuzzy(10, 100) < .05, '무더기 정도');
  console.log('inquiry lab: paradox 5e math passed');
}

// --- 자료실: 형식과 주제 id 1:1 ---
{
  const {conjMaterials, paraMaterials, checkMaterial} = await import('../inquiry-rooms/materials/index.mjs');
  for (const [mats, topics, name] of [[conjMaterials, conj, '난제'], [paraMaterials, para, '역설']]) {
    const ids = new Set(topics.map(t => t.id));
    for (const id of Object.keys(mats)) assert.ok(ids.has(id), name + ' 자료실에 없는 주제 id: ' + id);
    const bad = Object.entries(mats).flatMap(([id, m]) => checkMaterial(id, m));
    assert.deepEqual(bad, [], name + ' 자료 형식');
    assert.equal(Object.keys(mats).length, topics.length, name + ' 자료 수');
  }
  const both = conj.map(t => t.id).filter(id => para.some(p => p.id === id)); assert.deepEqual(both, [], '두 실험실 id 겹침');
  console.log('inquiry lab: materials ' + (Object.keys(conjMaterials).length + Object.keys(paraMaterials).length) + '/100 checked');
}
