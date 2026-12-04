export const GROUP = { A: '대수', G: '기하', Q: '사원수', D: '역학' };
export const el = (tag, cls, text) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = text;
  return n;
};
export const link = (url, text, cls = '') => {
  const n = el('a', cls, text);
  n.href = url;
  return n;
};
export const sourceLink = (url, text) => {
  const n = link(url, text);
  n.target = '_blank';
  n.rel = 'noopener';
  return n;
};
export const button = (text, fn, cls = '') => {
  const n = el('button', cls, text);
  n.type = 'button';
  n.addEventListener('click', fn);
  return n;
};
export const idOf = (r) => r.group + r.number;
export const groupText = (r) => GROUP[r.group] + ' ' + r.number + '번';
export const address = (id, step = 0) => '#proof/' + id + (step ? '?step=' + (step + 1) : '');
export async function copyUrl(trigger, url = location.href) {
  const label = trigger.dataset.copyLabel || trigger.textContent;
  trigger.dataset.copyLabel = label;
  try {
    await navigator.clipboard.writeText(url);
    trigger.textContent = '복사 완료';
    setTimeout(() => {
      if (trigger.isConnected) trigger.textContent = label;
    }, 1800);
  } catch {
    window.prompt('수업에서 사용할 주소를 복사하세요.', url);
  }
}
