import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { keyAction, classTheme, setClassTheme, THEME_KEY } from '../pythagoras/classroom.js';

// 키보드: 다음·이전·전체 화면·해설 가리기·나가기
const table = {
  ArrowRight: 'next',
  ' ': 'next',
  PageDown: 'next',
  ArrowLeft: 'prev',
  PageUp: 'prev',
  f: 'fullscreen',
  F: 'fullscreen',
  h: 'notes',
  H: 'notes',
  Escape: 'exit',
  a: null,
  Enter: null,
  Tab: null,
};
for (const [key, action] of Object.entries(table)) assert.equal(keyAction(key), action, key);

// 입력칸에 글을 쓰는 중이면 가로채지 않는다
for (const tag of ['INPUT', 'TEXTAREA', 'SELECT']) assert.equal(keyAction('ArrowRight', { tagName: tag }), null, tag);
assert.equal(keyAction('ArrowRight', { tagName: 'DIV', isContentEditable: true }), null);
assert.equal(keyAction('ArrowRight', { tagName: 'BUTTON' }), 'next');
// 단추 위에서 스페이스는 단추를 누르는 동작이라 가로채지 않는다
assert.equal(keyAction(' ', { tagName: 'BUTTON' }), null);

// 테마: 기본 칠판, 고르면 기억, 저장소가 막혀도 칠판
assert.equal(THEME_KEY, 'atelier-pythagoras-class-theme');
const store = new Map();
const storage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, v) };
assert.equal(classTheme(storage), 'board');
setClassTheme(storage, 'light');
assert.equal(classTheme(storage), 'light');
setClassTheme(storage, 'nonsense');
assert.equal(classTheme(storage), 'board');
const broken = {
  getItem() {
    throw new Error('blocked');
  },
  setItem() {
    throw new Error('blocked');
  },
};
assert.equal(classTheme(broken), 'board');
assert.doesNotThrow(() => setClassTheme(broken, 'light'));
assert.equal(classTheme(undefined), 'board');

// 수업 막대: 움직여 보기 단추, Esc(전체 화면이 저절로 풀림) 한 번에 나가기
{
  const listeners = {};
  class El {
    constructor(tag) {
      this.tag = tag;
      this.className = '';
      this.textContent = '';
      this.attrs = {};
      this.kids = [];
      this.on = {};
    }
    setAttribute(k, v) {
      this.attrs[k] = String(v);
    }
    addEventListener(t, f) {
      this.on[t] = f;
    }
    append(...k) {
      this.kids.push(...k);
    }
    remove() {}
    focus() {}
    click() {
      this.on.click?.();
    }
    querySelector(sel) {
      const cls = sel.replace(/^\./, '');
      const find = (n) => {
        for (const k of n.kids) {
          if (k.className?.split(' ').includes(cls)) return k;
          const deep = find(k);
          if (deep) return deep;
        }
        return null;
      };
      return find(this);
    }
  }
  const root = new El('html');
  root.dataset = {};
  root.classList = { add() {}, remove() {}, toggle() {} };
  let full = null;
  root.requestFullscreen = async () => {
    full = root;
    listeners.fullscreenchange?.();
  };
  globalThis.document = {
    documentElement: root,
    body: new El('body'),
    createElement: (t) => new El(t),
    addEventListener: (t, f) => (listeners[t] = f),
    removeEventListener: (t) => delete listeners[t],
    get fullscreenElement() {
      return full;
    },
    exitFullscreen: async () => {
      full = null;
      listeners.fullscreenchange?.();
    },
  };
  const { createClassMode } = await import('../pythagoras/classroom.js');
  const flush = () => new Promise((r) => setTimeout(r, 0));
  const mode = createClassMode();
  let motionState = null,
    motions = 0;
  const handlers = {
    next() {},
    prev() {},
    motion: () => motions++,
    motionState: () => motionState,
  };
  // (a) 움직여 보기 단추: 대표 증명이 아니면(null) 없음
  mode.enter('reader', handlers);
  await flush();
  assert.equal(document.body.querySelector('.class-motion'), null, 'null 이면 단추 없음');
  mode.exit();
  motionState = false;
  mode.enter('reader', handlers);
  await flush();
  const mb = document.body.querySelector('.class-motion');
  assert(mb, '움직여 보기 단추');
  assert.equal(mb.textContent, '움직여 보기');
  assert.equal(mb.attrs['aria-pressed'], 'false');
  mb.click();
  assert.equal(motions, 1);
  motionState = true;
  mode.refresh();
  assert.equal(mb.textContent, '원래 그림 보기');
  assert.equal(mb.attrs['aria-pressed'], 'true');
  // (b) 전체 화면에서 Esc 로 풀리면(우리가 끈 것이 아니면) 수업 모드도 나감
  assert(document.fullscreenElement, '들어가면 전체 화면');
  full = null;
  listeners.fullscreenchange?.();
  assert.equal(mode.active, false, 'Esc 한 번에 나감');
  // F 키로 끈 전체 화면은 수업 모드를 유지
  mode.enter('reader', handlers);
  await flush();
  listeners.keydown({ key: 'f', target: null, preventDefault() {} });
  await flush();
  assert.equal(document.fullscreenElement, null);
  assert.equal(mode.active, true, 'F 로 끄면 수업 모드 유지');
  mode.exit();
  // 전체 화면 끄기가 거절되면 표시를 되돌려, 그 뒤 Esc 로 풀릴 때 수업 모드도 나간다
  mode.enter('reader', handlers);
  await flush();
  const realExit = document.exitFullscreen;
  document.exitFullscreen = async () => {
    throw new Error('거절');
  };
  listeners.keydown({ key: 'f', target: null, preventDefault() {} });
  await flush();
  document.exitFullscreen = realExit;
  full = null;
  listeners.fullscreenchange?.();
  assert.equal(mode.active, false, '거절 뒤 Esc 로 풀리면 수업 모드도 나감');
}

// (c) 첫 화면 수업 모드: 3·4부터, 해설 가리기는 관계식 숫자를 가림
{
  const lab = readFileSync(new URL('../pythagoras/lab.js', import.meta.url), 'utf8');
  const heroEnter = lab.slice(lab.indexOf("$('hero-class').addEventListener"), lab.indexOf("classMode.enter('hero'") + 600);
  assert(heroEnter.includes('heroShow(0)'), '첫 화면 수업 모드는 3·4부터');
  const css = readFileSync(new URL('../pythagoras/classroom.css', import.meta.url), 'utf8');
  assert(css.includes("html.class-notes-hidden[data-class-view='hero'] #hero-equation"), '첫 화면 해설 가리기');
  assert(/motionState:/.test(lab) && /motion:/.test(lab), '도감 수업 모드에 움직여 보기 연결');
}
console.log('Classroom checked.');
