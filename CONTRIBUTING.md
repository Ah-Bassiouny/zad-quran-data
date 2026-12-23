# Contributing · المساهمة

## Reporting a mistake · الإبلاغ عن خطأ

Open an issue with the form for a [timing](https://github.com/Ah-Bassiouny/zad-quran-data/issues/new?template=timing.yml) or a [page layout](https://github.com/Ah-Bassiouny/zad-quran-data/issues/new?template=layout.yml) mistake. Give the surah and ayah (or the page and line), the reciter, and what you expected. `python tools/hear.py <folder> <surah> <ayah>` prints what the speech model hears in an ayah, which helps when checking a timing.

<div dir="rtl">

افتح بلاغًا (Issue) من النموذج المناسب، واذكر السورة والآية (أو الصفحة والسطر)، والقارئ، وما الصواب في رأيك.

</div>

## Adding a reciter · إضافة قارئ

1. Pick a reciter whose recitation is on [EveryAyah](https://everyayah.com) as one file per ayah, or for Warsh and Qalun on [MP3Quran](https://mp3quran.net) with the time of every ayah.
2. Follow "Rebuilding" in the README: `fetch-audio.js`, then `align.py`, then `build-timings.js` (for Warsh and Qalun: add the reciter to `fetch-riwaya.js`, then `align_riwaya.py`).
3. Listen to a few ayahs from different surahs with the timings, especially ones where the reciter repeats words.
4. Open a pull request with `data/timings/<folder>.json`, and add the reciter to the tables in the README.

<div dir="rtl">

اختر قارئًا تلاوته على EveryAyah ملفًّا لكل آية، أو لورش وقالون على MP3Quran مع زمن كل آية، واتّبع خطوات «Rebuilding» في الملف README، ثم استمع إلى آيات من سور مختلفة مع التوقيت، وخاصةً التي يعيد فيها القارئ بعض الكلمات، ثم أرسل طلب دمج (Pull Request) بالملف الجديد.

</div>

## Changes to the tools · تعديل البرامج

Keep the output format as it is in the README; a change to the format needs a new major version. To compare new timings with the published ones, run `node tools/score.js out/<folder> data/timings/<folder>.json`. To check that the layout still comes out the same, run `node tools/build-mushaf-lines.js --check data/mushaf-lines.json`.

## License of contributions · رخصة المساهمات

By contributing you agree that what you add to `data/` is published under CC BY-NC 4.0, and what you add to `tools/` under the MIT License, like the rest of the project. You also allow Zad Almuslim to license your contribution to `data/` under other terms, commercial ones included, as it may do with the rest of the data.

<div dir="rtl">

بمساهمتك توافق على نشر ما تضيفه إلى `data/` برخصة CC BY-NC 4.0، وما تضيفه إلى `tools/` برخصة MIT، كبقية المشروع. وتأذن لزاد المسلم أن يرخّص مساهمتك في `data/` بشروط أخرى، منها الشروط التجارية، كما يفعل في بقية البيانات.

</div>
