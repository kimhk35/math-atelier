// 공통 그래프 도구 시험. 실행: node tests/inquiry-viz.mjs
import assert from 'node:assert/strict';
const {linear, createPlayer, axisChart} = await import('../inquiry-rooms/viz.mjs');

// linear: 값 → 화면 좌표
assert.equal(linear(0, 10, 0, 100)(5), 50);
assert.equal(linear(0, 10, 100, 0)(10), 0);
assert.equal(linear(3, 3, 0, 100)(3), 50, '범위가 0이면 가운데');

// 재생기: 가짜 시계로 0,1,2 차례, 멈춤 뒤에는 그리지 않음
{
  const drawn = [], queue = [];
  const schedule = fn => { queue.push(fn); return queue.length; };
  const cancel = id => { queue[id - 1] = null; };
  const p = createPlayer(3, k => drawn.push(k), {schedule, cancel, reduced: false});
  p.play();
  while (queue.some(Boolean)) { const i = queue.findIndex(Boolean); const fn = queue[i]; queue[i] = null; fn(); }
  assert.deepEqual(drawn, [0, 1, 2]);
  assert.equal(p.state(), 'done');
  drawn.length = 0;
  p.replay(); p.stop();
  while (queue.some(Boolean)) { const i = queue.findIndex(Boolean); const fn = queue[i]; queue[i] = null; fn(); }
  assert.deepEqual(drawn, [0], 'stop 뒤에는 더 그리지 않음');
}
// 움직임 줄이기 설정이면 바로 마지막 장면
{
  const drawn = [];
  const p = createPlayer(5, k => drawn.push(k), {schedule: () => { throw Error('예약하면 안 됨'); }, cancel() {}, reduced: true});
  p.play();
  assert.deepEqual(drawn, [4]);
}

// 축 그래프: 숫자 이상 없음, 빈 자료는 안내
{
  const svg = axisChart({series: [{points: [[0, 1], [1, 9232], [2, 1]], label: '27'}], xLabel: '단계', yLabel: '값', log: true});
  assert.match(svg, /<svg/);
  assert.doesNotMatch(svg, /NaN|Infinity/);
  assert.match(svg, /data-tip=/);
  assert.match(axisChart({series: []}), /자료가 없습니다/);
  const one = axisChart({series: [{points: [[5, 5]]}]});
  assert.doesNotMatch(one, /NaN|Infinity/, '점 하나여도 깨지지 않음');
}
console.log('inquiry viz: all passed');
