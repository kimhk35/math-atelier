// 3차-③ 직접 증명 강화: 퍼즐·논증 힌트 계산
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { makePuzzle, nextPlacement, squareNumbers, PUZZLES } from '../pythagoras/puzzle-math.js';
import { hintStep, newRound, validateRound } from '../pythagoras/challenge.js';

const root = path.dirname(fileURLToPath(new URL('../package.json', import.meta.url)));
const dataDir = path.join(root, 'pythagoras/data');
const entries = fs.readdirSync(dataDir).flatMap((f) => JSON.parse(fs.readFileSync(path.join(dataDir, f), 'utf8')));
const byId = new Map(entries.map((r) => [r.group + r.number, r]));

// 1. 다음 조각 대신 놓기
for (const id of PUZZLES) {
  const m = makePuzzle(byId.get(id).drawing.pieces);
  const placed = new Map();
  for (let n = 0; n < m.parts.length; n++) {
    const step = nextPlacement(m, placed);
    assert(step, id + ' 다음 조각 ' + n);
    assert(!placed.has(step.piece), id + ' 이미 놓은 조각');
    assert(![...placed.values()].includes(step.slot), id + ' 찬 자리');
    assert(m.solutions.get(step.piece).get(step.slot).length, id + ' 맞는 자리');
    placed.set(step.piece, step.slot);
  }
  assert.equal(nextPlacement(m, placed), null, id + ' 다 놓으면 없음');
}
// 빈 상태에서는 첫 조각을 제자리에
const g16 = makePuzzle(byId.get('G16').drawing.pieces);
const first = nextPlacement(g16, new Map());
assert.equal(first.piece, g16.parts[0].label);
assert.equal(first.slot, g16.parts[0].label);
// 합동 조각이 남의 자리에 들어가 있어도 막히지 않음
let swapped = null;
for (const id of PUZZLES) {
  const m = makePuzzle(byId.get(id).drawing.pieces);
  for (const p of m.parts)
    for (const s of m.slots)
      if (s.key !== p.label && m.solutions.get(p.label).get(s.key).length && !swapped) swapped = { m, piece: p.label, slot: s.key };
}
assert(swapped, '합동 조각이 있는 퍼즐');
{
  const placed = new Map([[swapped.piece, swapped.slot]]);
  for (let n = 1; n < swapped.m.parts.length; n++) {
    const step = nextPlacement(swapped.m, placed);
    assert(step, '바뀐 자리에서도 계속 ' + n);
    placed.set(step.piece, step.slot);
  }
  assert.equal(placed.size, swapped.m.parts.length);
}

// 고른 조각이 있으면 그 조각의 자리를 알려 줌
{
  const second = g16.parts[1].label;
  assert.deepEqual(nextPlacement(g16, new Map(), second), { piece: second, slot: second });
  assert.equal(nextPlacement(g16, new Map([[second, second]]), second), null, '이미 놓은 조각');
}
// 퍼즐 화면 연결(소스 검사)
const src = (f) => fs.readFileSync(path.join(root, 'pythagoras', f), 'utf8');
const room = src('puzzle-room.js'),
  lab = src('lab.js');
assert(room.includes("classMode.enter('puzzle'"), '퍼즐 수업 모드');
assert(room.includes('nextPlacement(') && room.includes('squareNumbers('), '힌트와 완성 장면');
assert(['단서: 어느 조각부터?', '단서: 들어갈 자리', '단서: 대신 놓기'].every((t) => room.includes(t)), '단서 3단계');
assert(/puzzleRoom\([\s\S]{0,200}classMode/.test(lab), 'route 가 수업 모드를 넘김');

// 2. 완성 장면의 세 변(가장 간단한 정수비)
const sides = (id) => squareNumbers(byId.get(id).drawing.points);
assert.deepEqual(sides('G16'), { a: 3, b: 4, c: 5, whole: true });
assert.equal(sides('G7').whole, false, '두 직각변이 같은 경우는 정수가 아님');

// 3. 논증 힌트: 맞는 앞부분은 두고, 그다음 자리에 맞는 문장
assert.deepEqual(hintStep([]), [0]);
assert.deepEqual(hintStep([1]), [0]);
assert.deepEqual(hintStep([0, 2]), [0, 1]);
assert.deepEqual(hintStep([0, 1]), [0, 1, 2]);
assert.deepEqual(hintStep([2, 0, 1]), [0]);
assert.deepEqual(hintStep([0, 1, 2]), [0, 1, 2]);
// 힌트 횟수 기록, 옛 기록(hints 없음)도 통과
const round = newRound(null, () => 0);
assert.equal(round.hints, 0);
assert(validateRound(round));
const old = { ...round };
delete old.hints;
assert(validateRound(old), '옛 기록');
assert(!validateRound({ ...round, hints: -1 }));
assert(!validateRound({ ...round, hints: 1.5 }));
// 논증 도전 화면 연결(소스 검사)
const ch = src('challenge.js');
assert(ch.includes("classMode.enter('challenge'"), '논증 수업 모드');
assert(ch.includes('힌트: 실마리 보기') && ch.includes('힌트: 문장 놓아 주기'), '힌트 두 단계');
assert(/state\.picks = hintStep\(state\.picks\)/.test(ch), '힌트가 hintStep 사용');
assert(/state\.hints\s*=\s*\(state\.hints \|\| 0\) \+ 1/.test(ch), '힌트 횟수 기록');
assert(/function save\(\) \{\s*if \(classOn\) return;/.test(ch), '수업 모드 공개는 학생 기록에 저장하지 않음');
assert(/challengeRoom[\s\S]{0,300}classMode/.test(lab) || /show\(room, \{[^}]*classMode/.test(lab), 'route 가 수업 모드를 넘김');
console.log('Hands-on checked.');
