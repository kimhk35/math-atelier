import {corrections} from './corrections.js';
function revise(id,items) {
  if(!items)return items;
  for(const [i,r] of Object.entries(corrections[id]||{})){
    const t=items[i];if(!t)continue;
    if(r.q)t.q=r.q[0];
    if(r.why)t.why=r.why[0];
    if(r.opt)t.options=t.options.map(([v],j)=>[v,r.opt[0][j]]);
    if(r.answer!=null){t.answer=()=>r.answer;delete t.show;t.tol=1e-6;t.rel=false}
  }
  for(const t of items){
    const q=typeof t.q==='string'?t.q:'';
    if(/몇\s*%|몇\s*퍼센트|백분율/.test(q))t.percent=true;
    const m=q.match(/소수\s*(첫|둘|셋|넷|다섯)째\s*자리(?:까지|로)/);
    if(m)t.digits=['','첫','둘','셋','넷','다섯'].indexOf(m[1]);
    if(/정수로/.test(q))t.digits=0;
  }
  return items;
}
function translateReview(EN,labs){
  const hints={
    number:'Explain how you checked the result in the picture.',
    geometry:'Find a length or angle that stays the same.',
    decimal:'Explain the place value of each digit.',
    fraction:'Identify one whole and one piece.',
    sequence:'Apply the same rule one more time.',
    chart:'Find two quantities in the chart that you can compare.',
    money:'Show the same amount in another way.',
    solid:'Compare the sizes of opposite faces.',
    ratio:'Describe the relationship between the two quantities.',
    circle:'Predict what happens if the radius doubles.',
    measure:'Use a different unit to describe the same quantity.',
    cubes:'How many cubes are there in one layer?',
    'angle-sum':'Find the remaining angle.',
    clock:'Describe the positions of the hour and minute hands.'
  };
  for (const l of labs) {
    const x=EN[l.id]?.x;
    if(!x)continue;
    if(l.extended)l.missions.forEach((m,i)=>{
      const original=x[l.targets[i].instruction];
      const hint=hints[l.mode==='time'?'clock':l.mode]||hints[l.kind];
      if(original)x[m[1]]=original+' '+hint;
    });
    if(l.id==='elem4-x-acute-angle')x[l.missions[1][0]]='Check the right angle';
    if(l.id==='elem4-decimal')x[l.missions[1][0]]='Make 0.07';
  }
  for(const [id,rows] of Object.entries(corrections)){
    const e=EN[id]??={}; e.pr??=[];
    for(const [i,r] of Object.entries(rows)){
      const cur=e.pr[i]??=[];
      if(r.q)cur[0]=r.q[1];
      if(r.why)cur[1]=r.why[1];
      if(r.opt)cur[2]=r.opt[1];
    }
  }
  const v=EN['m3-variance'];
  v.p.g[1]=['Group A','Group B','Group C'];
  v.d='Read the score of each student on the same axis. The area of each square represents a squared deviation. Compare B and C to keep the mean fixed at 8.';
  v.x['편차 제곱의 합']='Sum of squares';
  const h=EN['geo-rect-hyperbola'];h.d='Rotate xy = k clockwise by 45° to match x² − y² = 2k. Track the two asymptotes as they rotate.';h.p.rot='Clockwise angle (°)';h.f='45° clockwise from xy = k gives x² − y² = 2k';
  const p=EN['pst-close-race'];p.d='Survey one sample with mutually exclusive choices. Compare the estimated gap with its own approximate 95% confidence interval.';p.o=['Each row is a new sample.','An interval containing zero is compatible with no difference.','Larger samples typically give narrower intervals.'];p.f='d = A − B     SE = √((A + B − d²)/n)';
  Object.assign(p.x,{'격차의 오차 한계':'Margin for gap','격차의 95% 구간':'95% interval for gap','선택 비율의 합은 100% 이하입니다':'Combined shares cannot exceed 100%'});
  EN['par-friendship'].d='Compare the average across people with the average over entries in all their friend lists. A person with degree d occurs d times. The means coincide for equal degrees.';
}
export {revise,translateReview};
