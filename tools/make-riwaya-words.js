// Writes text/<warsh|qalun>-words.json, [surah][ayah] = [word text, ...], the words that the
// timings of that narration count. They are read from the King Fahd Complex's own text of it:
// the Word document inside warsh-3.0.zip (https://qurancomplex.gov.sa/fonts/warsh) or
// qalun-3.0.zip (https://qurancomplex.gov.sa/fonts/qalun). Unzip it, then unzip the .docx
// and give its word/document.xml.
//
// The words are the text split on spaces, as the Complex wrote it. Not counted: the surah
// headers, the basmala above a surah, and the ayah numbers (۝ and the digits), which end an ayah.
//
// Usage: node tools/make-riwaya-words.js <warsh|qalun> <path to word/document.xml>
const fs = require("fs");
const path = require("path");

const [riwaya, src] = process.argv.slice(2);
if (!["warsh", "qalun"].includes(riwaya) || !src) throw new Error("usage: node tools/make-riwaya-words.js <warsh|qalun> <word/document.xml>");
const xml = fs.readFileSync(src, "utf8");

// The document's pages, each as its lines.
const token = /<w:t(?: [^>]*)?>([^<]*)<\/w:t>|<w:br(?![^>]*page)[^>]*\/>|<\/w:p>/g;
const pages = xml
  .split('w:type="page"')
  .map((p) =>
    [...p.matchAll(token)]
      .map((m) => (m[1] !== undefined ? m[1] : "\n"))
      .join("")
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean),
  );

const HEADER = "سُورَةُ ";
const MARKER = /^\u06dd([٠-٩]+)$/;
const number = (s) => Number([...s].map((c) => "٠١٢٣٤٥٦٧٨٩".indexOf(c)).join(""));
// Two basmalas of Qalun's open with a doubled ب, joined to the surah before them.
const single = (t) => t.replace(/\u0651/g, "");
const isBasmala = (page, i) => i > 0 && page[i - 1].startsWith(HEADER) && page[i].split(" ").length === 4 && !page[i].includes("\u06dd") && single(page[i]).startsWith(pages[0][1].split(" ")[0]);
// An ayah's number is joined to its last word by a no-break space.
const split = (line) => line.split(" ").flatMap((t) => t.split(/\u00a0(?=\u06dd)/));

const out = [];
let basmalas = 0;
let ayah = 1;
pages.forEach((page) =>
  page.forEach((line, i) => {
    if (line.startsWith(HEADER)) {
      out.push([]);
      ayah = 1;
    } else if (isBasmala(page, i)) basmalas++;
    else
      for (const text of split(line)) {
        const end = MARKER.exec(text);
        if (end) {
          if (number(end[1]) !== ayah) throw new Error(`surah ${out.length}: ayah ${number(end[1])} where ${ayah} was expected`);
          ayah++;
        } else (out[out.length - 1][ayah - 1] ??= []).push(text);
      }
  }),
);

// The printed mushaf: 604 pages of 15 lines, the first two of 8; 114 surahs; 6214 ayahs (the Madinan count).
const wrong = pages.map((p, i) => [i + 1, p.length]).filter(([n, c]) => c !== (n <= 2 ? 8 : 15));
const ayahs = out.flat().length;
if (pages.length !== 604 || wrong.length || out.length !== 114 || ayahs !== 6214 || basmalas !== 113)
  throw new Error(`unexpected layout: ${JSON.stringify({ pages: pages.length, wrong, surahs: out.length, ayahs, basmalas })}`);

const file = path.join(__dirname, "..", "text", `${riwaya}-words.json`);
fs.mkdirSync(path.dirname(file), { recursive: true });
fs.writeFileSync(file, JSON.stringify(out));
console.log(`${riwaya}: ${out.length} surahs, ${ayahs} ayahs, ${out.flat(2).length} words`);
