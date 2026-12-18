# بيانات زاد المسلم للمصحف · Zad Almuslim mushaf data

[![Data: CC BY-NC 4.0](https://img.shields.io/badge/data-CC%20BY--NC%204.0-1f7a4d)](LICENSE) [![Tools: MIT](https://img.shields.io/badge/tools-MIT-c9a227)](tools/LICENSE) [![jsDelivr](https://data.jsdelivr.com/v1/package/gh/Ah-Bassiouny/zad-quran-data/badge)](https://www.jsdelivr.com/package/gh/Ah-Bassiouny/zad-quran-data) ![604 pages](https://img.shields.io/badge/mushaf-604%20pages-1f7a4d) ![8 reciters](https://img.shields.io/badge/word%20timings-8%20reciters-1f7a4d)

The line layout of every page of the Madinah Mushaf, and word-by-word timings for eight Quran reciters, made from scratch and free for non-commercial work. · ترتيب سطور كل صفحات مصحف المدينة، وتوقيت كل كلمة لثمانية قرّاء، معمولين من الصفر ومجانًا لأي عمل غير تجاري.

صفحة المشروع · Project page: https://zadalmuslim.app/data/

[العربية](#العربية) · [English](#english)

## العربية

بيانات عملها فريق تطبيق [زاد المسلم](https://zadalmuslim.app) من الصفر، ومعاها البرامج اللي طلّعتها:

- **ترتيب سطور مصحف المدينة** (`data/mushaf-lines.json`): الـ 604 صفحة، وكل سطر فيه أنهي كلمات من أنهي آية. اتحسب من خطوط صفحات المصحف نفسها (QCF V1، طبعة 1405) ومن نص المصحف، من غير أي خدمة خارجية.
- **توقيت كل كلمة في التلاوة** (`data/timings/<القارئ>.json`): إمتى كل كلمة بتبدأ في كل آية، لكل قارئ. اتعمل بنموذج تعرّف على الكلام العربي بيطابق حروف الآية على صوتها. ولما القارئ يعيد جملة، التوقيت بيسجّل الإعادة بالترتيب.

### الرخصة

البيانات اللي في `data/` برخصة [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/deed.ar):

- **مسموح** تستخدمها وتعدّل عليها وتنشرها في أي عمل غير تجاري، بشرط تكتب إنها من «زاد المسلم» وتحط رابط المشروع ده.
- **التطبيق أو الموقع اللي فيه إعلانات أو اشتراك أو أي مقابل بيتحسب تجاري**، حتى لو تحميله ببلاش. لو عايز تستخدمها فيه، كلّمنا الأول على support@zadalmuslim.app.

**البرامج اللي في `tools/`** برخصة MIT (`tools/LICENSE`): أي حد يستخدمها في أي حاجة، حتى التجاري، بشرط يسيب ملف الرخصة معاها. بس البيانات اللي هنا بتفضل CC BY-NC.

النص الكامل لرخصة البيانات في `LICENSE`، وشرحنا ليها في `NOTICE.md`. الرخصة دي على شغلنا إحنا بس. الخطوط والنص والتلاوات مش بتوعنا ومش موجودين هنا، وكل واحد منهم له رخصته (تحت).

### اللي مش موجود هنا، وتجيبه منين

| الحاجة | المصدر | ملاحظة |
|---|---|---|
| خطوط صفحات المصحف `p1.ttf` … `p604.ttf` (QCF V1) | مجمع الملك فهد لطباعة المصحف الشريف | حقوقها للمجمع. حطّها في `fonts/` |
| نص المصحف بالرسم العثماني | [Tanzil](https://tanzil.net) عن طريق [api.alquran.cloud](https://alquran.cloud) | `node tools/get-text.js` بيحطه في `text/quran.json` |
| التلاوات، آية آية | [EveryAyah](https://everyayah.com) | `node tools/fetch-audio.js` بيحطها في `audio/` |
| نموذج التعرّف على الكلام | [jonatasgrosman/wav2vec2-large-xlsr-53-arabic](https://huggingface.co/jonatasgrosman/wav2vec2-large-xlsr-53-arabic) (Apache 2.0) | حطّه في `model/` |

### تستخدمها إزاي

تقدر تقرا أي ملف على طول من jsDelivr من غير ما تنزّل حاجة، مثلًا:

```
https://cdn.jsdelivr.net/gh/Ah-Bassiouny/zad-quran-data@v1/data/mushaf-lines.json
https://cdn.jsdelivr.net/gh/Ah-Bassiouny/zad-quran-data@v1/data/timings/Alafasy_128kbps.json
```

`@v1` بيجيب آخر نسخة من الإصدار الأول، فالتصليحات بتوصلك لوحدها من غير ما شكل البيانات يتغيّر.

أمثلة بالكود، وشكل البيانات بالتفصيل، وطريقة إعادة البناء، في [القسم الإنجليزي](#use-it) تحت.

### لو لقيت غلط

افتح [Issue](https://github.com/Ah-Bassiouny/zad-quran-data/issues/new/choose) واكتب السورة والآية والقارئ، وإيه اللي مش مظبوط. وشوف [CONTRIBUTING.md](CONTRIBUTING.md) لو عايز تضيف قارئ.

## English

Data made from scratch by the team behind the [Zad Almuslim](https://zadalmuslim.app) app, with the programs that made it:

- **The line layout of the Madinah mushaf** (`data/mushaf-lines.json`): all 604 pages, and which words of which ayah are on each line. Worked out from the mushaf's own page fonts (QCF V1, the 1405 print) and the text, with no outside service.
- **Word timings for recitations** (`data/timings/<folder>.json`): when each word of each ayah starts, per reciter. Made with an Arabic speech model that forces each ayah's letters onto its sound. When a reciter goes back and repeats words, the repeat is recorded in order.

### License

The data in `data/` is licensed under [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/):

- **You may** use, change and share them in any non-commercial work, as long as you credit "Zad Almuslim" and link to this project.
- **An app or site with ads, a subscription or any other payment counts as commercial**, even when it is free to download. To use the data there, write to us first at support@zadalmuslim.app.

**The programs in `tools/`** are under the MIT License (`tools/LICENSE`): anyone may use them for anything, commercial included, as long as they keep that notice. The data here stays under CC BY-NC 4.0.

The full data license is in `LICENSE`, and our notes on it in `NOTICE.md`. The license covers our own work only. The fonts, the text and the recitations are not ours, are not included, and each has its own terms (below).

### Not included, and where to get it

| What | Source | Note |
|---|---|---|
| Mushaf page fonts `p1.ttf` … `p604.ttf` (QCF V1) | King Fahd Glorious Quran Printing Complex | © the Complex. Put them in `fonts/` |
| Uthmani text | [Tanzil](https://tanzil.net) via [api.alquran.cloud](https://alquran.cloud) | `node tools/get-text.js` writes `text/quran.json` |
| Recitations, one file per ayah | [EveryAyah](https://everyayah.com) | `node tools/fetch-audio.js` writes `audio/` |
| Speech model | [jonatasgrosman/wav2vec2-large-xlsr-53-arabic](https://huggingface.co/jonatasgrosman/wav2vec2-large-xlsr-53-arabic) (Apache 2.0) | Put it in `model/` |

### Use it

Every file can be read straight from jsDelivr, nothing to install. `@v1` always gives the latest 1.x release: fixes reach you, the format stays the same.

```js
const base = "https://cdn.jsdelivr.net/gh/Ah-Bassiouny/zad-quran-data@v1/data";
const timings = await (await fetch(`${base}/timings/Alafasy_128kbps.json`)).json();

// Every word each time it is said, as [word, ms], repeats included.
const said = (a) => (typeof a[0] === "number" ? a.map((ms, i) => [i + 1, ms]) : a);

// Al-Baqarah 2:255, for https://everyayah.com/data/Alafasy_128kbps/002255.mp3
console.log(said(timings[2 - 1][255 - 1]));
```

```python
import json, urllib.request

base = "https://cdn.jsdelivr.net/gh/Ah-Bassiouny/zad-quran-data@v1/data"
pages = json.load(urllib.request.urlopen(f"{base}/mushaf-lines.json"))

for line in pages[0]:  # page 1, Al-Fatihah
    if line[1] in ("h", "b"):  # a surah header or a basmala
        print(line[0], line[1], "surah", line[2])
    else:  # each run: surah, ayah, first word, then the glyphs
        print(line[0], [tuple(run[:3]) for run in line[2:]])
```

Or download a release from [Releases](https://github.com/Ah-Bassiouny/zad-quran-data/releases).

| | |
|---|---|
| Pages | 604 (the 1405 Madinah print, 15 lines a page) |
| Ayahs | 6236 |
| Reciters with word timings | 8, Hafs. Warsh and Qalun are coming |

### Data format

**`data/mushaf-lines.json`**: one array per page, one entry per line:

```
[line, "h", surah]                      a surah header
[line, "b", surah]                      a basmala
[line, width, [surah, ayah, word, glyphs...], ...]
```

`width` is the line's width in hundredths of an em of that page's font. Each run holds the glyphs of consecutive words of one ayah, starting at word number `word`; the ayah number counts as the word after the last. Words are split on spaces, with pause marks (ۖ ۗ ۚ …) kept with their word and the hizb sign ۞ with the next one (`splitWords` in `tools/build-mushaf-lines.js`).

Pages 1, 2, 454 and 604 are set by hand as printed in the 1405 edition, because their lines are centred or the font widths don't settle them. Later prints of the Complex break a few lines elsewhere.

**`data/timings/<folder>.json`**: `[surah][ayah]` (zero-based) is either

- `[start, start, ...]`: the start of each word in milliseconds from the beginning of that ayah's file, or
- `[[word, start], ...]`: when the reciter repeats words, every word each time it is said, in the order said (`word` counts from 1).

Each start is moved 40 ms earlier than where the model places the word (`LEAD_MS` in `tools/build-timings.js`), so a highlight lands as the word is heard rather than just after.

`<folder>` is the reciter's folder name on EveryAyah, and the times are for those files.

| Folder | Reciter |
|---|---|
| `Alafasy_128kbps` | Mishary Alafasy |
| `Husary_128kbps` | Mahmoud Khalil Al-Husary |
| `Husary_Muallim_128kbps` | Mahmoud Khalil Al-Husary, teaching recitation |
| `Minshawy_Murattal_128kbps` | Mohamed Siddiq Al-Minshawy |
| `Abdul_Basit_Murattal_192kbps` | Abdul Basit Abdul Samad |
| `MaherAlMuaiqly128kbps` | Maher Al-Muaiqly |
| `Abdurrahmaan_As-Sudais_192kbps` | Abdurrahman As-Sudais |
| `Saood_ash-Shuraym_128kbps` | Saud Ash-Shuraim |

### Rebuilding

Node 18 or later. For the timings also Python 3.12 with `torch`, `torchaudio`, `transformers`, `soundfile` and `numpy`; a CUDA graphics card makes it about ten times faster.

```
node tools/get-text.js
node tools/build-mushaf-lines.js --fonts fonts --text text/quran.json --out data/mushaf-lines.json

node tools/make-words.js
node tools/fetch-audio.js text/quran.json Alafasy_128kbps
python tools/align.py words.json Alafasy_128kbps
node tools/build-timings.js Alafasy_128kbps
```

`align.py` keeps each finished surah in `out/<folder>/`, so it can be stopped and run again. `tools/hear.py` prints what the model hears in an ayah, to check a timing by ear; `tools/score.js` compares two sets of timings.

### Found a mistake?

Open an [issue](https://github.com/Ah-Bassiouny/zad-quran-data/issues/new/choose) with the surah, the ayah, the reciter and what is wrong. To add a reciter, see [CONTRIBUTING.md](CONTRIBUTING.md).

### Citing

If you use this data in research, please cite it as in [CITATION.cff](CITATION.cff) (GitHub shows a "Cite this repository" button).
