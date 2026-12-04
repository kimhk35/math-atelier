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
