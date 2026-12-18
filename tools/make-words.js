// Writes words.json: [surah][ayah] = [word, ...], split as the layout splits them
// (pause marks stay with their word, the hizb sign ۞ with the next one).
// Usage: node tools/make-words.js [text/quran.json]
const fs = require("fs");
const path = require("path");
const textFile = path.resolve(process.argv[2] || path.join(__dirname, "..", "text", "quran.json"));
process.argv.push("--text", textFile);
const { splitWords } = require("./build-mushaf-lines.js");
const quran = require(textFile);
const out = quran.ayahs.map((ayahs) => ayahs.map(([text]) => splitWords(text)));
fs.writeFileSync(path.join(__dirname, "..", "words.json"), JSON.stringify(out));
console.log("ayahs", out.reduce((n, s) => n + s.length, 0), "words", out.flat(2).length);
