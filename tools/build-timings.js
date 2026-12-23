// Turns the aligner's output into data/timings/<folder>.json, after checking it against the text:
// for Hafs out/<folder>.json (from align.py), for Warsh and Qalun out/<id>/SSS.json (from
// align_riwaya.py), whose times are from the start of the surah's recording.
//
//   [surah][ayah] = [start of each word in ms]
//   An ayah where the reciter goes back to repeat words is [[word, start ms], ...] instead:
//   every word each time it is said, in the order said.
//
// Each start is moved LEAD_MS earlier: the aligner marks a word when its first letter is
// heard, and a highlight reads better a moment before that. Starts never go below zero
// or back in time. A recitation is refused if any ayah misses a word of the text, says
// one the text doesn't have, or has a word start after the ayah would plausibly have ended
// (for Warsh and Qalun: outside the ayah's time in the recording).
//
// Usage: node tools/build-timings.js <folder> ...
//   Hafs needs words.json from make-words.js; Warsh and Qalun text/<riwaya>-words.json from
//   make-riwaya-words.js and text/<id>-ayahs.json from fetch-riwaya.js.
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const LEAD_MS = 40;
const folders = process.argv.slice(2);
if (!folders.length) throw new Error("usage: node tools/build-timings.js <folder> ...");
const read = (...p) => JSON.parse(fs.readFileSync(path.join(root, ...p), "utf8"));
const counts = (words) => words.map((s) => s.map((a) => a.length));

/** The aligned starts, the words of each ayah, and for Warsh and Qalun each ayah's time in the recording. */
function aligned(folder) {
  const riwaya = /^(warsh|qalun)_/.exec(folder)?.[1];
  if (!riwaya) return { raw: read("out", `${folder}.json`), wordCounts: counts(read("words.json")) };
  const raw = Array.from({ length: 114 }, (_, i) => read("out", folder, `${String(i + 1).padStart(3, "0")}.json`));
  const spans = read("text", `${folder}-ayahs.json`).map((starts) => starts.map((s, i) => [s, starts[i + 1] ?? Infinity]));
  return { raw, wordCounts: counts(read("text", `${riwaya}-words.json`)), spans };
}
const outDir = path.join(root, "data", "timings");
fs.mkdirSync(outDir, { recursive: true });

for (const folder of folders) {
  const { raw, wordCounts, spans } = aligned(folder);
  if (raw.length !== 114) throw new Error(`${folder}: ${raw.length} surahs`);
  let words = 0;
  let repeated = 0;
  const out = raw.map((ayahs, si) => {
    if (ayahs.length !== wordCounts[si].length) throw new Error(`${folder}: surah ${si + 1} has ${ayahs.length} ayahs`);
    return ayahs.map((ayah, ai) => {
      const where = `${folder}: ${si + 1}:${ai + 1}`;
      const count = wordCounts[si][ai];
      const [from, to] = spans?.[si][ai] ?? [0, Infinity];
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
        // The longest ayah, recited slowly, lasts under 15 minutes; in a surah's recording a
        // word is within its ayah's time.
        if (ms < from || ms > to || ms - from > 15 * 60 * 1000) throw new Error(`${where} has a word at ${ms} ms`);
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
