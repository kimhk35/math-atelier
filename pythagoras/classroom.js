// 수업 모드: 화면에 띄워 설명할 때 그림과 해설을 크게 보여 주고 키보드로 진행한다.
export const THEME_KEY = 'atelier-pythagoras-class-theme';

export function keyAction(key, target = null) {
  if (target && (/^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName || '') || target.isContentEditable)) return null;
  if (key === ' ' && /^(BUTTON|A|SUMMARY)$/.test(target?.tagName || '')) return null;
  if (key === 'ArrowRight' || key === ' ' || key === 'PageDown') return 'next';
  if (key === 'ArrowLeft' || key === 'PageUp') return 'prev';
  if (key === 'f' || key === 'F') return 'fullscreen';
  if (key === 'h' || key === 'H') return 'notes';
  if (key === 'Escape') return 'exit';
  return null;
}

export function classTheme(storage) {
  try {
    return storage?.getItem(THEME_KEY) === 'light' ? 'light' : 'board';
  } catch {
    return 'board';
  }
}
export function setClassTheme(storage, value) {
  try {
    storage?.setItem(THEME_KEY, value === 'light' ? 'light' : 'board');
  } catch {}
}

const store = () => {
  try {
    return globalThis.localStorage;
  } catch {
    return undefined;
  }
};

// handlers: { next(), prev(), notes() -> boolean(가렸는지) }
export function createClassMode() {
  const root = document.documentElement;
  let bar = null,
    handlers = null,
    hidden = false,
    selfExit = false; // F 키·단추로 전체 화면을 끈 것인지(Esc 와 구별)
  const mk = (text, fn, cls = 'outline') => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = cls;
    b.textContent = text;
    b.addEventListener('click', fn);
    return b;
  };
  function applyTheme() {
    root.dataset.classTheme = classTheme(store());
    const t = bar?.querySelector('.class-theme');
    if (t) {
      const light = root.dataset.classTheme === 'light';
      t.textContent = light ? '칠판 배경' : '밝은 배경';
      t.setAttribute('aria-pressed', String(light));
    }
  }
  function toggleNotes() {
    hidden = !hidden;
    root.classList.toggle('class-notes-hidden', hidden);
    const n = bar?.querySelector('.class-notes');
    if (n) {
      n.textContent = hidden ? '해설 펼치기' : '해설 가리기';
      n.setAttribute('aria-pressed', String(hidden));
    }
    handlers?.notes?.(hidden);
  }
  async function fullscreen() {
    try {
      if (document.fullscreenElement) {
        selfExit = true;
        // 거절되면 표시를 되돌려 다음 Esc 가 수업 모드를 같이 나가게 한다
        await document.exitFullscreen().catch(() => (selfExit = false));
      }
      else if (root.requestFullscreen) await root.requestFullscreen();
    } catch {}
  }
  // 전체 화면에서 Esc 를 누르면 브라우저가 전체 화면만 푼다 → 우리가 끈 것이 아니면 수업 모드도 나간다
  function onFullscreen() {
    if (document.fullscreenElement || !bar) return;
    if (selfExit) selfExit = false;
    else api.exit();
  }
  function motionButton() {
    const b = bar?.querySelector('.class-motion');
    const on = handlers?.motionState?.();
    if (!b || on === null || on === undefined) return;
    b.textContent = on ? '원래 그림 보기' : '움직여 보기';
    b.setAttribute('aria-pressed', String(!!on));
  }
  function onKey(event) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.defaultPrevented) return;
    const action = keyAction(event.key, event.target);
    if (!action) return;
    event.preventDefault();
    if (action === 'next') handlers.next();
    else if (action === 'prev') handlers.prev();
    else if (action === 'notes') toggleNotes();
    else if (action === 'fullscreen') fullscreen();
    else if (action === 'exit') api.exit();
  }
  const api = {
    get active() {
      return !!bar;
    },
    // 바깥에서 움직여 보기 상태가 바뀌면 막대 단추 글자를 맞춘다
    refresh() {
      motionButton();
    },
    enter(view, given) {
      if (bar) api.exit();
      handlers = given;
      hidden = false;
      root.classList.add('class-mode');
      root.dataset.classView = view;
      bar = document.createElement('nav');
      bar.className = 'class-bar';
      bar.setAttribute('aria-label', '수업 모드 조절');
      const theme = mk('밝은 배경', () => {
        setClassTheme(store(), root.dataset.classTheme === 'light' ? 'board' : 'light');
        applyTheme();
        handlers?.theme?.();
      }, 'outline class-theme');
      bar.append(
        mk('이전', () => handlers.prev(), 'outline class-prev'),
        mk('다음', () => handlers.next(), 'solid class-next'),
        mk('해설 가리기', toggleNotes, 'outline class-notes'),
      );
      const motionOn = handlers?.motionState?.();
      if (motionOn !== null && motionOn !== undefined)
        bar.append(mk('움직여 보기', () => (handlers.motion?.(), motionButton()), 'outline class-motion'));
      bar.append(
        theme,
        mk('전체 화면', fullscreen, 'outline class-full'),
        mk('수업 모드 나가기', () => api.exit(), 'outline class-exit'),
      );
      const hint = document.createElement('small');
      hint.className = 'class-hint';
      hint.textContent = '→ 다음 · ← 이전 · H 해설 · F 전체 화면 · Esc 나가기';
      bar.append(hint);
      document.body.append(bar);
      applyTheme();
      motionButton();
      selfExit = false;
      document.addEventListener('keydown', onKey);
      document.addEventListener('fullscreenchange', onFullscreen);
      fullscreen();
      bar.querySelector('.class-next').focus({ preventScroll: true });
    },
    exit() {
      if (!bar) return;
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('fullscreenchange', onFullscreen);
      bar.remove();
      bar = null;
      root.classList.remove('class-mode', 'class-notes-hidden');
      delete root.dataset.classView;
      delete root.dataset.classTheme;
      if (hidden) handlers?.notes?.(false);
      if (document.fullscreenElement) {
        selfExit = true;
        document.exitFullscreen().catch(() => {});
      }
      handlers?.exit?.();
      handlers = null;
    },
  };
  return api;
}
