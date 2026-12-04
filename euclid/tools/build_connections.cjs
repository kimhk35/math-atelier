/*
 * Compile the earlier-proposition citation graph from the bilingual edition.
 * Run: node tools/build_connections.cjs
 * The shipped English passages and their TEI-derived refs are the stable inputs.
 * No implicit mathematical prerequisites are inferred. Porisms and identifiable
 * lemmas link to the numbered proposition under which this edition prints them.
 * See dist/texts/CONNECTIONS.txt for the editorial policy and witness.
 */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const dist = path.resolve(__dirname, '../dist');
const numeral = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII'];
const expectedCounts = [48, 14, 37, 16, 25, 33, 39, 27, 36, 115, 39, 18, 18];
const context = vm.createContext({});
const records = new Map();
for (const [index, count] of expectedCounts.entries()) {
  const book = index + 1;
  const filename = path.join(dist, 'texts', 'book-' + String(book).padStart(2, '0') + '.js');
  vm.runInContext(fs.readFileSync(filename, 'utf8'), context, {filename});
  const text = context.EUCLID_TEXTS[book];
  assert.equal(text.length, count);
  text.forEach((record, i) => {
    assert.equal(record.id, book + '.' + (i + 1));
    assert.equal(record.refs.length, record.en.length, record.id);
    records.set(record.id, record);
  });
}
assert.equal(records.size, 465);
const order = new Map([...records.keys()].map((id, i) => [id, i]));

// Non-numbered or deceptively worded locators. Each entry was checked against
// Perseus eng2 blob c8aec89f0611af28435af11d9027ee1fc059e146. Locations are
// zero-based paragraph indices, with the statement at index zero. The two
// verbal references identify the earlier proposition explicitly in Heath.
const special = [
  ['8.21', 5, 'the theorem before this', '8.20'],
  ['12.2', 7, 'the first theorem of the tenth book', '10.1'],
  ['10.18', 2, 'Lemma before X. 17', '10.16'], // XML line 6423: elem.10.16.l.1
  ['10.28', 24, 'Lemma 1', '10.28'],           // XML line 6622: own first lemma
  ['10.29', 1, 'Lemma 1', '10.28'],            // XML line 6645
  ['10.30', 1, 'Lemma 2', '10.28'],            // XML line 6661
  ['10.44', 5, '[Lemma ]', '10.41'],            // XML line 6945
  ['10.60', 16, '[Lemma]', '10.59'],           // XML line 7372
];
const specialAt = new Map();
for (const [id, i, wording, cited] of special) {
  assert.ok(records.get(id)?.en[i]?.includes(wording), id + ' paragraph ' + i + ': ' + wording);
  specialAt.set(id + '/' + i, cited);
}

function printedNumbers(bracket) {
  // A Roman numeral within X. Deff. III. 4 is a definition series, not book III.
  // Match and erase named foundations *before* reading numeric proposition IDs.
  // In mixed brackets such as [VI. Def. 3, VI. 17] the second locator survives.
  const readable = bracket
    .replace(/\b(?:[ivx]+\.\s*)?(?:deff?\.|post\.|c\.\s*n\.)\s*(?:[ivx]+\.\s*)?(?:\d+|[ivx]+)\b/gi, ' ')
    .replace(/\blemma\s+before\s+[ivx]+\.?\s*\d+/gi, ' ');
  const links = [];
  for (const hit of readable.matchAll(/\b([ivx]+)(?:\s*\.\s*|\s+)(\d+)\b/gi)) {
    const book = numeral.indexOf(hit[1].toUpperCase());
    if (book < 1) continue;
    links.push(book + '.' + Number(hit[2]));
    // Examples [I. 8, 4] and [X. 15 and 23, Por.]. A new Roman book or a
    // qualifier (Def., ll., Lemma, Por.) ends the inherited-book sequence.
    let rest = readable.slice(hit.index + hit[0].length);
    for (;;) {
      const short = /^(?:\s*,\s*|\s+(?:and|or)\s+)(\d+)\b/i.exec(rest);
      if (!short) break;
      links.push(book + '.' + Number(short[1]));
      rest = rest.slice(short[0].length);
    }
  }
  return links;
}

assert.deepEqual(printedNumbers('X. Deff. III. 4'), []);
assert.deepEqual(printedNumbers('VII. 13 and Def. 20'), ['7.13']);
assert.deepEqual(printedNumbers('VI. Def. 3, VI. 17'), ['6.17']);
assert.deepEqual(printedNumbers('C.N. 2; I. 4'), ['1.4']);
assert.deepEqual(printedNumbers('X. 15 and 23, Por.'), ['10.15','10.23']);
assert.deepEqual(printedNumbers('cf. X. 36, ll. 9-20'), ['10.36']);
assert.deepEqual(printedNumbers('cf. Lemma before X. 17'), []);
assert.deepEqual(printedNumbers('id.'), []);
const graph = Object.fromEntries([...records.keys()].map(id => [id, {}]));
const forward = [];
const self = [];
const inbound = new Map([...records.keys()].map(id => [id, new Set()]));
let paragraphTargets = 0;

for (const [id, record] of records) {
  record.en.forEach((english, i) => {
    const cited = new Set(record.refs[i]);
    if (id === '9.2' && i === 6) {
      // The TEI hyperlink points to VIII.18; its displayed text says VIII.8.
      // The same typography is visible in Clay's IX.2 edition. The preceding
      // paragraph (index 5) really does cite VIII.18 and is left untouched.
      assert.ok(english.includes('[VIII. 8]') && cited.has('8.18'));
      cited.delete('8.18');
    }
    for (const m of english.matchAll(/\[([^\[\]]*)\]/g)) {
      for (const target of printedNumbers(m[1])) cited.add(target);
    }
    const explicit = specialAt.get(id + '/' + i);
    if (explicit) cited.add(explicit);
    for (const target of cited) {
      assert.ok(records.has(target), 'Unknown target ' + target + ' at ' + id + '/' + i);
      if (id === target) {
        self.push({from:id, to:target, step:i});
        continue;
      }
      if (order.get(target) > order.get(id)) {
        const related = forward.find(edge => edge.from === id && edge.to === target);
        if (related) related.steps.push(i);
        else forward.push({from:id, to:target, steps:[i]});
        continue;
      }
      (graph[id][target] ??= []).push(i);
      inbound.get(target).add(id);
      paragraphTargets++;
    }
  });
  graph[id] = Object.fromEntries(Object.entries(graph[id]).sort((a,b) => order.get(a[0])-order.get(b[0])));
}
for (const [from, out] of Object.entries(graph)) {
  for (const [to, steps] of Object.entries(out)) {
    assert.ok(order.get(to) < order.get(from));
    for (const [j, step] of steps.entries()) {
      assert.ok(Number.isInteger(step) && step >= 0 && step < records.get(from).en.length);
      if (j) assert.ok(step > steps[j-1]);
    }
  }
}
assert.deepEqual(graph['1.47'], {'1.4':[7], '1.14':[4], '1.41':[8,9], '1.46':[3]});
assert.deepEqual(graph['9.2']['8.8'], [6]);
assert.deepEqual(graph['9.2']['8.18'], [5]);
assert.ok(graph['10.77']['2.7'].includes(2) && graph['10.77']['10.16'].includes(2));
assert.ok(!('10.17' in graph['10.18']) || !graph['10.18']['10.17'].includes(2));
assert.ok(graph['10.18']['10.16'].includes(2));
assert.ok(graph['12.2']['10.1'].includes(7));
assert.deepEqual(forward, [{from:'10.10', to:'10.11', steps:[5]}]);
const outCounts = Object.entries(graph).map(([id, values]) => [id,Object.keys(values).length]);
const zeroOut = outCounts.filter(([, n]) => !n).length;
const zeroIn = [...inbound.values()].filter(set => !set.size).length;
const earlierEdges = outCounts.reduce((sum, [,count]) => sum+count, 0);
const info = {scope:'numbered-earlier-citations',indexBase:0,propositions:records.size,
  earlierEdges,paragraphTargets,propositionsWithEarlierCitations:records.size-zeroOut,
  earlierPropositionsCited:records.size-zeroIn,forward,excludedSelf:self};
const header='/* Explicit editorial citations in Heath / Perseus. See texts/CONNECTIONS.txt. CC BY-SA 4.0. */\n';
const json=JSON.stringify(graph, null, 0);
fs.writeFileSync(path.join(dist, 'connections.js'), header+
  'globalThis.EUCLID_CONNECTIONS = '+json+';\n'+
  'globalThis.EUCLID_CONNECTION_INFO = '+JSON.stringify(info)+';\n');
console.log(JSON.stringify(info));
console.log('Most cited by distinct later propositions:', [...inbound.entries()].map(([id,items]) => [id,items.size]).sort((a,b)=>b[1]-a[1]).slice(0,8));
console.log('Most distinct cited earlier propositions:',outCounts.sort((a,b)=>b[1]-a[1]).slice(0,8));
