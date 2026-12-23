# Changelog

Versions follow semantic versioning for the data format: a 1.x release fixes or adds data in the same format, so `@v1` on jsDelivr is safe to follow. A new format would be 2.0.

## 1.1.0 · 2026-12-23

- Word timings for 11 recitations in the narrations of Warsh and Qalun, both from Nafi, on MP3Quran's recordings: in Warsh Mahmoud Khalil Al-Husary, Abdul Basit Abdul Samad, Omar Al-Kazabri, Laayoun El Kouchi, Yassin Al-Jazairi and Ibrahim Al-Dosari; in Qalun Al-Husary, Ali Al-Hudhaifi, Al-Dokali Muhammad Al-Alim, Tariq Daawob and Waleed Al-Naehi. They are `data/timings/warsh_*.json` and `qalun_*.json`, in the same format as Hafs, with times from the start of each surah's file and the narration's own numbering (see "Data format" in the README).
- `tools/`: `make-riwaya-words.js` reads the words of each narration from the King Fahd Complex's text, `fetch-riwaya.js` downloads the recordings and when each ayah begins in them, `align_riwaya.py` aligns them, `hear_riwaya.py` prints what the model hears, and `build-timings.js` checks and writes them too. `align.py` now reads MPEG-2 and 2.5 files as well (Abdul Basit's Warsh is at 11 kHz).
- The files of Hafs are as in 1.0.1.

## 1.0.1 · 2026-12-19

- The text in Arabic is all Modern Standard Arabic, and the README explains the format more fully: the glyph strings, the 20 ms resolution, and a section on quality and limitations.
- The tools work in this repository as it is: their default folders are `fonts/`, `text/` and `data/`, `score.js` compares a folder or a timings file with another, and `hear.py` runs without a GPU. `fonts.sha256` lists the page fonts used, and `requirements.txt` the Python packages.
- Four recordings on EveryAyah also hold the ayah after them: Al-Husary (teaching) 2:145, and Maher Al-Muaiqly 2:258, 22:46 and 34:2. Their timings had words placed in that extra recitation as false repeats; they now end at the ayah's last word.

## 1.0.0 · 2026-12-18

- `data/mushaf-lines.json`: the line layout of all 604 pages of the Madinah Mushaf (1405 print).
- `data/timings/`: word timings for eight reciters in Hafs: Alafasy, Al-Husary, Al-Husary (teaching), Al-Minshawy, Abdul Basit, Maher Al-Muaiqly, As-Sudais and Ash-Shuraim, with repeats recorded in order.
- `tools/`: the programs that made them, under the MIT License.
