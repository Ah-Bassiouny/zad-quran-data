// Downloads every ayah of each reciter from EveryAyah into audio/<folder>/SSSAAA.mp3.
// Resumable: files already there are kept. Usage: node fetch-audio.js <quran.json> <folder>...
const fs = require("fs"), path = require("path");
const [quranFile, ...folders] = process.argv.slice(2);
const counts = require(path.resolve(quranFile)).ayahs.map((a) => a.length);
const root = path.join(__dirname, "..", "audio");
const pad = (n) => String(n).padStart(3, "0");
async function get(url, file) {
  for (let attempt = 1; ; attempt++) {
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error("status " + res.status);
      const buf = Buffer.from(await res.arrayBuffer());
      const mp3 = (buf[0] === 0x49 && buf[1] === 0x44 && buf[2] === 0x33) || (buf[0] === 0xff && (buf[1] & 0xe0) === 0xe0);
      if (!mp3 || buf.length < 1000) throw new Error("not an mp3");
      fs.writeFileSync(file + ".part", buf);
      fs.renameSync(file + ".part", file);
      return buf.length;
    } catch (e) {
      if (attempt >= 6) { console.log("FAILED", url, e.message); return 0; }
      await new Promise((r) => setTimeout(r, 2000 * attempt));
    }
  }
}
(async () => {
  for (const folder of folders) {
    const dir = path.join(root, folder);
    fs.mkdirSync(dir, { recursive: true });
    const jobs = [];
    counts.forEach((n, i) => { for (let a = 1; a <= n; a++) jobs.push(pad(i + 1) + pad(a)); });
    let next = 0, bytes = 0, got = 0;
    const t0 = Date.now();
    await Promise.all(Array.from({ length: 4 }, async () => {
      while (next < jobs.length) {
        const id = jobs[next++];
        const file = path.join(dir, id + ".mp3");
        if (fs.existsSync(file)) continue;
        bytes += await get(`https://everyayah.com/data/${folder}/${id}.mp3`, file);
        if (++got % 500 === 0) console.log(folder, got, "files", (bytes / 1e6).toFixed(0), "MB", ((Date.now() - t0) / 60000).toFixed(1), "min");
      }
    }));
    const have = fs.readdirSync(dir).filter((f) => f.endsWith(".mp3")).length;
    console.log("DONE", folder, have, "of", jobs.length, (bytes / 1e6).toFixed(0), "MB new");
  }
})();
