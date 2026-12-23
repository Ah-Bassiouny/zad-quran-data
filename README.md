# بيانات زاد المسلم للمصحف · Zad Almuslim mushaf data

[![Data: CC BY-NC 4.0](https://img.shields.io/badge/data-CC%20BY--NC%204.0-1f7a4d)](LICENSE) [![Tools: MIT](https://img.shields.io/badge/tools-MIT-c9a227)](tools/LICENSE) ![604 pages](https://img.shields.io/badge/mushaf-604%20pages-1f7a4d) ![19 recitations](https://img.shields.io/badge/word%20timings-19%20recitations-1f7a4d)

The line layout of every page of the Madinah Mushaf, and the start time of every word in 19 Quran recitations, in the narrations of Hafs, Warsh and Qalun, free for non-commercial work.

Project page · صفحة المشروع: https://zadalmuslim.app/data/

[English](#english) · [العربية](#العربية)

<div dir="rtl">

## العربية

بيانات أعدّها فريق تطبيق [زاد المسلم](https://zadalmuslim.app) من الصفر، ومعها البرامج التي استُخدمت في إنتاجها:

- **ترتيب سطور مصحف المدينة النبوية** (`data/mushaf-lines.json`): طبعة مجمع الملك فهد لطباعة المصحف الشريف عام 1405هـ، بصفحاتها الـ604 كلها، مع بيان كلمات كل سطر والآيات التي تنتمي إليها. استُخرج الترتيب محليًّا من خطوط صفحات المصحف (QCF V1) ونص المصحف، دون الاعتماد على أي بيانات ترتيب سابقة.
- **توقيت كلمات التلاوة** (في المجلد `data/timings/`، ملف لكل قارئ): زمن بدء كل كلمة من كل آية بالملّي ثانية، في 19 تلاوة: 8 برواية حفص عن عاصم، و6 برواية ورش عن نافع، و5 برواية قالون عن نافع. أُعدّ بالمحاذاة القسرية بين حروف الآية وتلاوتها، باستخدام نموذج للتعرّف على الكلام العربي. وإذا أعاد القارئ بعض الكلمات سُجّلت الإعادة بترتيبها.

القرّاء برواية حفص: مشاري راشد العفاسي، ومحمود خليل الحصري، والحصري (المصحف المعلّم)، ومحمد صديق المنشاوي (مرتّل)، وعبد الباسط عبد الصمد (مرتّل)، وماهر المعيقلي، وعبد الرحمن السديس، وسعود الشريم.

وبرواية ورش: محمود خليل الحصري، وعبد الباسط عبد الصمد، وعمر القزابري، والعيون الكوشي، وياسين الجزائري، وإبراهيم الدوسري. وبرواية قالون: محمود خليل الحصري، وعلي الحذيفي، والدوكالي محمد العالم، وطارق دعوب، ووليد النائحي.

تلاوات ورش وقالون من موقع MP3Quran، ملفٌّ لكل سورة، فالأزمنة فيها من بداية ملف السورة. والآيات فيها مرقّمة بالعدّ المدني الأخير الذي طُبع عليه مصحفا الروايتين (6214 آية)، والكلمات هي كلمات نص المجمع لكل رواية.

### الرخصة

البيانات الموجودة في `data/` منشورة برخصة [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/deed.ar):

- **يحقّ لك** استخدامها وتعديلها ونشرها في أي عمل غير تجاري، بشرط نسبتها إلى «زاد المسلم» مع رابط هذا المشروع ورابط الرخصة، وبيان ما عدّلته فيها إن عدّلت. ويكفي سطر مثل:
  > بيانات ترتيب المصحف وتوقيت الكلمات: زاد المسلم، برخصة CC BY-NC 4.0.<br>
  > https://github.com/Ah-Bassiouny/zad-quran-data
- **التطبيق أو الموقع الذي فيه إعلانات أو اشتراك أو مشتريات داخلية أو أي مقابل يُعدّ تجاريًا**، ولو كان تحميله مجانيًا. أما قبول التبرعات الاختيارية التي لا يُعطى المتبرّع شيئًا في مقابلها فلا يجعل العمل تجاريًا. فإن أردت استخدام البيانات في عمل تجاري، أو لم تتبيّن هل عملك تجاري، فراسلنا أولًا على support@zadalmuslim.app.

**البرامج الموجودة في `tools/`** منشورة برخصة MIT (`tools/LICENSE`): يحقّ لأي شخص استخدامها في أي غرض، ولو كان تجاريًا، بشرط الإبقاء على نص حقوق النشر والرخصة معها. أما البيانات فتبقى برخصة CC BY-NC 4.0.

النص الكامل لرخصة البيانات في `LICENSE`، وفهمنا لها في `NOTICE.md`. والرخصة تشمل عملنا وحده: فخطوط المصحف ونصّه والتلاوات ليست من عملنا ولا توجد هنا، ولكلٍّ منها رخصته (انظر الجدول التالي). أما ترتيب السطور نفسه فهو ترتيب المصحف الذي طبعه المجمع، وعملنا هو استخراجه من خطوط المجمع ووضعه في هذه الصيغة.

### ما لا يتضمّنه المشروع، ومصادره

| المحتوى | المصدر | ملاحظة |
|---|---|---|
| خطوط صفحات المصحف (QCF V1، طبعة 1405هـ) | مجمع الملك فهد لطباعة المصحف الشريف | حقوقها للمجمع. سمّها من `p1.ttf` إلى `p604.ttf` وضعها في المجلد `fonts/`، وتحقّق منها بالملف `fonts.sha256` |
| نص المصحف بالرسم العثماني | [Tanzil](https://tanzil.net) عبر [api.alquran.cloud](https://alquran.cloud) | الأمر `node tools/get-text.js` يحفظه في `text/quran.json` |
| التلاوات، آيةً آية | [EveryAyah](https://everyayah.com) | الأمر `node tools/fetch-audio.js` يحفظها في `audio/` |
| نص روايتي ورش وقالون | مجمع الملك فهد: ملف Word في [warsh-3.0.zip](https://qurancomplex.gov.sa/fonts/warsh) و[qalun-3.0.zip](https://qurancomplex.gov.sa/fonts/qalun) | الأمر `node tools/make-riwaya-words.js` يستخرج كلماته إلى `text/` |
| تلاوات ورش وقالون، سورةً سورة، وأزمنة آياتها | [MP3Quran](https://mp3quran.net) | الأمر `node tools/fetch-riwaya.js` يحفظها في `audio/` و`text/` |
| نموذج التعرّف على الكلام | [jonatasgrosman/wav2vec2-large-xlsr-53-arabic](https://huggingface.co/jonatasgrosman/wav2vec2-large-xlsr-53-arabic) (Apache 2.0) | يوضع في `model/` |

### طريقة الاستخدام

يمكن قراءة أي ملف مباشرةً عبر jsDelivr دون الحاجة إلى تنزيل المستودع، مثل:

```
https://cdn.jsdelivr.net/gh/Ah-Bassiouny/zad-quran-data@v1/data/mushaf-lines.json
https://cdn.jsdelivr.net/gh/Ah-Bassiouny/zad-quran-data@v1/data/timings/Alafasy_128kbps.json
```

تجلب الروابط التي فيها `zad-quran-data@v1` دائمًا أحدث نسخة من الإصدار الأول، فتصلك التصحيحات تلقائيًا مع بقاء صيغة البيانات كما هي. وفي البحث العلمي يُفضَّل تثبيت نسخة بعينها، مثل `zad-quran-data@1.0.1`.

**صيغة البيانات باختصار:**

- في `mushaf-lines.json` مصفوفة لكل صفحة، وفيها عنصر لكل سطر: رقم السطر، ثم عرضه، ثم مقاطع الكلمات. وكل مقطع يبدأ بالسورة والآية ورقم أول كلمة، تليها رموز الكلمات في خط تلك الصفحة. فالسطر الثاني من الصفحة الأولى مثلًا هو الآية الأولى من الفاتحة: أربع كلمات ثم رقم الآية.
- في ملفات التوقيت لكل آية مصفوفة بزمن بدء كل كلمة، فإن أعاد القارئ بعض الكلمات صارت أزواجًا من رقم الكلمة وزمنها بترتيب النطق.
- ملفات ورش وقالون بالصيغة نفسها، واسم كل ملف يبدأ باسم الرواية، مثل `warsh_husary.json`. والأزمنة فيها من بداية ملف السورة على MP3Quran، والآيات بترقيم الرواية.

تجد أمثلة الكود، وشرح الصيغة بالتفصيل، وطريقة إعادة البناء، في [القسم الإنجليزي](#use-it) أدناه.

### إن وجدت خطأً

افتح [بلاغًا (Issue)](https://github.com/Ah-Bassiouny/zad-quran-data/issues/new/choose) واذكر السورة والآية والقارئ (أو الصفحة والسطر في أخطاء الترتيب)، وموضع الخطأ. وإن أردت إضافة قارئ فانظر [CONTRIBUTING.md](CONTRIBUTING.md).

</div>

## English

Data made from scratch by the team behind the [Zad Almuslim](https://zadalmuslim.app) app, with the programs used to make it:

- **The line layout of the Madinah Mushaf** (`data/mushaf-lines.json`): all 604 pages of the King Fahd Complex print of 1405 AH, and which words of which ayah are on each line. Computed locally from the Complex's page fonts (QCF V1) and the Tanzil text, without any existing layout dataset or API.
- **Word timings for recitations** (`data/timings/<folder>.json`): the start time of each word of each ayah, in milliseconds, in 19 recitations: eight in the Hafs narration, six in Warsh and five in Qalun. Made by CTC forced alignment of each ayah's text to its recording, with an Arabic wav2vec2 speech model. When a reciter goes back and repeats words, the repeat is recorded in order.

### License

The data in `data/` is licensed under [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/):

- **You may** use, adapt and share it in any non-commercial work, as long as you credit "Zad Almuslim" with a link to this project and to the license, and say if you changed it. A line like this is enough:
  > Mushaf layout and word timings: Zad Almuslim (https://github.com/Ah-Bassiouny/zad-quran-data), CC BY-NC 4.0.
- **An app or site with ads, a subscription, in-app purchases or any other payment counts as commercial**, even when it is free to download. Accepting voluntary donations, with nothing given in return, does not make a work commercial. To use the data in a commercial work, or if you are unsure whether your work is commercial, write to us first at support@zadalmuslim.app.

**The programs in `tools/`** are under the MIT License (`tools/LICENSE`): anyone may use them for any purpose, commercial included, as long as the copyright and license notice is kept. The data stays under CC BY-NC 4.0.

The full data license is in `LICENSE`, and how we read it in `NOTICE.md`. The license covers our own work only. The fonts, the text and the recitations are not ours, are not included, and each has its own terms (below). The line arrangement itself is that of the mushaf printed by the Complex; our work is extracting it from the Complex's fonts and putting it in this form.

### Not included, and where to get it

| What | Source | Note |
|---|---|---|
| Mushaf page fonts (QCF V1, the 1405 AH print) | King Fahd Glorious Quran Printing Complex | © the Complex. Name them `p1.ttf` … `p604.ttf`, put them in `fonts/`, and check them with `cd fonts && sha256sum -c ../fonts.sha256` |
| Uthmani text | [Tanzil](https://tanzil.net) via [api.alquran.cloud](https://alquran.cloud) | `node tools/get-text.js` writes `text/quran.json` |
| Recitations, one file per ayah | [EveryAyah](https://everyayah.com) | `node tools/fetch-audio.js` writes `audio/` |
| The Warsh and Qalun text | King Fahd Complex: the Word document in [warsh-3.0.zip](https://qurancomplex.gov.sa/fonts/warsh) and [qalun-3.0.zip](https://qurancomplex.gov.sa/fonts/qalun) | `node tools/make-riwaya-words.js` writes its words to `text/` |
| Warsh and Qalun recitations, one file per surah, and when each ayah begins | [MP3Quran](https://mp3quran.net) | `node tools/fetch-riwaya.js` writes `audio/` and `text/` |
| Speech model | [jonatasgrosman/wav2vec2-large-xlsr-53-arabic](https://huggingface.co/jonatasgrosman/wav2vec2-large-xlsr-53-arabic) (Apache 2.0) | `huggingface-cli download jonatasgrosman/wav2vec2-large-xlsr-53-arabic --local-dir model` |

### Use it

Every file can be read straight from jsDelivr, nothing to install. `@v1` always gives the latest 1.x release: fixes reach you, and the format stays the same. For research, pin a release instead, such as `@1.0.1`.

In a browser, or a Node ES module (`.mjs`):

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
| Pages | 604 (the 1405 AH Madinah print): 15 lines a page, 8 on pages 1 and 2 |
| Ayahs | 6236 in Hafs; 6214 in Warsh and Qalun (the later Madinan count) |
| Recitations with word timings | 19: 8 in Hafs, 6 in Warsh, 5 in Qalun |
| Size | `mushaf-lines.json` about 720 KB; 460 to 720 KB per recitation |

### Data format

**`data/mushaf-lines.json`**: one array per page, one entry per line:

```
[line, "h", surah]                      a surah header
[line, "b", surah]                      a basmala
[line, width, [surah, ayah, word, glyphs...], ...]
```

For example, line 2 of page 1 is `[2, 546, [1, 1, 1, "ﭑ", "ﭒ", "ﭓ", "ﭔ", "ﭕ"]]`: Al-Fatihah 1:1, its four words, then the ayah number.

- `width` is the line's width in hundredths of an em of that page's font.
- Each run holds consecutive words of one ayah, starting at word number `word`. There is one string per word, and the ayah number counts as the word after the last, so the last string of an ayah's final run is its number.
- The strings are character codes of that page's QCF V1 font (from U+FB51 on), not Unicode Arabic text: they show the word only in `p<page>.ttf`. A string can hold several codes: the word, plus one for each pause mark on it, plus the hizb sign ۞ before it. Three words are drawn in two pieces (`WORDS_IN_TWO_PIECES` in `tools/build-mushaf-lines.js`).
- Words are the text split on spaces, with pause marks (ۖ ۗ ۚ …) kept with their word, the hizb sign ۞ with the next word, and إِلْ joined to the word after it (`splitWords`). The timings use the same words.

The line breaks follow from the fonts' own glyph widths. Pages 1, 2, 454 and 604 are set by hand as printed in the 1405 AH edition, because their lines are centered or the widths don't settle them. Later prints of the Complex break a few lines elsewhere.

**`data/timings/<folder>.json`**: `[surah][ayah]` (zero-based) is either

- `[start, start, ...]`: the start of each word in milliseconds from the beginning of that ayah's file, or
- `[[word, start], ...]`: when the reciter repeats words, every word each time it is said, in the order said (`word` counts from 1).

Times are multiples of 20 ms, one frame of the model. Each start is moved 40 ms earlier than where the model places the word (`LEAD_MS` in `tools/build-timings.js`, never below 0), so a highlight lands as the word is heard rather than just after.

`<folder>` is the reciter's folder name on EveryAyah, and the times are for those files.

| Folder | Reciter |
|---|---|
| `Alafasy_128kbps` | Mishary Rashid Alafasy |
| `Husary_128kbps` | Mahmoud Khalil Al-Husary |
| `Husary_Muallim_128kbps` | Mahmoud Khalil Al-Husary (Muallim, teaching) |
| `Minshawy_Murattal_128kbps` | Mohamed Siddiq Al-Minshawy (Murattal) |
| `Abdul_Basit_Murattal_192kbps` | Abdul Basit Abdul Samad (Murattal) |
| `MaherAlMuaiqly128kbps` | Maher Al-Muaiqly |
| `Abdurrahmaan_As-Sudais_192kbps` | Abdurrahman As-Sudais |
| `Saood_ash-Shuraym_128kbps` | Saud Ash-Shuraim |

**`data/timings/warsh_<name>.json` and `qalun_<name>.json`**: the same format, for recitations in Warsh and Qalun, with three differences:

- The recordings are MP3Quran's, one file per surah, and the times are from the start of that file: what comes before the first ayah (the isti'adha and the basmala) is included.
- Surahs and ayahs are numbered as in the narration's mushaf (the later Madinan count, 6214 ayahs), not as in Hafs.
- The words are the King Fahd Complex's text of the narration split on spaces. The surah headers, the basmala above a surah and the ayah numbers are not counted.

| File | Narration | Reciter | Recording of surah SSS |
|---|---|---|---|
| `warsh_husary` | Warsh | Mahmoud Khalil Al-Husary | `https://cdn.mp3quran.net/audio/mahmoud-husary/r3/SSS.mp3` |
| `warsh_abdulbasit` | Warsh | Abdul Basit Abdul Samad | `https://cdn.mp3quran.net/audio/abdulbasit-abdulsamad/r2/SSS.mp3` |
| `warsh_kazabri` | Warsh | Omar Al-Kazabri | `https://cdn.mp3quran.net/audio/omar-kazabri/r1/SSS.mp3` |
| `warsh_kouchi` | Warsh | Laayoun El Kouchi | `https://cdn.mp3quran.net/audio/laayoun-kouchi/r1/SSS.mp3` |
| `warsh_yassin` | Warsh | Yassin Al-Jazairi | `https://cdn.mp3quran.net/audio/yassen-jazairi/r1/SSS.mp3` |
| `warsh_dosari` | Warsh | Ibrahim Al-Dosari | `https://cdn.mp3quran.net/audio/ibrahim-dosari/r1/SSS.mp3` |
| `qalun_husary` | Qalun | Mahmoud Khalil Al-Husary | `https://cdn.mp3quran.net/audio/mahmoud-husary/r5/SSS.mp3` |
| `qalun_hudhaifi` | Qalun | Ali Al-Hudhaifi | `https://cdn.mp3quran.net/audio/ali-hudhaifi/r2/SSS.mp3` |
| `qalun_dokali` | Qalun | Al-Dokali Muhammad Al-Alim | `https://cdn.mp3quran.net/audio/dokali-alim/r1/SSS.mp3` |
| `qalun_daawob` | Qalun | Tariq Daawob | `https://cdn.mp3quran.net/audio/tareq-daawob/r1/SSS.mp3` |
| `qalun_naehi` | Qalun | Waleed Al-Naehi | `https://cdn.mp3quran.net/audio/waleed-naehi/r1/SSS.mp3` |

`SSS` is the surah's number in three digits, such as `002`.

### Quality and limitations

- Rebuilt from the fonts with `tools/build-mushaf-lines.js`, the layout comes out identical to the published file.
- In every timing file, each ayah has exactly the words of the layout, and the starts never go backwards.
- Repeats were checked on 50 random ayahs with repeats per reciter (400 in all): the model transcribed each repeated part, and the words it heard were the words recorded.
- In Warsh and Qalun, every word falls within MP3Quran's time for its ayah. Repeats were checked as in Hafs, on 30 random ayahs with repeats per recitation.
- A few recordings on EveryAyah also hold the ayah after them (listed in the [changelog](CHANGELOG.md)). Their timings end at the ayah's last word, and the extra recitation in the file is left untimed.
- Where a letter is drawn out long, or words are joined in recitation, a start can be off by part of a word. Please [report](https://github.com/Ah-Bassiouny/zad-quran-data/issues/new?template=timing.yml) any ayah that sounds wrong.

### Rebuilding

Node 18 or later. For the timings also Python 3.12 with the packages in `requirements.txt`. An NVIDIA GPU with CUDA makes it about ten times faster; without one it runs on the CPU.

```
node tools/get-text.js
node tools/build-mushaf-lines.js

node tools/make-words.js
node tools/fetch-audio.js text/quran.json Alafasy_128kbps
python tools/align.py words.json Alafasy_128kbps
node tools/build-timings.js Alafasy_128kbps
```

For Warsh and Qalun, with the Complex's document unzipped:

```
node tools/make-riwaya-words.js warsh path/to/word/document.xml
node tools/fetch-riwaya.js warsh_husary
python tools/align_riwaya.py warsh_husary
node tools/build-timings.js warsh_husary
```

`align.py` and `align_riwaya.py` keep each finished surah in `out/<folder>/`, so they can be stopped and run again. `python tools/hear_riwaya.py <id> <surah> [ayah ...]` is `hear.py` for Warsh and Qalun. `python tools/hear.py <folder> <surah> <ayah>` prints what the model hears in an ayah, to check a timing by ear. `node tools/score.js out/<folder> data/timings/<folder>.json` compares two sets of timings.

The text comes from an API and may change. To see whether a rebuild still matches, run `node tools/build-mushaf-lines.js --check data/mushaf-lines.json`.

### Found a mistake?

Open an [issue](https://github.com/Ah-Bassiouny/zad-quran-data/issues/new/choose) with the surah, the ayah and the reciter (or the page and line for the layout) and what is wrong. To add a reciter, see [CONTRIBUTING.md](CONTRIBUTING.md).

### Citing

If you use this data in research, please cite it as in [CITATION.cff](CITATION.cff) (GitHub shows a "Cite this repository" button).
