"""Word timings for one reciter, made here from the recitation itself.

For every ayah file of a reciter (audio/<folder>/SSSAAA.mp3) an Arabic speech
model (wav2vec2-large-xlsr-53-arabic, Apache 2.0) gives, for each 20 ms of sound, how
likely each letter is. The ayah's own letters, in order, are then forced onto that sound
(CTC forced alignment), and each word's start is the first moment of its first letter.

Output: out/<folder>.json, [surah][ayah] = [start ms of each word], words split
as the layout splits them (pause marks stay with their word, the hizb sign with the next one).
An ayah in which the reciter repeats words is instead [[word number, start ms], ...], every
word each time it is said, in the order it is said.
Resumable: per-surah results are kept in out/<folder>/SSS.json.

Usage: python align.py <words.json> <folder> [surah ...]
  words.json comes from make-words.js: [surah][ayah] = [word text, ...]
"""
import json
import os
import sys
import time
import unicodedata

import numpy as np
import soundfile as sf
import torch
import torchaudio
import torchaudio.functional as AF
from transformers import Wav2Vec2ForCTC, Wav2Vec2Processor

# Everything lives next to the tools folder: model/, audio/<folder>/, out/.
ROOT = os.environ.get("ALIGN_ROOT") or os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MODEL = os.path.join(ROOT, "model")
RATE = 16000
FRAME_MS = 20  # one model frame is 320 samples at 16 kHz
CHUNK_S = 20  # sound is fed in pieces this long...
OVERLAP_S = 2  # ...that overlap by this much on each side

# The opening letters are read by their names.
LETTER_NAMES = {
    "ا": "الف", "ل": "لام", "م": "ميم", "ر": "را", "ص": "صاد", "ك": "كاف", "ه": "ها", "ي": "يا",
    "ع": "عين", "ط": "طا", "س": "سين", "ح": "حا", "ق": "قاف", "ن": "نون",
}
OPENINGS = {
    "الم", "الر", "المر", "المص", "كهيعص", "طه", "طسم", "طس", "يس", "ص", "ق", "ن", "حم", "عسق",
}

SILENT_AFTER = {"\u06df", "\u06e0"}  # marks the letter before them as not read
TO_LETTER = {
    "\u0670": "ا",  # dagger alif
    "\u0671": "ا",  # alif wasla
    "\u06e5": "و",  # small waw
    "\u06e6": "ي",  # small yeh
    "\u0654": "ء",  # hamza above, standing alone in Uthmani spelling
    "\u0655": "ء",
    "\u0649": "ى",
}


def letters(word, vocab):
    """The letters of a word as the model knows them, without vowel signs."""
    out = []
    for ch in word:
        if ch in SILENT_AFTER:
            if out:
                out.pop()
            continue
        ch = TO_LETTER.get(ch, ch)
        if ch in vocab and vocab[ch] > 5 and not ("\u064b" <= ch <= "\u0652") and ch != "ـ":
            out.append(ch)
    return "".join(out)


def targets_for(words, vocab, opening):
    """Token ids for the ayah, and for each word the index of its first token."""
    ids, starts = [], []
    for i, w in enumerate(words):
        text = letters(w, vocab)
        if opening and text in OPENINGS:
            text = "".join(LETTER_NAMES.get(c, c) for c in text)
        if not text:
            text = "ا"  # a sign standing alone still needs a place
        if ids:
            ids.append(vocab["|"])
        starts.append(len(ids))
        ids.extend(vocab[c] for c in text)
    return ids, starts


def _frame_length(h):
    """Length in bytes of the MPEG Layer III frame whose header is h, or 0 if h is not one."""
    if len(h) < 4 or h[0] != 0xFF or (h[1] & 0xE6) != 0xE2:
        return 0
    version = (h[1] >> 3) & 3  # 3 is MPEG-1, 2 is MPEG-2, 0 is MPEG-2.5 (Abdul Basit in Warsh, 11 kHz)
    if version == 1:
        return 0
    if version == 3:
        kbps = [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320, 0][h[2] >> 4]
    else:
        kbps = [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160, 0][h[2] >> 4]
    hz = [44100, 48000, 32000, 0][(h[2] >> 2) & 3] // {3: 1, 2: 2, 0: 4}[version]
    return (144000 if version == 3 else 72000) * kbps // hz + ((h[2] >> 1) & 1) if kbps and hz else 0


def clean_mp3(path):
    """Writes path's MP3 frames, without the bytes between them that are not frames, to a file beside
    it, and returns that file. Refuses if more than two frames' worth of bytes would go."""
    b = open(path, "rb").read()
    p = 10 + ((b[6] << 21) | (b[7] << 14) | (b[8] << 7) | b[9]) if b[:3] == b"ID3" else 0
    out, dropped = [b[:p]], 0
    while p < len(b) - 4:
        n = _frame_length(b[p:p + 4])
        if n:
            out.append(b[p:p + n])
            p += n
            continue
        q = p + 1  # the next header that is followed by another one
        while q < len(b) - 4 and not ((m := _frame_length(b[q:q + 4])) and _frame_length(b[q + m:q + m + 4])):
            q += 1
        dropped += q - p
        p = q
    if dropped > 2 * 418:
        raise ValueError(f"{path}: {dropped} bytes are not MP3 frames")
    print(f"  {path}: {dropped} stray bytes cut out", flush=True)
    clean = path[:-4] + ".clean.mp3"
    open(clean, "wb").write(b"".join(out))
    return clean


def load_audio(path):
    # A few files (Husary 6:133, 6:157) have a frame near the end that libsndfile can't decode.
    # Keep what decodes and fill the rest with silence, as long as it is under a second.
    with sf.SoundFile(path) as f:
        rate, total, parts = f.samplerate, f.frames, []
        while True:
            try:
                block = f.read(4096, dtype="float32", always_2d=True)
            except sf.LibsndfileError:
                done = sum(len(b) for b in parts)
                if total - done > rate:
                    raise
                print(f"  {path}: last {(total - done) / rate:.2f} s don't decode, filled with silence", flush=True)
                parts.append(np.zeros((total - done, f.channels), dtype="float32"))
                break
            if len(block) == 0:
                break
            parts.append(block)
    data = np.concatenate(parts)
    if total - len(data) > max(rate, total // 50) and not path.endswith(".clean.mp3"):
        # Husary_Muallim 30:53 has a few hundred stray bytes after 1.6 s, and libsndfile stops there
        # without an error. Cut out whatever is not an MP3 frame and read the file again. (The length
        # in the header is only an estimate: a long surah may come up a second or two short of it.)
        return load_audio(clean_mp3(path))
    wave = torch.from_numpy(data.mean(axis=1))
    if rate != RATE:
        wave = AF.resample(wave, rate, RATE)
    return wave


@torch.inference_mode()
def emissions(model, processor, wave):
    """Log-probabilities per 20 ms frame for the whole ayah, computed in overlapping pieces."""
    n = wave.shape[0]
    chunk, overlap = CHUNK_S * RATE, OVERLAP_S * RATE
    parts = []
    start = 0
    while start < n:
        end = min(n, start + chunk)
        a, b = max(0, start - overlap), min(n, end + overlap)
        inputs = processor(wave[a:b].numpy(), sampling_rate=RATE, return_tensors="pt")
        values = inputs.input_values.to(next(model.parameters()).device)
        lp = torch.log_softmax(model(values).logits[0].float(), dim=-1).cpu()
        # Piece frame k is global frame a // 320 + k; keep those inside [start, end).
        lo = start // 320 - a // 320
        hi = lp.shape[0] if end == n else end // 320 - a // 320
        parts.append(lp[max(0, lo):hi])
        start = end
    return torch.cat(parts)


JUMP_PENALTY = -20.0  # log-probability cost of the reciter going back to repeat


def viterbi(E, ext, firsts, lasts):
    """Best CTC path through the ayah that may also go back from the end of a word to the
    start of the same or an earlier word, as a reciter does when repeating a phrase.

    E: (frames, states) log-probabilities of each state's token; ext: token ids with blanks
    between (blank, t0, blank, t1, ...); firsts/lasts: each word's first and last token index.
    Returns the state of every frame.
    """
    T, S = E.shape
    W = len(firsts)
    NEG = -1e30
    allow2 = np.zeros(S, bool)
    allow2[2:] = (ext[2:] != 0) & (ext[2:] != ext[:-2])
    target = np.array([2 * f for f in firsts])  # the blank before a word's first letter
    word_of_target = {int(st): k for k, st in enumerate(target)}
    ends = np.array([[2 * l + 1, min(S - 1, 2 * l + 2), min(S - 1, 2 * l + 3)] for l in lasts])
    prev = np.full(S, NEG, np.float64)
    prev[0] = E[0, 0]
    if S > 1:
        prev[1] = E[0, 1]
    code = np.zeros((T, S), np.int8)
    src = np.zeros((T, W), np.int32)
    idx = np.arange(W)
    for t in range(1, T):
        c1 = np.concatenate(([NEG], prev[:-1]))
        c2 = np.concatenate(([NEG, NEG], prev[:-2]))
        c2[~allow2] = NEG
        best = prev.copy()
        cd = np.zeros(S, np.int8)
        m = c1 > best
        best[m] = c1[m]
        cd[m] = 1
        m = c2 > best
        best[m] = c2[m]
        cd[m] = 2
        # Going back: into word k from the end of any word j >= k.
        endvals = prev[ends]
        endarg = endvals.argmax(1)
        endv = endvals[idx, endarg]
        rev = endv[::-1]
        run = np.maximum.accumulate(rev)
        pos = np.maximum.accumulate(np.where(rev == run, idx, 0))
        suf = run[::-1]
        from_word = (W - 1 - pos)[::-1]
        jump = suf + JUMP_PENALTY
        better = jump > best[target]
        if better.any():
            ks = np.nonzero(better)[0]
            best[target[ks]] = jump[ks]
            cd[target[ks]] = 3
            src[t, ks] = ends[from_word[ks], endarg[from_word[ks]]]
        code[t] = cd
        prev = best + E[t]
    s = S - 1 if S < 2 or prev[S - 1] >= prev[S - 2] else S - 2
    path = np.zeros(T, np.int32)
    for t in range(T - 1, 0, -1):
        path[t] = s
        c = code[t, s]
        if c == 1:
            s -= 1
        elif c == 2:
            s -= 2
        elif c == 3:
            s = int(src[t, word_of_target[s]])
    path[0] = s
    return path


def align_ayah(model, processor, vocab, path, words, opening):
    wave = load_audio(path)
    lp = emissions(model, processor, wave)
    ids, starts = targets_for(words, vocab, opening)
    if 2 * len(ids) + 1 > lp.shape[0]:
        raise ValueError(f"{len(ids)} letters for {lp.shape[0]} frames")
    ext = np.zeros(2 * len(ids) + 1, np.int64)
    ext[1::2] = ids
    E = lp.numpy()[:, ext]
    lasts = [s - 2 for s in starts[1:]] + [len(ids) - 1]  # the '|' sits between words
    states = viterbi(E, ext, starts, lasts)
    # A word is said each time the path enters its first letter; when the reciter goes back
    # to repeat, the words he repeats are said again.
    first_letters = {2 * s + 1: k for k, s in enumerate(starts)}
    visits = []
    prev = None
    for f, st in enumerate(states.tolist()):
        k = first_letters.get(st)
        if k is not None and st != prev:
            visits.append([k + 1, int(f * FRAME_MS)])
        prev = st
    duration = int(wave.shape[0] * 1000 / RATE)
    # Said once each, in order: just the start of each word.
    if [w for w, _ in visits] == list(range(1, len(starts) + 1)):
        return [t for _, t in visits], duration
    return visits, duration


def main():
    words_file, folder, *only = sys.argv[1:]
    words = json.load(open(words_file, encoding="utf8"))
    torch.set_num_threads(os.cpu_count() or 4)
    processor = Wav2Vec2Processor.from_pretrained(MODEL)
    model = Wav2Vec2ForCTC.from_pretrained(MODEL).eval()
    device = "cuda" if torch.cuda.is_available() else "cpu"
    print("running on", torch.cuda.get_device_name(0) if device == "cuda" else "cpu", flush=True)
    if device == "cuda":
        model = model.to(device)  # full precision: this card is slow at half
    else:
        model = torch.quantization.quantize_dynamic(model, {torch.nn.Linear}, dtype=torch.qint8)
    vocab = processor.tokenizer.get_vocab()
    part_dir = os.path.join(ROOT, "out", folder)
    os.makedirs(part_dir, exist_ok=True)
    surahs = [int(s) for s in only] or list(range(1, 115))
    t0 = time.time()
    audio_s = 0.0
    for s in surahs:
        part = os.path.join(part_dir, f"{s:03d}.json")
        if os.path.exists(part):
            continue
        rows = []
        for a, ayah_words in enumerate(words[s - 1], start=1):
            path = os.path.join(ROOT, "audio", folder, f"{s:03d}{a:03d}.mp3")
            starts, dur = align_ayah(model, processor, vocab, path, ayah_words, opening=(a == 1 or (s == 42 and a == 2)))
            audio_s += dur / 1000
            rows.append(starts)
        with open(part + ".tmp", "w", encoding="utf8") as f:
            json.dump(rows, f)
        os.replace(part + ".tmp", part)
        el = time.time() - t0
        print(f"{folder} surah {s}: {len(rows)} ayahs; {audio_s / 60:.1f} min of sound in {el / 60:.1f} min", flush=True)
    done = [os.path.join(part_dir, f"{s:03d}.json") for s in range(1, 115)]
    if all(os.path.exists(p) for p in done):
        allrows = [json.load(open(p, encoding="utf8")) for p in done]
        with open(os.path.join(ROOT, "out", f"{folder}.json"), "w", encoding="utf8") as f:
            json.dump(allrows, f, separators=(",", ":"))
        print("wrote", folder, flush=True)


if __name__ == "__main__":
    main()
