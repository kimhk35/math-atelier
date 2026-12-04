/* Run with Node.js from any working directory after the text and Korean files are populated. */
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const root = path.resolve(__dirname, "../dist");
const context = vm.createContext({});
function run(file) {
  vm.runInContext(fs.readFileSync(path.join(root, file), "utf8"), context, {
    filename: file,
  });
}
run("edition.js");
const items = [];
for (let book = 1; book <= 13; book++) {
  const nn = String(book).padStart(2, "0");
  run("texts/book-" + nn + ".js");
  run("ko/book-" + nn + ".js");
  const texts = context.EUCLID_TEXTS[book],
    korean = context.EUCLID_KO[book];
  if (texts.length !== context.EDITION.books[book - 1][3])
    throw Error("Invalid count in book " + book);
  for (const p of texts) {
    const k = korean[p.id];
    if (
      !k ||
      !k.title ||
      !Array.isArray(k.steps) ||
      k.steps.length !== p.en.length ||
      !p.gr.length
    )
      throw Error("Unaligned record " + p.id);
    if (
      k.steps.some(
        (x) => typeof x !== "string" || !x.trim() || !/[가-힣]/.test(x),
      )
    )
      throw Error("Empty Korean step " + p.id);
    items.push({
      id: p.id,
      title: k.title,
      ko: k.steps[0],
      en: p.en[0],
      gr: p.gr[0],
    });
  }
}
if (items.length !== 465) throw Error("Expected 465 records");
fs.writeFileSync(
  path.join(root, "catalog.js"),
  "globalThis.ATLAS_CATALOG = " + JSON.stringify(items) + ";\n",
);
console.log("Indexed " + items.length + " complete trilingual records.");
