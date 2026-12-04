"""Classroom appendix shared by the single-file reader and print edition."""
from html import escape
import re

SCRIPTS = ('kit', 'plane', 'ratios', 'number', 'space', 'widget')
TITLE = '교실 탐구 활동'
INTRO = ('한 권에서 한 명제씩 골라 길이와 각도와 수를 바꾸어 보는 수업 활동을 구성했다. '
         '도형에 나타날 결과를 먼저 예상한 뒤 실제 수치와 비교해 보자. '
         '각 활동의 본문 링크에서 유클리드가 그 관계를 어떻게 증명했는지 확인할 수 있다.')
CREDIT = ('탐구 도형과 질문과 풀이 예시는 이 판을 위해 만든 현대 수업 자료다. '
          '각 활동의 권 번호와 명제 번호는 근거가 되는 원론 본문을 가리킨다.')

# A second numerical or geometric problem for independent transfer.
# Its values are deliberately stated explicitly and do not depend on a slider.
PRACTICE = {
    '1.47': (
        '빗변이 13이고 한 직각변이 5인 직각삼각형이 있다. 다른 직각변 위 정사각형의 넓이와 그 변의 길이를 구해 보자.',
        '빗변 위 정사각형의 넓이는 169다. 주어진 직각변 위 정사각형의 넓이 25를 빼면 다른 직각변 위 정사각형의 넓이는 144다. 그 변의 길이는 √144 = 12다.',
        '학생이 넓이 144와 길이 12를 구분하고 두 넓이의 차를 구한 이유를 설명하는지 살핀다.'),
    '2.4': (
        '길이 9인 선분을 길이 4와 5로 나누었다. 전체 선분 위의 정사각형을 네 조각으로 나누어 넓이를 확인해 보자.',
        '한 변이 4인 정사각형의 넓이는 16이다. 한 변이 5인 정사각형의 넓이는 25다. 나머지 두 직사각형은 각각 4 × 5 = 20이므로 전체 넓이는 16 + 25 + 20 + 20 = 81이다.',
        '학생이 식의 2 × 4 × 5를 도형에 있는 서로 다른 두 부분과 대응시키는지 살핀다.'),
    '3.20': (
        '작은 호 BC에 대한 중심각이 128°다. 큰 호 BC 위에 점 A를 잡으면 ∠BAC는 얼마인가?',
        '∠BAC가 바라보는 호도 같은 작은 호 BC다. 중심각은 같은 호를 보는 원주각의 두 배이므로 ∠BAC = 128° ÷ 2 = 64°다.',
        '점 A를 옮겨도 그 원주각이 바라보는 호가 같은지 먼저 확인하게 한다.'),
    '4.15': (
        '원에 내접하는 정육각형의 둘레가 42다. 원의 지름은 얼마인가?',
        '중심에서 이웃한 두 꼭짓점까지 이으면 중심각은 360° ÷ 6 = 60°다. 이등변삼각형의 나머지 두 각도 각각 60°이므로 세 변이 같다. 정육각형의 한 변은 42 ÷ 6 = 7이다. 반지름도 7이므로 지름은 14다.',
        '정육각형의 한 변이 반지름과 같다는 결론을 삼각형의 각을 근거로 설명하게 한다.'),
    '5.15': (
        '두 길이가 6과 10이다. 둘을 모두 3배 또는 모두 5배로 만들면 처음의 비와 어떤 관계가 생기는가?',
        '6과 10의 비는 3 대 5다. 세 배한 길이 18과 30의 비도 3 대 5다. 다섯 배한 길이 30과 50의 비도 3 대 5다. 두 항에 같은 양의 정수배를 적용했으므로 그 배수를 약분할 수 있다.',
        '같은 배수를 두 양 모두에 적용했다는 조건을 학생이 명시하는지 살핀다.'),
    '6.2': (
        '삼각형 ABC에서 D는 변 AB 위에 있고 E는 변 AC 위에 있다. DE와 BC가 평행하다. AD = 4이고 DB = 6이며 AE = 6일 때 EC를 구해 보자.',
        '평행선이 두 변을 같은 비로 나누므로 AD 대 DB와 AE 대 EC가 같다. 따라서 4 대 6은 6 대 EC와 같고 4 × EC = 36이다. EC = 9다. 거꾸로 4 대 6과 6 대 9가 같으면 DE와 BC가 평행하다는 결론도 얻는다.',
        '분할된 조각의 대응 순서를 먼저 표시하게 한다.'),
    '7.2': (
        '84와 30의 최대공약수를 나눗셈으로 구하고 마지막 나머지가 왜 답인지 설명해 보자.',
        '84 = 2 × 30 + 24이고 30 = 1 × 24 + 6이다. 24 = 4 × 6이므로 마지막 0이 아닌 나머지는 6이다. 각 단계에서 두 수의 공약수는 다음 두 수의 공약수와 같다. 따라서 처음 두 수의 최대공약수도 6이다.',
        '나머지가 0이 된 단계에서 직전의 양의 나머지를 선택하는지 확인한다.'),
    '8.11': (
        '제곱수 16과 100 사이의 비례중항을 구해 보자.',
        '16 = 4²이고 100 = 10²이므로 두 변 4와 10의 곱은 40이다. 16 대 40과 40 대 100은 모두 2 대 5다. 두 비가 같으므로 40이 비례중항이며 40² = 16 × 100도 성립한다.',
        '두 비를 실제로 비교하게 해 산술평균과 비례중항이 어떤 조건에서 나오는지 살핀다.'),
    '9.20': (
        '연속해서 고르지 않은 세 소수 3과 5와 11에도 같은 방법을 적용할 수 있을까? 그 목록에 없는 소수를 찾아보자.',
        '3 × 5 × 11 + 1 = 166이다. 166은 3과 5와 11 중 어느 것으로 나누어도 1이 남는다. 166 = 2 × 83이므로 2와 83은 모두 목록에 없는 소수다. 이 방법은 처음부터 연이어 고른 소수 목록에만 국한되지 않는다.',
        '만든 수가 반드시 소수라고 단정하는지 확인하고 나머지와 소인수를 구분해 보게 한다.'),
    '10.9': (
        '두 정사각형의 넓이비가 4 대 9인 경우와 2 대 1인 경우를 비교해 보자. 어느 경우에 두 변을 같은 길이 단위로 잴 수 있는가?',
        '4 대 9는 2² 대 3²이므로 변의 비는 2 대 3이고 공통 단위가 있다. 2 대 1의 경우 변의 비는 √2 대 1이다. √2 = p/q를 기약분수로 놓으면 p² = 2q²에서 p가 짝수다. p = 2k를 대입하면 q² = 2k²여서 q도 짝수다. 이는 기약 조건과 모순이므로 이 경우 두 변에는 공통 단위가 없다.',
        '넓이비가 정수의 비라는 사실과 제곱수끼리의 비가 된다는 조건을 구별하는지 살핀다.'),
    '11.4': (
        '직사각형의 한 꼭짓점 O에서 세운 막대 OP가 O의 두 모서리 각각과 직각을 이룬다. 평면 위의 대각선 OA가 5이고 OP가 12일 때 PA를 구해 보자.',
        '두 모서리는 O에서 만나므로 막대는 직사각형이 놓인 평면에 수직이다. 따라서 OP와 OA가 이루는 각도 90°다. 직각삼각형 POA에서 PA² = 12² + 5² = 169이므로 PA = 13이다.',
        '두 모서리가 같은 평면 위에서 수선의 발 O를 지나고 서로 다른 방향을 이룬다는 조건을 찾게 한다.'),
    '12.2': (
        '두 원의 지름이 각각 6과 9다. 작은 원의 넓이가 12일 때 큰 원의 넓이를 구해 보자.',
        '지름의 비는 2 대 3이고 넓이의 비는 4 대 9다. 큰 원의 넓이는 12 × 9 ÷ 4 = 27이다. 두 넓이에 같은 원주율 인수가 들어가므로 원주율의 근삿값은 필요하지 않다.',
        '지름이 1.5배가 되었을 때 넓이가 2.25배가 되는 이유를 설명하게 한다.'),
    '13.18': (
        '반지름이 3인 같은 구에 정육면체와 정팔면체를 각각 내접시킨다. 두 입체 가운데 어느 쪽의 모서리가 더 긴가?',
        '구의 지름은 6이다. 정육면체의 모서리를 a라 하면 공간대각선이 6이므로 3a² = 36이다. 정팔면체의 같은 평면 위 네 꼭짓점은 대각선이 6인 정사각형을 이룬다. 그 모서리를 b라 하면 2b² = 36이다. 따라서 a² = 12이고 b² = 18이므로 정팔면체의 모서리가 더 길다.',
        '두 입체에 같은 외접구를 쓴다는 조건을 확인하고 길이의 제곱으로 비교한 이유를 말하게 한다.')
}

def anchor(key):
    return 'activity-'+key.replace('.', '-')

def referenced_title(book):
    key=book['activity']['id']
    return book['roman']+'.'+key.split('.')[1]

def css(base):
    source=(base/'labs'/'widget.css').read_text()
    return source+"""
.activity-route{margin:4rem 0;scroll-margin-top:4.1rem}
.activity-intro{max-width:52rem}.activity-list{list-style:none;padding:0;columns:2;column-gap:2rem}.activity-list li{break-inside:avoid;margin:.3em 0}.activity-list a,.activity-tools a{text-decoration-thickness:1px;text-underline-offset:4px}
.activity-card{padding:3rem 0;border-top:1px solid var(--line);scroll-margin-top:4.5rem}.activity-card h3{margin:.35rem 0 .3rem}.activity-card h4{font-size:1.13rem;margin:1.6rem 0 .4rem;color:var(--pine)}.activity-card p{margin:.5rem 0}.activity-card .activity-tools{margin:.7rem 0 1.2rem}
.activity-preview{padding:1.2rem;background:#f1f3ec;border:1px solid var(--line);border-radius:.5rem}.activity-preview figure{background:#fff;border:0}.activity-preview figure svg{max-height:310px}.activity-preview dl{display:grid;grid-template-columns:repeat(auto-fit,minmax(9rem,1fr));gap:.65rem}.activity-preview dl div{border-left:2px solid #7c9785;padding-left:.65rem}.activity-preview dt{color:var(--faint);font:0.8rem EH,system-ui}.activity-preview dd{margin:0;font:1rem EK,serif}
.activity-output .activity-live{display:none}.activity-output.enhanced .activity-live{display:block}.activity-output.enhanced .activity-preview{display:none}
.activity-card details{border-left:3px solid #b5905f;padding:.4rem 1rem;margin:.7rem 0}.activity-card summary{font-family:EH,system-ui;color:var(--pine);cursor:pointer}.activity-card .teacher{margin:1rem 0;color:var(--faint)}
@media(max-width:680px){.activity-list{columns:1}.activity-card{padding:2rem 0}.activity-preview{padding:.75rem}}
@media print{.activity-route,.activity-card{break-before:page}.activity-output .activity-live,.activity-output.enhanced .activity-live{display:none!important}.activity-output .activity-preview,.activity-output.enhanced .activity-preview{display:block!important}.activity-card details>p{display:block}.activity-tools{display:none}.activity-preview{background:white}.activity-card,.activity-route{padding:0;margin:1rem 0}}
"""

def scripts(base):
    parts=[]
    for name in SCRIPTS:
        text=(base/'labs'/(name+'.js')).read_text()
        text=re.sub('</script',lambda _:r'<\/script',text,flags=re.I)
        parts.append('<script data-ebook-module="'+name+'">'+text+'</script>')
    parts.append("""<script>
(function () {
  var blocks = Array.from(document.querySelectorAll('[data-ebook-lab]'));
  function start(block) {
    if (block.classList.contains('enhanced')) return;
    var host = block.querySelector('.activity-live');
    try {
      globalThis.EuclidLabWidget.mount(host, block.dataset.ebookLab);
      if (host.querySelector('svg') && host.querySelector('input,select,button')) {
        block.classList.add('enhanced');
      }
    } catch (error) {
      host.replaceChildren();
    }
  }
  if ('IntersectionObserver' in window) {
    var observer = new IntersectionObserver(function (entries) {
      for (var entry of entries) if (entry.isIntersecting) {
        start(entry.target);
        observer.unobserve(entry.target);
      }
    }, {rootMargin:'350px'});
    blocks.forEach(function (block) { observer.observe(block); });
  } else {
    blocks.forEach(start);
  }
})();
</script>""")
    return '\n'.join(parts)

def html(books):
    e=lambda t:escape(str(t),quote=True)
    out=['<section class="activity-route" id="activities"><div class="eyebrow">수업용 부록</div><h2>'+TITLE+'</h2>',
         '<p class="activity-intro">'+e(INTRO)+'</p><p class="activity-intro">'+e(CREDIT)+'</p><ul class="activity-list">']
    for book in books:
        lab=book['activity']
        out.append('<li><a href="#'+anchor(lab['id'])+'">'+e(referenced_title(book))+'　'+e(lab['title'])+'</a></li>')
    out.append('</ul>')
    for book in books:
        lab=book['activity'];key=lab['id'];ordinal=referenced_title(book);model=lab['example']
        question,solution,criterion=PRACTICE[key]
        out.extend(['<article class="activity-card" id="'+anchor(key)+'"><div class="eyebrow">수업 활동 / '+e(ordinal)+'</div>',
                    '<h3>'+e(lab['title'])+'</h3><p class="activity-tools"><a href="#p-'+key.replace('.','-')+'">'+e(ordinal)+' 본문과 증명</a>　/　<a href="#activities">활동 차례</a></p>',
                    '<h4>탐구 질문</h4><p>'+e(lab['question'])+'</p>',
                    '<div class="activity-output" data-ebook-lab="'+key+'"><div class="activity-preview"><h4>기본값으로 살펴보기</h4>',
                    '<p>'+e(lab['instruction'])+'</p><p>'+e(lab['settings'])+'</p><figure>'+model['svg']+'</figure><dl>'])
        for f in model['facts']:
            out.append('<div><dt>'+e(f['label'])+'</dt><dd>'+e(f['value'])+'</dd></div>')
        out+=['</dl><p>'+e(model['description'])+'</p></div><div class="activity-live"></div></div>',
              '<h4>관계 해석</h4><p>'+e(lab['explanation'])+'</p><h4>도전 문제</h4><p>'+e(lab['challenge'])+'</p><details><summary>도전 문제 풀이</summary><p>'+e(lab['answer'])+'</p></details>',
              '<h4>다른 조건에 적용하기</h4><p>'+e(question)+'</p><details><summary>풀이 예시</summary><p>'+e(solution)+'</p></details>',
              '<p class="teacher"><b>교사 관찰 기준</b>　'+e(criterion)+'</p></article>']
    out.append('</section>')
    return '\n'.join(out)
