/* Prepare the common trilingual document model used by both ebook formats. */
'use strict';
const path = require('node:path');
const root = path.resolve(__dirname, '../dist');
globalThis.EUCLID_KO = {};
require(path.join(root, 'edition.js'));
require(path.join(root, 'figures/data.js'));
const figures = require(path.join(root, 'figures/render.js'));
for (const module of ['kit', 'plane', 'ratios', 'number', 'space']) {
  require(path.join(root, 'labs', module + '.js'));
}

const activityIDs = ['1.47','2.4','3.20','4.15','5.15','6.2','7.2','8.11','9.20','10.9','11.4','12.2','13.18'];

function printActivity(id) {
  const spec = globalThis.EUCLID_LABS[id];
  if (!spec) throw new Error('Missing activity for ' + id);
  const state = Object.fromEntries(spec.controls.map(c => [c.key, c.value]));
  const settings = spec.controls.map(c => {
    const choice = c.options?.find(option => option.value === c.value);
    const value = choice ? choice.label : String(c.value) + (c.unit || '');
    return c.label + ' ' + value;
  }).join('  /  ');
  const example = spec.model(state);
  if (!example.svg || !example.facts.length || !example.description) {
    throw new Error('Incomplete default activity model: ' + id);
  }
  return {id, title:spec.title, question:spec.question, instruction:spec.instruction,
    challenge:spec.challenge, explanation:spec.explanation, answer:spec.answer, settings, example};
}

const selected = process.argv.slice(2).map(Number);
const books = [];
const extra = figures.keys().filter(x => !/^\d+\.\d+$/.test(x));
for (let b = 1; b <= 13; b++) {
  if (selected.length && !selected.includes(b)) continue;
  const num = String(b).padStart(2, '0');
  require(path.join(root, 'texts/book-' + num + '.js'));
  require(path.join(root, 'ko/book-' + num + '.js'));
  const titles = globalThis.EDITION.books[b-1];
  const rows = globalThis.EUCLID_TEXTS[b].map((r, ix) => {
    const n = ix + 1;
    const k = globalThis.EUCLID_KO[b][r.id];
    if (!Array.isArray(k?.steps) || k.steps.length !== r.en.length || !k.title) {
      throw new Error('Unaligned translation ' + r.id);
    }
    const diagrams = [{key:r.id, svg:figures.svg(b,n), meta:figures.metadata(b,n)}];
    for (const key of extra.filter(item => item.startsWith(r.id + '-'))) {
      const name = key.split('.')[1];
      const firstAt = r.en.findIndex((ignored, step) => figures.atStep(b,n,r.en,step) === name);
      if (firstAt < 1) throw new Error('No proof position for supplementary drawing ' + key);
      diagrams.push({key,firstAt,svg:figures.svg(b,name),meta:figures.metadata(b,name)});
    }
    return {...r,title:k.title,ko:k.steps,diagrams};
  });
  books.push({book:b,roman:titles[0],title:titles[1],description:titles[2],rows,activity:printActivity(activityIDs[b-1])});
}
process.stdout.write(JSON.stringify(books));
