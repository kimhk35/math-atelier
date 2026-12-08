// 업데이트 소식(/updates/)에 탐구실험실 고도화 소식을 원론 소식 바로 아래에 넣는다.
// integrate-euclid.cjs 뒤에 실행해야 한다(원론 칸이 먼저 있어야 그 아래에 붙는다).
const fs = require('node:fs');
const path = require('node:path');

const RELEASE = { iso: '2026-12-08', ko: '2026년 12월 8일', short: '12월 8일' };
const file = path.join('public', 'updates', 'index.html');

function insert(text, anchor, replacement) {
  if (!text.includes(anchor)) throw Error('Missing updates anchor: ' + anchor);
  if (text.indexOf(anchor) !== text.lastIndexOf(anchor)) throw Error('Updates anchor is not unique: ' + anchor);
  return text.replace(anchor, () => replacement);
}

let s = fs.readFileSync(file, 'utf8');
if (!s.includes('id="inquiry-labs"')) {
  const tocAnchor = '<a href="#euclid">' + RELEASE.short + ' / 유클리드 원론 증명 탐구실</a>';
  s = insert(s, tocAnchor, tocAnchor + '<a href="#inquiry-labs">' + RELEASE.short + ' / 난제실험실·역설 시험실·학습자료실</a>');
  const section =
    '<section class="day" id="inquiry-labs"><h2><time datetime="' + RELEASE.iso + '">' + RELEASE.ko + '</time> <small>난제실험실·역설 시험실·탐구 학습자료실</small></h2>' +
    '<p>특별관의 난제실험실과 역설 시험실이 각각 50개 주제로 늘었습니다. 난제실험실에서는 <a href="/conjecture-lab/#collatz">콜라츠 추측</a>, <a href="/conjecture-lab/#goldbach">골드바흐 추측</a>처럼 수열·소수·도형에 숨은 규칙을 값을 바꿔 가며 그래프와 그림으로 찾아봅니다. 역설 시험실에서는 <a href="/paradox-lab/#monty">몬티 홀 문제</a>, <a href="/paradox-lab/#birthday">생일 역설</a>, <a href="/paradox-lab/#braess">브라에스 역설</a>처럼 직관과 어긋나는 결과를 먼저 예상하고 실험값과 비교해 봅니다. 두 실험실 모두 주제 이름이나 초성으로 찾을 수 있습니다.</p>' +
    '<p>새로 연 탐구 학습자료실에는 100개 주제마다 개념 한 장, 학생용 활동지, 교사용 예상 답·오개념·발문, 15분·45분 수업 흐름이 있습니다. 주제 하나만, 또는 전체를 A4로 인쇄할 수 있고, 실험 화면의 「이 주제 학습자료」에서 바로 건너갈 수 있습니다.</p>' +
    '<p><a class="an-more" href="/conjecture-lab/">난제실험실 열기</a> · <a class="an-more" href="/paradox-lab/">역설 시험실 열기</a> · <a class="an-more" href="/inquiry-materials/">탐구 학습자료실 열기</a></p></section>';
  s = insert(s, '<section class="day" id="pythagoras-lab">', section + '<section class="day" id="pythagoras-lab">');
  fs.writeFileSync(file, s);
}
