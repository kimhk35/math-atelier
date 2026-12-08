// 찾아보기: 주제 검색(이름 일부·초성)과 카드 목록 그리기.
const CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';

export function chosung(text) {
  return [...text].map(ch => {
    const code = ch.charCodeAt(0) - 0xAC00;
    return code >= 0 && code < 11172 ? CHO[Math.floor(code / 588)] : ch;
  }).join('');
}

const squeeze = s => s.toLowerCase().replace(/\s+/g, '');

export function search(topics, query) {
  const q = squeeze(query || '');
  if (!q) return topics.slice();
  const onlyCho = [...q].every(ch => CHO.includes(ch));
  return topics.filter(t => {
    const name = squeeze(t.name + t.group);
    return onlyCho ? chosung(name).includes(q) : name.includes(q);
  });
}

export const isReady = t => Boolean(t.title && t.rule && t.prompt);

const STATUS = {U: '미해결', S: '해결', X: '반증', V: '검증 중'};
export function statusLabel(t) {
  if (!t.status) return '';
  const year = t.year == null ? '' : t.year < 0 ? '기원전 ' + -t.year + '년경 ' : t.year + '년 ';
  return t.status === 'U' ? STATUS.U : year + STATUS[t.status];
}

const esc = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));

// 찾아보기 화면을 host 안에 그린다. groups: 묶음 이름 배열.
export function mountCatalog(host, topics, groups) {
  const hasStatus = topics.some(t => t.status);
  const chips = ['전체', ...groups, ...(hasStatus ? ['해결·반증'] : [])];
  host.innerHTML = '<div class="catalog"><label class="cat-search"><span>주제 찾기</span><input type="search" placeholder="이름이나 초성으로 찾기 (예: ㅅㅅ)" autocomplete="off"></label>'
    + '<div class="cat-chips" role="group" aria-label="묶음 고르기">' + chips.map((c, i) => '<button type="button" aria-pressed="' + (i === 0) + '" data-chip="' + esc(c) + '">' + esc(c) + '</button>').join('') + '</div>'
    + '<p class="cat-count" aria-live="polite"></p><ol class="cat-grid"></ol></div>';
  const input = host.querySelector('input'), grid = host.querySelector('.cat-grid'), count = host.querySelector('.cat-count');
  let chip = '전체';
  function draw() {
    let list = search(topics, input.value);
    if (chip === '해결·반증') list = list.filter(t => t.status && t.status !== 'U');
    else if (chip !== '전체') list = list.filter(t => t.group === chip);
    const ready = list.filter(isReady).length;
    count.textContent = list.length + '개 주제' + (ready < list.length ? ' (실험 준비 중 ' + (list.length - ready) + '개)' : '');
    grid.innerHTML = list.map(t => {
      const no = topics.indexOf(t) + 1;
      const label = statusLabel(t);
      const tag = label ? '<span class="cat-st st-' + t.status + '">' + esc(label) + '</span>' : '';
      return isReady(t)
        ? '<li><a class="cat-card" href="#' + t.id + '"><small>' + no + ' · ' + esc(t.group) + '</small><b>' + esc(t.name) + '</b>' + tag + '</a></li>'
        : '<li><span class="cat-card soon" aria-disabled="true"><small>' + no + ' · ' + esc(t.group) + '</small><b>' + esc(t.name) + '</b>' + tag + '<i>준비 중</i></span></li>';
    }).join('') || '<li class="cat-none">찾는 주제가 없습니다. 다른 낱말로 찾아보세요.</li>';
  }
  input.oninput = draw;
  host.querySelectorAll('[data-chip]').forEach(b => b.onclick = () => {
    chip = b.dataset.chip;
    host.querySelectorAll('[data-chip]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    draw();
  });
  draw();
}
