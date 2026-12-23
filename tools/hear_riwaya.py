"""What the model hears in ayahs of Warsh or Qalun, with the time each word starts, and under it
our words with the times in out/<id>/SSS.json, to check a timing by ear.
Usage: python hear_riwaya.py <id> <surah> [ayah ...]"""
import json
import os
import sys

sys.stdout.reconfigure(encoding="utf-8")
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import align_riwaya as ar  # noqa: E402
from align_riwaya import align  # noqa: E402

reciter, surah, *ayahs = sys.argv[1:]
s = int(surah)
riwaya = reciter.split("_")[0]
words = json.load(open(os.path.join(align.ROOT, "text", f"{riwaya}-words.json"), encoding="utf8"))[s - 1]
times = json.load(open(os.path.join(align.ROOT, "text", f"{reciter}-ayahs.json"), encoding="utf8"))[s - 1]
ours = json.load(open(os.path.join(align.ROOT, "out", reciter, f"{s:03d}.json"), encoding="utf8"))
proc = align.Wav2Vec2Processor.from_pretrained(align.MODEL)
device = "cuda" if align.torch.cuda.is_available() else "cpu"
model = align.Wav2Vec2ForCTC.from_pretrained(align.MODEL).eval().to(device)
inv = {v: k for k, v in proc.tokenizer.get_vocab().items()}
wave = ar.read_file(os.path.join(align.ROOT, "audio", reciter, f"{s:03d}.mp3"))
bounds = ar.ayah_bounds(times, wave.shape[0], len(words))
for a in [int(x) for x in ayahs] or range(1, len(words) + 1):
    lo, hi = bounds[a - 1]
    off = lo / align.RATE
    ids = align.emissions(model, proc, wave[lo:hi]).argmax(-1).tolist()
    out, prev = [], 0
    for f, t in enumerate(ids):
        if t != prev and t != 0:
            ch = inv[t]
            if ch == "|":
                out.append(" ")
            else:
                if not out or out[-1] == " ":
                    out.append(f"[{off + f * 0.02:.1f}]")
                out.append(ch)
        prev = t
    print(f"{s}:{a} heard:", "".join(out))
    starts = ours[a - 1]
    pairs = [(words[a - 1][w - 1], t) for w, t in starts] if starts and isinstance(starts[0], list) else list(zip(words[a - 1], starts))
    print(f"{s}:{a} ours: ", " ".join(f"[{t / 1000:.1f}]{w}" for w, t in pairs), flush=True)
