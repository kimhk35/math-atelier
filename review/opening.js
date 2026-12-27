const prompts={
 "alg-cosine-law": [
  "세 변의 길이로 가장 큰 각이 예각인지 직각인지 둔각인지 구별해 보세요.",
  "Use the side lengths to classify the largest angle as acute or right or obtuse."
 ],
 "geo-hyperbola": [
  "두 기지국이 동시에 신호를 보냅니다. 두 신호의 속력이 같을 때 도착 시간 차가 일정한 점들의 자취는 무엇일까요? 시간 차가 0인 경우도 비교하세요.",
  "Two stations emit signals together at the same speed. Describe the locus for a fixed difference in arrival times. What if the difference is zero?"
 ],
 "geo-dihedral": [
  "정육면체에서 밑면의 한 모서리와 그에 평행한 윗면의 맞은편 모서리를 지나는 평면은 밑면과 몇 도를 이룰까요?",
  "What angle does the base of a cube make with the plane through a base edge and the parallel opposite edge on the top face?"
 ],
 "geo-dot-product": [
  "두 벡터의 내적이 0일 때 두 벡터가 모두 영벡터가 아니면 어떤 관계일까요? 하나가 영벡터라면 어떨까요?",
  "If two nonzero vectors have zero dot product what is their angle? What changes if one is the zero vector?"
 ],
 "calc-volume-slice": [
  "같은 위치에서 단면의 지름이 밑면의 폭과 같은 반원 대신 원을 세우면 단면적과 부피는 각각 몇 배가 될까요?",
  "Replace each semicircular slice by a circle with the same diameter. By what factor do the area and volume change?"
 ],
 "calc-implicit": [
  "원 x² + y² = r²에서 y ≠ 0인 점의 접선 기울기를 구하세요. y = 0인 두 점에서는 접선이 어느 방향일까요?",
  "Find the tangent slope on a circle of radius r > 0 where y ≠ 0. What is the tangent direction at the two points with y = 0?"
 ],
 "pst-rep-perm": [
  "숫자 1과 2와 3을 중복해서 쓸 수 있습니다. 네 자리 비밀번호는 모두 몇 개일까요?",
  "How many four-digit codes can you make from the digits 1 through 3 if repeats are allowed?"
 ],
 "pst-rep-comb": [
  "같은 종류의 사탕 5개를 세 사람에게 나누는 방법은 몇 가지일까요? 받지 못하는 사람도 있을 수 있습니다.",
  "How many ways can you distribute five identical sweets among three people if a person may receive none?"
 ],
 "pst-venn": [
  "공정한 주사위 두 개를 독립적으로 한 번씩 던질 때 6이 적어도 한 번 나올 확률을 여사건으로 구하세요.",
  "Roll two fair dice independently. Use the complement to find the probability of at least one six."
 ],
 "pst-independence": [
  "서로 배반인 두 사건의 확률이 모두 양수라면 두 사건이 독립일 수 있을까요? 한 사건의 확률이 0이면 어떨까요?",
  "Can disjoint events of positive probability be independent? What if one event has probability zero?"
 ],
 "pst-trials": [
  "공정한 동전을 독립적으로 5번 던질 때 앞면이 정확히 3번 나올 확률은 얼마일까요?",
  "A fair coin is tossed independently five times. What is the probability of exactly three heads?"
 ],
 "pst-continuous": [
  "버스는 정확히 10분마다 옵니다. 승객이 두 버스 사이에 균일하게 임의의 시각에 도착할 때 5분 이상 기다릴 확률은 얼마일까요?",
  "A bus comes every 10 minutes. If a passenger arrives uniformly at random between buses what is the probability of waiting at least five minutes?"
 ],
 "pst-normal": [
  "키가 평균 170 cm이고 표준편차가 6 cm인 정규분포를 따른다고 가정합니다. 키가 182 cm 이상인 비율은 몇 %쯤일까요?",
  "Assume a normal height distribution with mean 170 cm and standard deviation 6 cm. What percentage are at least 182 cm tall?"
 ],
 "pst-proportion": [
  "1000명을 독립적으로 뽑은 표본조사에서 표본비율이 50%일 때 95% 신뢰구간의 오차 한계가 약 ±3.1%p인 이유를 계산해 보세요.",
  "For 1000 independent observations with a sample proportion of 50% explain the approximate 95% margin of error of 3.1 percentage points."
 ],
 "m1-sphere-volume": [
  "구의 반지름은 r입니다. 원뿔과 원기둥은 밑면의 반지름이 r이고 높이가 2r입니다. 세 입체의 부피비가 원뿔부터 구와 원기둥 순서로 1 : 2 : 3인 까닭을 설명해 보세요.",
  "A sphere has radius r. A cone and a cylinder each have base radius r and height 2r. Why are the volumes of cone to sphere to cylinder in the ratio 1 : 2 : 3?"
 ],
 "m3-horizon": [
  "전망대가 지구 반지름에 비해 매우 낮다고 가정합니다. 높이를 4배로 하면 수평선까지의 직선거리는 약 몇 배가 될까요?",
  "For a lookout much lower than Earth's radius what is the approximate factor of change in the line-of-sight distance to the horizon if its height quadruples?"
 ],
 "m3-concyclic": [
  "축구 골대의 양 끝을 바라보는 각이 같은 운동장 안의 점들은 어떤 곡선 위에 놓일까요?",
  "On what curve do points on the field lie if the two goalposts subtend a fixed angle?"
 ],
 "lab-morley": [
  "어떤 각은 자와 컴퍼스만으로 삼등분할 수 있습니다. 임의의 각에 대해 쓸 수 있는 작도법이 없다는 사실은 이 정리와 어떻게 다를까요?",
  "Some angles can be trisected with straightedge and compass. Why does the absence of a general construction not contradict the theorem?"
 ],
 "lab-birthday": [
  "25명의 생일이 서로 독립이고 365일에 균일하게 분포한다고 가정합니다. 생일이 같은 두 사람이 적어도 한 쌍 있을 확률은 얼마일까요?",
  "Assume 25 independent birthdays uniformly distributed over 365 days. What is the probability of at least one matching pair?"
 ],
 "lab-random-walk": [
  "매번 같은 확률로 좌우 한 칸씩 독립적으로 100걸음 걷습니다. 최종 위치를 제곱한 값의 평균에 제곱근을 씌우면 이론상 얼마일까요? 거리의 평균과도 비교하세요.",
  "Walk 100 independent steps left or right with equal probabilities. Find the theoretical root mean square displacement and compare it with the mean absolute displacement."
 ],
 "geo-bisector-plane": [
  "공간에서 한 직선 위에 있지 않은 세 점까지의 거리가 모두 같은 점들의 자취는 무엇일까요?",
  "What is the locus in space of points equidistant from three noncollinear points?"
 ],
 "m1-pattern": [
  "태극 문양의 색을 무시하고 원 안의 경계선만 볼 때 몇 도 돌리면 처음으로 겹칠까요? 색까지 구별할 때와 비교하세요.",
  "What is the smallest positive rotation preserving the outline and dividing curve of the taegeuk? How does the answer change if colours must match?"
 ],
 "cul-braille": [
  "점이 8개인 점자에서 아무 점도 솟지 않은 경우까지 포함하면 몇 가지 모양이 가능할까요?",
  "How many eight-dot braille patterns are possible including the blank pattern?"
 ],
 "cm1-books": [
  "모두 다른 소설책 4권과 시집 2권을 한 줄로 꽂습니다. 시집 두 권이 이웃하는 방법은 몇 가지일까요?",
  "How many arrangements of four distinct novels and two distinct poetry books in a row keep the two poetry books together?"
 ],
 "geo-cylinder-cut": [
  "반지름이 3인 원기둥을 밑면과 30°를 이루는 평면으로 자릅니다. 평면이 두 밑면과 만나지 않을 때 단면의 넓이는 얼마일까요?",
  "A plane inclined at 30° to the base cuts a cylinder of radius 3 without meeting either base. What is the section area?"
 ],
 "pst-sample-enum": [
  "1과 3과 5와 7이 적힌 공이 하나씩 있습니다. 매번 같은 확률로 한 개씩 두 번 복원추출할 때 표본평균이 4일 확률은 얼마일까요?",
  "Draw twice with replacement from four equally likely balls labelled 1 through 7 with odd numbers only. What is the probability of a sample mean of 4?"
 ],
 "pst-gacha": [
  "매번 당첨 확률이 2%인 독립시행입니다. 50번 안에 한 번 이상 당첨될 확률과 그 확률이 처음 90% 이상이 되는 횟수를 구하세요.",
  "Independent draws have a 2% chance of a win. Find the chance of at least one win in 50 draws and the first draw count to reach 90%."
 ],
 "pst-quality": [
  "초콜릿의 질량이 평균 70 g이고 표준편차가 0.6 g인 정규분포를 따릅니다. 69 g 미만인 비율은 약 몇 %일까요?",
  "Assume normally distributed masses with mean 70 g and standard deviation 0.6 g. What percentage fall below 69 g?"
 ],
 "m2-punnett": [
  "이 모형에서 두 부모가 모두 A형일 때 유전자형이 둘 다 AO인 경우와 한쪽이 AA인 경우를 비교하세요. 각각 아이가 O형일 확률은 얼마일까요?",
  "In this model compare two AO parents with two type A parents where one is AA. What is the chance of type O in each case?"
 ],
 "cm1-minmax-interval": [
  "닫힌구간의 두 끝점이 대칭축에서 같은 거리만큼 떨어져 있습니다. a의 부호에 따라 최댓값과 최솟값을 갖는 위치가 어떻게 달라질까요?",
  "The endpoints of a closed interval are equally far from the axis of symmetry. Where do the extrema occur for each sign of a?"
 ],
 "pst-binomial-lab": [
  "다항식 (a + b + c)⁴에서 a²bc의 계수는 얼마일까요? 네 인수에서 항을 고르는 방법으로 설명해 보세요.",
  "What is the coefficient of a²bc in (a + b + c)⁴? Count the choices from the four factors."
 ],
 "alg-geo-seq": [
  "두께가 0.1 mm인 종이를 접을 때마다 두께가 두 배가 된다고 가정합니다. 42번 뒤의 두께를 약 38만 km와 비교하세요.",
  "Suppose a sheet begins at 0.1 mm and doubles in thickness with each fold. Compare its thickness after 42 folds with 380000 km."
 ],
 "alg-square-sum": [
  "피라미드의 블록 수가 처음으로 1000개를 넘는 것은 몇 층일 때일까요?",
  "At what height in layers does the pyramid first exceed 1000 blocks?"
 ],
 "calc1-antiderivative": [
  "모든 실수 x에서 F′(x) = 2x이고 F(0) = 3일 때 F(x)를 구해 보세요.",
  "Find F if F′(x) = 2x for all real x and F(0) = 3."
 ],
 "calc2-inverse-deriv": [
  "점 a 근처에서 연속이고 엄격히 증가하는 함수가 f′(a) = 0을 만족합니다. 역함수의 그래프에서 대응하는 점의 접선은 어떤 방향일까요?",
  "A continuous function is strictly increasing near a and f′(a) = 0. What is the tangent direction at the corresponding point of its inverse?"
 ],
 "pst-lottery": [
  "제비 n개 중 k개가 당첨입니다. 처음 뽑은 당첨 제비를 돌려놓지 않을 때 두 번째 사람이 당첨될 조건부확률은 얼마일까요?",
  "There are k winners among n tickets with n greater than one. Given that the first ticket won and was kept what is the probability the second ticket wins?"
 ],
 "cm1-two-numbers": [
  "둘레가 20이고 넓이가 24인 직사각형의 두 변을 구하세요. 같은 둘레에서 넓이가 30인 직사각형도 가능할까요? 교점과 최대 넓이로 설명하세요.",
  "Find the sides of a rectangle with perimeter 20 and area 24. Can the same perimeter give area 30? Explain using intersections and the maximum area."
 ],
 "cm1-ineq-system": [
  "b > 0일 때 절댓값 부등식 ∣x − a∣ > b의 해가 두 구간으로 나뉘는 까닭을 수직선으로 설명하세요.",
  "Use a number line to explain why the distance from a being greater than a positive b yields two intervals."
 ],
 "calc2-geo-limit": [
  "실수 r에 대해 rⁿ/(1 + rⁿ)의 극한을 구하세요. r = −1일 때는 먼저 모든 자연수 n에서 식이 정의되는지 확인하세요.",
  "Classify the limit of rⁿ/(1 + rⁿ) for real r. For r = −1 first check whether every term is defined."
 ],
 "pst-circular": [
  "서로 다른 다섯 명 중 지정한 두 사람이 이웃하게 원탁에 앉습니다. 회전한 배치만 같게 세면 모두 몇 가지일까요?",
  "Five distinct people sit around a round table. Count the arrangements with a specified pair together when rotations alone are identified."
 ],
 "m1-seesaw": [
  "방정식의 양변에 0을 곱하면 등식은 성립합니다. 그런데 원래 방정식의 해를 구할 수 없는 까닭은 무엇일까요?",
  "Multiplying both sides of an equation by zero gives a true equality. Why does this lose information about the solutions?"
 ],
 "m2-point-nine": [
  "0.4999…에서 9만 끝없이 반복됩니다. 이 수를 유한소수로 나타내고 두 수가 같은 이유를 설명하세요.",
  "In 0.4999… only the 9 repeats. Write this number as a terminating decimal and explain the equality."
 ],
 "m2-lattice": [
  "300원권과 500원권을 개수 제한 없이 사용합니다. 100원 단위의 양의 금액 중 정확히 낼 수 없는 가장 큰 금액은 얼마일까요?",
  "Using any number of 300 and 500 won tokens what is the largest positive multiple of 100 won that cannot be paid exactly?"
 ],
 "m2-rps": [
  "네 사람이 각각 독립적으로 가위와 바위와 보 중 하나를 같은 확률로 냅니다. 모두 같거나 세 종류가 모두 나오면 무승부일 때 그 확률은 얼마일까요?",
  "Four players choose independently and uniformly in rock paper scissors. What is the probability of a draw if one or three distinct signs appear?"
 ],
 "m3-ramp": [
  "높이 1에 수평 거리 12 이상이라는 모형을 씁니다. 높이가 60 cm라면 수평 거리는 최소 몇 m일까요?",
  "In a model with horizontal run at least 12 times the rise what is the minimum run in metres for a 60 cm rise?"
 ],
 "calc2-repeating-series": [
  "0.123123…에서 123이 반복됩니다. 이 수를 등비급수로 나타내고 분수로 바꾸세요.",
  "Write 0.123123… with the block 123 repeating as a geometric series and then as a fraction."
 ],
 "calc2-xx": [
  "x > 0에서 함수 y = x^(1/x)는 어디에서 최댓값을 가질까요?",
  "On the positive real axis where does y = x^(1/x) attain its maximum?"
 ],
 "calc2-ex-ineq": [
  "y = eˣ의 x = 1에서의 접선은 y = e × x입니다. 모든 실수 x에서 eˣ ≥ e × x일까요?",
  "The tangent to y = eˣ at x = 1 is y = e × x. Is eˣ ≥ e × x for every real x?"
 ],
 "par-boy-girl": [
  "두 자녀의 성별은 각각 두 가지가 같은 확률이고 태어난 달도 균등하며 모두 독립이라고 둡니다. 적어도 한 명이 1월생 딸인 가정에서 둘 다 딸일 확률을 구해 보세요.",
  "Assume two independent children with equally likely sexes and uniform independent birth months. Given at least one daughter born in January what is the chance of two daughters?"
 ],
 "par-base-rate": [
  "가상 자료에서 1%가 대상입니다. 대상이면 양성 확률이 99%이고 대상이 아니면 1%입니다. 대상 여부가 주어졌을 때 두 결과가 독립이라면 두 번 모두 양성인 경우 대상일 확률은 얼마일까요?",
  "In a model 1% belong to a group. Positive rates are 99% inside and 1% outside. With two conditionally independent results what is the probability of membership given two positives?"
 ],
 "par-inspection": [
  "학급 크기가 서로 다른 학교에서 모든 학생에게 자기 반 인원을 물어 평균을 냅니다. 이 값이 반별 인원을 한 번씩 세어 낸 평균보다 큰 이유는 무엇일까요?",
  "Class sizes differ. Why is the mean reported by all students for their own class size greater than the mean over classes?"
 ],
 "par-coin-rotation": [
  "지구가 태양을 한 바퀴 도는 동안 태양을 기준으로 센 하루의 수와 먼 별을 기준으로 센 자전 횟수는 왜 한 번 차이가 날까요?",
  "Why is there a difference of one rotation between solar days and rotations relative to distant stars over one orbit?"
 ],
 "his-mendel": [
  "두 유전자 쌍이 독립적으로 분리되고 각 형질에 완전 우성이 나타난다고 가정합니다. AaBb끼리 교배할 때 표현형의 비가 9 : 3 : 3 : 1이 되는 까닭은 무엇일까요?",
  "With independent assortment and complete dominance why does AaBb crossed with AaBb give a phenotypic ratio of 9 : 3 : 3 : 1?"
 ],
 "his-halley": [
  "1986년에 핼리 혜성이 근일점을 지났습니다. 화면의 긴반지름으로 공전 주기를 어림해 다음 근일점 통과 연도를 예상해 보세요. 이 모형으로 가장 밝은 날까지 알 수 있을까요?",
  "Use the displayed semimajor axis to estimate the orbital period and a return to perihelion after 1986. Can this model predict the date of maximum brightness?"
 ],
 "his-minard": [
  "이 그래프에서 인원 감소가 가장 큰 구간은 어디일까요? 기온 기록과 비교하고 이 그림만으로 원인을 확정할 수 있는지 토의하세요.",
  "Where does the head count fall the most? Compare with temperature data. Can this chart establish a cause?"
 ],
 "his-sir": [
  "이 모형에서 R₀ = 3입니다. 처음에 I > 0일 때 I′가 양수가 되려면 S가 어떤 범위에 있어야 할까요?",
  "In this model R₀ = 3. For a positive initial I what range of S makes I′ positive?"
 ],
 "his-shannon": [
  "한글 음절 11172자 중 하나를 예와 아니요로 답하는 질문으로 알아냅니다. 최악의 경우에도 맞히려면 질문이 최소 몇 번 필요할까요?",
  "How many yes-or-no questions are needed in the worst case to identify one of 11172 syllables?"
 ],
 "puz-magic-square": [
  "1부터 16까지 한 번씩 쓰는 4 × 4 마방진에서 한 줄의 합은 얼마일까요?",
  "What is the magic sum of a 4 × 4 square using each integer from 1 to 16 once?"
 ],
 "puz-kaprekar": [
  "서로 다른 숫자가 적어도 두 개 있는 세 자리 수로 시작합니다. 필요하면 앞에 0을 붙여 세 자리를 유지할 때 어느 수에 도착할까요?",
  "Start with a three-digit number with at least two different digits. Pad with leading zeros after each step. Which number do you reach?"
 ],
 "puz-perfect": [
  "자기 자신을 제외한 양의 약수를 더해 보세요. 220과 284가 서로의 진약수의 합이 되는지 확인하세요.",
  "Sum the positive divisors excluding the number itself. Verify that 220 and 284 are an amicable pair."
 ],
 "puz-tangram": [
  "칠교판 일곱 조각을 모두 겹치지 않게 놓아 만든 두 모양은 넓이가 항상 같을까요?",
  "Do two shapes made with all seven tangram pieces and no overlaps always have the same area?"
 ],
 "puz-tsp": [
  "도시 10개를 한 번씩 방문하고 출발점으로 돌아옵니다. 출발점과 도는 방향만 다른 순회는 같게 세면 몇 가지일까요?",
  "How many tours visit each of ten cities once and return to the start if rotations and reversals are identified?"
 ],
 "pst-exclusive-indep": [
  "공정한 주사위를 한 번 던집니다. 짝수가 나오는 사건과 3의 배수가 나오는 사건은 독립일까요? 두 사건이 동시에 일어날 수 있을까요?",
  "Roll one fair die. Are the events of getting an even number and getting a multiple of three independent? Can both occur?"
 ],
 "pst-uniform": [
  "버스를 기다리는 시간이 0분부터 10분까지 균일하게 분포할 때 7분 넘게 기다릴 확률은 얼마일까요?",
  "The wait is uniformly distributed from zero to ten minutes. What is the probability of waiting longer than seven minutes?"
 ],
 "pst-dice-n": [
  "공정한 주사위 10개를 서로 독립적으로 던집니다. 눈의 합이 정확히 35일 확률은 대략 얼마일까요?",
  "What is the approximate probability that ten fair independent dice sum to exactly 35?"
 ],
 "ai-confusion": [
  "분류 모형이 놓친 양성 사례를 줄이려면 정밀도와 재현율 중 어떤 지표에 주목해야 할까요? 판정 기준을 낮춰 확인하세요.",
  "To reduce missed positive cases which metric should you watch more closely? Lower the threshold and compare precision and recall."
 ],
 "job-tax-bracket": [
  "이 누진세 모형에서 다른 공제는 없다고 둡니다. 소득이 1원 늘 때 세금을 뺀 금액이 줄어들 수도 있을까요?",
  "Under this progressive tax model with no other deductions can take-home income fall if gross income rises by one won?"
 ],
 "lab-langton": [
  "시작할 때 검은 칸을 몇 개 놓아 보세요. 고속도로가 나타나는 시점은 어떻게 달라질까요? 몇 번의 관찰만으로 항상 나타난다고 결론지을 수 있을까요?",
  "Start with a few black cells. When does a highway appear? Do these trials prove that it must always appear?"
 ],
 "m1-averages": [
  "소수의 가구에 매우 큰 소득이 집중되어 있습니다. 전형적인 가구의 소득을 설명하려면 평균과 중앙값 중 무엇을 택하겠어요? 까닭을 설명하세요.",
  "In a distribution with a few very large incomes which better represents a typical household and why?"
 ],
 "pst-sample-var": [
  "같은 모집단에서 서로 독립인 관측값 두 개를 뽑습니다. 편차 제곱의 합을 2로 나눈 추정량의 기댓값은 모분산의 몇 배일까요?",
  "For two independent observations from one population what is the expected sum of squared deviations from the sample mean divided by two as a fraction of population variance?"
 ],
 "job-unit-price": [
  "1.5 L에 2800원인 음료와 500 mL에 1000원인 음료를 100 mL당 가격으로 비교해 보세요.",
  "Compare the price per 100 mL for a 1.5 L drink at 2800 won and a 500 mL drink at 1000 won."
 ],
 "polygon-diagonals": [
  "대각선이 35개인 다각형에서 한 꼭짓점에서 그을 수 있는 대각선은 몇 개일까요? 두 번씩 세는 이유도 말해 보세요.",
  "In a polygon with 35 diagonals how many start at one vertex? Explain why counting over all vertices counts twice."
 ],
 "cm1-complement": [
  "0부터 9까지의 숫자로 네 자리 비밀번호를 만듭니다. 0으로 시작할 수 있을 때 같은 숫자가 두 번 이상 나오는 비밀번호는 몇 가지일까요?",
  "Four-digit codes can begin with zero and use any digit from 0 to 9. How many contain a repeated digit?"
 ],
 "cul-parcel": [
  "이 실험의 부피 무게 기준은 부피를 cm³로 나타내어 6000으로 나눈 값입니다. 60 × 40 × 30 cm 상자에 실은 전체 질량이 2 kg일 때 요금 무게는 몇 kg일까요?",
  "This model divides volume in cubic centimetres by 6000. Find the billable weight for a 60 × 40 × 30 cm parcel with actual mass 2 kg."
 ],
 "cul-gini": [
  "하위 50%의 소득 비중이 25%입니다. 이 점과 양 끝점을 두 선분으로 이어 지니계수를 어림하세요. 이 한 점만으로 실제 지니계수가 정해질까요?",
  "The bottom half earns 25% of income. Estimate the Gini index using two line segments through this point and the endpoints. Is the true index determined by that single point?"
 ],
 "cul-rule72": [
  "연 6% 복리로 해마다 한 번씩 이자가 붙습니다. 원금의 두 배 이상이 되는 첫해는 몇 년 뒤일까요?",
  "At 6% interest compounded once each year when will the balance first reach or exceed twice the principal?"
 ],
 "cul-progressive-tax": [
  "가상의 누진세 모형에서 과세 소득 6000만 원의 마지막 구간 세율은 24%입니다. 전체 소득에 24%를 곱하지 않는 까닭을 설명하세요.",
  "In a hypothetical progressive schedule a taxable income of 60 million won reaches a 24% marginal band. Why is that rate not applied to the entire income?"
 ],
 "cul-carbon-budget": [
  "올해를 첫해로 세고 다음 해부터 매년 배출량을 10%씩 줄입니다. 30년 동안의 총배출량은 올해의 몇 배일까요?",
  "Count this year as year one and cut emissions by 10% each subsequent year. Express the 30-year total as a multiple of this year's emissions."
 ],
 "cube-coloring": [
  "두 색 중에서 각 면의 색을 자유롭게 고릅니다. 한 색만 써도 됩니다. 회전해서 겹치는 색칠을 같게 보면 모두 몇 가지일까요?",
  "Colour the six faces of a cube with two available colours including single-colour cases. How many colourings are distinct up to rotations?"
 ],
 "alg-exp-laws": [
  "a ≠ 0일 때 a⁰ = 1이고 a⁻¹ = 1/a인 까닭을 지수법칙으로 설명해 보세요.",
  "For nonzero a explain a⁰ = 1 and a⁻¹ = 1/a using exponent rules."
 ],
 "job-rate-table": [
  "처음 30분은 2000원입니다. 이후에는 10분마다 500원씩 더하고 10분 미만도 10분으로 셉니다. 75분 주차하면 요금은 얼마일까요?",
  "The first 30 minutes cost 2000 won. Each additional 10 minutes or fraction costs 500 won. What is the charge for 75 minutes?"
 ],
 "job-count-cases": [
  "반복을 허용하고 첫 자리에도 0을 쓸 수 있습니다. 숫자와 영문 소문자 26개 중 자유롭게 고르는 네 자리 암호는 숫자만 쓸 때의 몇 배일까요?",
  "Repetitions and leading zeros are allowed. Compare the number of four-character codes using digits and 26 lower-case letters with digit-only codes."
 ],
 "compass": [
  "세 막대로 삼각형을 만들 수 있다면 세 변의 길이만으로 삼각형의 모양이 하나로 정해지는 까닭은 무엇일까요?",
  "When three rods form a triangle why is its shape determined by the three lengths?"
 ],
 "exterior-walk": [
  "볼록다각형의 각 꼭짓점에서 같은 방향으로 한 번씩 꺾어 돌면 외각의 합이 항상 같은 이유는 무엇일까요?",
  "Why do exterior turns in the same direction around any convex polygon always have the same sum?"
 ],
 "cone-volume": [
  "원기둥과 원뿔의 밑넓이와 높이가 각각 같습니다. 원기둥의 부피가 150 cm³이면 원뿔의 부피는 얼마일까요?",
  "A cone and a cylinder have the same base area and height. If the cylinder holds 150 cm³ what is the cone's volume?"
 ],
 "g2-pythagoras": [
  "한 각이 90°보다 커지면 그 각의 맞은편 변 위에 그린 정사각형의 넓이와 나머지 두 정사각형의 넓이의 합은 어떻게 될까요?",
  "As one angle becomes obtuse compare the area of the square on the opposite side with the sum of the other two square areas."
 ],
 "g2-counting": [
  "공정한 주사위 두 개를 독립적으로 던질 때 합이 2인 경우와 7인 경우 중 어느 쪽이 더 자주 나올까요? 순서쌍을 세어 보세요.",
  "Roll two fair dice independently. Which total is more likely to occur more often in many trials? Compare 2 and 7 by counting ordered pairs."
 ],
 "g2-complement": [
  "사건 A가 일어날 확률과 A가 일어나지 않을 확률을 더하면 얼마일까요?",
  "What is the sum of the probabilities of A and its complement?"
 ],
 "g3-acute-trig": [
  "예각 θ를 90°에 점점 가깝게 만들면 tan θ의 값은 어떻게 변할까요?",
  "What happens to tan θ as an acute angle approaches 90° from below?"
 ],
 "elem1-ten": [
  "구슬 10개 중 초록색이 3개입니다. 나머지는 모두 주황색이라면 주황색은 몇 개일까요?",
  "Three out of ten counters are green. The rest are orange. How many are orange?"
 ],
 "elem2-x-place-swap": [
  "숫자 2와 5와 7을 한 번씩 써 보세요. 2가 백의 자리에 있을 때와 일의 자리에 있을 때 나타내는 값은 어떻게 다를까요?",
  "Use 2 and 5 and 7 once each. Compare the value of 2 in the hundreds place with 2 in the ones place."
 ],
 "elem2-x-carry": [
  "낱개를 더해 10개 이상이 되면 새 십 묶음을 어떻게 만들까요?",
  "How do you make a new group of ten when the ones add up to ten or more?"
 ],
 "elem2-x-clock-five": [
  "긴바늘이 시계의 숫자 하나에서 바로 다음 숫자로 움직이면 몇 분이 흐를까요?",
  "How many minutes pass when the minute hand moves from one clock number to the next?"
 ],
 "elem3-share": [
  "물건 17개를 쪼개지 않고 4명에게 똑같이 최대한 나누면 한 명이 몇 개씩 받고 몇 개가 남을까요?",
  "Share 17 whole items equally among four people without cutting. How many does each get and how many are left?"
 ],
 "elem3-x-fraction-unit": [
  "같은 크기의 띠를 똑같이 나눕니다. 조각 수를 늘리면 한 조각의 크기는 어떻게 변할까요?",
  "Divide strips of the same size into equal pieces. How does each piece change as the number of pieces increases?"
 ],
 "elem3-x-unit-compare": [
  "길이가 같은 두 띠에서 한 띠의 1/3과 다른 띠의 1/5 중 더 긴 조각은 무엇일까요?",
  "Compare one third and one fifth cut from two strips of the same length. Which is longer?"
 ],
 "elem3-x-fraction-more-one": [
  "1/4 크기의 조각 7개로 전체 몇 개를 만들 수 있을까요? 몇 조각이 남을까요?",
  "How many wholes can you make from seven quarter pieces? How many pieces remain?"
 ],
 "elem4-x-place-zero": [
  "3025에서 백의 자리에 있는 0을 지워 325로 쓰면 3이 나타내는 값은 어떻게 달라질까요?",
  "Erase the zero in 3025 to get 325. How does the value of the digit 3 change?"
 ],
 "elem4-x-multiply-split": [
  "12개씩 23묶음을 20묶음과 3묶음으로 나누어 전체 개수를 구해 보세요.",
  "Find the total in 23 groups of 12 by splitting them into 20 groups and 3 groups."
 ],
 "elem4-x-quarter-turn": [
  "시계 방향으로 90° 돌린 뒤와 시계 반대 방향으로 90° 돌린 뒤에 도형이 향하는 쪽을 비교하세요.",
  "Compare the directions after quarter turns clockwise and counterclockwise from the same start."
 ],
 "elem4-decimal": [
  "한 칸이 0.01인 모눈에서 0.3과 0.07을 합치면 몇 칸을 칠하게 될까요?",
  "On a grid with 0.01 per square how many squares represent 0.3 plus 0.07?"
 ],
 "elem4-s-decimal-thousandths": [
  "0.203에서 소수점 아래 둘째 자리의 0은 무엇을 뜻할까요?",
  "What does the zero in the hundredths place of 0.203 mean?"
 ],
 "elem5-x-round-ten": [
  "124와 125를 각각 반올림하여 십의 자리까지 나타내면 왜 다른 수가 될까요?",
  "Why do 124 and 125 round to different multiples of ten when a midpoint rounds up?"
 ],
 "elem5-equivalent": [
  "한 띠를 3등분하고 그중 두 조각을 칠했습니다. 각 조각을 다시 3등분하면 칠한 부분을 어떤 분수로 나타낼까요?",
  "Shade two thirds of a strip. Divide each third into three equal pieces. What fraction is shaded now?"
 ],
 "elem5-x-unit-fraction-sum": [
  "1/2과 1/3을 더한 값이 2/5가 될 수 없는 까닭을 같은 길이의 띠로 설명해 보세요.",
  "Use equal strips to explain why the sum of one half and one third cannot be two fifths."
 ],
 "elem5-x-unlike-sub": [
  "2/3에서 1/4을 빼면 전체의 얼마가 남을까요?",
  "What fraction of a whole remains after taking one quarter away from two thirds?"
 ],
 "elem5-x-fraction-times-whole": [
  "2/5 크기의 조각을 세 개 모으면 전체 하나를 넘을까요?",
  "Do three pieces of size two fifths make more than one whole?"
 ],
 "elem5-s-decimal-rounding": [
  "1.247을 각각 반올림하여 소수 첫째 자리까지 나타낸 값과 소수 둘째 자리까지 나타낸 값을 비교하세요.",
  "Compare 1.247 rounded separately to tenths and to hundredths."
 ],
 "elem6-x-divide-unit": [
  "3/4를 1/8씩 묶을 때와 1/4씩 묶을 때 묶음 수를 비교해 보세요.",
  "Compare the number of eighths in three quarters with the number of quarters in the same amount."
 ],
 "elem6-x-divide-same": [
  "0이 아닌 분수를 그 분수 자신으로 나누면 몫은 얼마일까요?",
  "What is the quotient of a nonzero fraction divided by itself?"
 ],
 "elem6-x-multiply-shrink": [
  "3/4에 1/5을 곱하면 처음보다 커질까요? 그림에서 3/4의 다섯 등분 중 하나를 찾아보세요.",
  "Is three quarters times one fifth larger than three quarters? Find one of five equal parts of three quarters."
 ],
 "elem6-x-ratio-percent-part": [
  "전체가 80일 때 25%와 50%에 해당하는 수를 비교하세요. 부분의 크기는 몇 배가 될까요?",
  "For a total of 80 compare 25% and 50%. How many times as large is the second part?"
 ],
 "elem6-volume": [
  "한 층에 12개씩 3층을 쌓았습니다. 한 층을 통째로 들어 내면 몇 개가 남을까요?",
  "There are three layers with twelve cubes each. How many cubes remain after removing one complete layer?"
 ]
};
function applyPrompt(l){
 const entry=prompts[l.id]; if(entry)l.q=entry[0];
 return l;
}
function translatedPrompts(EN){
 for(const [k,p] of Object.entries(prompts)){
   const l=EN[k]??={};
   l.q=p[1];(l.x??={})[p[0]]=p[1];
 }
 const w=EN['lab-random-walk'];
 w.d='In a symmetric unit-step walk compare the sample mean distance with the root mean square distance and its theoretical value √n.';
 w.o=['The expected position is the starting point.','Square each distance before averaging to obtain a mean square.','The simulated root mean square may differ from √n.'];
 w.f='E[D²] = n    √E[D²] = √n';
 Object.assign(w.x??={}, {'평균 거리':'Mean distance','실험 제곱평균제곱근':'Sample RMS','이론값 √n':'Theory √n'});
 EN['alg-geo-seq'].f='aₙ = arⁿ⁻¹    r ≠ 1 → Sₙ = a(rⁿ − 1)/(r − 1)    r = 1 → Sₙ = na';
 EN['job-rate-table'].f='Base fee + extra fee × max(0, ⌈(time − base time) / extra unit⌉)';
 EN['his-sir'].o[0]='In this model I grows while I is positive and R₀ × S > 1.';
}
export {prompts,applyPrompt,translatedPrompts};
