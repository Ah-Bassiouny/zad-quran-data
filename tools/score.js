// Compares our word starts with a reference (the timings now in the app), surah by surah.
// Usage: node score.js <ours dir or file> <reference.json> [surahs...]
const fs = require("fs"), path = require("path");
const [oursPath, refFile, ...only] = process.argv.slice(2);
const ref = require(path.resolve(refFile));
const load = (s) => { const f = path.join(oursPath, String(s).padStart(3, "0") + ".json"); return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, "utf8")) : null; };
// With repeats an ayah is [[word, start], ...] in spoken order; score the first time each word is said.
const firstVisits = (v) => { const out = []; for (const [w, t] of v) if (out[w - 1] === undefined) out[w - 1] = t; return out; };
const diffs = []; let words = 0, countMismatch = 0;
const surahs = only.length ? only.map(Number) : Array.from({ length: 114 }, (_, i) => i + 1);
for (const s of surahs) {
  const ours = load(s); if (!ours) continue;
  ours.forEach((ayah, a) => {
    const row = Array.isArray(ayah[0]) ? firstVisits(ayah) : ayah;
    const r = ref[s - 1][a];
    if (r.length !== row.length) { countMismatch++; return; }
    row.forEach((t, i) => { if (i === 0) return; diffs.push(Math.abs(t - r[i])); words++; });
  });
}
diffs.sort((a, b) => a - b);
const q = (f) => diffs[Math.floor(diffs.length * f)];
const within = (ms) => ((diffs.filter((d) => d <= ms).length / diffs.length) * 100).toFixed(1) + "%";
console.log(`words ${words} (first word of each ayah left out), ayahs with another word count ${countMismatch}`);
console.log(`median ${q(0.5)} ms, 90% ${q(0.9)} ms, 99% ${q(0.99)} ms; within 100 ms ${within(100)}, 200 ms ${within(200)}, 400 ms ${within(400)}`);
