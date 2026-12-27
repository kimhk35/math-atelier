module.exports=function({read,write,patch,mod,R}){
 const adv=[
 ['초기 방향을 90°로 놓아 지배 고유방향 성분이 없는 경우를 비교하세요.','λ를 1보다 크게 정합니다. 초기 각도 85°와 90°에서 지배 고유방향 성분의 유무가 어떤 차이를 만드는지 비교하세요.','With λ above 1 compare starting angles of 85° and 90°. What changes when the dominant component vanishes?'],
 ['ab=1인 조건에서 두 번째 기저가 사라지는 것을 보세요.','ab = 1일 때 두 번째 열에서 첫 방향의 사영을 빼면 어떤 벡터가 남을까요?','At ab = 1 what vector remains after subtracting the projection onto the first direction from the second column?'],
 ['같은 복소수의 로그들이 2πi만큼 다른 이유를 설명하세요.','0이 아닌 같은 복소수의 두 로그 값이 2πi의 정수배만큼 다른 이유를 설명하세요.','Why do two logarithms of the same nonzero complex number differ by an integer multiple of 2πi?'],
 ['r=e^(bθ)　tan α=1/|b|','r = e^(bθ)   tan α = 1/|b|  (b ≠ 0)   α = 90°  (b = 0)'],
 ['Tₙ(x) = Σ f⁽ᵏ⁾(0)xᵏ/k!　0 ≤ k ≤ N','Tₙ(x) = Σ f⁽ᵏ⁾(0)xᵏ/k!   0 ≤ k ≤ n'],
 ['화면은 3차원 곡면 전체가 아니라 접점 P를 지나 단위방향 u로 자른 단면입니다.','입체 보기에서 곡면과 접평면을 함께 보세요. 평면 그래프는 접점 P에서 단위방향 u를 따라 자른 단면입니다.','Compare the surface to its tangent plane in 3D. The 2D graph is the section in unit direction u at P.'],
 ['헤시안의 고윳값 부호로 세 경우를 분류하세요.','두 고윳값이 모두 0이 아닐 때 부호로 극대와 극소와 안장점을 구별하세요. 하나가 0이라면 원래 식으로 어떻게 판정할까요?','Classify extrema and saddle points when both eigenvalues are nonzero. If one vanishes inspect the original quadratic.'],
 ['Pᵢ=(1−((1−p)/p)ⁱ)/(1−((1−p)/p)ᴺ)','p ≠ 1/2   Pᵢ=(1−((1−p)/p)ⁱ)/(1−((1−p)/p)ᴺ)   p = 1/2   Pᵢ=i/N'],
 ['P(T>t)=e⁻ˡᵗ','P(T > t) = exp(−λt)   t ≥ 0']
 ];
 const advFiles=['advanced-math/index.html','advanced-math/expanded-labs.js','advanced-math/extra.js'];
 let dict={};
 for(const [a,b,e] of adv){
   const file=advFiles.find(f=>read(f).includes(a));if(!file)throw Error('Unknown prompt '+a);
   patch(file,[a,b]);if(e)dict[b]=e;
 }
 const oldTeacher=JSON.parse(read('advanced-math/adv-en.js').split('const D = ')[1].split(';\n')[0].trim().replace(/;$/,''));
 for(const [a,b,e] of adv)for(const k of Object.keys(oldTeacher))if(k.includes(a)&&k!==a&&e)dict[k.replace(a,b)]=e+' f(P+hu) = f(P)+2hP·u+h². The vertical error is h².';
 patch('advanced-math/adv-en.js',['const EX = new Map();',`Object.assign(D,${JSON.stringify(dict)});const EX = new Map();`]);
 patch('advanced-math/index.html',
  ['<script src="extra.js','<script src="/review/surfaces.js"></script><script src="extra.js'],
  ['function finish(metrics,legend,meaning){','function finish(metrics,legend,meaning){window.drawSurface?.(current,state);'],
  [/((?:extra|expanded-labs|adv-en|visuals)\.js)\?v=[\w-]+/g,'$1?v='+R]);
 patch('atelier-ui/visuals.js',
  ['else{const width=760/zoom', 'else{window.surfaceZoom?.(zoom);const width=760/zoom'],
  ['reference.append(head,values,clone);',`const rendered=document.getElementById('surface-canvas');
     if(rendered&&!rendered.hidden){const image=document.createElement('img');image.style.width='100%';image.alt=current.name;image.src=rendered.toDataURL();reference.append(head,values,image);}
     else {clone.removeAttribute('data-folded');reference.append(head,values,clone);}`],
  ['const save=()=>{const clone=svg.cloneNode(true);',`const save=()=>{const rendered=document.getElementById('surface-canvas');if(rendered&&!rendered.hidden){const link=document.createElement('a');link.href=rendered.toDataURL();link.download='atelier-'+current.id+'.png';link.click();return}const clone=svg.cloneNode(true);`]);
 patch('origami/app.js',
  ['Math.PI*.27:0','(window.foldInspector?.tilt??49)*Math.PI/180:0'],
  ['function draw(){ctx.clearRect', 'function draw(){window.foldInspector?.update();ctx.clearRect'],
  [/f\.layer\*\.0008/g,'f.layer*(.0008+(window.foldInspector?.gap||0))'],
  ["if(active&&view!=='pattern'&&!busy)","if(active&&view!=='pattern'&&!busy&&!window.foldInspector?.gap)"],
  ['if(!free&&(!history.length','if(!free&&!window.foldInspector?.gap&&(!history.length'],
  ['ctx.shadowBlur=27;ctx.shadowOffsetY=15;',`ctx.shadowBlur=18+10*Math.sin(progress*Math.PI);ctx.shadowOffsetY=10+14*Math.sin(progress*Math.PI);`],
  ['ctx.globalAlpha=.26*(1-f.lit)','ctx.globalAlpha=.39*(1-f.lit)']);
 patch('origami/index.html',['app.js?v=20261209-origami','app.js?v='+R],['</body>',`<script src="/review/paper.js"></script></body>`]);
}

