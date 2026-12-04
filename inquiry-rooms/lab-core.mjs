// 공통 실험 화면의 순수 부분(브라우저 없이 시험 가능).
// 입력 정의: {name, label, kind:'number'|'range'|'select'|'text', min, max, step, initial, options:[[값,이름]], unit}

export function defaults(inputs) {
  const v = {};
  for (const i of inputs) v[i.name] = i.kind === 'select' ? (i.initial ?? i.options[0][0]) : i.kind === 'text' ? (i.initial ?? '') : i.initial;
  return v;
}

// 잘못된 값이면 안내 문장, 괜찮으면 ''.
export function validate(inputs, values) {
  for (const i of inputs) {
    if (i.kind === 'select' || i.kind === 'text') continue;
    const x = values[i.name];
    if (typeof x !== 'number' || !Number.isFinite(x)) return i.label + '에 수를 넣어 주세요.';
    if (x < i.min || x > i.max) return i.label + '은(는) ' + i.min + '부터 ' + i.max + '까지 넣을 수 있습니다.';
    const step = i.step ?? 1;
    const off = (x - (i.base ?? i.min)) / step;
    if (Math.abs(off - Math.round(off)) > 1e-9) return i.label + '은(는) ' + (i.base ?? i.min) + '에서 ' + step + '씩 커지는 값만 됩니다.';
  }
  return '';
}

export const esc = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
export const pct = x => (100 * x).toFixed(1) + '%';
export const fmtNum = n => typeof n === 'bigint' ? n.toString() : Number.isInteger(n) ? n.toLocaleString('ko-KR') : String(Math.round(n * 1e4) / 1e4);
