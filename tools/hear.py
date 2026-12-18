"""What the model hears in an ayah: its best guess of the letters, with the time each word starts.
Usage: python hear.py <folder> <surah> <ayah> [...]"""
import sys, torch
sys.stdout.reconfigure(encoding="utf-8")
sys.path.insert(0, __import__("os").path.dirname(__import__("os").path.abspath(__file__)))
import align
from transformers import Wav2Vec2ForCTC, Wav2Vec2Processor
folder, *refs = sys.argv[1:]
proc = Wav2Vec2Processor.from_pretrained(align.MODEL)
device = "cuda" if torch.cuda.is_available() else "cpu"
model = Wav2Vec2ForCTC.from_pretrained(align.MODEL).eval().to(device)
inv = {v: k for k, v in proc.tokenizer.get_vocab().items()}
for i in range(0, len(refs), 2):
    s, a = int(refs[i]), int(refs[i + 1])
    lp = align.emissions(model, proc, align.load_audio(f"{align.ROOT}/audio/{folder}/{s:03d}{a:03d}.mp3"))
    ids = lp.argmax(-1).tolist()
    out, prev, word_start = [], 0, None
    for f, t in enumerate(ids):
        if t != prev and t != 0:
            ch = inv[t]
            if ch == "|":
                out.append(" ")
            else:
                if not out or out[-1] == " ":
                    out.append(f"[{f * 20 / 1000:.1f}]")
                out.append(ch)
        prev = t
    print(f"{s}:{a} ({len(ids) * 20 / 1000:.1f} s):", "".join(out).replace("|", " "), flush=True)
