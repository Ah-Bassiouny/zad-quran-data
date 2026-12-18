// Builds src/data/mushaf-lines.json: the layout of the 604-page Madinah mushaf, worked
// out from nothing but the King Fahd Complex page fonts (assets/qcf) and the bundled
// text (src/data/quran.json). No outside service is asked.
//
// How it works:
//   - Each page font holds that page's words as consecutive characters from U+FB51 on
//     (the Unicode gap U+FBB2..U+FBD2 is skipped), in reading order, followed by blank
//     filler glyphs. So every font says how many glyphs its page has, and which.
//   - The bundled text says which glyph belongs to which word. A word is one glyph,
//     plus one for each pause mark on it (ۖ ۗ ۚ ...), plus one for a hizb-quarter sign
//     (۞) before it. Every ayah ends with one more glyph, its number. Two words are
//     drawn in two pieces with no mark (WORDS_IN_TWO_PIECES).
//   - The lines of a page are all set to one width, so the line breaks are the split
//     of the page's words into its lines whose widths are closest to equal. Only the
//     last line of a surah may be short. Widths come from the font's own metrics.
//   - A surah starts with a header line and a basmala line (no basmala for at-Tawbah).
//     When a surah ends one or two lines above the foot of a page, its successor's
//     header (and basmala) fill those lines, and its text starts on the next page.
//   - The two opening pages are set narrow and centred, not justified, so the font
//     can't show their breaks; OPENING_PAGES gives them as printed. SET_BY_HAND does
//     the same for two more pages the widths don't settle: the last page, whose two
//     closing lines are centred, and page 454, where the font's widths around the
//     sajda of 38:24 don't add up to equal lines (line 10 ends at «وَقَلِيلٌ», the
//     only break that gives it the page's width; later prints end it at «مَّا هُمْ»).
//   - These fonts are of the first print (1405). Later prints of the Complex break some
//     lines elsewhere (page 604 among them), and their scans don't fit these glyphs.
//
// Output, one array per page, one entry per line:
//   [line, "h", surah]                      a surah header
//   [line, "b", surah]                      a basmala
//   [line, width, [surah, ayah, word, glyphs...], ...]
//       width is the line's width in hundredths of an em; each run holds the glyph
//       strings of consecutive words of one ayah starting at word number `word`
//       (the ayah number counts as the word after the last).
//
// Usage: node scripts/build-mushaf-lines.js [--fonts <dir>] [--text <file>] [--out <file>] [--check <old-file>]
//   --fonts  the folder of p1.ttf ... p604.ttf (default assets/qcf)
//   --text   the text, {"ayahs": [surah][ayah] = [text, ...]} (default src/data/quran.json)
//   --out    where to write (default src/data/mushaf-lines.json)
//   --check  compares the result with another copy of the file line by line and
//            writes nothing.
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const arg = (name, fallback) => {
  const i = process.argv.indexOf(name);
  return i > 0 ? path.resolve(process.argv[i + 1]) : fallback;
};
const fontDir = arg("--fonts", path.join(root, "assets", "qcf"));
const quran = require(arg("--text", path.join(root, "src", "data", "quran.json")));
const PAGES = 604;
const LINES = 15;

const MARK_ONLY = /^[ۖ-۝۟-ۭ‌]+$/;
const HIZB_MARK = "۞";
const JOINED_TO_NEXT = "إِلْ";
/** Words the font draws in two glyphs though they carry no mark: "surah:ayah:word"
 *  (بَعْدَمَا twice, and إِلْ يَاسِينَ, one word in two parts). */
const WORDS_IN_TWO_PIECES = new Set(["2:181:3", "8:6:4", "37:130:3"]);
/** Glyphs per line of the two opening pages, as printed (they start on line 2). */
const OPENING_PAGES = { 1: [5, 5, 7, 6, 6, 4, 3], 2: [8, 7, 8, 9, 6, 3] };
/** Glyphs per text line of pages laid out by hand, as printed. */
const SET_BY_HAND = {
  454: [12, 9, 9, 9, 11, 10, 12, 10, 11, 9, 11, 10, 10, 11, 11],
  604: [10, 9, 11, 9, 8, 9, 8, 5, 4],
};

/** Same word splitting as src/lib/quran.ts: marks stay with their word, ۞ with the next. */
function splitWords(text) {
  const out = [];
  let prefix = "";
  for (const token of text.split(" ")) {
    if (!token) continue;
    if (token === HIZB_MARK || token === JOINED_TO_NEXT) prefix = token + " ";
    else if (MARK_ONLY.test(token) && out.length) out[out.length - 1] += " " + token;
    else {
      out.push(prefix + token);
      prefix = "";
    }
  }
  return out;
}

/** Reads a TrueType font: character code -> { advance (em), outline size (bytes) }. */
function readFont(file) {
  const b = fs.readFileSync(file);
  const t = {};
  for (let i = 0; i < b.readUInt16BE(4); i++) {
    const o = 12 + i * 16;
    t[b.toString("latin1", o, o + 4)] = b.readUInt32BE(o + 8);
  }
  const unitsPerEm = b.readUInt16BE(t.head + 18);
  const longLoca = b.readInt16BE(t.head + 50) === 1;
  const metrics = b.readUInt16BE(t.hhea + 34);
  const loca = (g) => (longLoca ? b.readUInt32BE(t.loca + 4 * g) : 2 * b.readUInt16BE(t.loca + 2 * g));
  const glyphs = new Map();
  for (let i = 0; i < b.readUInt16BE(t.cmap + 2); i++) {
    const sub = t.cmap + b.readUInt32BE(t.cmap + 8 + i * 8);
    if (b.readUInt16BE(sub) !== 4) continue;
    const segX2 = b.readUInt16BE(sub + 6);
    const ends = sub + 14;
    const starts = ends + segX2 + 2;
    const deltas = starts + segX2;
    const ranges = deltas + segX2;
    for (let s = 0; s < segX2; s += 2) {
      const end = b.readUInt16BE(ends + s);
      const start = b.readUInt16BE(starts + s);
      const delta = b.readInt16BE(deltas + s);
      const range = b.readUInt16BE(ranges + s);
      for (let c = start; c <= end && c !== 0xffff; c++) {
        let g = range === 0 ? (c + delta) & 0xffff : b.readUInt16BE(ranges + s + range + 2 * (c - start));
        if (range !== 0 && g !== 0) g = (g + delta) & 0xffff;
        if (g === 0) continue;
        glyphs.set(c, { advance: b.readUInt16BE(t.hmtx + 4 * Math.min(g, metrics - 1)) / unitsPerEm, size: loca(g + 1) - loca(g) });
      }
    }
    break;
  }
  return glyphs;
}

/** The smallest outline, in bytes, a drawn glyph has; fillers are empty or a bare box. */
const DRAWN = 60;

/** The page's word glyphs, in order: codes from U+FB51 up to the first filler. */
function pageGlyphs(font) {
  const out = [];
  for (const c of [...font.keys()].filter((c) => c >= 0xfb51).sort((a, b) => a - b)) {
    if (font.get(c).size <= DRAWN) break;
    out.push(c);
  }
  return out;
}

/** Every word of the mushaf in order, with how many glyphs it takes. */
function allWords() {
  const words = [];
  quran.ayahs.forEach((ayahs, si) =>
    ayahs.forEach(([text], ai) => {
      const s = si + 1;
      const a = ai + 1;
      const list = splitWords(text);
      list.forEach((w, wi) => {
        const tokens = w.split(" ");
        let n = 1 + tokens.filter((x) => MARK_ONLY.test(x)).length + (tokens[0] === HIZB_MARK ? 1 : 0);
        if (WORDS_IN_TWO_PIECES.has(`${s}:${a}:${wi + 1}`)) n++;
        words.push({ s, a, w: wi + 1, n, hizb: tokens[0] === HIZB_MARK });
      });
      words.push({ s, a, w: list.length + 1, n: 1, end: true });
    }),
  );
  return words;
}

/**
 * Splits items (each with a width) into `count` lines of near-equal width. Lines that end
 * a surah (`endsSurah[i]` true after item i) may be shorter than the rest.
 * Returns the index where each line starts, or null if it can't be done.
 */
function breakLines(widths, endsSurah, count) {
  const n = widths.length;
  const pre = [0];
  for (const w of widths) pre.push(pre[pre.length - 1] + w);
  const split = (target) => {
    const cost = Array.from({ length: count + 1 }, () => new Float64Array(n + 1).fill(Infinity));
    const from = Array.from({ length: count + 1 }, () => new Int32Array(n + 1).fill(-1));
    cost[0][0] = 0;
    for (let k = 1; k <= count; k++) {
      for (let j = 1; j <= n; j++) {
        for (let i = j - 1; i >= 0; i--) {
          const w = pre[j] - pre[i];
          if (w > target * 1.3) break;
          if (cost[k - 1][i] === Infinity) continue;
          // A line may not cross a surah's end.
          let crosses = false;
          for (let x = i; x < j - 1; x++) if (endsSurah[x]) crosses = true;
          if (crosses) continue;
          const d = w - target;
          const c = cost[k - 1][i] + (endsSurah[j - 1] && d < 0 ? 0 : d * d);
          if (c < cost[k][j]) {
            cost[k][j] = c;
            from[k][j] = i;
          }
        }
      }
    }
    if (cost[count][n] === Infinity) return null;
    const starts = [];
    for (let k = count, j = n; k > 0; k--) {
      j = from[k][j];
      starts.unshift(j);
    }
    return { starts, cost: cost[count][n] };
  };
  // The page's line width is unknown: start from the average and settle on the average
  // of the full lines.
  let target = pre[n] / count;
  let best = null;
  for (let round = 0; round < 6; round++) {
    const r = split(target);
    if (!r) return null;
    best = r;
    const full = r.starts.map((st, k) => [st, k + 1 < count ? r.starts[k + 1] : n]).filter(([, e]) => !endsSurah[e - 1]);
    if (!full.length) break;
    const next = full.reduce((sum, [st, e]) => sum + pre[e] - pre[st], 0) / full.length;
    if (Math.abs(next - target) < 1e-6) break;
    target = next;
  }
  return { ...best, target };
}

function build() {
  const words = allWords();
  const fonts = [];
  let at = 0;
  const pageItems = [];
  for (let p = 1; p <= PAGES; p++) {
    const font = readFont(path.join(fontDir, `p${p}.ttf`));
    fonts.push(font);
    const codes = pageGlyphs(font);
    const items = [];
    let used = 0;
    while (used < codes.length) {
      const word = words[at++];
      if (!word) throw new Error(`page ${p}: more glyphs than words`);
      const glyphs = codes.slice(used, used + word.n).map((c) => String.fromCodePoint(c));
      if (glyphs.length < word.n) throw new Error(`page ${p}: ${word.s}:${word.a} word ${word.w} runs past the page`);
      used += word.n;
      // A hizb-quarter sign stands apart from its word.
      const text = word.hizb ? glyphs[0] + " " + glyphs.slice(1).join("") : glyphs.join("");
      const width = [...text].reduce((sum, ch) => sum + (font.get(ch.codePointAt(0)) || { advance: 0 }).advance, 0);
      items.push({ ...word, text, width });
    }
    pageItems.push(items);
  }
  if (at !== words.length) throw new Error(`${words.length - at} words left over after the last page`);

  const pages = [];
  let carried = []; // header/basmala lines owed to the top of this page
  for (let p = 1; p <= PAGES; p++) {
    const items = pageItems[p - 1];
    const starts = new Set(); // item indexes where a surah begins
    items.forEach((it, i) => {
      if (it.a === 1 && it.w === 1 && !(it.s === 1 && p !== 1)) starts.add(i);
    });
    const endsSurah = items.map((it, i) => !!it.end && (i + 1 === items.length ? isLastAyah(it) : items[i + 1].s !== it.s));
    const surahLines = (s) => (s === 9 ? ["h"] : s === 1 ? ["h"] : ["h", "b"]);

    let lines;
    if (OPENING_PAGES[p]) {
      const counts = OPENING_PAGES[p];
      const s = items[0].s;
      lines = surahLines(s).map((k, i) => [i + 1, k, s]);
      let i = 0;
      for (const c of counts) {
        lines.push(textLine(lines.length + 1, items.slice(i, i + c)));
        i += c;
      }
      if (i !== items.length) throw new Error(`page ${p}: opening page counts don't add up`);
      pages.push(lines);
      carried = [];
      continue;
    }

    // Header lines this page holds for its own surah starts, less those already put
    // at the foot of the page before.
    const owed = new Map();
    for (const i of starts) owed.set(i, surahLines(items[i].s));
    if (carried.length) {
      const first = owed.get(0);
      if (!first) throw new Error(`page ${p}: header carried over but no surah starts here`);
      owed.set(0, first.slice(carried.length));
    }
    const fixed = [...owed.values()].reduce((n, l) => n + l.length, 0);
    // The page may also end with the header (and basmala) of a surah starting next page.
    const next = p < PAGES ? pageItems[p] : null;
    const nextStarts = next && next[0].a === 1 && next[0].w === 1 ? surahLines(next[0].s) : [];
    let bestPlan = null;
    if (SET_BY_HAND[p]) {
      const counts = SET_BY_HAND[p];
      const handStarts = counts.map((_, k) => counts.slice(0, k).reduce((a, b) => a + b, 0));
      if (counts.reduce((a, b) => a + b, 0) !== items.length) throw new Error(`page ${p}: hand-set counts don't add up`);
      bestPlan = { starts: handStarts, count: counts.length, dangling: LINES - fixed - counts.length };
    }
    for (let dangling = 0; !SET_BY_HAND[p] && dangling <= nextStarts.length; dangling++) {
      const count = LINES - fixed - dangling;
      if (count < 1 || count > items.length) continue;
      if (dangling && !endsSurah[items.length - 1]) continue;
      const r = breakLines(
        items.map((it) => it.width),
        endsSurah,
        count,
      );
      if (!r) continue;
      // Compare plans by how uneven their full lines are, relative to the line width.
      const score = r.cost / (r.target * r.target) / count;
      if (!bestPlan || score < bestPlan.score) bestPlan = { ...r, count, dangling, score };
    }
    if (!bestPlan) throw new Error(`page ${p}: no layout fits`);

    lines = [];
    const add = (kind, s) => lines.push([lines.length + 1, kind, s]);
    for (const k of owed.get(0) || []) add(k, items[0].s);
    bestPlan.starts.forEach((st, k) => {
      const end = k + 1 < bestPlan.count ? bestPlan.starts[k + 1] : items.length;
      if (k > 0 && owed.has(st)) for (const kind of owed.get(st)) add(kind, items[st].s);
      if (owed.has(st) && k > 0) owed.delete(st);
      lines.push(textLine(lines.length + 1, items.slice(st, end)));
    });
    // A surah start inside a line can't happen; make sure every start began a line.
    for (const i of starts) if (i !== 0 && !bestPlan.starts.includes(i)) throw new Error(`page ${p}: surah ${items[i].s} starts mid-line`);
    carried = nextStarts.slice(0, bestPlan.dangling);
    for (const k of carried) add(k, next[0].s);
    if (lines.length !== LINES) throw new Error(`page ${p}: ${lines.length} lines`);
    // Only the last line of a surah is printed short (and the closing lines of the last
    // page). The app centres a line well under its page's usual width, so a line that
    // doesn't end a surah but measures short in the font (454:12, beside the sajda) is
    // recorded at the usual width, and spread edge to edge as printed.
    if (p !== PAGES) {
      const text = lines.filter((l) => typeof l[1] === "number");
      const usual = text.map((l) => l[1]).sort((a, b) => a - b)[text.length >> 1];
      for (const l of text) {
        const last = l[l.length - 1];
        const endsSurah = last[1] === quran.ayahs[last[0] - 1].length && last[2] + last.length - 4 === words.find((w) => w.end && w.s === last[0] && w.a === last[1]).w;
        if (!endsSurah && l[1] < usual * 0.9) l[1] = usual;
      }
    }
    pages.push(lines);
  }
  return pages;
}

function isLastAyah(it) {
  return it.a === quran.ayahs[it.s - 1].length;
}

/** One text line: its width and its runs of consecutive words per ayah. */
function textLine(n, items) {
  const runs = [];
  let width = 0;
  for (const it of items) {
    width += it.width;
    const last = runs[runs.length - 1];
    if (last && last[0] === it.s && last[1] === it.a) last.push(it.text);
    else runs.push([it.s, it.a, it.w, it.text]);
  }
  return [n, Math.round(width * 100), ...runs];
}

function check(pages, oldFile) {
  const old = JSON.parse(fs.readFileSync(oldFile, "utf8"));
  const key = (l) => (typeof l[1] === "number" ? "t:" + l.slice(2).map((r) => r.slice(0, 3).join(":") + "=" + r.slice(3).join("").replace(/ /g, "")).join("|") : l[1] + l[2]);
  let same = 0;
  const differ = [];
  pages.forEach((lines, i) => {
    const a = lines.map(key).join("\n");
    const b = old[i].map(key).join("\n");
    if (a === b) same++;
    else differ.push(i + 1);
  });
  console.log(`pages identical to ${path.basename(oldFile)}: ${same} of ${PAGES}`);
  for (const p of differ) {
    const a = pages[p - 1];
    const b = old[p - 1];
    console.log(`page ${p}:`);
    for (let i = 0; i < Math.max(a.length, b.length); i++) {
      const x = a[i] ? key(a[i]) : "-";
      const y = b[i] ? key(b[i]) : "-";
      if (x !== y) console.log(`  line ${i + 1}\n    new ${x.slice(0, 160)}\n    old ${y.slice(0, 160)}`);
    }
  }
}

module.exports = { allWords, splitWords };
if (require.main !== module) return;
const pages = build();
const oldFile = arg("--check");
if (oldFile) check(pages, oldFile);
else {
  const out = arg("--out", path.join(root, "src", "data", "mushaf-lines.json"));
  fs.writeFileSync(out, JSON.stringify(pages));
  console.log("wrote", out, (fs.statSync(out).size / 1024).toFixed(0) + " KB");
}
