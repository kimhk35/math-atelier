function tasks(id,ko){
 const m=(test,k,e,kh,eh,kw,ew)=>({test,question:ko?k:e,hint:ko?kh:eh,explain:ko?kw:ew});
 switch(id){
  case 'sphere':return [
   m(d=>d===3,'중심 위에서 단면 넓이가 16π가 되도록 잘라 보세요.','Above the centre make a cut with area 16π.','단면의 반지름이 4인 곳을 찾으세요.','Look for a section of radius 4.','높이가 3이면 r² = 25 − 9 = 16입니다.','At height 3 the squared radius is 25 − 9 = 16.'),
   m(d=>d===-3,'중심 아래에서도 넓이가 16π인 단면을 찾아보세요.','Find the cut below the centre with area 16π.','거리는 같게 두고 높이의 부호만 바꿔 보세요.','Keep the distance and change the sign of the height.','3과 −3은 제곱이 같아 두 단면이 합동입니다.','The squares of 3 and −3 agree so the two sections are congruent.'),
   m(d=>Math.abs(d)===4,'단면의 넓이를 대원 넓이의 36%로 맞춰 보세요.','Make a section with 36% of the great circle’s area.','대원의 넓이는 25π입니다. 그중 36%는 얼마일까요?','Start by finding 36% of 25π.','9π는 25π의 36%입니다. 높이는 4와 −4가 모두 가능합니다.','9π is 36% of 25π. Both 4 and −4 work.')
  ];
  case 'squares':return [
   m(n=>n===4,'두 직각변에 붙인 정사각형의 넓이가 같게 하세요.','Make the squares on the legs equal in area.','파란 정사각형의 넓이는 16입니다.','The blue square has area 16.','두 직각변이 모두 4라서 빗변 위의 넓이는 32입니다.','Both legs are 4 so the third square has area 32.'),
   m(n=>n===6,'빗변에 붙인 정사각형의 넓이를 52로 만드세요.','Make the square on the hypotenuse have area 52.','52에서 고정된 정사각형의 넓이를 빼세요.','Subtract the fixed square’s area from 52.','6² + 4² = 36 + 16 = 52입니다.','6² + 4² = 36 + 16 = 52.'),
   m(n=>n===8,'초록 정사각형의 넓이를 파란 정사각형의 4배로 만드세요.','Make the green area four times the blue area.','넓이가 4배가 되면 한 변은 몇 배가 될까요?','How does the side length change when the area quadruples?','변을 4에서 8로 두 배 늘리면 넓이는 16에서 64로 바뀝니다.','Doubling a side from 4 to 8 increases the area from 16 to 64.')
  ];
  case 'bounds':return [
   m(n=>n===6,'내접 다각형의 둘레를 지름으로 나눈 값이 3이 되게 하세요.','Make the inscribed perimeter divided by the diameter equal 3.','한 변이 원의 반지름과 같은 정다각형을 찾아보세요.','Look for a polygon whose side equals the radius.','정육각형의 둘레는 6입니다. 지름 2로 나누면 3입니다.','A regular inscribed hexagon has perimeter 6. Dividing by 2 gives 3.'),
   m(n=>n===13,'두 추정값의 차이가 0.1보다 작은 가장 작은 변의 수를 찾으세요.','Find the smallest side count with a gap below 0.1.','12각형에서 한 변씩 늘려 보세요.','Increase the side count from 12 one at a time.','12각형에서는 약 0.110입니다. 13각형에서 약 0.093으로 줄어듭니다.','The gap drops from about 0.110 at 12 sides to 0.093 at 13.'),
   m(n=>n===48,'6각형에서 출발해 변의 수를 세 번 연속 두 배로 늘린 결과를 만드세요.','Start from six sides and double the count three times.','6에 2의 세제곱을 곱하세요.','Multiply 6 by the third power of 2.','6에서 12와 24를 거쳐 48이 됩니다. 두 추정값 모두 π에 가까워집니다.','The counts are 6 then 12 then 24 then 48. Both estimates approach π.')
  ];
  case 'intersections':return [
   m(k=>k<0,'포물선과 수평선이 만나지 않게 하세요.','Make the horizontal line miss the parabola.','모든 실수의 제곱은 0 이상입니다.','Every real square is nonnegative.','k가 음수이면 x² = k를 만족하는 실수가 없습니다.','A negative k gives no real solutions of x² = k.'),
   m(k=>k===0,'교점이 정확히 한 개인 위치를 찾으세요.','Find the height with exactly one intersection.','포물선의 가장 낮은 점을 관찰하세요.','Look at the lowest point of the parabola.','k = 0에서 수평선은 포물선의 꼭짓점에 접합니다.','At k = 0 the line is tangent at the vertex.'),
   m(k=>k===9,'두 교점 사이의 거리를 6으로 맞춰 보세요.','Make the distance between intersections equal 6.','두 점은 y축 양쪽에 대칭으로 놓입니다.','The two points are symmetric across the vertical axis.','두 점의 x좌표는 −3과 3입니다. 따라서 k = 3² = 9입니다.','The x-coordinates are −3 and 3 so k = 3² = 9.')
  ];
  case 'slice':return [
   m(n=>n===10,'자르는 위치를 0.3부터 높일 때 가장 큰 정삼각형이 처음 나타나는 위치를 찾으세요.','Starting at 0.3 find the first largest triangular section.','절단면이 정육면체의 꼭짓점 세 개를 지날 때입니다.','The cutting plane passes through three cube vertices.','t = 1에서 세 좌표축의 단위점을 연결한 정삼각형이 됩니다.','At t = 1 the three axis intercepts form an equilateral triangle.'),
   m(n=>n===20,'정육면체의 중심을 지나 더 높이 올릴 때 육각형이 처음 삼각형으로 바뀌는 위치를 찾으세요.','After crossing the centre find the first triangle above the hexagons.','t = 1과 중심에 대해 대칭인 위치입니다.','Reflect t = 1 across the central cut.','t = 2에서 육각형의 꼭짓점들이 두 개씩 겹칩니다.','At t = 2 the six vertices merge in pairs.'),
   m(n=>n===24,'t = 0.6인 단면과 넓이가 같은 위쪽 단면을 찾으세요.','Find the upper section with the same area as t = 0.6.','중심을 기준으로 대칭인 두 위치의 합은 3입니다.','Opposite sections have parameters adding to 3.','t = 2.4인 단면과 t = 0.6인 단면은 중심 대칭입니다.','The sections at 2.4 and 0.6 are related by central symmetry.')
  ];
  case 'fraction':return [
   m(m=>m===2,'아래 띠에서 색칠한 조각이 4개가 되게 하세요.','Make four shaded pieces in the lower strip.','색칠한 부분은 전체의 3분의 2입니다.','Two of the original three pieces are shaded.','각 조각을 둘로 나누면 6조각 중 4조각이 색칠됩니다.','Splitting each third in two gives four shaded sixths.'),
   m(m=>m===5,'아래 띠 전체를 똑같은 15조각으로 나누세요.','Divide the lower strip into 15 equal pieces.','한 조각을 m등분하면 전체는 3m조각입니다.','Splitting each third into m parts gives 3m pieces.','10/15와 2/3는 두 띠에서 같은 길이를 차지합니다.','10/15 and 2/3 cover equal lengths.'),
   m(m=>m===4,'색칠하지 않은 조각이 4개가 되게 하세요.','Leave exactly four pieces unshaded.','맨 오른쪽 3분의 1에 몇 조각이 있는지 세세요.','Count the pieces in the last third.','12조각 중 8조각을 칠하면 4조각이 남습니다.','Shading eight of twelve pieces leaves four unshaded.')
  ];
  case 'area':return [
   m(n=>n===5,'둘레를 20으로 유지하며 넓이를 가장 크게 만드세요.','Maximise area while keeping the perimeter at 20.','가로와 세로의 차이를 줄이세요.','Reduce the difference between width and height.','가로와 세로가 모두 5인 정사각형의 넓이가 25로 가장 큽니다.','The square of side 5 has the greatest area of 25.'),
   m(n=>n===8,'가로가 세로보다 긴 직사각형의 넓이를 16으로 만드세요.','Make the area 16 with width greater than height.','가로와 세로의 합은 10입니다.','Width and height add to 10.','가로가 8이고 세로가 2이면 넓이는 16입니다.','A width of 8 and height of 2 give area 16.'),
   m(n=>n===7,'가로가 3일 때와 넓이가 같도록 다른 직사각형을 만드세요.','Match the area at width 3 with a different width.','가로와 세로를 서로 바꿔 보세요.','Interchange the width and height.','3 × 7과 7 × 3은 모두 21입니다.','Both 3 × 7 and 7 × 3 give 21.')
  ];
  case 'mean':return [
   m(n=>n===9,'평균과 중앙값이 같아지게 하세요.','Make the mean equal the median.','중앙값은 5입니다. 다섯 수의 합은 얼마여야 할까요?','The median is 5. What total gives the same mean?','앞의 네 수의 합은 16입니다. 9를 더해 5로 나누면 5입니다.','Adding 9 to 16 and dividing by 5 gives 5.'),
   m(n=>n===19,'평균이 중앙값보다 정확히 2만큼 크도록 하세요.','Set the mean exactly 2 above the median.','평균이 7이 되려면 합이 35여야 합니다.','A mean of 7 requires a total of 35.','마지막 수가 19이면 평균은 7이고 중앙값은 5입니다.','A last value of 19 gives mean 7 and median 5.'),
   m(n=>n===6,'평균이 가장 작은 상태를 찾으세요.','Find the lowest possible mean.','바꿀 수 있는 마지막 막대의 최솟값을 찾으세요.','Lower the variable bar as far as possible.','마지막 수가 6이면 평균은 4.4입니다. 중앙값은 여전히 5입니다.','At 6 the mean is 4.4 while the median stays 5.')
  ];
  case 'dice':return [
   m(n=>n===7,'가장 많은 조합으로 나오는 합을 선택하세요.','Select the sum with the most ordered pairs.','같은 합을 만드는 칸이 가장 많은 대각선을 찾으세요.','Look for the longest diagonal of matching sums.','합이 7인 경우는 36가지 중 6가지입니다. 확률은 1/6입니다.','Six of the 36 pairs total 7. The probability is 1/6.'),
   m(n=>n===10,'합이 4일 때와 확률이 같은 다른 합을 고르세요.','Select a different sum as likely as 4.','각 주사위의 눈을 7에서 빼 보세요.','Replace each face by 7 minus its value.','합이 4인 경우도 10인 경우도 세 가지입니다.','Each of the sums 4 and 10 has three ordered pairs.'),
   m(n=>n===3,'합이 7보다 작고 확률이 1/18인 합을 찾으세요.','Find a sum below 7 with probability 1/18.','36가지 중 두 가지가 되어야 합니다.','You need two of the 36 possible pairs.','1과 2의 순서를 바꾸면 두 가지가 됩니다. 합은 3입니다.','The two orders of 1 and 2 both give a sum of 3.')
  ];
  case 'waves':return [
   m(n=>n===90,'원 위의 점이 가장 높은 곳에 오도록 하세요.','Move the point to its highest position.','원의 맨 위에서 세로 좌표는 1입니다.','At the top the vertical coordinate is 1.','90°에서 사인값은 1입니다.','The sine reaches 1 at 90°.'),
   m(n=>n===150,'30°와 사인값이 같은 다른 각을 찾으세요.','Find a different angle with the same sine as 30°.','y축을 기준으로 대칭인 점을 생각하세요.','Reflect the point across the vertical axis.','30°와 150°에서 세로 좌표는 모두 1/2입니다.','The vertical coordinate is 1/2 at 30° and 150°.'),
   m(n=>n===225,'사인과 코사인이 서로 같고 둘 다 음수인 각을 찾으세요.','Find an angle with equal negative sine and cosine.','제3사분면에서 직선 y = x 위의 점을 찾으세요.','Look for y = x in the third quadrant.','225°에서 두 좌표는 모두 −√2/2입니다.','At 225° both coordinates are −√2/2.')
  ];
  case 'slope':return [
   m(n=>n===-5,'할선의 기울기를 1.5로 만드세요.','Set the secant slope to 1.5.','기울기는 2 + h입니다.','The slope is 2 + h.','h = −0.5일 때 기울기는 1.5입니다.','At h = −0.5 the slope is 1.5.'),
   m(n=>n===0,'두 점을 겹쳐 접선이 나타나게 하세요.','Bring the points together to see the tangent.','가로 변화량을 0까지 줄이세요.','Bring the horizontal change to zero.','h = 0에서 할선의 식은 정의되지 않습니다. 접선 기울기는 극한값 2입니다.','The secant quotient is undefined at h = 0. Its limit gives tangent slope 2.'),
   m(n=>n===1,'오른쪽에서 접근해 접선보다 기울기가 0.1만큼 큰 할선을 만드세요.','Approach from the right and make the slope exceed the tangent slope by 0.1.','접선 기울기는 2입니다.','The tangent slope is 2.','h = 0.1이면 기울기는 2.1입니다.','At h = 0.1 the secant slope is 2.1.')
  ];
  case 'shear':return [
   m(n=>n===0,'밀기 변환을 되돌려 정사각형을 만드세요.','Undo the shear to form a square.','윗변의 양 끝과 아랫변의 양 끝을 맞추세요.','Align each top corner with its lower corner.','k = 0에서 옆변이 수직이 됩니다.','At k = 0 the sides are vertical.'),
   m(n=>n===10,'오른쪽으로 밀어 옆변 길이를 √2로 만드세요.','Shear to the right until the side length is √2.','높이가 1인 직각삼각형에서 빗변을 생각하세요.','Consider a right triangle with vertical leg 1.','k = 1이면 옆변 길이는 √(1 + 1)입니다. 넓이는 여전히 1입니다.','At k = 1 the length is √(1 + 1) and the area stays 1.'),
   m(n=>n===-10,'왼쪽으로 밀어 옆변 길이가 √2인 도형을 만드세요.','Shear to the left to make the side length √2.','k의 부호를 바꾸어도 k²은 같습니다.','Changing the sign of k preserves k².','k = −1과 k = 1은 방향만 반대입니다. 넓이와 옆변 길이는 같습니다.','The shears at −1 and 1 have opposite directions but equal areas and side lengths.')
  ];
 }
}
export {tasks};
