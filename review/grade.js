import {parseAnswer} from '../lab-chunks/answer-input.js';
function value(it,mine){
 const str=String(mine).trim();
 return parseAnswer(it.percent&&str.endsWith('%')?str.slice(0,-1):str);
}
const close=(x,y,tol)=>Number.isFinite(x)&&Math.abs(x-y)<=tol+1e-9;
function accepted(it,ans,mine){
 const x=value(it,mine),tol=(it.tol??1e-6)*(it.rel?Math.abs(ans):1);
 // Accept both an exact expression and the result rounded to the requested place.
 if(it.digits!=null)return close(x,ans,1e-6)||close(x,+ans.toFixed(it.digits),1e-7);
 return close(x,ans,tol);
}
function output(it,ans,s){
 if(typeof ans!=='number') return it.options?.find(([k])=>String(k)===String(ans))?.[1]??ans;
 if(it.digits!=null)return ans.toFixed(it.digits);
 if(it.show){
   const shown=String(it.show(s));
   if(accepted(it,ans,shown))return shown;
   const end=shown.split('≈').pop().trim().replace(/^약\s*/,'').replace(/\s+L$/,'');
   if(accepted(it,ans,end))return end;
 }
 if(!Number.isInteger(ans)&&!it.percent&&!(typeof it.q==='string'&&/소수로만|decimal only/.test(it.q))){
   for(let d=2;d<=1024;d++){
     const n=Math.round(ans*d);
     if(n&&Math.abs(n/d-ans)<1e-12){
       const decimal=String(+ans.toFixed(12));
       if(!/분수로|fraction/.test(it.q)&&decimal.length<=8&&accepted(it,ans,decimal))return decimal;
       return n+'/'+d;
     }
   }
 }
 for(let d=4;d<=12;d++){
   const str=String(+ans.toFixed(d));
   if(accepted(it,ans,str))return str;
 }
 return String(ans);
}
function missing(el,it,mine){
 const opt=!!it.options,empty=!String(mine).trim();
 if(!empty&&(opt||it.check||Number.isFinite(value(it,mine))))return false;
 const en=el.ownerDocument.documentElement.lang==='en';
 const row=el.querySelector('.hs-pred-row');
 let msg=el.querySelector('[data-grade-hint]');
 if(!msg){msg=document.createElement('p');msg.dataset.gradeHint='';msg.setAttribute('role','alert');msg.className='hs-tip';row.after(msg)}
 msg.textContent=opt?(en?'Select one answer first.':'먼저 보기 하나를 골라 보세요.'):(en?'Enter a number or an expression such as 1/3.':'숫자나 1/3 같은 식을 입력해 보세요.');
 row.querySelector('input,[data-pred-opt]')?.focus({preventScroll:true});
 return true;
}
function clearOld(el,state){
 delete state.res[state.i];
 el.querySelectorAll('.hs-pred-res,[data-grade-hint]').forEach(e=>e.remove());
 for(const [k,ko,en] of [['why','풀이 보기','Show solution'],['answer','정답 보기','Show answer']]){
   const b=el.querySelector(`[data-pred="${k}"]`);if(b)b.textContent=el.ownerDocument.documentElement.lang==='en'?en:ko;
 }
}
export {accepted,output,missing,clearOld};
