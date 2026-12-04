// 내 손으로 작도하기: 10개 과제가 원론의 방법대로 풀리는지, 엉뚱한 작도로는 풀리지 않는지 확인한다.
// 실행: node tests/euclid-construct.cjs
const fs = require("node:fs"), vm = require("node:vm"), path = require("node:path"), assert = require("node:assert");
const ctx = vm.createContext({ localStorage: { getItem: () => null, setItem() {} } });
ctx.globalThis = ctx;
vm.runInContext(fs.readFileSync(path.join(__dirname, "..", "euclid", "dist", "construct", "construct.js"), "utf8"), ctx);
const C = ctx.createEuclidConstruct({ byId: new Map(), code: (x) => x, h: (x) => x });
const { T, fresh, ghosts, scope, d } = C._test;

function session(id) {
  const t = T.find((x) => x.id === id), S = fresh(t);
  const find = (name) => { const i = S.pts.findIndex((p) => p.key === name || p.label === name); if (i < 0) throw Error(id + " no point " + name); return i; };
  // 교점 고르기: 기대 위치에 가장 가까운 교점을 이름 붙은 점으로 만든다
  const ghost = (x, y, label) => {
    const g = ghosts(S).sort((a, b) => d(a, { x, y }) - d(b, { x, y }))[0];
    if (!g || d(g, { x, y }) > 15) throw Error(id + " no intersection near " + x + "," + y);
    S.pts.push({ x: g.x, y: g.y, label, given: false });
    return label;
  };
  const P = (n) => S.pts[find(n)];
  return {
    S,
    circle(c, through) { S.circles.push({ c: find(c), r: d(P(c), P(through)) }); S.moves++; },
    carry(a, b, c) { S.circles.push({ c: find(c), r: d(P(a), P(b)), carry: true }); S.moves++; },
    line(a, b) { S.lines.push({ a: find(a), b: find(b), seg: false }); S.moves++; },
    ghost,
    done: () => t.check(scope(t, S)),
  };
}
const solutions = {
  "1.1": (s) => { s.circle("A", "B"); s.circle("B", "A"); s.ghost(500, 180, "C"); s.line("C", "A"); s.line("C", "B"); },
  "1.2": (s) => { s.circle("A", "B"); s.circle("B", "A"); s.ghost(562, 194, "D"); s.line("D", "A"); s.line("D", "B"); s.circle("B", "C"); s.ghost(477, 568, "G"); s.circle("D", "G"); s.ghost(196, 306, "L"); },
  "1.3": (s) => { s.carry("c1", "c2", "A"); },
  "1.9": (s) => { s.circle("A", "D"); s.ghost(363, 327, "E"); s.circle("D", "E"); s.circle("E", "D"); s.ghost(498, 339, "F"); s.line("A", "F"); },
  "1.10": (s) => { s.circle("A", "B"); s.circle("B", "A"); s.ghost(500, 122, "C"); s.ghost(500, 538, "D"); s.line("C", "D"); },
  "1.11": (s) => { s.circle("C", "D"); s.ghost(600, 400, "E"); s.circle("D", "E"); s.circle("E", "D"); s.ghost(480, 192, "F"); s.line("C", "F"); },
  "1.12": (s) => { s.circle("P", "D"); s.ghost(307, 430, "G"); s.ghost(733, 430, "E"); s.circle("G", "E"); s.circle("E", "G"); s.ghost(520, 61, "H"); s.line("P", "H"); },
  "1.22": (s) => { s.carry("a1", "a2", "D"); s.ghost(560, 470, "F"); s.carry("b1", "b2", "D"); s.carry("c1", "c2", "F"); s.ghost(414, 243, "K"); s.line("D", "K"); s.line("F", "K"); },
  "1.23": (s) => { s.carry("C", "D", "A"); s.ghost(660, 470, "F"); s.carry("D", "E", "F"); s.ghost(583, 323, "G"); s.line("A", "G"); },
  "1.31": (s) => { s.circle("D", "A"); s.ghost(400 + Math.hypot(80, 260), 430, "X"); s.carry("D", "X", "A"); s.carry("D", "A", "X"); s.ghost(480 + Math.hypot(80, 260), 170, "Y"); s.line("A", "Y"); },
};
// 틀린 작도: 원 하나만 그리거나 아무 직선 하나
const wrong = {
  "1.1": (s) => { s.circle("A", "B"); s.line("A", "B"); },
  "1.2": (s) => { s.circle("B", "C"); s.line("A", "B"); },
  "1.9": (s) => { s.line("A", "D"); s.circle("A", "D"); },
  "1.10": (s) => { s.circle("A", "B"); },
  "1.11": (s) => { s.circle("C", "D"); s.line("C", "A"); },
  "1.12": (s) => { s.line("P", "D"); },
  "1.23": (s) => { s.line("A", "E"); },
  "1.31": (s) => { s.line("A", "D"); s.line("A", "C"); },
};
let n = 0;
for (const t of T) {
  const s = session(t.id);
  assert.equal(s.done(), false, t.id + " should not start solved");
  solutions[t.id](s);
  assert.equal(s.done(), true, t.id + " solution should pass");
  if (wrong[t.id]) { const w = session(t.id); wrong[t.id](w); assert.equal(w.done(), false, t.id + " wrong construction must fail"); }
  console.log("✓", t.id, t.title, "—", s.S.moves, "번 (원론 " + t.par + "번)");
  n++;
}
assert.equal(n, 10);
console.log("작도 10개 모두 통과");
