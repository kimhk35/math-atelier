// 역설 시험실 50주제. engine: 실험 틀 이름. 문장 칸이 있는 주제만 실험이 열린다(ready).
import b1 from './para/b1.mjs';
import b1b from './para/b1b.mjs';
import b2 from './para/b2.mjs';
import b3 from './para/b3.mjs';
import b4 from './para/b4.mjs';
import b5 from './para/b5.mjs';
const T = (id, name, group, engine, extra = {}) => ({id, name, group, engine, ...extra});

export const groups = ['확률·통계', '선택·사회', '무한·극한', '도형 착시', '논리'];

const list = [
  T('monty', '몬티 홀', '확률·통계', 'game'),
  T('birthday', '생일 역설', '확률·통계', 'probability'),
  T('simpson', '심슨의 역설', '확률·통계', 'mosaic'),
  T('two-child', '두 아이 문제', '확률·통계', 'probability'),
  T('bertrand-box', '베르트랑의 상자', '확률·통계', 'probability'),
  T('bertrand-chord', '베르트랑의 현 역설', '확률·통계', 'geometry'),
  T('st-petersburg', '상트페테르부르크 역설', '확률·통계', 'game'),
  T('two-envelopes', '두 봉투 문제', '확률·통계', 'game'),
  T('sleeping-beauty', '잠자는 숲속의 공주 문제', '확률·통계', 'probability'),
  T('base-rate', '양성 판정의 함정 (기저율)', '확률·통계', 'mosaic'),
  T('gambler', '도박사의 오류', '확률·통계', 'probability'),
  T('penney', '페니 게임: 동전 무늬 대결', '확률·통계', 'game'),
  T('efron-dice', '돌고 도는 주사위 (비추이)', '확률·통계', 'game'),
  T('parrondo', '파론도 역설: 지는 게임 둘로 이기기', '확률·통계', 'game'),
  T('friendship', '친구 역설', '확률·통계', 'probability'),
  T('bus-waiting', '버스 기다림 역설', '확률·통계', 'probability'),
  T('survivorship', '살아 돌아온 비행기 (생존 편향)', '확률·통계', 'mosaic'),
  T('berkson', '버크슨 역설', '확률·통계', 'mosaic'),
  T('regression', '평균으로의 회귀', '확률·통계', 'probability'),
  T('coupon', '쿠폰 모으기', '확률·통계', 'probability'),
  T('benford', '벤포드 법칙', '확률·통계', 'probability'),
  T('three-prisoners', '세 죄수 문제', '확률·통계', 'probability'),
  T('elevator', '엘리베이터 역설', '확률·통계', 'probability'),
  T('condorcet', '콩도르세 투표 역설', '선택·사회', 'logic'),
  T('voting-methods', '투표 방식이 바꾸는 당선자', '선택·사회', 'logic'),
  T('alabama', '앨라배마 역설: 의석 배분', '선택·사회', 'mosaic'),
  T('braess', '길을 늘렸더니 더 막힘 (브라에스)', '선택·사회', 'geometry'),
  T('prisoners-dilemma', '반복하는 죄수의 딜레마', '선택·사회', 'game'),
  T('zeno', '제논의 이분법', '무한·극한', 'infinite'),
  T('achilles', '아킬레스와 거북', '무한·극한', 'infinite'),
  T('arrow', '날아가는 화살', '무한·극한', 'infinite'),
  T('hilbert-hotel', '힐베르트 호텔', '무한·극한', 'infinite'),
  T('galileo', '갈릴레오 역설: 제곱수와 자연수', '무한·극한', 'infinite'),
  T('point-nine', '0.999…=1', '무한·극한', 'infinite'),
  T('grandi', '그란디 급수 1−1+1−…', '무한·극한', 'infinite'),
  T('riemann-rearrange', '순서를 바꾸면 합이 바뀐다 (리만)', '무한·극한', 'infinite'),
  T('book-stack', '책 쌓기와 조화급수', '무한·극한', 'infinite'),
  T('ant-rope', '고무줄 위의 개미', '무한·극한', 'infinite'),
  T('gabriel-horn', '가브리엘의 나팔', '무한·극한', 'infinite'),
  T('koch', '코흐 눈송이', '무한·극한', 'infinite'),
  T('coastline', '해안선 역설', '무한·극한', 'infinite'),
  T('cantor', '칸토어의 대각선', '무한·극한', 'logic'),
  T('staircase', '계단 역설 (√2=2?)', '도형 착시', 'geometry'),
  T('missing-square', '사라진 한 칸 퍼즐', '도형 착시', 'geometry'),
  T('coin-rotation', '동전 돌리기 역설', '도형 착시', 'geometry'),
  T('aristotle-wheel', '아리스토텔레스의 바퀴', '도형 착시', 'geometry'),
  T('rope-earth', '지구 둘레 밧줄 1 m', '도형 착시', 'geometry'),
  T('liar-barber', '거짓말쟁이·이발사 (러셀)', '논리', 'logic'),
  T('surprise-exam', '예고 없는 시험', '논리', 'logic'),
  T('sorites', '모래 무더기 역설', '논리', 'logic')
];

// 묶음 파일의 내용(문장·실험 설정)을 id로 합친다.
const details = Object.assign({}, b1, b1b, b2, b3, b4, b5);
export const topics = list.map(t => ({...t, ...(details[t.id] || {})}));
