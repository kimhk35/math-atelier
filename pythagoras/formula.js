// 관계식을 한 줄에 식 하나씩 나누고 a² b² c²(빗변 글자의 제곱)에 색을 입힌다.
export function formulaLines(visual) {
  return String(visual || '')
    .split(/\n| {3,}|\s*∣\s*/)
    .map((line) => line.trim())
    .filter(Boolean);
}

export function formulaNode(visual, hypName = 'c') {
  const box = document.createElement('span');
  box.className = 'formula-lines';
  const hyp = /^[a-z]$/.test(hypName) ? hypName : 'c';
  const pattern = new RegExp('(?<![A-Za-z])([ab' + hyp + ']²)', 'g');
  for (const text of formulaLines(visual)) {
    const line = document.createElement('span');
    line.className = 'formula-line';
    let last = 0;
    for (const m of text.matchAll(pattern)) {
      if (m.index > last) line.append(document.createTextNode(text.slice(last, m.index)));
      const ink = document.createElement('span');
      ink.className = m[1][0] === 'a' ? 'a-ink' : m[1][0] === 'b' ? 'b-ink' : 'c-ink';
      ink.append(m[1]);
      line.append(ink);
      last = m.index + m[0].length;
    }
    if (last < text.length) line.append(document.createTextNode(text.slice(last)));
    box.append(line);
  }
  return box;
}
