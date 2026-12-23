// For reciters of Warsh and Qalun: downloads each surah's recording from MP3Quran into
// audio/<id>/SSS.mp3, and the time each ayah begins in it, from MP3Quran's public API, into
// text/<id>-ayahs.json ([surah] = [start of each ayah in ms]). Resumable: files already
// there are kept. A recording is kept only if its size is the size the server gives.
//
// Usage: node tools/fetch-riwaya.js <id> ...   (the ids in RECITERS, e.g. warsh_husary)
const fs = require("fs");
const path = require("path");

// id: [MP3Quran's number for the recitation, its folder on cdn.mp3quran.net/audio/]
const RECITERS = {
  warsh_husary: [120, "mahmoud-husary/r3"],
  warsh_abdulbasit: [52, "abdulbasit-abdulsamad/r2"],
  warsh_kazabri: [80, "omar-kazabri/r1"],
  warsh_kouchi: [16, "laayoun-kouchi/r1"],
  warsh_yassin: [14, "yassen-jazairi/r1"],
  warsh_dosari: [178, "ibrahim-dosari/r1"],
  qalun_husary: [270, "mahmoud-husary/r5"],
  qalun_hudhaifi: [75, "ali-hudhaifi/r2"],
  qalun_dokali: [208, "dokali-alim/r1"],
  qalun_daawob: [212, "tareq-daawob/r1"],
  qalun_naehi: [91, "waleed-naehi/r1"],
};
const root = path.join(__dirname, "..");
const ids = process.argv.slice(2);
if (!ids.length || ids.some((id) => !RECITERS[id])) throw new Error(`usage: node tools/fetch-riwaya.js <id> ...  (${Object.keys(RECITERS).join(", ")})`);
const pad = (n) => String(n).padStart(3, "0");

async function retry(what, fn) {
  for (let attempt = 1; ; attempt++) {
    try {
      return await fn();
    } catch (e) {
      if (attempt >= 5) throw new Error(`${what}: ${e.message}`);
      await new Promise((r) => setTimeout(r, 3000 * attempt));
    }
  }
}

const download = (url, file) =>
  retry(url, async () => {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const buf = Buffer.from(await res.arrayBuffer());
    const want = Number(res.headers.get("content-length"));
    if (want && buf.length !== want) throw new Error(`${buf.length} of ${want} bytes`);
    fs.writeFileSync(file + ".part", buf);
    fs.renameSync(file + ".part", file);
  });

// When each ayah begins, in ms. Ayah 0 is what comes before the first (the isti'adha and the basmala).
const ayahStarts = (read, surah) =>
  retry(`times of ${read}/${surah}`, async () => {
    const res = await fetch(`https://www.mp3quran.net/api/v3/ayat_timing?surah=${surah}&read=${read}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const rows = (await res.json()).filter((r) => r.ayah > 0);
    let last = -1;
    return rows.map((r, i) => {
      // To 10 ms, as the timings were made.
      const ms = Math.round(r.start_time / 10) * 10;
      if (r.ayah !== i + 1 || ms <= last) throw new Error(`ayah ${i + 1} is out of order`);
      last = ms;
      return ms;
    });
  });

(async () => {
  for (const id of ids) {
    const [read, folder] = RECITERS[id];
    const times = path.join(root, "text", `${id}-ayahs.json`);
    if (!fs.existsSync(times)) {
      const all = [];
      for (let s = 1; s <= 114; s++) all.push(await ayahStarts(read, s));
      fs.mkdirSync(path.dirname(times), { recursive: true });
      fs.writeFileSync(times, JSON.stringify(all));
    }
    const dir = path.join(root, "audio", id);
    fs.mkdirSync(dir, { recursive: true });
    for (let s = 1; s <= 114; s++) {
      const file = path.join(dir, `${pad(s)}.mp3`);
      if (!fs.existsSync(file)) await download(`https://cdn.mp3quran.net/audio/${folder}/${pad(s)}.mp3`, file);
    }
    console.log(`${id}: 114 surahs and their ayah times`);
  }
})().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
