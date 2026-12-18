# Contributing · المساهمة

## Reporting a mistake · الإبلاغ عن غلط

Open an issue with the form for a [timing](https://github.com/Ah-Bassiouny/zad-quran-data/issues/new?template=timing.yml) or a [page layout](https://github.com/Ah-Bassiouny/zad-quran-data/issues/new?template=layout.yml) mistake. Say the surah and ayah (or the page and line), the reciter, and what you expected. `python tools/hear.py` prints what the speech model hears in an ayah, which helps when checking a timing.

افتح Issue من النموذج المناسب، واكتب السورة والآية (أو الصفحة والسطر)، والقارئ، والمفروض يكون إيه.

## Adding a reciter · إضافة قارئ

1. Pick a reciter whose recitation is on [EveryAyah](https://everyayah.com) as one file per ayah.
2. Follow "Rebuilding" in the README: `fetch-audio.js`, then `align.py`, then `build-timings.js`.
3. Listen to a few ayahs from different surahs with the timings, especially ones where the reciter repeats words.
4. Open a pull request with `data/timings/<folder>.json`, and add the reciter to the table in the README.

## Changes to the tools

Keep the output format as it is in the README; a change to the format needs a new major version. Run `node tools/score.js` to compare new timings with the current ones.

## Licence of contributions

By contributing you agree that what you add to `data/` is published under CC BY-NC 4.0, and what you add to `tools/` under the MIT License, like the rest of the project.
