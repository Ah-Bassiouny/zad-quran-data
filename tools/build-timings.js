// Turns the aligner's output (out/<folder>.json, from align.py) into data/timings/<folder>.json,
// after checking it against the text.
//
//   [surah][ayah] = [start of each word in ms]
//   An ayah where the reciter goes back to repeat words is [[word, start ms], ...] instead:
//   every word each time it is said, in the order said.
//
// Each start is moved LEAD_MS earlier: the aligner marks a word when its first letter is
// heard, and a highlight reads better a moment before that. Starts never go below zero
// or back in time. A recitation is refused if any ayah misses a word of the text, says
// one the text doesn't have, or has a word start after the ayah would plausibly have ended.
//
// Usage: node tools/build-timings.js <folder> ...   (needs words.json from make-words.js)
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const LEAD_MS = 40;
const folders = process.argv.slice(2);
if (!folders.length) throw new Error("usage: node tools/build-timings.js <folder> ...");
const wordCounts = JSON.parse(fs.readFileSync(path.join(root, "words.json"), "utf8")).map((s) => s.map((a) => a.length));
const outDir = path.join(root, "data", "timings");
fs.mkdirSync(outDir, { recursive: true });

for (const folder of folders) {
  const raw = JSON.parse(fs.readFileSync(path.join(root, "out", `${folder}.json`), "utf8"));
  if (raw.length !== 114) throw new Error(`${folder}: ${raw.length} surahs`);
  let words = 0;
  let repeated = 0;
  const out = raw.map((ayahs, si) => {
    if (ayahs.length !== wordCounts[si].length) throw new Error(`${folder}: surah ${si + 1} has ${ayahs.length} ayahs`);
    return ayahs.map((ayah, ai) => {
      const where = `${folder}: ${si + 1}:${ai + 1}`;
      const count = wordCounts[si][ai];
      const pairs = typeof ayah[0] !== "number";
      const said = pairs ? ayah : ayah.map((ms, i) => [i + 1, ms]);
      if (!pairs && ayah.length !== count) throw new Error(`${where} has ${ayah.length} words, the text ${count}`);
      // Every word is said, none that isn't in the text, and each first in its place.
      const firsts = [];
      for (const [w] of said) {
        if (!Number.isInteger(w) || w < 1 || w > count) throw new Error(`${where} says word ${w} of ${count}`);
        if (!firsts.includes(w)) firsts.push(w);
      }
      if (firsts.length !== count || firsts.some((w, i) => w !== i + 1)) throw new Error(`${where} doesn't say its words in order`);
      if (pairs) repeated++;
      words += count;
      let last = 0;
      const moved = said.map(([w, ms]) => {
        const t = Math.max(last, ms - LEAD_MS, 0);
        // The longest ayah, recited slowly, lasts under 15 minutes.
        if (t > 15 * 60 * 1000) throw new Error(`${where} has a word at ${t} ms`);
        last = t;
        return [w, t];
      });
      return pairs ? moved : moved.map(([, t]) => t);
    });
  });
  const json = JSON.stringify(out);
  fs.writeFileSync(path.join(outDir, `${folder}.json`), json);
  console.log(`${folder}: ${words} words, ${repeated} ayahs with repeats, ${(json.length / 1024).toFixed(0)} KB`);
}
