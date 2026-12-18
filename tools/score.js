// Compares two sets of word starts for one reciter, word by word, and prints how far apart
// they are: for example a new alignment against the published timings.
// Usage: node tools/score.js <ours> <reference> [surahs...]
//   <ours> and <reference> are each either a timings file ([surah][ayah], as in
//   data/timings/) or a folder of per-surah files (out/<folder>/SSS.json, from align.py).
//   e.g. node tools/score.js out/Alafasy_128kbps data/timings/Alafasy_128kbps.json
const fs = require("fs"), path = require("path");
const [oursPath, refPath, ...only] = process.argv.slice(2);
if (!oursPath || !refPath) throw new Error("usage: node tools/score.js <ours> <reference> [surahs...]");
const opener = (p) => {
  p = path.resolve(p);
  if (fs.statSync(p).isDirectory()) {
    return (s) => { const f = path.join(p, String(s).padStart(3, "0") + ".json"); return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, "utf8")) : null; };
  }
  const all = JSON.parse(fs.readFileSync(p, "utf8"));
  return (s) => all[s - 1] ?? null;
};
const ours = opener(oursPath), ref = opener(refPath);
// With repeats an ayah is [[word, start], ...] in spoken order; score the first time each word is said.
const firsts = (v) => { if (!Array.isArray(v[0])) return v; const out = []; for (const [w, t] of v) if (out[w - 1] === undefined) out[w - 1] = t; return out; };
const diffs = []; let words = 0, countMismatch = 0;
const surahs = only.length ? only.map(Number) : Array.from({ length: 114 }, (_, i) => i + 1);
for (const s of surahs) {
  const a = ours(s), b = ref(s); if (!a || !b) continue;
  a.forEach((ayah, i) => {
    const x = firsts(ayah), y = firsts(b[i]);
    if (x.length !== y.length) { countMismatch++; return; }
    x.forEach((t, k) => { if (k === 0) return; diffs.push(Math.abs(t - y[k])); words++; });
  });
}
if (!diffs.length) throw new Error("nothing to compare");
diffs.sort((p, q) => p - q);
const q = (f) => diffs[Math.floor(diffs.length * f)];
const within = (ms) => ((diffs.filter((d) => d <= ms).length / diffs.length) * 100).toFixed(1) + "%";
console.log(`words ${words} (first word of each ayah left out), ayahs with another word count ${countMismatch}`);
console.log(`median ${q(0.5)} ms, 90% ${q(0.9)} ms, 99% ${q(0.99)} ms; within 100 ms ${within(100)}, 200 ms ${within(200)}, 400 ms ${within(400)}`);
