// 난제실험실 50주제. status: U 미해결 / S 해결 / X 반증 / V 검증 중. engine: 실험 틀 이름.
// 문장 칸(title·rule·prompt·guide·source)이 있는 주제만 실험이 열린다(ready). 나머지는 '준비 중'.
import b1 from './conj/b1.mjs';
import b2 from './conj/b2.mjs';
import b3 from './conj/b3.mjs';
import b4 from './conj/b4.mjs';
import b5 from './conj/b5.mjs';
const T = (id, name, group, status, engine, extra = {}) => ({id, name, group, status, engine, ...extra});

export const groups = ['소수', '수열', '약수', '정수 방정식', '도형', '색칠·조합'];

const list = [
  T('collatz', '콜라츠 추측', '수열', 'U', 'sequence'),
  T('goldbach', '골드바흐 추측', '소수', 'U', 'checker'),
  T('twins', '쌍둥이 소수 추측', '소수', 'U', 'sieve'),
  T('perfect', '홀수 완전수', '약수', 'U', 'checker'),
  T('mersenne', '메르센 소수는 끝없이 있을까', '소수', 'U', 'checker'),
  T('fermat-prime', '페르마 소수는 5개뿐일까', '소수', 'U', 'checker'),
  T('legendre', '르장드르 추측: 제곱수 사이의 소수', '소수', 'U', 'count'),
  T('landau-n2', 'n²+1 꼴 소수 (란다우 문제)', '소수', 'U', 'sieve'),
  T('sophie-germain', '소피 제르맹 소수', '소수', 'U', 'checker'),
  T('polignac', '폴리냐크 추측: 소수 간격 2k', '소수', 'U', 'count'),
  T('andrica', '안드리카 추측: √소수의 간격', '소수', 'U', 'count'),
  T('cramer', '크라메르 추측: 가장 큰 소수 간격', '소수', 'U', 'count'),
  T('gilbreath', '길브레스 추측: 차이의 차이', '수열', 'U', 'sequence'),
  T('lychrel', '196 회문 문제 (라이크렐 수)', '수열', 'U', 'sequence'),
  T('brocard', '브로카르 문제 n!+1=m²', '정수 방정식', 'U', 'search'),
  T('erdos-straus', '에르되시–슈트라우스: 4/n 단위분수', '정수 방정식', 'U', 'search'),
  T('amicable', '홀수·짝수 친화수 쌍', '약수', 'U', 'checker'),
  T('aliquot', '약수합 수열과 276의 운명', '수열', 'U', 'sequence'),
  T('weird', '홀수 기묘수', '약수', 'U', 'checker'),
  T('artin', '순환소수 주기가 가장 긴 소수 (아르틴)', '소수', 'U', 'checker'),
  T('ulam', '울람 나선의 대각선', '소수', 'U', 'sieve'),
  T('riemann', '리만 가설: 소수 세기 π(x)', '소수', 'U', 'count'),
  T('prime-race', '소수 경주 4k+1 대 4k+3', '소수', 'S', 'count', {year: 1914}),
  T('normal-pi', 'π의 숫자는 고르게 나올까 (정규수)', '수열', 'U', 'count'),
  T('euler-brick', '완전 직육면체 (오일러 벽돌)', '정수 방정식', 'U', 'search'),
  T('congruent', '합동수 문제', '정수 방정식', 'U', 'search'),
  T('beal', '빌 추측 aˣ+bʸ=cᶻ', '정수 방정식', 'U', 'search'),
  T('hadwiger-nelson', '단위 거리 색칠 (하드비거–넬슨)', '색칠·조합', 'U', 'coloring'),
  T('inscribed-square', '곡선 위 정사각형 (톱리츠)', '도형', 'U', 'geometry'),
  T('ramsey', '램지 수 R(5,5)', '색칠·조합', 'U', 'coloring'),
  T('happy-ending', '해피 엔딩 문제: 볼록 다각형', '도형', 'U', 'geometry'),
  T('distinct-distances', '서로 다른 거리 문제 (에르되시)', '도형', 'U', 'geometry'),
  T('golomb', '골롬 자', '색칠·조합', 'U', 'search'),
  T('addition-chain', '덧셈 사슬 (숄츠 추측)', '수열', 'U', 'search'),
  T('repunit', '렙유닛 소수 11, 1111…', '소수', 'U', 'checker'),
  T('moving-sofa', '이동 소파 문제', '도형', 'V', 'geometry', {year: 2024}),
  T('fermat-last', '페르마의 마지막 정리', '정수 방정식', 'S', 'search', {year: 1995}),
  T('four-color', '4색 정리', '색칠·조합', 'S', 'coloring', {year: 1976}),
  T('kepler', '케플러 추측: 구 쌓기', '도형', 'S', 'geometry', {year: 1998}),
  T('catalan', '카탈란 추측: 8과 9', '정수 방정식', 'S', 'search', {year: 2002}),
  T('bertrand', '베르트랑 공준', '소수', 'S', 'count', {year: 1852}),
  T('konigsberg', '쾨니히스베르크의 다리', '색칠·조합', 'S', 'coloring', {year: 1736}),
  T('trisection', '각의 3등분·원적 불가능', '도형', 'S', 'geometry', {year: 1837}),
  T('pythagorean-coloring', '피타고라스 세 쌍 두 색 칠하기', '색칠·조합', 'S', 'coloring', {year: 2016}),
  T('euler-powers', '오일러 거듭제곱 합 추측', '정수 방정식', 'X', 'search', {year: 1966}),
  T('polya', '폴리아 추측', '약수', 'X', 'count', {year: 1958}),
  T('mertens', '메르텐스 추측', '약수', 'X', 'count', {year: 1985}),
  T('tsp', '외판원 문제와 P 대 NP', '색칠·조합', 'U', 'coloring'),
  T('collatz-cousins', '콜라츠의 사촌들 (3n−1, 5n+1)', '수열', 'U', 'sequence'),
  T('euclid-primes', '소수는 끝없이 많다 (유클리드)', '소수', 'S', 'checker', {year: -300})
];

// 묶음 파일의 내용(문장·실험 설정)을 id로 합친다.
const details = Object.assign({}, b1, b2, b3, b4, b5);
export const topics = list.map(t => ({...t, ...(details[t.id] || {})}));
