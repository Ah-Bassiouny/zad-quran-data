// Downloads the Uthmani text (Tanzil, through api.alquran.cloud) into text/quran.json,
// as {"ayahs": [surah][ayah] = [text, page, juz]}. The basmala the source puts before
// the first ayah of every surah but al-Fatihah and at-Tawbah is taken off.
// Usage: node tools/get-text.js
const fs = require("fs");
const path = require("path");

(async () => {
  const res = await fetch("https://api.alquran.cloud/v1/quran/quran-uthmani");
  if (!res.ok) throw new Error("status " + res.status);
  const surahs = (await res.json()).data.surahs;
  const ayahs = surahs.map((s) =>
    s.ayahs.map((a) => {
      let text = a.text.replace(/^﻿/, "").trim();
      if (a.numberInSurah === 1 && s.number !== 1 && s.number !== 9) text = text.split(" ").slice(4).join(" ");
      return [text, a.page, a.juz];
    }),
  );
  const dir = path.join(__dirname, "..", "text");
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "quran.json"), JSON.stringify({ ayahs }));
  console.log("wrote text/quran.json:", ayahs.flat().length, "ayahs");
})();
