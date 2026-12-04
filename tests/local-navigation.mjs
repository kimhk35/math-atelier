import assert from 'node:assert/strict';
import { replaceViewHash, isLocalReplacement } from '../pythagoras/elements.js';

const events = [];
globalThis.location = {
  href: 'file:///class/pythagoras.html#proof/G33',
  replace(hash) {
    const oldURL = this.href;
    this.href = new URL(hash, oldURL).href;
    events.push({ oldURL, newURL: this.href });
  },
};
globalThis.history = {
  replaceState() { throw new DOMException('Local document', 'SecurityError'); },
};
replaceViewHash('#proof/G33?step=2');
replaceViewHash('#proof/G33?step=3');
replaceViewHash('#proof/G33?step=3');
assert.equal(events.length, 2);
for (const event of events) {
  assert.equal(isLocalReplacement(event), true);
  assert.equal(isLocalReplacement(event), false);
}
assert.equal(isLocalReplacement({ oldURL: location.href, newURL: 'file:///class/pythagoras.html#notes' }), false);

let updated;
globalThis.history.replaceState = (_state, _title, hash) => { updated = hash; };
replaceViewHash('#stage/G33?scene=2');
assert.equal(updated, '#stage/G33?scene=2');
assert.equal(events.length, 2);
console.log('Local and hosted fragment navigation checked.');
