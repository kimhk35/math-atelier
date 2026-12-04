const memory = new Map();
function read(key) {
  try {
    const saved=JSON.parse(localStorage.getItem(key));
    if(saved && typeof saved.note==='string' && Array.isArray(saved.rows)) return saved;
  } catch {}
  return memory.get(key) || {note:'', rows:[]};
}
export function attachNotebook(topic, title, prompt) {
  const key='atelier.inquiry.v1.'+topic;
  let book=read(key);
  const host=document.querySelector('#notebook');
  host.innerHTML='<div class="notebook-head"><div><h2>탐구 기록장</h2><p></p></div><div class="actions"><button type="button" class="export-note">기록 TXT 저장</button><button type="button" class="print">활동지 인쇄</button></div></div><div class="entries"></div><label for="reflection">내가 발견한 규칙과 그 근거</label><textarea id="reflection" rows="3" maxlength="5000" placeholder="어떤 조건을 바꾸었나요? 두 결과를 근거로 설명해 보세요."></textarea><p class="persistence"></p><div class="print-note"></div>';
  const intro=host.querySelector('.notebook-head p');
  intro.textContent=title+'에서 직접 실행한 최근 결과 20개를 비교할 수 있습니다.';
  const entries=host.querySelector('.entries');
  const note=host.querySelector('textarea');
  const printNote=host.querySelector('.print-note');
  const status=host.querySelector('.persistence');
  status.textContent='이 브라우저에 활동별로 저장됩니다.';
  note.value=book.note;
  function persist() {
    memory.set(key,book);
    try { localStorage.setItem(key,JSON.stringify(book)); }
    catch { status.textContent='브라우저 저장 공간을 사용할 수 없어 현재 페이지에서만 보관합니다. 인쇄로 남길 수 있습니다.'; }
  }
  function render() {
    entries.replaceChildren();
    if(!book.rows.length) { entries.textContent='실험을 실행하면 조건과 결과가 여기에 쌓입니다.'; return; }
    const table=document.createElement('table');
    table.innerHTML='<thead><tr><th>실험 조건</th><th>관찰 결과</th></tr></thead><tbody></tbody>';
    const body=table.tBodies[0];
    for (const row of book.rows) {
      const tr=body.insertRow();
      tr.insertCell().textContent=row.condition;
      tr.insertCell().textContent=row.result;
    }
    entries.append(table);
  }
  function printable() {
    printNote.textContent=book.note || '탐구 질문　'+prompt+'\n\n내 설명\n\n\n';
  }
  note.oninput=()=>{book=read(key); book.note=note.value; printable(); persist();};
  host.querySelector('.export-note').onclick=()=>{
    const lines=[title+' 탐구 기록','',prompt,''];
    for(const [i,row] of book.rows.entries()) lines.push((i+1)+'. '+row.condition,row.result,'');
    lines.push('내가 발견한 규칙과 그 근거',book.note);
    const file=new Blob(['\uFEFF'+lines.join('\r\n')],{type:'text/plain;charset=utf-8'});
    const url=URL.createObjectURL(file);
    const link=document.createElement('a');
    link.href=url;
    link.download=title+' 탐구 기록.txt';
    link.click();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
  };
  host.querySelector('.print').onclick=()=>window.print();
  render(); printable();
  return (condition,result)=>{
    book=read(key);
    note.value=book.note;
    printable();
    book.rows.push({condition,result});
    book.rows=book.rows.slice(-20);
    render(); persist();
  };
}
