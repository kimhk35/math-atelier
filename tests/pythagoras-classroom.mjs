import assert from 'node:assert/strict';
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
console.log('Classroom checked.');
