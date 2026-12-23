"""Word timings for a reciter of Warsh or Qalun, made the same way as align.py does for Hafs.

These recordings are one file per surah (audio/<id>/SSS.mp3, from fetch-riwaya.js). Each is cut
into its ayahs at the times MP3Quran gives for them (text/<id>-ayahs.json), and each ayah is
aligned on its own with align.py's model and Viterbi. The words are the King Fahd Complex's
text of the narration (text/<riwaya>-words.json, from make-riwaya-words.js), whose Maghribi
letters are first read as the plain letters the model knows.

Output: out/<id>/SSS.json, [ayah] = word starts as align.py writes them, but in ms from the
start of the surah's file. Resumable: a surah already written is skipped.

Usage: python align_riwaya.py <id> [surah ...]   (the id begins with warsh_ or qalun_)
"""
import json
import os
import sys
import time

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import align  # noqa: E402

# The narration's text uses letters from Arabic Extended-B: the alifs of the Maghribi
# script, and dots for a hamza eased or a vowel to start with.
RIWAYA_LETTER = {chr(c): "ا" for c in range(0x0870, 0x0883)}
RIWAYA_LETTER.update({"ے": "ي", "ۑ": "ي", "ࢇ": "", "࢈": "", " ": "", "‏": ""})
plain_letters = align.letters


def riwaya_letters(word, vocab):
    text = "".join(RIWAYA_LETTER.get(ch, ch) for ch in word)
    # An alif with a sukun is written but not read (كَانُواْ).
    text = text.replace("اْ", "")
    return plain_letters(text, vocab)


align.letters = riwaya_letters
# align_ayah reads its sound through load_audio: here it is handed the ayah's piece itself.
read_file = align.load_audio
align.load_audio = lambda x: read_file(x) if isinstance(x, str) else x


def ayah_bounds(starts_ms, n_samples, count):
    """Sample ranges of each ayah in the surah's recording."""
    if len(starts_ms) != count:
        raise ValueError(f"{len(starts_ms)} ayah times for {count} ayahs")
    starts = [ms * align.RATE // 1000 for ms in starts_ms]
    return [(s, starts[i + 1] if i + 1 < count else n_samples) for i, s in enumerate(starts)]


def main():
    reciter, *only = sys.argv[1:]
    riwaya = reciter.split("_")[0]
    if riwaya not in ("warsh", "qalun"):
        sys.exit("the id begins with warsh_ or qalun_")
    words = json.load(open(os.path.join(align.ROOT, "text", f"{riwaya}-words.json"), encoding="utf8"))
    times = json.load(open(os.path.join(align.ROOT, "text", f"{reciter}-ayahs.json"), encoding="utf8"))
    processor = align.Wav2Vec2Processor.from_pretrained(align.MODEL)
    device = "cuda" if align.torch.cuda.is_available() else "cpu"
    model = align.Wav2Vec2ForCTC.from_pretrained(align.MODEL).eval().to(device)
    print("running on", align.torch.cuda.get_device_name(0) if device == "cuda" else "cpu", flush=True)
    vocab = processor.tokenizer.get_vocab()
    part_dir = os.path.join(align.ROOT, "out", reciter)
    os.makedirs(part_dir, exist_ok=True)
    t0, audio_s = time.time(), 0.0
    for s in [int(x) for x in only] or list(range(1, 115)):
        part = os.path.join(part_dir, f"{s:03d}.json")
        if os.path.exists(part):
            continue
        wave = read_file(os.path.join(align.ROOT, "audio", reciter, f"{s:03d}.mp3"))
        audio_s += wave.shape[0] / align.RATE
        rows = []
        bounds = ayah_bounds(times[s - 1], wave.shape[0], len(words[s - 1]))
        for a, ((lo, hi), ayah_words) in enumerate(zip(bounds, words[s - 1]), start=1):
            starts, _ = align.align_ayah(model, processor, vocab, wave[lo:hi], ayah_words, opening=(a == 1))
            off = lo * 1000 // align.RATE
            rows.append([t + off for t in starts] if starts and isinstance(starts[0], int) else [[w, t + off] for w, t in starts])
        with open(part + ".tmp", "w", encoding="utf8") as f:
            json.dump(rows, f)
        os.replace(part + ".tmp", part)
        print(f"{reciter} surah {s}: {len(rows)} ayahs; {audio_s / 60:.1f} min of sound in {(time.time() - t0) / 60:.1f} min", flush=True)


if __name__ == "__main__":
    main()
