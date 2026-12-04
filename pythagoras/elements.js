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
// Local files can change fragments even in browsers that restrict the History API.
const localReplacements = [];
export function replaceViewHash(hash) {
  const from = location.href;
  const to = new URL(hash, from).href;
  if (from === to) return;
  try {
    history.replaceState(null, '', hash);
  } catch (error) {
    if (error.name !== 'SecurityError') throw error;
    const entry = { from, to };
    localReplacements.push(entry);
    try {
      location.replace(hash);
    } catch (replacementError) {
      localReplacements.splice(localReplacements.indexOf(entry), 1);
      if (replacementError.name !== 'SecurityError') throw replacementError;
    }
  }
}
export function isLocalReplacement(event) {
  const index = localReplacements.findIndex(
    (entry) => entry.from === event.oldURL && entry.to === event.newURL,
  );
  if (index === -1) return false;
  localReplacements.splice(index, 1);
  return true;
}
export async function copyUrl(trigger, url = location.href) {
  if (document.getElementById('proof-data')) {
    const publicView = new URL('https://atelier.mathmckay.kr/pythagoras/');
    publicView.hash = new URL(url, location.href).hash;
    url = publicView.href;
  }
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
