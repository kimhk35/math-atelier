// 응용 실험실 계산(화면과 무관한 순수 함수)
const EPS = 1e-9;
const gcd = (x, y) => (y ? gcd(y, x % y) : x);

// 세 변으로 직각·예각·둔각 판별(가장 긴 변을 c로). 삼각형이 안 되면 ok:false
export function classify(x, y, z) {
  const [a, b, c] = [x, y, z].map(Number).sort((p, q) => p - q);
  const ok = a > 0 && a + b > c + EPS;
  if (!ok) return { ok, a, b, c };
  const sum = a * a + b * b,
    cSq = c * c;
  const kind = Math.abs(sum - cSq) < EPS ? 'right' : sum > cSq ? 'acute' : 'obtuse';
  // 코사인 법칙으로 c의 맞은편 각(직각이면 정확히 90)
  const degrees = kind === 'right' ? 90 : (Math.acos((sum - cSq) / (2 * a * b)) * 180) / Math.PI;
  return { ok, a, b, c, sum, cSq, kind, degrees };
}

// 두 직각변으로 빗변. 정수면 기본형(서로소)과 몇 배인지
export function hypotenuse(x, y) {
  const [a, b] = [x, y].sort((p, q) => p - q);
  const sq = a * a + b * b,
    c = Math.sqrt(sq);
  const whole = Number.isInteger(a) && Number.isInteger(b) && Number.isInteger(c);
  if (!whole) return { c, sq, whole, base: null, times: 0 };
  const g = gcd(gcd(a, b), c);
  return { c, sq, whole, base: [a / g, b / g, c / g], times: g };
}

export function rootText(n) {
  const r = Math.sqrt(n);
  return Number.isInteger(r) ? String(r) : '√' + n + ' ≈ ' + r.toFixed(2);
}

// 두 점 사이 거리: 가로 차·세로 차를 두 직각변으로
export function pointDistance(P, Q) {
  const dx = Math.abs(Q[0] - P[0]),
    dy = Math.abs(Q[1] - P[1]);
  const sq = dx * dx + dy * dy,
    d = Math.sqrt(sq);
  const whole = Number.isInteger(d);
  const text = '√(' + dx + '² + ' + dy + '²) = √' + sq + (whole ? ' = ' + d : ' ≈ ' + d.toFixed(2));
  return { dx, dy, sq, d, whole, text };
}
