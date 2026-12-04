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
