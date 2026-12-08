// 난제 2묶음(목록 11~20번) 주제 내용과 실험 설정.
import {isPrime, primesUpTo, properDivisors, andricaDiffs, recordGaps, gilbreathRows, reverseAdd, brocard, isqrt, erdosStraus,
  amicablePairs, sigmaProper, aliquot, isSemiperfect, semiperfectSubset, weirdUpTo, decimalPeriod, decimalDigits} from '../model.mjs';
import {axisChart} from '../viz.mjs';
import {divisorBlocks, pillList} from '../viz-number.mjs';
import {esc} from '../lab-core.mjs';

const mw = page => 'https://mathworld.wolfram.com/' + page + '.html';
const wiki = page => 'https://en.wikipedia.org/wiki/' + page;
const short = s => { s = String(s); return s.length <= 24 ? s : s.slice(0, 10) + '…' + s.slice(-6) + ' (' + s.length + '자리)'; };
const fig = (w, h, aria, body, cap) => '<figure class="viz"><svg class="chart viz-chart" viewBox="0 0 ' + w + ' ' + h + '" role="img" tabindex="0" aria-label="' + esc(aria) + '">' + body + '</svg>' + (cap ? '<figcaption>' + cap + '</figcaption>' : '') + '</figure>';
// 점이 많으면 구간마다 가장 큰 값만 남긴다(그림 크기 줄이기)
function thinMax(points, buckets = 300) {
  if (points.length <= buckets) return points;
  const out = [], size = Math.ceil(points.length / buckets);
  for (let i = 0; i < points.length; i += size) out.push(points.slice(i, i + size).reduce((a, b) => (b[1] > a[1] ? b : a)));
  return out;
}
const factorial = n => { let f = 1n; for (let k = 2n; k <= BigInt(n); k++) f *= k; return f; };
const maxPair = diffs => diffs.reduce((a, b) => (b[1] > a[1] ? b : a), [2, 0]);

export default {
  andrica: {
    title: '이웃한 소수의 제곱근 차이는 늘 1보다 작을까?',
    rule: '이웃한 두 소수 p < q에 대해 √q − √p를 계산합니다. 범위 안의 모든 이웃 소수 쌍을 그래프로 그립니다.',
    prompt: '√q − √p가 가장 큰 쌍은 어디일까요? 수가 커지면 이 차이는 커질까요, 작아질까요?',
    guide: '<p>안드리카(1985)는 이 차이가 언제나 1보다 작다고 예상했습니다. 아직 증명되지 않았습니다.</p><p>이 예상이 맞으면 이웃한 소수의 간격 q − p는 2√p + 1보다 작아집니다. 제곱근으로 바꿔 보면 간격 문제를 다르게 볼 수 있습니다.</p>',
    source: mw('AndricasConjecture'),
    params: {
      inputs: [{name: 'N', label: '범위의 끝', min: 10, max: 100000, step: 10, initial: 200}],
      button: '그리기',
      compute: ({N}) => andricaDiffs(N),
      render(diffs, {N}) {
        const best = maxPair(diffs);
        const q = primesUpTo(N).find(p => p > best[0]) ?? best[0];
        return {metric: N + '까지 가장 큰 차이 √' + q + ' − √' + best[0] + ' ≈ ' + best[1].toFixed(4),
          html: axisChart({series: [{points: thinMax(diffs), label: '√q − √p', dots: diffs.length <= 300}], xLabel: '앞 소수 p', yLabel: '√q − √p', hline: {y: 1, label: '1'}, aria: '이웃 소수 제곱근 차이'})
            + '<p class="muted">점선 1을 넘는 점이 하나라도 나오면 안드리카 추측은 거짓입니다. 점이 많을 때는 구간마다 가장 큰 값만 그립니다.</p>'};
      },
      note: (diffs, {N}) => { const best = maxPair(diffs); return ['범위 ' + N, '최대 ' + best[1].toFixed(4) + ' (p = ' + best[0] + ')']; }
    }
  },

  cramer: {
    title: '소수 사이의 빈틈은 얼마나 커질 수 있을까?',
    rule: '이웃한 두 소수의 간격을 차례로 보며, 그때까지보다 더 큰 간격(기록 간격)이 나올 때마다 표시합니다. 비교선은 (ln p)²입니다.',
    prompt: '기록 간격은 얼마나 자주 바뀔까요? 점들이 비교선 (ln p)² 위로 올라가는 일이 있을까요?',
    guide: '<p>크라메르(1936)는 소수 p 다음의 빈틈이 대략 (ln p)²을 크게 넘지 않는다고 예상했습니다. ln은 자연로그입니다.</p><p>빈틈은 얼마든지 커질 수 있습니다. n!+2, n!+3, …, n!+n은 모두 합성수이기 때문입니다. 문제는 “얼마나 빨리” 커지느냐입니다.</p>',
    source: wiki('Cram%C3%A9r%27s_conjecture'),
    params: {
      inputs: [{name: 'N', label: '범위의 끝', min: 100, max: 1000000, step: 100, initial: 2000}],
      button: '기록 찾기',
      compute: ({N}) => recordGaps(N),
      render(rec, {N}) {
        const last = rec.at(-1), lnsq = p => Math.log(p) ** 2;
        const curve = []; for (let k = 0; k <= 60; k++) { const p = 3 + k * (N - 3) / 60; curve.push([p, lnsq(p)]); }
        const ratio = Math.max(0, ...rec.filter(r => r.p > 7).map(r => r.gap / lnsq(r.p)));
        return {metric: N + '까지 가장 큰 빈틈 ' + last.gap + ' (' + last.p + ' 다음 소수 ' + (last.p + last.gap) + ')',
          html: axisChart({series: [{points: rec.map(r => [r.p, r.gap]), label: '기록 간격'}, {points: curve, label: '(ln p)²', dots: false, alt: true}], xLabel: '소수 p', yLabel: '간격', aria: '소수 기록 간격과 (ln p)²'})
            + '<p>기록이 바뀐 횟수 ' + rec.length + '번 · 간격 ÷ (ln p)²의 최댓값(p > 7) ' + ratio.toFixed(3) + '</p>'
            + '<details><summary>기록 간격 목록</summary>' + pillList(rec.map(r => r.p + ' → ' + (r.p + r.gap) + ' (' + r.gap + ')')) + '</details>'};
      },
      note: (rec, {N}) => ['범위 ' + N, '최대 빈틈 ' + rec.at(-1).gap],
      range: {bounds: [100, 100000], start: 100, end: 6000, step: 100, label: '범위 끝까지 가장 큰 빈틈', measure: N => recordGaps(N).at(-1).gap}
    }
  },

  gilbreath: {
    title: '소수의 차이를 계속 구하면 첫 수는 늘 1일까?',
    rule: '첫 줄에 소수를 늘어놓습니다. 다음 줄은 이웃한 두 수의 차이(절댓값)입니다. 이것을 반복하며 각 줄의 첫 수를 봅니다.',
    prompt: '둘째 줄부터 모든 줄의 첫 수는 무엇일까요? 줄을 늘려도 그럴까요?',
    guide: '<p>1958년 길브레스가 냅킨에 계산하다 발견했다고 전해집니다. 사실 1878년 프로트도 같은 내용을 발표했지만 그 증명은 틀렸습니다.</p><p>1993년 오들리즈코가 처음 3.4×10¹¹개의 소수로 확인했지만, 증명은 아직 없습니다.</p>',
    source: mw('GilbreathsConjecture'),
    params: {
      inputs: [{name: 'count', label: '소수 개수', min: 5, max: 60, initial: 16}, {name: 'rows', label: '줄 수', min: 1, max: 59, initial: 10}],
      button: '표 만들기',
      compute: ({count, rows}) => gilbreathRows(count, Math.min(rows, count - 1)),
      render(table) {
        const ok = table.slice(1).every(r => r[0] === 1);
        const cell = (v, j) => '<td' + (j === 0 ? ' class="hi"' : v === 0 ? ' class="muted"' : '') + '>' + v + '</td>';
        return {metric: (table.length - 1) + '줄 모두 첫 수가 ' + (ok ? '1입니다' : '1은 아닙니다'),
          html: '<div class="scroll-table"><table class="tri"><tbody>' + table.map((r, i) => '<tr><th>' + (i ? i + '줄' : '소수') + '</th>' + r.map(cell).join('') + '</tr>').join('') + '</tbody></table></div>'
            + '<p class="muted">강조한 첫 칸이 각 줄의 첫 수입니다. 아래로 갈수록 0과 2만 남는 모습도 살펴보세요.</p>'};
      },
      note: table => [table[0].length + '개 · ' + (table.length - 1) + '줄', table.slice(1).every(r => r[0] === 1) ? '모두 1' : '1이 아닌 줄 있음']
    }
  },

  lychrel: {
    title: '뒤집어 더하기를 반복하면 언젠가 회문이 될까?',
    rule: '수를 거꾸로 읽은 수를 더합니다(예: 87 + 78 = 165). 앞뒤가 같은 수(회문)가 나올 때까지 반복합니다.',
    prompt: '89는 몇 번 만에 회문이 될까요? 196은 어떻게 될까요?',
    guide: '<p>대부분의 수는 몇 번 만에 회문이 됩니다. 그런데 196은 컴퓨터로 수십억 번 반복해 수가 10억 자리를 넘었는데도 아직 회문이 나오지 않았습니다.</p><p>영영 회문이 되지 않는 수를 라이크렐 수라고 부르지만, 10진법에서 그런 수가 하나라도 있는지는 증명되지 않았습니다.</p>',
    source: mw('196-Algorithm'),
    params: {
      inputs: [{name: 'n', label: '출발할 수', min: 1, max: 100000, initial: 89}, {name: 'limit', label: '최대 반복 횟수', min: 10, max: 300, initial: 100}],
      button: '반복하기',
      compute: ({n, limit}) => reverseAdd(n, limit),
      render({steps, values}, {n, limit}) {
        const metric = steps === 0 ? n + '은 처음부터 회문입니다'
          : steps != null ? n + '은 ' + steps + '번 만에 회문 ' + short(values.at(-1)) + '이 됩니다'
          : limit + '번 반복해도 회문이 나오지 않았습니다 (지금 ' + values.at(-1).length + '자리)';
        return {metric,
          html: axisChart({series: [{points: values.map((v, i) => [i, v.length]), label: '자릿수'}], xLabel: '반복 횟수', yLabel: '자릿수', aria: '뒤집어 더하기 자릿수 변화'})
            + '<details><summary>모든 단계의 수 보기</summary><p class="sequence">' + values.slice(0, 40).map(short).join(' → ') + (values.length > 40 ? ' → …' : '') + '</p></details>'};
      },
      note: ({steps}, {n, limit}) => ['출발 ' + n + ' · 최대 ' + limit + '번', steps != null ? steps + '번 만에 회문' : '회문 안 나옴'],
      range: {bounds: [1, 100000], start: 80, end: 100, step: 1, kind: 'bars', label: '회문까지 횟수 (100번 안에 못 닿으면 −1)', measure: n => reverseAdd(n, 100).steps ?? -1,
        summary: rows => { const no = rows.filter(r => r.value < 0).map(r => r.n); return no.length ? '100번 안에 회문이 안 된 수: ' + no.join(', ') : '모두 100번 안에 회문이 되었습니다.'; }},
      challenge: {claim: '두 자리 수는 모두 10번 안에 회문이 될 것이다.', boundary: 99, min: 10, step: 1, initial: 50, hint: '10부터 차례로 10번까지만 뒤집어 더해 봅니다.',
        evaluate: n => reverseAdd(n, 10).steps == null ? n + '은 10번 안에 회문이 되지 않습니다 (' + reverseAdd(n, 100).steps + '번 필요).' : null}
    }
  },

  brocard: {
    title: 'n! + 1이 제곱수가 되는 n은 몇 개일까?',
    rule: 'n! = 1×2×…×n입니다. n! + 1이 어떤 수의 제곱인지 n = 1부터 차례로 검사합니다.',
    prompt: 'n! + 1 = m²을 만족하는 n을 모두 찾아보세요. 몇 개나 나올까요?',
    guide: '<p>브로카르(1876)와 라마누잔(1913)이 따로 던진 질문입니다. n = 4, 5, 7만 알려져 있습니다.</p><p>2000년에 n이 10억보다 작은 범위에서 다른 해가 없음을 확인했지만, 해가 이 셋뿐인지는 증명되지 않았습니다.</p>',
    source: mw('BrocardsProblem'),
    params: {
      inputs: [{name: 'N', label: 'n의 끝', min: 1, max: 300, initial: 20}],
      button: '검사하기',
      compute: ({N}) => {
        const rows = []; let f = 1n;
        for (let n = 1; n <= Math.min(N, 12); n++) { f *= BigInt(n); const v = f + 1n, r = isqrt(v); rows.push({n, v, r, sq: r * r === v}); }
        return {found: brocard(N), rows};
      },
      render: ({found, rows}, {N}) => ({
        metric: 'n ≤ ' + N + '에서 n! + 1이 제곱수인 n: ' + (found.length ? found.join(', ') : '없음'),
        html: pillList(found.map(n => { const v = factorial(n) + 1n; return n + '! + 1 = ' + v + ' = ' + isqrt(v) + '²'; }))
          + '<div class="scroll-table"><table><thead><tr><th>n</th><th>n! + 1</th><th>가까운 제곱수</th></tr></thead><tbody>'
          + rows.map(r => '<tr' + (r.sq ? ' class="hi"' : '') + '><td>' + r.n + '</td><td>' + r.v + '</td><td>' + (r.sq ? '= ' + r.r + '²' : r.r + '² = ' + r.r * r.r + ' < n!+1 < ' + (r.r + 1n) + '² = ' + (r.r + 1n) ** 2n) + '</td></tr>').join('')
          + '</tbody></table></div>' + (N > 12 ? '<p class="muted">표는 n = 12까지만 보입니다. 그 뒤는 수가 너무 길어 결과만 셉니다.</p>' : '')
      }),
      note: ({found}, {N}) => ['n ≤ ' + N, found.length ? 'n = ' + found.join(', ') : '없음'],
      challenge: {claim: 'n이 4 이상이면 n! + 1은 언제나 합성수일 것이다.', boundary: 15, min: 4, step: 1, initial: 10, hint: 'n = 4부터 n! + 1이 소수인지 검사합니다.',
        evaluate: n => { const v = Number(factorial(n) + 1n); return isPrime(v) ? n + '! + 1 = ' + v + '은 소수입니다.' : null; }}
    }
  },

  'erdos-straus': {
    title: '4/n은 언제나 단위분수 세 개의 합일까?',
    rule: '분자가 1인 분수를 단위분수라고 합니다. 4/n = 1/x + 1/y + 1/z (x ≤ y ≤ z)를 만족하는 자연수를 찾습니다.',
    prompt: 'n = 5, 7, 13처럼 소수일 때도 해가 있을까요? 해는 몇 가지나 될까요?',
    guide: '<p>1948년 에르되시와 슈트라우스가 2 이상의 모든 n에 대해 해가 있다고 예상했습니다. 10¹⁷까지는 확인되었지만 증명은 없습니다.</p><p>n = ab이고 4/a의 해가 있으면 분모에 b를 곱해 4/n의 해가 됩니다. 그래서 소수 n만 살펴보면 됩니다.</p>',
    source: mw('Erdos-StrausConjecture'),
    params: {
      inputs: [{name: 'n', label: 'n', min: 2, max: 5000, initial: 5}],
      button: '찾기',
      compute: ({n}) => erdosStraus(n, 6),
      render(sols, {n}) {
        let bar = '';
        if (sols.length) {
          const L = 20, W = 480, total = 4 / n; let x = L;
          bar = fig(520, 110, '4/' + n + '을 단위분수 세 조각으로 나눈 막대', '<rect class="blk base" x="' + L + '" y="16" width="' + W + '" height="26" data-tip="4/' + n + '"/>'
            + sols[0].map((d, i) => { const w = W * (1 / d) / total; const r = '<rect class="blk c' + (i % 2) + '" x="' + x.toFixed(2) + '" y="56" width="' + Math.max(.8, w - .8).toFixed(2) + '" height="26" data-tip="1/' + d + '"/>' + (w > 34 ? '<text class="hl" x="' + (x + w / 2).toFixed(1) + '" y="100" text-anchor="middle">1/' + d + '</text>' : ''); x += w; return r; }).join(''),
            '위 막대는 4/' + n + ', 아래는 첫 번째 해의 세 조각입니다. 길이가 딱 맞습니다.');
        }
        return {metric: sols.length ? '4/' + n + '의 해 ' + (sols.length >= 6 ? '6가지 이상' : sols.length + '가지') + ' 찾음' : '찾는 범위 안에서 해를 찾지 못했습니다',
          html: bar + pillList(sols.map(([x, y, z]) => '4/' + n + ' = 1/' + x + ' + 1/' + y + ' + 1/' + z))};
      },
      note: (sols, {n}) => ['n = ' + n, sols.length ? '해 ' + sols.length + '가지 (예: 1/' + sols[0].join(' + 1/') + ')' : '해 못 찾음'],
      range: {bounds: [2, 5000], start: 2, end: 61, step: 1, kind: 'bars', label: '찾은 해의 수(최대 20)', measure: n => erdosStraus(n, 20, 2e5).length,
        summary: rows => { const m = rows.reduce((a, b) => (b.value < a.value ? b : a)); return '해가 가장 적은 n = ' + m.n + ' (' + m.value + '가지) — 해가 0인 n은 아직 발견되지 않았습니다.'; }}
    }
  },

  amicable: {
    title: '서로의 진약수 합이 되는 두 수, 홀짝이 섞인 쌍도 있을까?',
    rule: 'a의 진약수 합이 b이고 b의 진약수 합이 a이면 (a, b)를 친화수라고 합니다. 범위 안의 친화수를 모두 찾고 홀짝을 봅니다.',
    prompt: '친화수 쌍은 모두 짝수끼리일까요? 범위를 20000까지 넓혀 보세요.',
    guide: '<p>220과 284는 고대 그리스 때부터 알려진 친화수입니다. 지금은 아주 많은 쌍이 알려져 있습니다.</p><p>그러나 친화수가 끝없이 많은지, 홀수 하나와 짝수 하나로 된 쌍이 있는지는 아직 모릅니다. 알려진 쌍은 모두 짝수끼리이거나 홀수끼리입니다.</p>',
    source: mw('AmicablePair'),
    params: {
      inputs: [{name: 'N', label: '범위의 끝', min: 300, max: 200000, step: 100, initial: 10000}, {name: 'a', label: '따라가 볼 수', min: 2, max: 200000, initial: 220}],
      button: '찾기',
      compute: ({N, a}) => { const b = sigmaProper(a); return {pairs: amicablePairs(N), a, b, back: sigmaProper(b)}; },
      render({pairs, a, b, back}, {N}) {
        const kind = ([x, y]) => x % 2 === 0 && y % 2 === 0 ? '짝짝' : x % 2 && y % 2 ? '홀홀' : '홀짝';
        const count = k => pairs.filter(p => kind(p) === k).length;
        const end = b === a ? ' : 자기 자신이 되는 완전수입니다.' : back === a ? ' : 처음 수로 돌아왔습니다. 친화수입니다!' : ' : 돌아오지 않았습니다.';
        return {metric: N + '까지 친화수 ' + pairs.length + '쌍 (짝수끼리 ' + count('짝짝') + ', 홀수끼리 ' + count('홀홀') + ', 섞인 쌍 ' + count('홀짝') + ')',
          html: axisChart({series: [{points: pairs.map(p => [p[0], p[1]]), label: '친화수 쌍 (a, b)', noLine: true}, {points: [[0, 0], [N, N]], label: 'b = a', dots: false, alt: true}], xLabel: '작은 수 a', yLabel: '큰 수 b', aria: '친화수 쌍 위치'})
            + '<p class="muted">점 하나가 친화수 한 쌍입니다. 점이 대각선 b = a에 붙어 있을수록 두 수가 가깝습니다.</p>'
            + pillList(pairs.slice(0, 40).map(p => p[0] + ' ↔ ' + p[1] + ' (' + kind(p) + ')'))
            + '<h3>' + a + '에서 출발</h3><p>' + a + ' → 진약수 합 ' + b + ' → 진약수 합 ' + back + end + '</p>'};
      },
      note: ({pairs, a, b, back}, {N}) => ['범위 ' + N + ' · 출발 ' + a, pairs.length + '쌍 / ' + a + '→' + b + '→' + back]
    }
  },

  aliquot: {
    title: '진약수 합을 계속 구하면 결국 끝날까?',
    rule: '수의 진약수 합을 구하고, 그 결과로 다시 진약수 합을 구하기를 반복합니다. 0에 닿거나, 같은 수가 다시 나오면(순환) 멈춥니다.',
    prompt: '12, 25, 95는 각각 어떻게 끝날까요? 276에서 출발하면 어떻게 될까요?',
    guide: '<p>카탈랑과 딕슨은 모든 약수합 수열이 결국 0이 되거나 순환한다고 예상했습니다. 반대로 끝없이 커지는 수열도 있을 것이라는 예상(가이–셀프리지)도 있습니다.</p><p>276은 결말을 모르는 가장 작은 출발 수입니다. 2000단계 넘게 계산해 수가 200자리를 넘었지만 아직 끝나지 않았습니다. 이 실험은 100억을 넘으면 멈춥니다.</p>',
    source: mw('AliquotSequence'),
    params: {
      inputs: [{name: 'n', label: '출발할 수', min: 2, max: 2000, initial: 12}, {name: 'limit', label: '최대 단계', min: 10, max: 120, initial: 60}],
      button: '따라가기',
      compute: ({n, limit}) => aliquot(n, limit),
      render({values, end}, {n}) {
        const why = {zero: '0에 닿아 끝났습니다.', cycle: values.at(-1) + '이 다시 나와 순환합니다' + (values.at(-1) === values.at(-2) ? ' (완전수).' : '.'), big: '수가 100억을 넘어 멈췄습니다.', limit: '정한 단계 안에 끝나지 않았습니다.'}[end];
        return {metric: n + '에서 ' + (values.length - 1) + '단계 · ' + why,
          html: axisChart({series: [{points: values.map((v, i) => [i, v]).filter(p => p[1] > 0), label: '출발 ' + n, updown: true}], xLabel: '단계', yLabel: '값', log: true, aria: '약수합 수열'})
            + (end === 'zero' ? '<p class="muted">소수의 진약수는 1뿐이라 다음 값은 1, 그다음은 0입니다. 로그 눈금에는 0을 그릴 수 없어 마지막 0은 빼고 그렸습니다.</p>' : '')
            + '<details><summary>모든 단계의 값 보기</summary><p class="sequence">' + values.join(' → ') + '</p></details>'};
      },
      note: ({values, end}, {n}) => ['출발 ' + n, (values.length - 1) + '단계 · ' + {zero: '0', cycle: '순환', big: '100억 넘음', limit: '진행 중'}[end]],
      range: {bounds: [2, 2000], start: 2, end: 61, step: 1, label: '끝날 때까지 단계(60단계에서 자름)', measure: n => aliquot(n, 60).values.length - 1}
    }
  },

  weird: {
    title: '홀수 기묘수는 있을까?',
    rule: '진약수 합이 원래 수보다 큰 수를 과잉수라고 합니다. 과잉수인데 진약수 몇 개를 골라 더해서는 원래 수를 만들 수 없으면 기묘수입니다.',
    prompt: '12는 과잉수입니다. 진약수 몇 개로 12를 만들 수 있을까요? 70은 어떨까요?',
    guide: '<p>기묘수는 70, 836, 4030, …처럼 끝없이 많다고 증명되어 있습니다(1974). 그런데 지금까지 찾은 기묘수는 모두 짝수입니다.</p><p>홀수 기묘수가 있는지는 아직 모릅니다. 10²¹보다 작은 홀수 중에는 없습니다.</p>',
    source: mw('WeirdNumber'),
    params: {
      inputs: [{name: 'n', label: '검사할 수', min: 2, max: 20000, initial: 70}, {name: 'N', label: '기묘수 찾을 범위', min: 100, max: 20000, step: 100, initial: 1000}],
      button: '검사하기',
      compute: ({n, N}) => { const ds = properDivisors(n), sum = ds.reduce((a, b) => a + b, 0); return {ds, sum, pick: sum > n ? semiperfectSubset(n) : null, list: weirdUpTo(N)}; },
      render({ds, sum, pick, list}, {n, N}) {
        const kind = sum < n ? '부족수' : sum === n ? '완전수' : pick ? '과잉수 (진약수로 만들 수 있음)' : '기묘수!';
        return {metric: n + ': ' + kind,
          html: divisorBlocks(n, ds) + '<p>' + (sum <= n ? '과잉수가 아니므로 기묘수가 될 수 없습니다.' : pick ? '고른 진약수: ' + pick.join(' + ') + ' = ' + n : '진약수를 어떻게 골라도 합이 ' + n + '이 되지 않습니다.') + '</p>'
            + '<h3>' + N + '까지의 기묘수</h3>' + (list.length ? pillList(list.map(v => v + (v % 2 ? ' (홀수!)' : ''))) : '<p>없습니다.</p>')
            + (list.length ? '<p class="muted">' + list.length + '개 모두 ' + (list.every(v => v % 2 === 0) ? '짝수입니다.' : '짝수는 아닙니다.') + '</p>' : '')};
      },
      note: ({sum, pick, list}, {n, N}) => [n + ' · 범위 ' + N, (sum <= n ? '과잉수 아님' : pick ? '반완전수' : '기묘수') + ' / 기묘수 ' + list.length + '개'],
      challenge: {claim: '과잉수는 언제나 진약수 몇 개를 골라 더해 자기 자신을 만들 수 있을 것이다.', boundary: 20000, min: 2, step: 1, initial: 60, hint: '과잉수만 골라 부분합을 검사합니다.',
        evaluate: n => sigmaProper(n) > n && !isSemiperfect(n) ? n + '은 과잉수(진약수 합 ' + sigmaProper(n) + ')이지만 진약수로 ' + n + '을 만들 수 없습니다.' : null}
    }
  },

  artin: {
    title: '1/p의 순환마디가 가장 긴 소수는 끝없이 있을까?',
    rule: '1/p를 긴 나눗셈으로 계산하면 숫자가 반복됩니다. 순환마디 길이가 최대인 p − 1이 되는 소수를 찾고, 그런 소수의 비율을 봅니다.',
    prompt: '1/7 = 0.142857142857…의 순환마디는 6자리입니다. 1/11과 1/17은 어떨까요? 이런 소수는 전체 소수의 몇 %일까요?',
    guide: '<p>아르틴(1927)은 순환마디가 가장 긴 소수가 끝없이 많고, 그 비율이 약 37.4%(아르틴 상수 0.3739…)라고 예상했습니다.</p><p>1967년 훌리가 리만 가설을 넓힌 가설이 참이면 이 예상도 참임을 보였지만, 그 가설 없이 된 증명은 아직 없습니다.</p>',
    source: mw('ArtinsConjecture'),
    params: {
      inputs: [{name: 'p', label: '1/p를 볼 소수 p', min: 3, max: 9999, initial: 7}, {name: 'N', label: '비율을 셀 범위', min: 100, max: 20000, step: 100, initial: 1000}],
      button: '계산하기',
      compute({p, N}) {
        const ps = primesUpTo(N).filter(q => q > 5), pts = []; let full = 0;
        const every = Math.max(1, Math.floor(ps.length / 150));
        ps.forEach((q, i) => { if (decimalPeriod(q) === q - 1) full++; if (i % every === 0 || i === ps.length - 1) pts.push([q, full / (i + 1)]); });
        return {prime: isPrime(p), period: decimalPeriod(p), digits: decimalDigits(p, 60), full, total: ps.length, pts};
      },
      render({prime, period, digits, full, total, pts}, {p, N}) {
        const head = digits.slice(0, Math.min(period, 60)).join('');
        const line = !prime ? p + '은 소수가 아닙니다. 소수를 넣어 보세요.' : period === 0 ? '1/' + p + '은 유한소수입니다.'
          : '1/' + p + ' = 0.<span class="hl">' + head + '</span>' + (period > 60 ? '…' : '') + ' (순환마디 ' + period + '자리' + (period === p - 1 ? ', 최대!' : ', 최대는 ' + (p - 1) + '자리') + ')';
        return {metric: N + '까지 소수 ' + total + '개 중 순환마디가 최대인 소수 ' + full + '개 (' + (100 * full / Math.max(total, 1)).toFixed(1) + '%)',
          html: '<p class="sequence">' + line + '</p>' + axisChart({series: [{points: pts, label: '비율'}], xLabel: '소수', yLabel: '최대 순환 소수의 비율', hline: {y: 0.3739558, label: '아르틴 상수 0.374'}, aria: '순환마디가 최대인 소수의 비율'})
            + '<p class="muted">2, 3, 5는 빼고 셉니다. 범위를 넓힐수록 비율이 점선 가까이 가는지 보세요.</p>'};
      },
      note: ({period, full, total}, {p, N}) => ['1/' + p + ' · 범위 ' + N, '순환마디 ' + period + ' / 비율 ' + (100 * full / Math.max(total, 1)).toFixed(1) + '%'],
      range: {bounds: [7, 9999], start: 7, end: 66, step: 1, kind: 'bars', label: '1/p 순환마디 길이(소수 아님은 0)', measure: p => isPrime(p) ? decimalPeriod(p) : 0,
        summary: rows => '순환마디가 p − 1인 소수: ' + (rows.filter(r => r.value && r.value === r.n - 1).map(r => r.n).join(', ') || '없음')}
    }
  }
};
