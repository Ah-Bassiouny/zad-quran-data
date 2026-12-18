# Changelog

Versions follow semantic versioning for the data format: a 1.x release fixes or adds data in the same format, so `@v1` on jsDelivr is safe to follow. A new format would be 2.0.

## 1.0.1 · 2026-12-19

- The text in Arabic is all Modern Standard Arabic, and the README explains the format more fully: the glyph strings, the 20 ms resolution, and a section on quality and limitations.
- The tools work in this repository as it is: their default folders are `fonts/`, `text/` and `data/`, `score.js` compares a folder or a timings file with another, and `hear.py` runs without a GPU. `fonts.sha256` lists the page fonts used, and `requirements.txt` the Python packages.
- Four recordings on EveryAyah also hold the ayah after them: Al-Husary (teaching) 2:145, and Maher Al-Muaiqly 2:258, 22:46 and 34:2. Their timings had words placed in that extra recitation as false repeats; they now end at the ayah's last word.

## 1.0.0 · 2026-12-18

- `data/mushaf-lines.json`: the line layout of all 604 pages of the Madinah Mushaf (1405 print).
- `data/timings/`: word timings for eight reciters in Hafs: Alafasy, Al-Husary, Al-Husary (teaching), Al-Minshawy, Abdul Basit, Maher Al-Muaiqly, As-Sudais and Ash-Shuraim, with repeats recorded in order.
- `tools/`: the programs that made them, under the MIT License.
