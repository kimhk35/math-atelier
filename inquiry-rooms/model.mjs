export function orbit(start) {
  const values = [start];
  let n = start;
  while (n !== 1 && values.length <= 1000) {
    n = n % 2 === 0 ? n / 2 : 3 * n + 1;
    values.push(n);
  }
  return values;
}
export function isPrime(n) {
  if (n < 2) return false;
  for (let divisor = 2; divisor * divisor <= n; divisor++) {
    if (n % divisor === 0) return false;
  }
  return true;
}
export function partitions(n) {
  const pairs = [];
  for (let p = 2; p <= n / 2; p++) if (isPrime(p) && isPrime(n - p)) pairs.push([p, n - p]);
  return pairs;
}
export function twins(limit) {
  const pairs = [];
  for (let p = 2; p + 2 <= limit; p++) if (isPrime(p) && isPrime(p + 2)) pairs.push([p, p + 2]);
  return pairs;
}
export function playDoor(prize, pick, random = Math.random) {
  const doors = [0, 1, 2];
  const options = doors.filter(d => d !== prize && d !== pick);
  const open = options[Math.floor(random() * options.length)];
  return {open, other: doors.find(d => d !== open && d !== pick)};
}
export function sameBirthday(n) {
  let distinct = 1;
  for (let k = 1; k < n; k++) distinct *= (365 - k) / 365;
  return 1 - distinct;
}
export function birthdayTrial(n, random = Math.random) {
  const seen = new Set();
  for (let i = 0; i < n; i++) {
    const day = Math.floor(random() * 365);
    if (seen.has(day)) return true;
    seen.add(day);
  }
  return false;
}
export function groups(easyA) {
  const easyB = 200 - easyA;
  const score = (size, percent) => Math.round(size * percent / 100);
  return [
    [score(easyA, 90), easyA, score(easyB, 80), easyB],
    [score(200 - easyA, 60), 200 - easyA, score(200 - easyB, 50), 200 - easyB]
  ];
}

export function properDivisors(n) {
  if (n === 1) return [];
  const values = [1];
  for (let d = 2; d * d <= n; d++) {
    if (n % d !== 0) continue;
    values.push(d);
    if (d * d !== n) values.push(n / d);
  }
  return values.sort((a, b) => a - b);
}

export function intervalCounts(start, end, stride, measure) {
  const values = [];
  for (let n = start; n <= end; n += stride) values.push({n, value: measure(n)});
  return values;
}

export function matchesMyBirthday(n) {
  // One specified person's birthday is the reference for all other classmates.
  return -Math.expm1((n - 1) * Math.log1p(-1 / 365));
}

// 콜라츠 나무: 1에서 거꾸로 펼친다. 층 k의 수는 정확히 k단계 만에 1에 닿는다.
export function collatzTree(depth) {
  const levels = [[1]];
  for (let k = 0; k < depth; k++) {
    const next = [];
    for (const n of levels[k]) {
      next.push(2 * n);
      if (n % 6 === 4 && n > 4) next.push((n - 1) / 3);
    }
    levels.push(next.sort((a, b) => a - b));
  }
  return levels;
}

// 에라토스테네스의 체: 소수 p마다 그때 처음 지워지는 합성수.
export function sieveSteps(n) {
  const gone = new Uint8Array(n + 1), steps = [];
  for (let p = 2; p * p <= n; p++) {
    if (gone[p]) continue;
    const removed = [];
    for (let m = p * p; m <= n; m += p) if (!gone[m]) { gone[m] = 1; removed.push(m); }
    steps.push({p, removed: removed.sort((a, b) => a - b)});
  }
  return steps;
}

// 문 doors개 몬티 홀: 진행자가 상품도, 내 선택도 아닌 문을 doors-2개 연다.
export function playDoors(prize, pick, doors, random = Math.random) {
  const others = [];
  for (let d = 0; d < doors; d++) if (d !== pick) others.push(d);
  // 남겨 둘 문: 내가 상품을 골랐으면 나머지 중 무작위 하나, 아니면 상품 문.
  const keep = pick === prize ? others[Math.floor(random() * others.length)] : prize;
  return {open: others.filter(d => d !== keep), other: keep};
}

// 한 학급의 생일과 같은 날 쌍.
export function birthdayClass(n, random = Math.random) {
  const days = Array.from({length: n}, () => Math.floor(random() * 365));
  const pairs = [];
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (days[i] === days[j]) pairs.push([i, j]);
  return {days, pairs};
}

// ---- 소수 도구 ----
const sieveCache = new Map();
// 0..n 합성수 표시(1이면 합성수 또는 0·1)
export function compositeTable(n) {
  if (sieveCache.has(n)) return sieveCache.get(n);
  const c = new Uint8Array(n + 1); c[0] = 1; if (n >= 1) c[1] = 1;
  for (let p = 2; p * p <= n; p++) if (!c[p]) for (let m = p * p; m <= n; m += p) c[m] = 1;
  if (sieveCache.size > 8) sieveCache.clear();
  sieveCache.set(n, c);
  return c;
}
export function primesUpTo(n) { const c = compositeTable(n), out = []; for (let i = 2; i <= n; i++) if (!c[i]) out.push(i); return out; }
// a < p < b 인 소수
export function primesBetween(a, b) { const out = []; for (let i = a + 1; i < b; i++) if (isPrime(i)) out.push(i); return out; }

// 거듭제곱 나머지(BigInt)
export function modPow(b, e, m) { let r = 1n; b %= m; while (e > 0n) { if (e & 1n) r = r * b % m; b = b * b % m; e >>= 1n; } return r; }

// 메르센 수 2^p-1: 뤼카–레머 판정(p는 소수)
export function lucasLehmer(p) {
  if (p === 2) return true;
  const M = (1n << BigInt(p)) - 1n; let s = 4n;
  for (let i = 0; i < p - 2; i++) s = (s * s - 2n) % M;
  return s === 0n;
}
// 2^p-1의 작은 약수(2kp+1 꼴만 가능) — 없으면 null
export function smallFactorMersenne(p, limit = 200000) {
  const M = (1n << BigInt(p)) - 1n;
  if (p > 1 && !isPrime(p)) { for (let d = 2; d < p; d++) if (p % d === 0) return (1n << BigInt(d)) - 1n; }
  for (let k = 1; 2 * k * p + 1 <= limit * p; k++) { const q = BigInt(2 * k * p + 1); if (q * q > M) return null; if (M % q === 0n) return q; if (k > limit) break; }
  return null;
}
export const fermatNumber = n => (1n << (1n << BigInt(n))) + 1n;
// 페팽 판정: F_n이 소수이면 3^((F-1)/2) ≡ -1
export function pepin(n) { if (n === 0) return true; const F = fermatNumber(n); return modPow(3n, (F - 1n) / 2n, F) === F - 1n; }
// F_n의 작은 약수(k·2^(n+2)+1 꼴)
export function smallFactorFermat(n, limit = 200000) {
  const F = fermatNumber(n), step = 1n << BigInt(n + 2);
  for (let k = 1n; k <= BigInt(limit); k++) { const q = k * step + 1n; if (q * q > F) return null; if (F % q === 0n) return q; }
  return null;
}
export function landauList(N) { const out = []; for (let n = 1; n <= N; n++) if (isPrime(n * n + 1)) out.push(n); return out; }
export function sophieGermain(N) { return primesUpTo(N).filter(p => isPrime(2 * p + 1)); }
export function cunningham(p) { const chain = []; let q = p; while (isPrime(q) && chain.length < 20) { chain.push(q); q = 2 * q + 1; } return chain; }
// 이웃한 두 소수의 차이가 k인 쌍(둘 다 N 이하)
export function gapPairs(N, k) { const ps = primesUpTo(N), out = []; for (let i = 1; i < ps.length; i++) if (ps[i] - ps[i - 1] === k) out.push([ps[i - 1], ps[i]]); return out; }

// ---- 난제 2묶음 ----
export function andricaMax(N) { const ps = primesUpTo(N); let best = {p: 2, q: 3, d: 0}; for (let i = 1; i < ps.length; i++) { const d = Math.sqrt(ps[i]) - Math.sqrt(ps[i - 1]); if (d > best.d) best = {p: ps[i - 1], q: ps[i], d}; } return best; }
export function andricaDiffs(N) { const ps = primesUpTo(N), out = []; for (let i = 1; i < ps.length; i++) out.push([ps[i - 1], Math.sqrt(ps[i]) - Math.sqrt(ps[i - 1])]); return out; }
// 기록 간격: 그때까지 가장 큰 이웃 소수 간격 (p는 앞 소수)
export function recordGaps(N) { const ps = primesUpTo(N), out = []; let best = 0; for (let i = 1; i < ps.length; i++) { const g = ps[i] - ps[i - 1]; if (g > best) { best = g; out.push({p: ps[i - 1], gap: g}); } } return out; }
// 길브레스: 0행은 소수, 다음 행은 이웃 차의 절댓값
export function gilbreathRows(count, rows) { const out = [primesUpTo(Math.max(10, Math.ceil(count * (Math.log(count + 2) + Math.log(Math.log(count + 2)) + 2)))).slice(0, count)]; for (let r = 1; r <= rows; r++) { const prev = out[r - 1], next = []; for (let i = 1; i < prev.length; i++) next.push(Math.abs(prev[i] - prev[i - 1])); out.push(next); } return out; }
const isPal = s => s === [...s].reverse().join('');
// 뒤집어 더하기: steps(회문까지 걸린 횟수, 못 닿으면 null), values(BigInt 문자열)
export function reverseAdd(n, limit) { let x = BigInt(n); const values = [x.toString()]; for (let k = 1; k <= limit; k++) { x = x + BigInt([...x.toString()].reverse().join('')); values.push(x.toString()); if (isPal(x.toString())) return {steps: k, values}; } return {steps: null, values}; }
// n!+1이 제곱수인 n
// 위에서 출발하는 뉴턴 방법: 값이 더 줄지 않으면 그것이 ⌊√v⌋
export function isqrt(v) { if (v < 2n) return v; let x = 1n << BigInt(Math.ceil(v.toString(2).length / 2)); for (;;) { const y = (x + v / x) >> 1n; if (y >= x) return x; x = y; } }
export function brocard(N) { const out = []; let f = 1n; for (let n = 1; n <= N; n++) { f *= BigInt(n); const v = f + 1n, mod = Number(v % 64n); if (![0, 1, 4, 9, 16, 17, 25, 33, 36, 41, 49, 57].includes(mod)) continue; const r = isqrt(v); if (r * r === v) out.push(n); } return out; }
// 4/n = 1/x + 1/y + 1/z (x ≤ y ≤ z) 해를 최대 max개
export function erdosStraus(n, max = 5, budget = 3e6) {
  const out = []; let work = 0;
  for (let x = Math.ceil(n / 4); x <= Math.floor(3 * n / 4) && out.length < max; x++) {
    const a = 4 * x - n, b = n * x; if (a <= 0) continue;
    for (let y = Math.max(x, Math.ceil(b / a)); y <= Math.floor(2 * b / a) && out.length < max; y++) {
      if (++work > budget) return out;
      const den = a * y - b; if (den <= 0) continue;
      if ((b * y) % den === 0) { const z = (b * y) / den; if (z >= y) out.push([x, y, z]); }
    }
  }
  return out;
}
// 1..N 진약수 합 표
export function divisorSums(N) { const s = new Uint32Array(N + 1); for (let d = 1; d <= N / 2; d++) for (let m = 2 * d; m <= N; m += d) s[m] += d; return s; }
export function amicablePairs(N) { const s = divisorSums(N), out = []; for (let a = 2; a <= N; a++) { const b = s[a]; if (b > a && b <= N && s[b] === a) out.push([a, b]); } return out; }
export function sigmaProper(n) { if (n < 2) return 0; let sum = 1; for (let d = 2; d * d <= n; d++) if (n % d === 0) { sum += d; if (d * d !== n) sum += n / d; } return sum; }
// 약수합 수열: end = 'zero' | 'cycle' | 'big'(100억을 넘어 멈춤) | 'limit'
export const ALIQUOT_CAP = 1e10;
export function aliquot(n, limit) { const values = [n], seen = new Set([n]); let x = n; for (let k = 0; k < limit; k++) { if (x === 0) return {values, end: 'zero'}; if (x > ALIQUOT_CAP) return {values, end: 'big'}; x = sigmaProper(x); values.push(x); if (x === 0) return {values, end: 'zero'}; if (seen.has(x)) return {values, end: 'cycle'}; seen.add(x); } return {values, end: 'limit'}; }
// 기묘수: 과잉수이지만 진약수 몇 개를 골라 더해 n을 만들 수 없는 수. 만들 수 있는 합을 BigInt 비트로 기억한다.
export function isSemiperfect(n) { let can = 1n; const bit = 1n << BigInt(n); for (let d = 1; d < n; d++) if (n % d === 0) { can |= can << BigInt(d); if (can & bit) return true; } return false; }
// n을 만드는 진약수 고르기(없으면 null). 한 수만 다룰 때 쓴다.
export function semiperfectSubset(n) {
  const ds = properDivisors(n), from = new Int32Array(n + 1).fill(-1); from[0] = 0;
  for (let i = 0; i < ds.length; i++) for (let t = n; t >= ds[i]; t--) if (from[t] < 0 && from[t - ds[i]] >= 0) from[t] = i + 1; // t를 내려가며 채우므로 같은 약수를 두 번 쓰지 않는다
  if (from[n] < 0) return null;
  const pick = []; for (let t = n; t > 0; t -= ds[from[t] - 1]) pick.push(ds[from[t] - 1]);
  return pick.sort((a, b) => a - b);
}
export function weirdUpTo(N) { const s = divisorSums(N), out = []; for (let n = 2; n <= N; n++) if (s[n] > n && !isSemiperfect(n)) out.push(n); return out; }
// 1/p 순환마디 길이 = 10의 위수(p는 2, 5가 아닌 소수)
export function decimalPeriod(p) { if (p % 2 === 0 || p % 5 === 0) return 0; let r = 10 % p, k = 1; while (r !== 1 % p) { r = (r * 10) % p; k++; if (k > p) return 0; } return k; }
export function fullReptend(N) { return primesUpTo(N).filter(p => p > 5 && decimalPeriod(p) === p - 1); }
// 1/p 를 긴 나눗셈으로 count자리까지(소수점 아래 숫자 배열)
export function decimalDigits(p, count) { const out = []; let r = 1; for (let i = 0; i < count; i++) { r *= 10; out.push(Math.floor(r / p)); r %= p; } return out; }

// ---- 난제 3묶음 ----
// 울람 나선: k번째 칸(0부터)의 좌표. 가운데 0에서 오른쪽 1, 위 1, 왼쪽 2, 아래 2, 오른쪽 3 … 으로 돈다.
export function ulamCoords(count) {
  const out = [[0, 0]]; let x = 0, y = 0, len = 1, dir = 0; const D = [[1, 0], [0, -1], [-1, 0], [0, 1]];
  while (out.length < count) { for (let rep = 0; rep < 2 && out.length < count; rep++) { for (let s = 0; s < len && out.length < count; s++) { x += D[dir][0]; y += D[dir][1]; out.push([x, y]); } dir = (dir + 1) % 4; } len++; }
  return out;
}
// 로그 적분 li(x) (라마누잔 급수), x > 1
export function logIntegral(x) { const L = Math.log(x); let sum = 0, term = 1; for (let k = 1; k < 200; k++) { term *= L / k; const add = term / k; sum += add; if (add < 1e-14 * Math.abs(sum)) break; } return 0.5772156649015329 + Math.log(L) + sum; }
// π(x)를 samples개 지점에서
export function primeCountCurve(X, samples = 120) { const c = compositeTable(X), out = []; let count = 0, next = 1; const step = X / samples; for (let n = 2; n <= X; n++) { if (!c[n]) count++; if (n >= next * step || n === X) { out.push([n, count]); next++; } } return out; }
// 4k+1, 4k+3 소수 경주: 각 수까지의 누적 개수(Int32Array 두 개)
export function primeRace(N) { const c = compositeTable(N), a = new Int32Array(N + 1), b = new Int32Array(N + 1); for (let n = 1; n <= N; n++) { a[n] = a[n - 1]; b[n] = b[n - 1]; if (n > 2 && !c[n]) (n % 4 === 1 ? a : b)[n]++; } return {one: a, three: b}; }
// π의 소수점 아래 n자리(마친 공식, BigInt). 한 번 계산한 것은 기억한다.
let piCache = '';
export function piDigits(n) {
  if (piCache.length >= n) return piCache.slice(0, n);
  const guard = 12, scale = 10n ** BigInt(n + guard);
  const atanInv = x => { const X = BigInt(x), X2 = X * X; let term = scale / X, sum = term, k = 1n, sign = -1n; while (term !== 0n) { term /= X2; const t = term / (2n * k + 1n); if (t === 0n) break; sum += sign * t; sign = -sign; k++; } return sum; };
  const pi = 16n * atanInv(5) - 4n * atanInv(239);
  piCache = pi.toString().slice(1, n + 1);
  return piCache;
}
const isSq = v => { const r = Math.round(Math.sqrt(v)); return r * r === v; };
// 오일러 벽돌: 모서리 a<b<c ≤ M, 세 면 대각선이 모두 정수. space: 공간 대각선도 정수인지
export function eulerBricks(M) {
  const partners = Array.from({length: M + 1}, () => []);
  for (let a = 1; a <= M; a++) for (let b = a + 1; b <= M; b++) if (isSq(a * a + b * b)) partners[a].push(b);
  const out = [];
  for (let a = 1; a <= M; a++) { const ps = partners[a]; for (let i = 0; i < ps.length; i++) for (let j = i + 1; j < ps.length; j++) { const b = ps[i], c = ps[j]; if (isSq(b * b + c * c)) out.push({a, b, c, space: isSq(a * a + b * b + c * c), d: Math.sqrt(a * a + b * b + c * c)}); } }
  return out;
}
export function squarefreePart(n) { let s = 1; for (let p = 2; p * p <= n; p++) { let e = 0; while (n % p === 0) { n /= p; e++; } if (e % 2) s *= p; } return s * n; }
// 투넬 판정(제곱 인수 없는 n): congruent=false면 합동수가 아님이 증명됨, true면 BSD 추측이 참일 때 합동수
export function tunnell(n) {
  const cnt = (a, b, c, m) => { let k = 0; const R = Math.floor(Math.sqrt(m)); for (let x = -R; x <= R; x++) { const r1 = m - a * x * x; if (r1 < 0) continue; for (let z = -R; z <= R; z++) { const r2 = r1 - c * z * z; if (r2 < 0) continue; if (r2 % b) continue; const y2 = r2 / b; const y = Math.round(Math.sqrt(y2)); if (y * y === y2) k += y ? 2 : 1; } } return k; };
  const odd = n % 2 === 1;
  const A = odd ? cnt(2, 1, 32, n) : cnt(8, 2, 64, n), B = odd ? cnt(2, 1, 8, n) : cnt(8, 2, 16, n);
  return {A, B, congruent: 2 * A === B};
}
const gcd = (a, b) => { while (b) [a, b] = [b, a % b]; return Math.abs(a); };
// 넓이가 n인 유리수 직각삼각형을 (m,k) 매개로 찾기: 변을 [분자, 분모] 셋으로. 없으면 null
export function congruentTriangle(n, limit = 80) {
  const s = squarefreePart(n), t = Math.sqrt(n / s); let best = null;
  for (let m = 2; m <= limit; m++) for (let k = 1; k < m; k++) {
    if ((m - k) % 2 === 0 || gcd(m, k) !== 1) continue;
    const a = m * m - k * k, b = 2 * m * k, c = m * m + k * k, area = a * b / 2;
    if (squarefreePart(area) !== s) continue;
    const q = Math.round(Math.sqrt(area / s));
    if (!best || c / q < best.size) { const frac = v => { const num = v * t, g = gcd(num, q); return [num / g, q / g]; }; best = {sides: [frac(Math.min(a, b)), frac(Math.max(a, b)), frac(c)], size: c / q}; }
  }
  return best && best.sides;
}
// 빌 추측: a^x + b^y = c^z (지수 3 이상, a ≤ b ≤ A). g = 세 밑의 최대공약수
export function bealSearch(A, E) {
  const powers = new Map(), max = 2 * A ** E;
  for (let c = 2; c ** 3 <= max; c++) for (let z = 3, v = c ** 3; v <= max; z++, v *= c) if (!powers.has(v)) powers.set(v, [c, z]);
  const terms = []; for (let a = 1; a <= A; a++) for (let x = 3; x <= E; x++) terms.push([a, x, a ** x]);
  const out = [];
  for (let i = 0; i < terms.length; i++) for (let j = i; j < terms.length; j++) { const [a, x, u] = terms[i], [b, y, w] = terms[j]; const hit = powers.get(u + w); if (hit && a > 0) out.push({a, x, b, y, c: hit[0], z: hit[1], g: gcd(gcd(a, b), hit[0])}); }
  return out;
}
// 단위 거리 그래프
export function unitGraph(name) {
  if (name === 'triangle') return {pts: [[0, 0], [1, 0], [0.5, Math.sqrt(3) / 2]], edges: [[0, 1], [1, 2], [0, 2]]};
  const s3 = Math.sqrt(3), phi = 2 * Math.asin(1 / (2 * s3));
  const rot = ([x, y], t) => [x * Math.cos(t) - y * Math.sin(t), x * Math.sin(t) + y * Math.cos(t)];
  const base = [[s3 / 2, 0.5], [s3 / 2, -0.5], [s3, 0]];
  const pts = [[0, 0], ...base, ...base.map(p => rot(p, phi))];
  const edges = [[0, 1], [0, 2], [1, 2], [1, 3], [2, 3], [0, 4], [0, 5], [4, 5], [4, 6], [5, 6], [3, 6]];
  return {pts, edges};
}
// k색으로 이웃끼리 다르게 칠하기(되돌아가기 탐색). 안 되면 null
export function colorGraph(n, edges, k) {
  const adj = Array.from({length: n}, () => []); for (const [a, b] of edges) { adj[a].push(b); adj[b].push(a); }
  const col = new Array(n).fill(-1);
  const go = v => { if (v === n) return true; for (let c = 0; c < k; c++) { if (adj[v].some(u => col[u] === c)) continue; col[v] = c; if (go(v + 1)) return true; } col[v] = -1; return false; };
  return go(0) ? col : null;
}
// 완전그래프 K_n 변 번호와 한 색 삼각형
export function completeEdges(n) { const e = []; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) e.push([i, j]); return e; }
export function monoTriangles(n, color) {
  const out = []; const E = completeEdges(n), idx = new Map(E.map(([a, b], i) => [a * 32 + b, i]));
  for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) for (let c = b + 1; c < n; c++) { const x = color[idx.get(a * 32 + b)], y = color[idx.get(b * 32 + c)], z = color[idx.get(a * 32 + c)]; if (x === y && y === z) out.push([a, b, c, x]); }
  return out;
}
// 한 색 삼각형이 없는 두 색 칠하기의 수(n ≤ 6만)
export function triangleFreeColorings(n) {
  const E = completeEdges(n), m = E.length, idx = new Map(E.map(([a, b], i) => [a * 32 + b, i])), tri = [];
  for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) for (let c = b + 1; c < n; c++) tri.push([idx.get(a * 32 + b), idx.get(b * 32 + c), idx.get(a * 32 + c)]);
  let good = 0;
  for (let mask = 0; mask < 1 << m; mask++) { let ok = true; for (const [x, y, z] of tri) { const s = ((mask >> x) & 1) + ((mask >> y) & 1) + ((mask >> z) & 1); if (s === 0 || s === 3) { ok = false; break; } } if (ok) good++; }
  return good;
}
// 닫힌 곡선(점 목록, 마지막→처음 이어짐) 위에 네 꼭짓점이 놓이는 가장 큰 정사각형 찾기(대각선 두 점을 곡선 점에서 고름)
function segDist(px, py, [ax, ay], [bx, by]) { const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy; let t = L ? ((px - ax) * dx + (py - ay) * dy) / L : 0; t = Math.max(0, Math.min(1, t)); return Math.hypot(px - ax - t * dx, py - ay - t * dy); }
export function distToCurve(pts, x, y) { let best = Infinity; for (let i = 0; i < pts.length; i++) { const d = segDist(x, y, pts[i], pts[(i + 1) % pts.length]); if (d < best) best = d; } return best; }
export function inscribedSquare(pts, tol) {
  let best = null; const n = pts.length;
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
    const [ax, ay] = pts[i], [bx, by] = pts[j], mx = (ax + bx) / 2, my = (ay + by) / 2, hx = (bx - ax) / 2, hy = (by - ay) / 2;
    const diag = Math.hypot(hx, hy) * 2; if (best && diag <= best.diag) continue;
    const c = [mx - hy, my + hx], d = [mx + hy, my - hx];
    const err = Math.max(distToCurve(pts, c[0], c[1]), distToCurve(pts, d[0], d[1]));
    if (err <= tol) best = {sq: [pts[i], c, pts[j], d], diag, err};
  }
  return best;
}

// ---- 난제 4묶음 ----
const turn = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
// 점들 가운데 꼭짓점이 가장 많은 볼록 다각형(점 번호, 반시계 순서). 가장 아래 점을 기준으로 각도순 동적 계획법.
export function largestConvex(pts) {
  let best = pts.slice(0, 2).map((_, i) => i);
  for (let a = 0; a < pts.length; a++) {
    const A = pts[a];
    const q = pts.map((_, i) => i).filter(i => i !== a && (pts[i][1] > A[1] || (pts[i][1] === A[1] && pts[i][0] > A[0])));
    q.sort((i, j) => Math.atan2(pts[i][1] - A[1], pts[i][0] - A[0]) - Math.atan2(pts[j][1] - A[1], pts[j][0] - A[0]));
    const m = q.length, P = q.map(i => pts[i]);
    const dp = Array.from({length: m}, () => new Int16Array(m)), prev = Array.from({length: m}, () => new Int16Array(m).fill(-1));
    for (let i = 0; i < m; i++) for (let j = 0; j < i; j++) {
      if (turn(A, P[j], P[i]) <= 0) continue;
      dp[i][j] = 3;
      for (let k = 0; k < j; k++) if (dp[j][k] && dp[j][k] + 1 > dp[i][j] && turn(P[k], P[j], P[i]) > 0) { dp[i][j] = dp[j][k] + 1; prev[i][j] = k; }
      if (dp[i][j] > best.length && turn(P[j], P[i], A) > 0) {
        const chain = [q[i], q[j]]; let x = i, y = j;
        while (prev[x][y] >= 0) { const k = prev[x][y]; chain.push(q[k]); x = y; y = k; }
        best = [a, ...chain.reverse()];
      }
    }
  }
  return best;
}
// 세 점이 한 직선 위에 있는지(정수 좌표)
export function hasCollinear(pts) { for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) for (let k = j + 1; k < pts.length; k++) if (turn(pts[i], pts[j], pts[k]) === 0) return true; return false; }
// 두 점 사이 거리(제곱)별 쌍의 수
export function distanceCounts(pts) {
  const m = new Map();
  for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) { const d2 = Math.round(((pts[i][0] - pts[j][0]) ** 2 + (pts[i][1] - pts[j][1]) ** 2) * 1e6) / 1e6; m.set(d2, (m.get(d2) || 0) + 1); }
  return m;
}
// k×k 격자점의 서로 다른 거리 개수
export function gridDistinct(k) { const s = new Set(); for (let a = 0; a < k; a++) for (let b = 0; b <= a; b++) if (a || b) s.add(a * a + b * b); return s.size; }
// 골롬 자: 눈금 사이 거리 목록과 겹친 거리
export function golombDiffs(marks) {
  const diffs = [], seen = new Map();
  for (let i = 0; i < marks.length; i++) for (let j = i + 1; j < marks.length; j++) { const d = marks[j] - marks[i]; diffs.push([d, i, j]); seen.set(d, (seen.get(d) || 0) + 1); }
  return {diffs: diffs.sort((a, b) => a[0] - b[0]), dup: [...seen].filter(([, c]) => c > 1).map(([d]) => d).sort((a, b) => a - b)};
}
// 눈금 n개짜리 가장 짧은 골롬 자(되돌아가기 탐색, n ≤ 9)
export function golombOptimal(n) {
  if (n <= 1) return [0];
  for (let L = n * (n - 1) / 2; ; L++) {
    const marks = [0], used = new Uint8Array(L + 1);
    const go = () => {
      const k = marks.length;
      if (k === n - 1) { const ds = marks.map(m => L - m); if (ds.some(d => used[d]) || new Set(ds).size < ds.length) return false; if (n > 2 && marks[1] > L - marks[k - 1]) return false; marks.push(L); return true; }
      const left = n - 1 - k;
      for (let p = marks[k - 1] + 1; p + left * (left + 1) / 2 <= L; p++) {
        const ds = marks.map(m => p - m); if (ds.some(d => used[d])) continue;
        ds.forEach(d => used[d] = 1); marks.push(p);
        if (go()) return true;
        marks.pop(); ds.forEach(d => used[d] = 0);
      }
      return false;
    };
    if (go()) return marks;
  }
}
// 가장 짧은 덧셈 사슬(1에서 시작해 앞의 두 수(같아도 됨)를 더해 n까지). 깊이를 늘려 가며 찾기.
export function additionChain(n) {
  if (n === 1) return [1];
  const chain = [1];
  const dfs = max => {
    const top = chain[chain.length - 1], used = chain.length - 1;
    if (top === n) return true;
    if (used === max || top * 2 ** (max - used) < n) return false;
    const tried = new Set();
    for (let i = chain.length - 1; i >= 0; i--) for (let j = i; j >= 0; j--) {
      const s = chain[i] + chain[j]; if (s <= top) break; if (s > n || tried.has(s)) continue; tried.add(s);
      chain.push(s); if (dfs(max)) return true; chain.pop();
    }
    return false;
  };
  for (let L = chainLength(n) ?? Math.ceil(Math.log2(n)); ; L++) if (dfs(L)) return chain.slice();
}
// 1~2048의 가장 짧은 덧셈 사슬 길이(미리 계산한 표, 36진법 한 글자씩. OEIS A003313과 같음)
const CHAIN_LEN = '012233434454555455656665666676756676777677777786777787878887888677878897888888978888889898989997888898989998999899999998999999a78898999899a9aaa8999999a999a9aaa8999999a9a9a9aaa9aaa9aaa9aaaaaab89999a9a9aaa9aaa9aaaaaaa9aaaaaab9aaaaaaaaaababab9aaaaaabaaababba899a9aab9aababab9aababbbaabbbbbb9aaaaaabaaababbbabababbbabbbbbbb9aaaaaababababbbabbbabbbabbbbbbbabbbbbbbabbbbbbbabbbbbbbbbbcbbbc9aaaabababbbabbbabbbbbbcabbbbbbbabbbbbbbbbbcbbbcabbbbbbcbbbcbccbabbbbbbbbbbbbcbcbcbcbcccbcccbcccabbbbbbcbbbcbccbbcbcbcccbcccccbc9aababbcabbcbcccabbcbcccbcccbcccabbcbcccbbccccccbbbcccccccccccccabbbbbbcbbbcbcccbcbcbcccbccccccdbcccbcccbcccccccbccccccccccdccccabbbbbbcbcbcbcccbcccbcccbccccccdbcccccccbcccccccbccccccdcccccdcdbccccccccccccccdbccccccdcccccdccbccccccdcccccccdcdcdcddccdcdccddabbbbcbcbcccbcccbccccdcdbccccdcdbccccccdcccdccdcbccccdcdcccdcdcdbccccccccccccccdcccdcdddcdcdcdddbccccccdcccdcddccdcdcdddcddcddcdbccccccccccdcdcdcdcdcdcdcdddcdddcdddcdddcdddddddcdddddddcdddddddbccccccdcccdcddccdcdcdddcdddddcdcdddcdddcdddddddcdddddddddddcdddabbcbccdbccdcdddbccdcdddcdddddddbccdcdddcdddddddccddddddcddddddebccdcdddccddddddcccddddeddddddddcdcdcddddddddddddddddddddddddedebccccccdcccdcdddcdcdcdddcddddddecdddcdddcddedddecddddddddddeddedcdddddddcdddddddcddddddddddedddecddddddddddedddddddeddeedddddedebccccccdcdcdcdddcdddcdddcdddddddcddddddecddddddecddddddddddeddeecdddddddddddddddcddddddedddddedecddddddedddddeeedddededddededdeecddddddddddddddedededededededeeecddddddedddedeeddededededdeddedecddddddedddedddededededddededeeedeeedeeedeeeeededeeedeeededeeeeebccccdcdcdddcdddcddddedecddddedecddddededeeedeeecddddededdeedeeecddddddedddeddeddddedeeedddeeedecddddededdeedeeedddedeeedeeddeeecddddddddddedddedddddededededeeedededeeedeeeeeeedeeedeeedeeeeeeecddddddedddedeeddededeeedeedeededeeedeeedeeeeeeedeeeeedeeeeedeeecddddddddddedededededeeedeeedeeedeeedeeedeeedeeedeeeeeeedeeeeeeedeeeeeeedeeeeeeedeeeeeeeeeeeeeeedeeeeeeeeeeeeeefdeeeeeeeeeeeeeeecddddddedddedeeddededeeedeeeeededeeedeeedeeeeeeedeeeeeeeeeefdeeedeeeeeeedeeeeeeedeeeeeeeeeeeeeeedeeeeeeeeeeeeeeeeeeeeeeedeeeeeefb';
export const chainLength = n => n >= 1 && n <= CHAIN_LEN.length ? parseInt(CHAIN_LEN[n - 1], 36) : null;
// 거듭제곱(2배 하기 + 1 더하기) 방법의 단계 수
export const binaryChainLength = n => Math.floor(Math.log2(n)) + n.toString(2).split('').filter(c => c === '1').length - 1;
// 밀러–라빈 판정(작은 소수 밑 여러 개). 아주 큰 수에서도 틀릴 확률이 매우 작다.
const SMALL = [2n, 3n, 5n, 7n, 11n, 13n, 17n, 19n, 23n, 29n, 31n, 37n];
export function isProbablePrime(n, rounds = 12) {
  if (n < 2n) return false;
  for (const p of SMALL) if (n % p === 0n) return n === p;
  let d = n - 1n, s = 0; while (!(d & 1n)) { d >>= 1n; s++; }
  for (const a of SMALL.slice(0, rounds)) {
    let x = modPow(a, d, n); if (x === 1n || x === n - 1n) continue;
    let ok = false; for (let r = 1; r < s; r++) { x = x * x % n; if (x === n - 1n) { ok = true; break; } }
    if (!ok) return false;
  }
  return true;
}
export const repunit = (n, b = 10) => (BigInt(b) ** BigInt(n) - 1n) / BigInt(b - 1);
// 렙유닛 R_n의 작은 소인수(없으면 null). R_p의 소인수 q는 q ≡ 1 (mod 2p) 꼴이라 그 꼴만 나눠 본다(p는 3보다 큰 소수).
export function repunitSmallFactor(n, b = 10, limit = 20000) {
  const R = repunit(n, b);
  for (let q = 2; q <= limit; q++) if (isPrime(q) && R % BigInt(q) === 0n && BigInt(q) !== R) return q;
  return null;
}
// 해머슬리 소파(반지름 r의 반원을 파낸 모양) 넓이와 테두리 점
export const sofaArea = r => Math.PI / 2 + 2 * r - Math.PI * r * r / 2;
export function sofaOutline(r, steps = 24) {
  const out = [[-r - 1, 0]], arc = (cx, cy, R, a0, a1) => { for (let i = 0; i <= steps; i++) { const t = a0 + (a1 - a0) * i / steps; out.push([cx + R * Math.cos(t), cy + R * Math.sin(t)]); } };
  if (r > 0) arc(0, 0, r, Math.PI, 0); else out.push([0, 0]);
  arc(r, 0, 1, 0, Math.PI / 2); arc(-r, 0, 1, Math.PI / 2, Math.PI);
  return out;
}
// xⁿ + yⁿ에 가장 가까운 zⁿ (x ≤ y ≤ N). 차이 d = xⁿ + yⁿ − zⁿ
export function fermatNear(n, N) {
  const E = BigInt(n), out = [], pw = [];
  const P = z => pw[z] ?? (pw[z] = BigInt(z) ** E);
  for (let x = 1; x <= N; x++) for (let y = x; y <= N; y++) {
    const s = P(x) + P(y), z0 = Math.round(Number(s) ** (1 / n));
    let best = null;
    for (let z = Math.max(y + 1, z0 - 1); z <= z0 + 1; z++) { const d = s - P(z); if (!best || (d < 0n ? -d : d) < (best.d < 0n ? -best.d : best.d)) best = {x, y, z, d}; }
    if (best) out.push(best);
  }
  return out;
}
// 무작위 지도: W×H 칸을 가장 가까운 씨앗 점으로 나눈다(보로노이 지도). 바퀴 지도는 가운데 원 + 둘레 k칸.
export function makeMap(kind, count, W, H, random) {
  const cell = new Int16Array(W * H);
  let n = count;
  if (kind === 'random') {
    const seeds = Array.from({length: count}, () => [random() * W, random() * H]);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let b = 0, bd = Infinity; seeds.forEach(([sx, sy], i) => { const d = (sx - x - 0.5) ** 2 + (sy - y - 0.5) ** 2; if (d < bd) { bd = d; b = i; } }); cell[y * W + x] = b; }
  } else {
    const k = kind === 'wheel5' ? 5 : 6; n = k + 1;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const dx = x + 0.5 - W / 2, dy = y + 0.5 - H / 2; cell[y * W + x] = dx * dx + dy * dy < (H * 0.28) ** 2 ? 0 : 1 + Math.floor(((Math.atan2(dy, dx) + Math.PI) / (2 * Math.PI)) * k) % k; }
  }
  const set = new Set();
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const a = cell[y * W + x]; for (const [nx, ny] of [[x + 1, y], [x, y + 1]]) if (nx < W && ny < H) { const b = cell[ny * W + nx]; if (a !== b) set.add(Math.min(a, b) * 1000 + Math.max(a, b)); } }
  const used = [...new Set(cell)].sort((a, b) => a - b), ren = new Map(used.map((v, i) => [v, i]));
  return {W, H, n: used.length, cell: cell.map(v => ren.get(v)), edges: [...set].map(k => [ren.get(Math.floor(k / 1000)), ren.get(k % 1000)])};
}
// 이웃이 많은 칸부터 칠하는 색칠(되돌아가기). 안 되면 null
export function colorMap(n, edges, k) {
  const adj = Array.from({length: n}, () => []); for (const [a, b] of edges) { adj[a].push(b); adj[b].push(a); }
  const order = [], seen = new Uint8Array(n);
  while (order.length < n) { let v = -1, best = -1; for (let i = 0; i < n; i++) if (!seen[i]) { const s = adj[i].filter(u => seen[u]).length * 100 + adj[i].length; if (s > best) { best = s; v = i; } } seen[v] = 1; order.push(v); }
  const col = new Array(n).fill(-1);
  const go = t => { if (t === n) return true; const v = order[t]; for (let c = 0; c < k; c++) { if (adj[v].some(u => col[u] === c)) continue; col[v] = c; if (go(t + 1)) return true; } col[v] = -1; return false; };
  return go(0) ? col : null;
}
// 지름 1인 원을 W×H 상자에 넣는 방법: 바둑판(정사각형) 쌓기, 벌집(육각형) 쌓기
export function squarePack(W, H) { const out = []; for (let y = 0.5; y <= H - 0.5 + 1e-9; y++) for (let x = 0.5; x <= W - 0.5 + 1e-9; x++) out.push([x, y]); return out; }
export function hexPack(W, H) { const out = [], h = Math.sqrt(3) / 2; for (let i = 0, y = 0.5; y <= H - 0.5 + 1e-9; i++, y += h) for (let x = 0.5 + (i % 2) * 0.5; x <= W - 0.5 + 1e-9; x++) out.push([x, y]); return out; }
// 무작위로 던져 겹치지 않으면 놓기
export function randomPack(W, H, tries, random) { const out = []; for (let t = 0; t < tries; t++) { const p = [0.5 + random() * (W - 1), 0.5 + random() * (H - 1)]; if (out.every(q => (q[0] - p[0]) ** 2 + (q[1] - p[1]) ** 2 >= 1)) out.push(p); } return out; }
// N 이하의 거듭제곱 수(aᵇ, a ≥ 2, b ≥ 2) 작은 것부터
export function perfectPowers(N) { const s = new Set(); for (let a = 2; a * a <= N; a++) for (let v = a * a; v <= N; v *= a) s.add(v); return [...s].sort((x, y) => x - y); }
// 거듭제곱 꼴로 나타내기(가장 큰 지수)
export function powerForm(v) { for (let b = Math.floor(Math.log2(v)); b >= 2; b--) { const a = Math.round(v ** (1 / b)); for (const c of [a - 1, a, a + 1]) if (c >= 2 && c ** b === v) return [c, b]; } return [v, 1]; }

// ---- 난제 5묶음 ----
// 오일러 길: 모든 다리를 한 번씩 건너는 길(여러 겹 다리 허용). 없으면 path = null
export function eulerPath(nv, edges) {
  const deg = new Array(nv).fill(0); for (const [a, b] of edges) { deg[a]++; deg[b]++; }
  const odd = deg.map((d, i) => d % 2 ? i : -1).filter(i => i >= 0);
  const used = deg.map(d => d > 0);
  const seen = new Set(), start0 = used.indexOf(true);
  if (start0 >= 0) { const stack = [start0]; seen.add(start0); while (stack.length) { const v = stack.pop(); for (const [a, b] of edges) { const u = a === v ? b : b === v ? a : -1; if (u >= 0 && !seen.has(u)) { seen.add(u); stack.push(u); } } } }
  const connected = used.every((u, i) => !u || seen.has(i));
  if (!edges.length || !connected || (odd.length !== 0 && odd.length !== 2)) return {deg, odd, connected, path: null, order: null};
  const left = edges.map(() => true), start = odd.length ? odd[0] : start0;
  const stack = [[start, -1]], path = [], order = [];
  while (stack.length) {
    const [v] = stack.at(-1);
    const i = edges.findIndex(([a, b], k) => left[k] && (a === v || b === v));
    if (i < 0) { const [w, e] = stack.pop(); path.push(w); if (e >= 0) order.push(e); }
    else { left[i] = false; const [a, b] = edges[i]; stack.push([a === v ? b : a, i]); }
  }
  return {deg, odd, connected, path: path.reverse(), order: order.reverse()};
}
// 자와 컴퍼스로 그릴 수 있는 정n각형(가우스–방첼): n = 2^k × 서로 다른 페르마 소수들의 곱
export function constructibleNgon(n) { while (n % 2 === 0) n /= 2; for (const p of [3, 5, 17, 257, 65537]) if (n % p === 0) { n /= p; if (n % p === 0) return false; } return n === 1; }
// c ≤ N인 피타고라스 세 수 (a < b < c)
export function pythTriples(N) { const out = []; for (let a = 1; a < N; a++) for (let b = a + 1; b < N; b++) { const c2 = a * a + b * b, c = Math.round(Math.sqrt(c2)); if (c > N) break; if (c * c === c2) out.push([a, b, c]); } return out; }
// 1~N을 두 색으로 칠해 한 색 세 수를 없애기(무작위 지역 탐색). colors[v]는 0/1
export function pythColoring(N, random, maxFlips = 200000) {
  const T = pythTriples(N), col = new Int8Array(N + 1), by = Array.from({length: N + 1}, () => []);
  T.forEach((t, i) => t.forEach(v => by[v].push(i)));
  for (let v = 1; v <= N; v++) col[v] = random() < 0.5 ? 1 : 0;
  const mono = i => { const [a, b, c] = T[i]; return col[a] === col[b] && col[b] === col[c]; };
  const bad = new Set(); T.forEach((_, i) => { if (mono(i)) bad.add(i); });
  let flips = 0;
  while (bad.size && flips < maxFlips) {
    const list = [...bad], t = T[list[Math.floor(random() * list.length)]];
    let pick = t[0], best = Infinity;
    for (const v of t) { col[v] ^= 1; const s = by[v].filter(mono).length; col[v] ^= 1; if (s < best || (s === best && random() < 0.5)) { best = s; pick = v; } }
    if (random() < 0.15) pick = t[Math.floor(random() * 3)];
    col[pick] ^= 1; flips++;
    for (const i of by[pick]) { if (mono(i)) bad.add(i); else bad.delete(i); }
  }
  return {triples: T, colors: col, bad: [...bad].map(i => T[i]), flips};
}
// a₁ᵖ + … + a_(k)ᵖ = eᵖ 찾기(k = 3 또는 4, 항은 작은 것부터)
export function powerSums(p, k, N) {
  const P = Array.from({length: N + 1}, (_, i) => i ** p), pairs = new Map(), out = [];
  for (let a = 1; a <= N; a++) for (let b = a; b <= N; b++) { const s = P[a] + P[b]; if (s > P[N]) break; if (!pairs.has(s)) pairs.set(s, []); pairs.get(s).push([a, b]); }
  for (let e = 2; e <= N; e++) {
    if (k === 3) { for (let c = 1; c < e; c++) for (const [a, b] of pairs.get(P[e] - P[c]) || []) if (b <= c) out.push([a, b, c, e]); }
    else for (let c = 1; c < e; c++) for (let d = c; d < e; d++) { const r = P[e] - P[c] - P[d]; if (r < 2) break; for (const [a, b] of pairs.get(r) || []) if (b <= c) out.push([a, b, c, d, e]); }
  }
  return out;
}
// 리우빌 λ(n)과 뫼비우스 μ(n) (1..N), 선형 체
export function liouvilleMobius(N) {
  const lam = new Int8Array(N + 1), mu = new Int8Array(N + 1), comp = new Uint8Array(N + 1), primes = [];
  lam[1] = 1; mu[1] = 1;
  for (let i = 2; i <= N; i++) {
    if (!comp[i]) { primes.push(i); lam[i] = -1; mu[i] = -1; }
    for (const p of primes) { const m = i * p; if (m > N) break; comp[m] = 1; lam[m] = -lam[i]; if (i % p === 0) { mu[m] = 0; break; } mu[m] = -mu[i]; }
  }
  return {lam, mu};
}
// 외판원: 경로 길이, 모든 경우를 따지는 정확한 방법(헬드–카프, 12곳 이하), 가까운 곳부터, 2-opt 고치기
const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
export const tourLength = (pts, order) => order.reduce((s, v, i) => s + dist(pts[v], pts[order[(i + 1) % order.length]]), 0);
export function heldKarp(pts) {
  const n = pts.length; if (n <= 3) return pts.map((_, i) => i);
  const FULL = 1 << (n - 1), dp = new Float64Array(FULL * n).fill(Infinity), par = new Int8Array(FULL * n).fill(-1);
  for (let j = 1; j < n; j++) dp[(1 << (j - 1)) * n + j] = dist(pts[0], pts[j]);
  for (let S = 1; S < FULL; S++) for (let j = 1; j < n; j++) {
    const bj = 1 << (j - 1); if (!(S & bj)) continue; const cur = dp[S * n + j]; if (cur === Infinity) continue;
    for (let k = 1; k < n; k++) { const bk = 1 << (k - 1); if (S & bk) continue; const T = S | bk, v = cur + dist(pts[j], pts[k]); if (v < dp[T * n + k]) { dp[T * n + k] = v; par[T * n + k] = j; } }
  }
  let best = Infinity, last = 1; for (let j = 1; j < n; j++) { const v = dp[(FULL - 1) * n + j] + dist(pts[j], pts[0]); if (v < best) { best = v; last = j; } }
  const order = []; let S = FULL - 1, j = last; while (j > 0) { order.push(j); const pj = par[S * n + j]; S &= ~(1 << (j - 1)); j = pj; }
  return [0, ...order.reverse()];
}
export function nearestTour(pts) { const left = new Set(pts.map((_, i) => i)), order = [0]; left.delete(0); while (left.size) { const v = order.at(-1); let best = -1, bd = Infinity; for (const u of left) { const d = dist(pts[v], pts[u]); if (d < bd) { bd = d; best = u; } } order.push(best); left.delete(best); } return order; }
export function twoOpt(pts, order) {
  const o = order.slice(), n = o.length; let better = true, rounds = 0;
  while (better && rounds++ < 50) { better = false; for (let i = 0; i < n - 1; i++) for (let j = i + 2; j < n; j++) { if (i === 0 && j === n - 1) continue; const a = pts[o[i]], b = pts[o[i + 1]], c = pts[o[j]], d = pts[o[(j + 1) % n]]; if (dist(a, c) + dist(b, d) < dist(a, b) + dist(c, d) - 1e-9) { o.splice(i + 1, j - i, ...o.slice(i + 1, j + 1).reverse()); better = true; } } }
  return o;
}
// 콜라츠의 사촌 규칙: 짝수는 2로 나누고, 홀수는 a·n + b
export const COUSIN_CAP = 1e14;
export function cousinOrbit(a, b, n, limit = 1000) {
  const values = [n], seen = new Map([[n, 0]]); let x = n;
  for (let k = 0; k < limit; k++) {
    if (x === 1 && a === 3 && b === 1) return {values, end: 'one'};
    x = x % 2 === 0 ? x / 2 : a * x + b;
    if (x > COUSIN_CAP) { values.push(x); return {values, end: 'big'}; }
    if (seen.has(x)) { values.push(x); const cyc = values.slice(seen.get(x), -1); return {values, end: 'cycle', cycle: cyc, low: Math.min(...cyc)}; }
    seen.set(x, values.length); values.push(x);
  }
  return {values, end: 'limit'};
}
// 가장 작은 소인수(작은 수로 나눠 보고, 못 찾으면 밀러–라빈으로 소수인지 확인). 모르면 null
export function smallestFactor(N, trial = 200000) {
  if (N < 4n) return N;
  for (let q = 2; q <= trial; q += q === 2 ? 1 : 2) { const Q = BigInt(q); if (Q * Q > N) return N; if (N % Q === 0n) return Q; }
  return isProbablePrime(N) ? N : null;
}
export function primorial(k) { let p = 1n; for (const q of primesUpTo(Math.max(2, Math.ceil(k * (Math.log(k + 2) + Math.log(Math.log(k + 2)) + 3)))).slice(0, k)) p *= BigInt(q); return p; }
// 유클리드–멀린 수열: 지금까지 곱 + 1의 가장 작은 소인수
export function euclidMullin(count, trial = 200000) { const out = []; let prod = 1n; while (out.length < count) { const f = smallestFactor(prod + 1n, trial); if (f == null) break; out.push(f); prod *= f; } return out; }

// ---- 역설 5a ----
// 두 아이 문제. 아이 = {boy, day(0=월 … 6=일)}. kind: any(적어도 한 명 아들) · older(첫째가 아들) · tuesday(화요일생 아들이 적어도 한 명)
export const TWO_CHILD_THEORY = {any: 1 / 3, older: 1 / 2, tuesday: 13 / 27};
export const twoChildFamily = random => [0, 1].map(() => ({boy: random() < .5, day: Math.floor(random() * 7)}));
export function twoChildCond(kind, f) { return kind === 'older' ? f[0].boy : kind === 'tuesday' ? f.some(c => c.boy && c.day === 1) : f.some(c => c.boy); }
export function twoChildSample(kind, n, random) {
  const fams = []; let kept = 0, both = 0;
  for (let i = 0; i < n; i++) { const f = twoChildFamily(random); if (i < 80) fams.push(f); if (twoChildCond(kind, f)) { kept++; if (f[0].boy && f[1].boy) both++; } }
  return {fams, kept, both};
}
// 같은 확률의 모든 경우를 세어 정확한 값: 조건 맞는 경우 수, 그중 둘 다 아들
export function twoChildExact(kind) {
  const kids = []; for (const boy of [true, false]) for (let day = 0; day < 7; day++) kids.push({boy, day});
  let kept = 0, both = 0; for (const a of kids) for (const b of kids) if (twoChildCond(kind, [a, b])) { kept++; if (a.boy && b.boy) both++; }
  return {kept, both, total: kids.length ** 2};
}
// 베르트랑의 상자: 금금·은은·금은 상자 중 하나, 그 안의 동전 하나를 꺼낸다
export const BOXES = [['금', '금'], ['은', '은'], ['금', '은']];
export function boxDraw(random) { const box = Math.floor(random() * 3), c = Math.floor(random() * 2); return {box, drawn: BOXES[box][c], other: BOXES[box][1 - c]}; }
export function boxSample(n, random) {
  let gold = 0, both = 0; const byBox = [0, 0, 0], first = [];
  for (let i = 0; i < n; i++) { const d = boxDraw(random); if (i < 40) first.push(d); if (d.drawn === '금') { gold++; byBox[d.box]++; if (d.other === '금') both++; } }
  return {gold, both, byBox, first};
}
// 베르트랑의 현: 반지름 1인 원의 무작위 현. ends(양 끝점) · radius(반지름 위 한 점) · mid(원 안 한 점이 가운데)
export const CHORD_THEORY = {ends: 1 / 3, radius: 1 / 2, mid: 1 / 4};
export function randomChord(method, random) {
  let p, q, m;
  if (method === 'ends') { const a = 2 * Math.PI * random(), b = 2 * Math.PI * random(); p = [Math.cos(a), Math.sin(a)]; q = [Math.cos(b), Math.sin(b)]; m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; }
  else {
    if (method === 'radius') { const t = 2 * Math.PI * random(), d = random(); m = [d * Math.cos(t), d * Math.sin(t)]; }
    else { do m = [2 * random() - 1, 2 * random() - 1]; while (m[0] ** 2 + m[1] ** 2 >= 1); }
    const d = Math.hypot(...m) || 1e-9, h = Math.sqrt(Math.max(0, 1 - d * d)), u = [-m[1] / d, m[0] / d];
    p = [m[0] + h * u[0], m[1] + h * u[1]]; q = [m[0] - h * u[0], m[1] - h * u[1]];
  }
  const len = Math.hypot(p[0] - q[0], p[1] - q[1]);
  return {p, q, m, len, long: len > Math.sqrt(3)};
}
// 상트페테르부르크: 앞면이 처음 나온 차례가 k면 2^k원. cap = 상금 한도(은행이 가진 돈)
export function stPeteGame(random, cap = Infinity) { let k = 1; while (random() < .5 && k < 60) k++; return Math.min(2 ** k, cap); }
export function stPeteExpect(cap) { if (!Number.isFinite(cap)) return Infinity; let s = 0, k = 1; while (2 ** k <= cap) { s += 1; k++; } return s + cap * 2 ** -(k - 1); }
// 두 봉투: x(1~maxX 만원)와 2x 중 하나를 받는다
export function envelopeGame(random, maxX) { const x = 1 + Math.floor(random() * maxX), mineBig = random() < .5; return {x, mine: mineBig ? 2 * x : x, other: mineBig ? x : 2 * x}; }
// 잠자는 공주: 앞면이면 1번, 뒷면이면 wakes번 깨어난다
export function sleepingBeauty(n, wakes, random) {
  const flips = []; let heads = 0;
  for (let i = 0; i < n; i++) { const h = random() < .5; if (i < 40) flips.push(h); if (h) heads++; }
  return {flips, heads, wH: heads, wT: (n - heads) * wakes, n};
}
// 기저율: 인원 pop, 유병률·민감도·특이도(0~1) → 자연 빈도 네 칸과 양성 중 실제 환자 비율
export function baseRate(pop, prev, sens, spec) {
  const sick = Math.round(pop * prev), tp = Math.round(sick * sens), fp = Math.round((pop - sick) * (1 - spec));
  return {sick, tp, fn: sick - tp, fp, tn: pop - sick - fp, ppv: tp + fp ? tp / (tp + fp) : 0, exact: prev * sens / (prev * sens + (1 - prev) * (1 - spec) || 1)};
}
export const ppvAfter = (prev, sens, spec, times = 1) => { let o = prev / (1 - prev); for (let i = 0; i < times; i++) o *= sens / (1 - spec); return o / (1 + o); };

// ---- 역설 5b ----
// 도박사의 오류: 동전 n번(1=앞면). rows[L-1] = 직전 L번이 모두 앞면이었던 자리 수와 그다음도 앞면인 수
export function coinStreaks(n, k, random) {
  const f = new Uint8Array(n); for (let i = 0; i < n; i++) f[i] = random() < .5 ? 1 : 0;
  const rows = [];
  for (let L = 1; L <= k; L++) { let seen = 0, next = 0, run = 0; for (let i = 0; i < n - 1; i++) { run = f[i] ? run + 1 : 0; if (run >= L) { seen++; if (f[i + 1]) next++; } } rows.push({L, seen, next}); }
  let longest = 0, run = 0; for (let i = 0; i < n; i++) { run = f[i] ? run + 1 : 0; if (run > longest) longest = run; }
  return {flips: f, rows, longest};
}
export function afterStreak(k, random) { let run = 0; for (;;) { const h = random() < .5; if (run >= k) return h; run = h ? run + 1 : 0; } }
// 페니 게임: 세 번 무늬 A, B('H'/'T'). B가 이길 확률(콘웨이 공식), 가장 좋은 대응
const overlap = (X, Y) => { let s = 0; for (let k = 1; k <= X.length; k++) if (X.slice(X.length - k) === Y.slice(0, k)) s += 2 ** (k - 1); return s; };
export function penneyProb(A, B) { if (A === B) return null; const a = overlap(A, A) - overlap(A, B), b = overlap(B, B) - overlap(B, A); return a / (a + b); }
export const penneyReply = A => (A[1] === 'H' ? 'T' : 'H') + A.slice(0, 2);
export function penneyGame(A, B, random) { let s = ''; while (s.length < 2000) { s += random() < .5 ? 'H' : 'T'; if (s.endsWith(A)) return {winner: 'A', seq: s}; if (s.endsWith(B)) return {winner: 'B', seq: s}; } return {winner: '-', seq: s}; }
// 에프론 주사위: A→B→C→D→A 각각 2/3로 이긴다
export const EFRON = {A: [4, 4, 4, 4, 0, 0], B: [3, 3, 3, 3, 3, 3], C: [6, 6, 2, 2, 2, 2], D: [5, 5, 5, 1, 1, 1]};
export function diceDuel(x, y) { let w = 0, t = 0; for (const a of x) for (const b of y) { if (a > b) w++; else if (a === b) t++; } return {win: w / 36, tie: t / 36, lose: (36 - w - t) / 36}; }
// 파론도: A는 1/2 − ε, B는 돈이 3의 배수면 1/10 − ε, 아니면 3/4 − ε로 1원 따기
export function parrondoRun(kind, rounds, eps, random) {
  let c = 0; const path = [0];
  for (let t = 0; t < rounds; t++) {
    const g = kind === 'A' ? 'A' : kind === 'B' ? 'B' : kind === 'rand' ? (random() < .5 ? 'A' : 'B') : ((t >> 1) % 2 ? 'B' : 'A');
    const p = g === 'A' ? .5 - eps : (((c % 3) + 3) % 3 === 0 ? .1 - eps : .75 - eps);
    c += random() < p ? 1 : -1; path.push(c);
  }
  return path;
}
// 친구 역설: n명 연결망(random 고르게, popular 인기 쏠림)
export function makeNetwork(n, avg, kind, random) {
  const keys = new Set(), adj = Array.from({length: n}, () => []);
  const add = (a, b) => { if (a === b) return false; const key = a < b ? a + ',' + b : b + ',' + a; if (keys.has(key)) return false; keys.add(key); adj[a].push(b); adj[b].push(a); return true; };
  if (kind === 'random') { const m = Math.round(n * avg / 2); let guard = 0; while (keys.size < m && guard++ < m * 50) add(Math.floor(random() * n), Math.floor(random() * n)); }
  else {
    const k = Math.max(1, Math.round(avg / 2)), pool = [];
    for (let i = 0; i <= k; i++) for (let j = 0; j < i; j++) if (add(i, j)) pool.push(i, j);
    for (let v = k + 1; v < n; v++) { let c = 0, g = 0; while (c < k && g++ < 200) { const u = pool[Math.floor(random() * pool.length)]; if (add(v, u)) { pool.push(v, u); c++; } } }
  }
  return adj;
}
export function friendStats(adj) {
  const d = adj.map(a => a.length); let sum = 0, sum2 = 0, less = 0, has = 0;
  for (const x of d) { sum += x; sum2 += x * x; }
  d.forEach((x, i) => { if (!x) return; has++; if (adj[i].reduce((s, j) => s + d[j], 0) / x > x) less++; });
  return {d, mean: sum / adj.length, ff: sum ? sum2 / sum : 0, less, has};
}
// 버스 기다림: 간격 종류 regular(정확히) · random(무작위) · bunch(몰려옴), 평균 간격 m분
export function busGap(kind, m, random) { return kind === 'regular' ? m : kind === 'random' ? -m * Math.log(1 - random()) : (random() < .5 ? 2 : 2 * m - 2); }
export function busTheory(kind, m) { return kind === 'regular' ? m / 2 : kind === 'random' ? m : (4 + (2 * m - 2) ** 2) / (4 * m); }
export function busSim(kind, m, n, random) {
  const H = 3000 * m, buses = [0]; while (buses.at(-1) < H + 50 * m) buses.push(buses.at(-1) + busGap(kind, m, random));
  let wait = 0, gap = 0;
  for (let i = 0; i < n; i++) { const t = random() * H; let lo = 0, hi = buses.length - 1; while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (buses[mid] <= t) lo = mid; else hi = mid; } wait += buses[hi] - t; gap += buses[hi] - buses[lo]; }
  return {buses: buses.filter(b => b <= 120), wait: wait / n, gap: gap / n};
}
export function busWait(kind, m, random) { const t = 10 * m + random() * 20 * m; let b = 0; while (b <= t) b += busGap(kind, m, random); return b - t; }
// 생존 편향: 비행기마다 구멍 0~2·hits개, 구역별로 맞으면 떨어질 확률
export const ZONES = ['엔진', '조종석', '동체', '날개'];
export function planeRaid(n, hits, engineKill, random) {
  const kill = [engineKill, .4, .05, .05], all = [0, 0, 0, 0], back = [0, 0, 0, 0], sample = []; let returned = 0;
  for (let i = 0; i < n; i++) {
    const k = Math.floor(random() * (2 * hits + 1)), holes = []; let down = false;
    for (let j = 0; j < k; j++) { const z = Math.floor(random() * 4); holes.push({z, u: random(), v: random()}); all[z]++; if (random() < kill[z]) down = true; }
    if (!down) { returned++; holes.forEach(h => back[h.z]++); if (sample.length < 60) sample.push(...holes); }
  }
  return {all, back, returned, sample};
}
// 정규분포 난수와 상관계수
export const gauss = random => Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(2 * Math.PI * random());
export function correlation(xs, ys) {
  const n = xs.length; if (n < 2) return 0; let mx = 0, my = 0; for (let i = 0; i < n; i++) { mx += xs[i]; my += ys[i]; } mx /= n; my /= n;
  let sxy = 0, sx = 0, sy = 0; for (let i = 0; i < n; i++) { const a = xs[i] - mx, b = ys[i] - my; sxy += a * b; sx += a * a; sy += b * b; }
  return sx && sy ? sxy / Math.sqrt(sx * sy) : 0;
}
// 버크슨: 서로 상관없는 두 점수, 합이 위쪽 keep 비율인 사람만 뽑기
export function berksonData(n, keep, random) {
  const pts = Array.from({length: n}, () => [50 + 10 * gauss(random), 50 + 10 * gauss(random)]);
  const sums = pts.map(p => p[0] + p[1]).sort((a, b) => b - a), cut = sums[Math.max(0, Math.ceil(n * keep) - 1)];
  const sel = pts.map(p => p[0] + p[1] >= cut), S = pts.filter((_, i) => sel[i]);
  return {pts, sel, cut, rAll: correlation(pts.map(p => p[0]), pts.map(p => p[1])), rSel: correlation(S.map(p => p[0]), S.map(p => p[1]))};
}
// 평균으로의 회귀: 점수 = 실력(비중 rel) + 운. 1차 위쪽·아래쪽 top 비율 무리의 2차 평균
export function regressionData(n, rel, top, random) {
  const pts = Array.from({length: n}, () => { const a = gauss(random); return [70 + 10 * (Math.sqrt(rel) * a + Math.sqrt(1 - rel) * gauss(random)), 70 + 10 * (Math.sqrt(rel) * a + Math.sqrt(1 - rel) * gauss(random))]; });
  const order = pts.map((_, i) => i).sort((i, j) => pts[j][0] - pts[i][0]), k = Math.max(1, Math.round(n * top));
  const hi = new Set(order.slice(0, k)), lo = new Set(order.slice(-k));
  const mean = (set, c) => [...set].reduce((s, i) => s + pts[i][c], 0) / set.size;
  return {pts, hi, lo, hi1: mean(hi, 0), hi2: mean(hi, 1), lo1: mean(lo, 0), lo2: mean(lo, 1)};
}
// 쿠폰 모으기: n종을 다 모을 때까지 뽑은 횟수, steps[i] = i+1종째가 처음 나온 뽑기 번호
export function couponRun(n, random) { const got = new Uint8Array(n); let have = 0, draws = 0; const steps = []; while (have < n) { draws++; const c = Math.floor(random() * n); if (!got[c]) { got[c] = 1; have++; steps.push(draws); } } return {draws, steps}; }
export const harmonic = n => { let s = 0; for (let k = 1; k <= n; k++) s += 1 / k; return s; };

// ---- 역설 5c ----
// 벤포드: 첫 자리 수(1~9) 세기. kind: pow2(2의 거듭제곱) · fib(피보나치) · mult(무작위 수 여러 개 곱) · growth(인구 늘리기) · uniform(1~999 고르게)
export const benfordP = d => Math.log10(1 + 1 / d);
const lead = x => { if (!(x > 0)) return 0; const e = Math.floor(Math.log10(x)); let d = Math.floor(x / 10 ** e + 1e-9); if (d > 9) d = 9; if (d < 1) d = 1; return d; };
export function benfordData(kind, n, random) {
  const counts = new Array(10).fill(0), sample = [];
  const push = (x, show) => { counts[lead(x)]++; if (sample.length < 24) sample.push(show); };
  if (kind === 'pow2') { const L = Math.log10(2); for (let k = 1; k <= n; k++) { const f = (k * L) % 1; push(10 ** f, k <= 60 ? String(2 ** k) : '2^' + k); } }
  else if (kind === 'fib') { let a = 1, b = 1, e = 0; for (let k = 1; k <= n; k++) { push(a, e ? a.toPrecision(4) + '×10^' + e : String(a)); [a, b] = [b, a + b]; if (b > 1e15) { a /= 10; b /= 10; e++; } } }
  else if (kind === 'mult') { for (let i = 0; i < n; i++) { let x = 1; for (let j = 0; j < 4; j++) x *= 1 + 99 * random(); push(x, String(Math.round(x))); } }
  else if (kind === 'growth') { for (let i = 0; i < n; i++) { let x = 1000 + 9000 * random(); const years = Math.floor(random() * 60); for (let y = 0; y < years; y++) x *= 1 + .1 * random(); push(x, String(Math.round(x))); } }
  else for (let i = 0; i < n; i++) { const x = 1 + Math.floor(random() * 999); push(x, String(x)); }
  return {counts, sample, n};
}
// 세 죄수: 0=A, 1=B, 2=C 중 한 명 사면. 간수는 A에게 B·C 중 처형될 한 명을 말한다. A가 사면이면 q 확률로 B라고 말한다.
export function prisonerTrial(q, random) { const pardon = Math.floor(random() * 3); const said = pardon === 0 ? (random() < q ? 1 : 2) : pardon === 1 ? 2 : 1; return {pardon, said}; }
export function prisonerSample(n, q, random) {
  let saidB = 0, aB = 0, cB = 0; const first = [];
  for (let i = 0; i < n; i++) { const t = prisonerTrial(q, random); if (i < 40) first.push(t); if (t.said === 1) { saidB++; if (t.pardon === 0) aB++; if (t.pardon === 2) cB++; } }
  return {saidB, aB, cB, first};
}
export const prisonerTheory = q => ({a: q / (1 + q), c: 1 / (1 + q)});
// 엘리베이터(가모프·스턴): 1~N층을 쉬지 않고 오르내리는 엘리베이터 k대, 나는 f층. 먼저 오는 엘리베이터가 내려가는 중인가
export function elevatorState(N, s) { const C = 2 * (N - 1), t = ((s % C) + C) % C; return t < N - 1 ? {pos: 1 + t, up: true} : {pos: N - (t - (N - 1)), up: false}; }
export function elevatorTrial(N, f, k, random) {
  const C = 2 * (N - 1), u = f - 1, d = 2 * N - 1 - f; let best = Infinity, down = false; const phases = [];
  for (let i = 0; i < k; i++) { const s = random() * C; phases.push(s); const tu = ((u - s) % C + C) % C, td = ((d - s) % C + C) % C; if (tu < best) { best = tu; down = false; } if (td < best) { best = td; down = true; } }
  return {down, wait: best, phases};
}
export const elevatorTheory1 = (N, f) => (N - f) / (N - 1);
// 투표 묶음 [{order:'ABC', n}] → 맞대결 표 win[x][y] = x를 y보다 앞에 둔 표 수
export function pairwise(ballots, cands) {
  const win = {}; for (const x of cands) { win[x] = {}; for (const y of cands) win[x][y] = 0; }
  for (const b of ballots) for (let i = 0; i < b.order.length; i++) for (let j = i + 1; j < b.order.length; j++) win[b.order[i]][b.order[j]] += b.n;
  return win;
}
export function condorcetWinner(ballots, cands) { const w = pairwise(ballots, cands); return cands.find(x => cands.every(y => y === x || w[x][y] > w[y][x])) || null; }
export const ORDERS3 = ['ABC', 'ACB', 'BAC', 'BCA', 'CAB', 'CBA'];
// 유권자 v명이 무작위 순위로 투표할 때 맞대결 순환(콩도르세 승자 없음)이 생기나
export function randomElectionCycle(v, random) { const c = [0, 0, 0, 0, 0, 0]; for (let i = 0; i < v; i++) c[Math.floor(random() * 6)]++; return !condorcetWinner(ORDERS3.map((order, i) => ({order, n: c[i]})), ['A', 'B', 'C']); }
// 여러 투표 방식의 당선자
export function plurality(ballots, cands) { const s = Object.fromEntries(cands.map(c => [c, 0])); for (const b of ballots) s[b.order[0]] += b.n; return s; }
const top = s => Object.entries(s).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1))[0][0];
export function borda(ballots, cands) { const s = Object.fromEntries(cands.map(c => [c, 0])), m = cands.length; for (const b of ballots) [...b.order].forEach((c, i) => { s[c] += b.n * (m - 1 - i); }); return s; }
export function runoff(ballots, cands) {
  const p = plurality(ballots, cands), [x, y] = Object.entries(p).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)).map(e => e[0]), w = pairwise(ballots, cands);
  return {pair: [x, y], votes: [w[x][y], w[y][x]], winner: w[x][y] >= w[y][x] ? x : y};
}
export function instantRunoff(ballots, cands) {
  let left = [...cands]; const rounds = [];
  while (left.length > 1) {
    const s = Object.fromEntries(left.map(c => [c, 0])), tot = ballots.reduce((a, b) => a + b.n, 0);
    for (const b of ballots) { const c = [...b.order].find(x => left.includes(x)); s[c] += b.n; }
    rounds.push({...s});
    const best = top(s); if (s[best] * 2 > tot) return {winner: best, rounds};
    const out = Object.entries(s).sort((a, b) => a[1] - b[1] || (a[0] < b[0] ? 1 : -1))[0][0]; left = left.filter(c => c !== out);
  }
  return {winner: left[0], rounds};
}
export function votingWinners(ballots, cands) {
  const p = plurality(ballots, cands), b = borda(ballots, cands);
  return {plurality: top(p), runoff: runoff(ballots, cands).winner, irv: instantRunoff(ballots, cands).winner, borda: top(b), condorcet: condorcetWinner(ballots, cands), scores: {p, b}};
}
// 의석 배분: 해밀턴(최대 나머지) · 웹스터(나눗수, 반올림)
export function hamilton(pops, H) {
  const tot = pops.reduce((a, b) => a + b, 0), q = pops.map(p => p * H / tot), seats = q.map(Math.floor);
  let rest = H - seats.reduce((a, b) => a + b, 0); const order = q.map((x, i) => [x - Math.floor(x), i]).sort((a, b) => b[0] - a[0] || a[1] - b[1]);
  for (let j = 0; j < rest; j++) seats[order[j][1]]++;
  return {seats, quota: q};
}
export function webster(pops, H) {
  const seats = pops.map(() => 0);
  for (let h = 0; h < H; h++) { let bi = 0, bv = -1; pops.forEach((p, i) => { const v = p / (2 * seats[i] + 1); if (v > bv) { bv = v; bi = i; } }); seats[bi]++; }
  const tot = pops.reduce((a, b) => a + b, 0); return {seats, quota: pops.map(p => p * H / tot)};
}
export function apportionScan(pops, method, h0, h1) {
  const f = method === 'webster' ? webster : hamilton, rows = [];
  for (let H = h0; H <= h1; H++) rows.push(f(pops, H).seats);
  const drops = []; for (let i = 1; i < rows.length; i++) rows[i].forEach((s, j) => { if (s < rows[i - 1][j]) drops.push({H: h0 + i, state: j}); });
  return {rows, drops};
}
// 브라에스: 출발→가 (차 x대면 x/100분) → 도착 45분, 출발→나 45분 → 도착 x/100분. 지름길 가→나 c분(open일 때)
export function braessTimes(f, c) { const a = (f[0] + f[2]) / 100, b = (f[1] + f[2]) / 100; return [a + 45, 45 + b, a + c + b]; }
export function braessEq(N, open, c = 0) {
  const unit = Math.max(1, Math.round(N / 400)), f = open ? [0, 0, N] : [Math.ceil(N / 2), Math.floor(N / 2), 0];
  const R = open ? 3 : 2;
  for (let it = 0; it < 20000; it++) {
    const t = braessTimes(f, c); let worst = -1, best = -1;
    for (let i = 0; i < R; i++) { if (f[i] > 0 && (worst < 0 || t[i] > t[worst])) worst = i; if (best < 0 || t[i] < t[best]) best = i; }
    if (worst === best) break;
    const mv = Math.min(unit, f[worst]); const g = f.slice(); g[worst] -= mv; g[best] += mv; const t2 = braessTimes(g, c);
    if (t2[best] >= t[worst] - 1e-9) break; f.splice(0, 3, ...g);
  }
  const t = braessTimes(f, c), avg = f.reduce((s, x, i) => s + x * t[i], 0) / N;
  return {flow: f, times: t, avg};
}
// 반복 죄수의 딜레마: 수 'C'(협력) · 'D'(배신). 점수 T5 R3 P1 S0
export const PD_PAY = {CC: [3, 3], CD: [0, 5], DC: [5, 0], DD: [1, 1]};
export const PD_STRATS = {
  tft: {name: '맞대응', play: (me, op) => op.length ? op.at(-1) : 'C'},
  allc: {name: '늘 협력', play: () => 'C'},
  alld: {name: '늘 배신', play: () => 'D'},
  grudger: {name: '한 번 당하면 끝까지 배신', play: (me, op) => op.includes('D') ? 'D' : 'C'},
  gtft: {name: '너그러운 맞대응', play: (me, op, r) => op.length && op.at(-1) === 'D' && r() > .1 ? 'D' : 'C'},
  random: {name: '무작위', play: (me, op, r) => r() < .5 ? 'C' : 'D'}
};
export function pdGame(a, b, rounds, noise, random) {
  const ma = [], mb = []; let sa = 0, sb = 0;
  for (let t = 0; t < rounds; t++) {
    let x = PD_STRATS[a].play(ma, mb, random), y = PD_STRATS[b].play(mb, ma, random);
    if (noise && random() < noise) x = x === 'C' ? 'D' : 'C'; if (noise && random() < noise) y = y === 'C' ? 'D' : 'C';
    ma.push(x); mb.push(y); const [p, q] = PD_PAY[x + y]; sa += p; sb += q;
  }
  return {ma, mb, sa, sb};
}
// 모든 전략끼리 한 번씩(자기 자신 포함) 겨룬 총점
export function pdTournament(rounds, noise, random) {
  const keys = Object.keys(PD_STRATS), total = Object.fromEntries(keys.map(k => [k, 0])), wins = Object.fromEntries(keys.map(k => [k, 0]));
  for (let i = 0; i < keys.length; i++) for (let j = i; j < keys.length; j++) {
    const g = pdGame(keys[i], keys[j], rounds, noise, random);
    total[keys[i]] += g.sa; if (i !== j) { total[keys[j]] += g.sb; if (g.sa > g.sb) wins[keys[i]]++; else if (g.sb > g.sa) wins[keys[j]]++; }
  }
  return {total, wins, keys};
}
// 아킬레스: 거북이 d m 앞, 속도 비 ratio(아킬레스 v, 거북 v/ratio). k단계까지 따라잡기 단계
export function achillesStages(d, v, ratio, k) {
  const vt = v / ratio, st = []; let pa = 0, pt = d, t = 0;
  for (let i = 0; i < k; i++) { const dt = (pt - pa) / v; t += dt; pa = pt; pt += vt * dt; st.push({t, pa, pt, gap: pt - pa}); }
  return {stages: st, catchT: d / (v - vt), catchX: d * v / (v - vt)};
}

// ---- 역설 5d ----
// 날아가는 화살: 위치 x(t) 와 시각 t0 에서 시간 간격 10^-j 의 평균 속도
export const ARROW_MOTION = {uniform: {name: '고르게 날기 x = 10t', x: t => 10 * t, v: () => 10}, accel: {name: '점점 빨라지기 x = 5t²', x: t => 5 * t * t, v: t => 10 * t}};
export function arrowRows(motion, t0, k) {
  const M = ARROW_MOTION[motion], rows = [];
  for (let j = 0; j <= k; j++) { const dt = 10 ** -j, dx = M.x(t0 + dt) - M.x(t0); rows.push({j, dt, dx, avg: dx / dt}); }
  return {rows, v: M.v(t0), x0: M.x(t0)};
}

// 힐베르트 호텔: 손님 옮기기. event: one(1명) · k(k명) · bus(무한 버스 1대) · buses(무한 버스 무한 대)
// 반환: 방 번호 → {kind:'old'|'new', bus, seat} (방 1..rooms 범위만)
export const cantorPair = (b, s) => (b + s) * (b + s + 1) / 2 + s + 1; // (0,0)→1, 1부터 빈틈 없이
export function hilbertRooms(event, k, rooms) {
  const R = Array(rooms + 1).fill(null), put = (room, g) => { if (room >= 1 && room <= rooms) { if (R[room]) throw new Error('방 겹침 ' + room); R[room] = g; } };
  for (let n = 1; n <= rooms; n++) {
    if (event === 'one') put(n + 1, {kind: 'old', from: n});
    else if (event === 'k') put(n + k, {kind: 'old', from: n});
    else if (event === 'bus') put(2 * n, {kind: 'old', from: n});
    else put(cantorPair(0, n - 1), {kind: 'old', from: n});
  }
  if (event === 'one') put(1, {kind: 'new', bus: 1, seat: 1});
  else if (event === 'k') for (let s = 1; s <= k; s++) put(s, {kind: 'new', bus: 1, seat: s});
  else if (event === 'bus') for (let s = 1; s <= rooms; s++) put(2 * s - 1, {kind: 'new', bus: 1, seat: s});
  else for (let b = 1; b <= rooms; b++) for (let s = 1; s <= rooms; s++) { const r = cantorPair(b, s - 1); if (r > rooms) break; put(r, {kind: 'new', bus: b, seat: s}); }
  return R;
}

// 갈릴레오: 1..N 안의 제곱수·짝수·세제곱수·소수 개수
export function galileoCount(kind, N) {
  if (kind === 'squares') return Math.floor(Math.sqrt(N + .5));
  if (kind === 'cubes') { let c = Math.floor(Math.cbrt(N)); while ((c + 1) ** 3 <= N) c++; while (c ** 3 > N) c--; return c; }
  if (kind === 'evens') return Math.floor(N / 2);
  const s = new Uint8Array(N + 1); let c = 0;
  for (let i = 2; i <= N; i++) if (!s[i]) { c++; for (let j = i * i; j <= N; j += i) s[j] = 1; }
  return c;
}
export const GALILEO_F = {squares: n => n * n, cubes: n => n ** 3, evens: n => 2 * n};

// 0.999…: 0.99…9(k개) 가 적어 낸 소수보다 커지는 가장 작은 k (적은 수가 1보다 작을 때). 문자열로 계산해 반올림 오차가 없다.
export function pointNineBeat(text) {
  const t = String(text).trim().replace(/^\+/, '');
  if (!/^\d*\.?\d*$/.test(t) || !/\d/.test(t)) return {ok: false};
  const [ip, fp = ''] = t.split('.');
  if (/[1-9]/.test(ip)) return {ok: true, ge1: true};
  const lead = fp.match(/^9*/)[0].length, frac = fp.replace(/0+$/, '');
  return {ok: true, ge1: false, k: lead + 1, frac};
}

// 그란디 급수 1 − 1 + 1 − …: 부분합과 그 평균(체사로 합), 아벨 합 1/(1+x)
export function grandi(n) {
  const S = [], C = []; let s = 0, acc = 0;
  for (let i = 0; i < n; i++) { s += i % 2 ? -1 : 1; S.push(s); acc += s; C.push(acc / (i + 1)); }
  return {S, C};
}

// 리만 재배열: 1 − 1/2 + 1/3 − … 의 항을 목표값 쪽으로 욕심껏 다시 늘어놓기
export function riemannGreedy(target, n) {
  let p = 1, q = 2, s = 0; const S = [], used = {pos: 0, neg: 0}, terms = [];
  for (let i = 0; i < n; i++) {
    if (s <= target) { if (i < 16) terms.push(p); s += 1 / p; p += 2; used.pos++; } else { if (i < 16) terms.push(-q); s -= 1 / q; q += 2; used.neg++; }
    S.push(s);
  }
  return {S, used, terms};
}
export function riemannPattern(a, b, blocks) { // 양수 a개, 음수 b개씩 번갈아
  let p = 1, q = 2, s = 0; const S = [];
  for (let k = 0; k < blocks; k++) { for (let i = 0; i < a; i++) { s += 1 / p; p += 2; S.push(s); } for (let i = 0; i < b; i++) { s -= 1 / q; q += 2; S.push(s); } }
  return S;
}
export function altHarmonic(n) { const S = []; let s = 0; for (let k = 1; k <= n; k++) { s += (k % 2 ? 1 : -1) / k; S.push(s); } return S; }

// 책 쌓기: 위에서 k번째 책은 아래 책보다 1/(2k) 더 내밀 수 있다. 맨 아래 책 기준 각 책의 오른쪽 끝 위치(책 길이 1).
export function bookStack(n) {
  const off = []; let x = 0; // 아래에서 위로: 맨 아래(n번째)는 탁자 끝에서 1/(2n)
  for (let k = n; k >= 1; k--) { x += 1 / (2 * k); off.push(x); }
  return {off, over: x};
}
export function booksFor(L) { let s = 0, n = 0; while (s <= L) { n++; s += 1 / (2 * n); } return n; }

// 고무줄 위의 개미: 길이 L0, 1초에 s만큼 고르게 늘어남, 개미 속도 v. 간 비율 f(t) = (v/s) ln(1 + s t / L0)
export function antRope(L0, s, v) {
  if (s <= 0) return {T: L0 / v, frac: t => Math.min(1, v * t / L0)};
  const T = (L0 / s) * Math.expm1(s / v);
  return {T, frac: t => (v / s) * Math.log1p(s * t / L0)};
}

// 가브리엘의 나팔: y = 1/x (1 ≤ x ≤ a)를 돌린 모양. 부피 π(1 − 1/a), 겉넓이 2π∫ (1/x)√(1 + 1/x⁴) dx
export function gabriel(a) {
  const V = Math.PI * (1 - 1 / a), m = 2000, h = Math.log(a) / m; let A = 0; // x = e^u 로 바꿔 심프슨 적분
  for (let i = 0; i <= m; i++) { const x = Math.exp(i * h), f = Math.sqrt(1 + x ** -4); A += (i === 0 || i === m ? 1 : i % 2 ? 4 : 2) * f; }
  return {V, A: 2 * Math.PI * A * h / 3, lowA: 2 * Math.PI * Math.log(a)};
}

// 코흐 눈송이: n단계 꼭짓점(변 길이 1인 정삼각형에서 시작), 둘레와 넓이 비
export function kochPoints(n) {
  let P = [[0, 0], [.5, -Math.sqrt(3) / 2], [1, 0], [0, 0]];
  for (let k = 0; k < n; k++) {
    const Q = [];
    for (let i = 0; i < P.length - 1; i++) {
      const [x1, y1] = P[i], [x2, y2] = P[i + 1], dx = (x2 - x1) / 3, dy = (y2 - y1) / 3;
      const a = [x1 + dx, y1 + dy], b = [x1 + 2 * dx, y1 + 2 * dy], c = [a[0] + dx * .5 + dy * Math.sqrt(3) / 2, a[1] + dy * .5 - dx * Math.sqrt(3) / 2];
      Q.push(P[i], a, c, b);
    }
    Q.push(P.at(-1)); P = Q;
  }
  return P;
}
export const kochStats = n => ({sides: 3 * 4 ** n, perim: 3 * (4 / 3) ** n, area: 1 + (3 / 5) * (1 - (4 / 9) ** n)}); // 넓이는 처음 삼각형의 몇 배

// ---- 역설 5e ----
// 해안선: 가로 0~1 위의 꺾은선(코흐 한 변·울퉁불퉁 해안·매끈한 반원)
export function coastPoints(kind, rand) {
  if (kind === 'koch') {
    let P = [[0, 0], [1, 0]];
    for (let k = 0; k < 6; k++) {
      const Q = [];
      for (let i = 0; i < P.length - 1; i++) {
        const [x1, y1] = P[i], [x2, y2] = P[i + 1], dx = (x2 - x1) / 3, dy = (y2 - y1) / 3, a = [x1 + dx, y1 + dy], b = [x1 + 2 * dx, y1 + 2 * dy];
        Q.push(P[i], a, [a[0] + dx * .5 - dy * Math.sqrt(3) / 2, a[1] + dy * .5 + dx * Math.sqrt(3) / 2], b);
      }
      Q.push(P.at(-1)); P = Q;
    }
    return P;
  }
  if (kind === 'smooth') { const P = []; for (let i = 0; i <= 2048; i++) { const t = Math.PI * (1 - i / 2048); P.push([.5 + .5 * Math.cos(t), .5 * Math.sin(t)]); } return P; }
  // 울퉁불퉁 해안: 가운데 점 옮기기(크기가 반씩 줄 때 흔들림은 1/√2배) — 자기 닮음 곡선
  let P = [[0, 0], [1, 0]], amp = .55;
  for (let k = 0; k < 12; k++) {
    const Q = [P[0]];
    for (let i = 0; i < P.length - 1; i++) {
      const [x1, y1] = P[i], [x2, y2] = P[i + 1], dx = x2 - x1, dy = y2 - y1, s = (rand() * 2 - 1) * amp;
      Q.push([(x1 + x2) / 2 - dy * s, (y1 + y2) / 2 + dx * s], P[i + 1]);
    }
    P = Q;
  }
  return P;
}
// 컴퍼스 걷기: 자 길이 r로 곡선을 따라 재기. 반환 {n: 자 놓은 횟수, L: 잰 길이(마지막 짜투리 포함), path}
export function divider(P, r) {
  let cur = P[0], idx = 0, n = 0; const path = [cur];
  const end = P.at(-1);
  for (;;) {
    let found = null;
    for (let i = idx; i < P.length - 1 && !found; i++) {
      const a = i === idx ? cur : P[i], b = P[i + 1];
      if (Math.hypot(b[0] - cur[0], b[1] - cur[1]) < r) continue;
      // a→b 위에서 cur와의 거리가 r인 첫 점 (a는 r 안쪽)
      const dx = b[0] - a[0], dy = b[1] - a[1], fx = a[0] - cur[0], fy = a[1] - cur[1], A = dx * dx + dy * dy, B = 2 * (fx * dx + fy * dy), C = fx * fx + fy * fy - r * r;
      const t = (-B + Math.sqrt(Math.max(0, B * B - 4 * A * C))) / (2 * A);
      found = [[a[0] + t * dx, a[1] + t * dy], i];
    }
    if (!found) break;
    [cur, idx] = found; n++; path.push(cur);
  }
  const rest = Math.hypot(end[0] - cur[0], end[1] - cur[1]); path.push(end);
  return {n, L: n * r + rest, path};
}
export const polyLength = P => { let s = 0; for (let i = 1; i < P.length; i++) s += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); return s; };

// 칸토어의 대각선: n개의 0/1 수열(길이 n)과 대각선을 뒤집은 새 수열
export function cantorTable(n, base, rand) {
  const rows = Array.from({length: n}, () => Array.from({length: n}, () => Math.floor(rand() * base)));
  const flip = d => base === 2 ? 1 - d : d % 8 + 1; // 0~7은 1 큰 수, 8→1, 9→2 (0과 9는 안 나옴)
  const diag = rows.map((r, i) => flip(r[i]));
  return {rows, diag, differ: rows.map((r, i) => r[i] !== diag[i])};
}

// 계단 역설: (0,1)→(1,0) 계단 n칸
export const staircase = n => ({len: 2, diag: Math.SQRT2, gap: 1 / (n * Math.SQRT2), area: 1 / (2 * n)});

// 사라진 한 칸(커리 삼각형): 피보나치 F로 만든 두 삼각형과 나머지 조각
export const FIB = [0, 1, 1, 2, 3, 5, 8, 13, 21, 34, 55];
export function curryPuzzle(n) {
  const t1 = [FIB[n + 1], FIB[n - 1]], t2 = [FIB[n], FIB[n - 2]], W = t1[0] + t2[0], H = t1[1] + t2[1];
  const rectA = t2[0] * t1[1], rectB = t1[0] * t2[1]; // A: 큰 삼각형 먼저 → 나머지 조각이 채우는 직사각형, B: 작은 삼각형 먼저
  return {t1, t2, W, H, rectA, rectB, pieces: rectA, diff: rectB - rectA, slope1: t1[1] / t1[0], slope2: t2[1] / t2[0], slope: H / W};
}

// 동전 돌리기: 반지름 비 k = R/r, 바깥(out)·안(in). t(0~1)만큼 한 바퀴 돌았을 때 움직이는 동전이 스스로 돈 바퀴 수
export function coinTurns(k, inside, t = 1) { return (inside ? k - 1 : k + 1) * t; }

// 아리스토텔레스의 바퀴: 반지름 1, 안쪽 r. 한 바퀴 굴릴 때 두 원 위 한 점이 그리는 길의 길이
export function wheelPathLen(r, m = 4000) {
  let s = 0, px = 0, py = 1 - r;
  for (let i = 1; i <= m; i++) { const th = 2 * Math.PI * i / m, x = th - r * Math.sin(th), y = 1 - r * Math.cos(th); s += Math.hypot(x - px, y - py); px = x; py = y; }
  return s;
}

// 지구 둘레 밧줄: 반지름 R(m)인 구에 밧줄을 d(m) 더 늘였을 때. 고르게 띄우면 d/2π, 한 점에서 당기면 높이 h
export function ropeLift(R, d) {
  const even = d / (2 * Math.PI), x = d / (2 * R); // tanθ − θ = x
  let th = Math.cbrt(3 * x);
  if (th > 1.2) th = 1.2;
  for (let i = 0; i < 60; i++) { const f = Math.tan(th) - th - x, fp = Math.tan(th) ** 2; const nt = th - f / fp; if (!(nt > 0)) break; if (Math.abs(nt - th) < 1e-15 * th) { th = nt; break; } th = Math.min(nt, Math.PI / 2 - 1e-9); }
  const h = R * 2 * Math.sin(th / 2) ** 2 / Math.cos(th);
  return {even, peak: h, theta: th};
}

// 자기 자신을 말하는 문장들: 참·거짓을 모두 맞춰 보고 앞뒤가 맞는 경우만 고른다
export const SELF_REF = {
  liar: {name: '거짓말쟁이 문장', vars: ['S'], next: {S: v => !v.S}, text: ['S: 「이 문장은 거짓이다.」']},
  truth: {name: '참말쟁이 문장', vars: ['S'], next: {S: v => v.S}, text: ['S: 「이 문장은 참이다.」']},
  card: {name: '앞뒤 카드 (주르댕)', vars: ['A', 'B'], next: {A: v => v.B, B: v => !v.A}, text: ['카드 앞면 A: 「뒷면 문장은 참이다.」', '카드 뒷면 B: 「앞면 문장은 거짓이다.」']},
  barber: {name: '마을 이발사 (러셀)', vars: ['S'], next: {S: v => !v.S}, text: ['규칙: 이발사는 「스스로 수염을 깎지 않는 마을 사람」 모두의 수염을, 그리고 그런 사람의 수염만 깎는다.', 'S: 「이발사는 자기 수염을 깎는다.」 → 규칙에 따르면 S가 참이면 깎으면 안 되고, 거짓이면 깎아야 한다.']},
  russell: {name: '러셀의 집합', vars: ['S'], next: {S: v => !v.S}, text: ['R = 자기 자신을 원소로 갖지 않는 집합을 모두 모은 집합', 'S: 「R은 R의 원소이다.」 → R의 정의상 S가 참이면 R에 들어갈 수 없고, 거짓이면 들어가야 한다.']},
  friends: {name: '서로 믿는 두 문장', vars: ['A', 'B'], next: {A: v => v.B, B: v => v.A}, text: ['A: 「B의 말은 참이다.」', 'B: 「A의 말은 참이다.」']}
};
// 참·거짓을 모두 대 보고, 문장 내용이 요구하는 값(next)과 같은 경우(고정점)만 앞뒤가 맞는다
export function selfRefCheck(kind) {
  const K = SELF_REF[kind], out = [], key = v => K.vars.map(x => v[x] ? 'T' : 'F').join('');
  for (let m = 0; m < 2 ** K.vars.length; m++) {
    const v = {}; K.vars.forEach((x, i) => { v[x] = !!(m >> (K.vars.length - 1 - i) & 1); });
    const nx = {}; K.vars.forEach(x => { nx[x] = K.next[x](v); });
    out.push({v, nx, key: key(v), nkey: key(nx), fixed: key(v) === key(nx)});
  }
  return out;
}

// 예고 없는 시험: n일 중 하루. 전날 밤 학생이 알아챌 수 있는 날은 마지막 날뿐(앞날에 시험이 없었을 때).
export const surpriseKnown = (d, n) => d === n;
export function surpriseSim(n, mode, trials, rand) {
  let sur = 0; for (let i = 0; i < trials; i++) { const d = mode === 'noLast' ? 1 + Math.floor(rand() * (n - 1)) : 1 + Math.floor(rand() * n); if (!surpriseKnown(d, n)) sur++; }
  return sur / trials;
}

// 모래 무더기: 알갱이 n개가 「무더기」인 정도. 칼같은 기준·정도(0~1)·사람들 투표
export const heapSharp = (n, T) => n >= T ? 1 : 0;
export const heapFuzzy = (n, T, s = .35) => 1 / (1 + Math.exp(-(Math.log10(Math.max(n, 1)) - Math.log10(T)) / s * 2.2));
export function heapVoters(T, people, rand) { // 사람마다 기준이 다름(로그 눈금으로 흩어짐)
  return Array.from({length: people}, () => { let z = 0; for (let i = 0; i < 6; i++) z += rand(); return T * 10 ** ((z - 3) * .45); });
}
export const heapVote = (n, th) => th.filter(t => n >= t).length / th.length;
