"""Tesla sound: continuous quirky 120 BPM bed (lib/music) ~10 dB under the voice + a few big cartoon hits only."""
import os, subprocess, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "lib"))
import music as M
import render as R
wt = R.wt
SR = M.SR
N = int(SR * (R.DUR + 0.5))
out = M.make_bed(R.DUR + 0.5, bpm=120, seed=3)[:N] * 0.30
out = np.pad(out, ((0, max(0, N - len(out))), (0, 0)))


def add(sig, t, g=1.0):
    i = int(t * SR); j = min(N, i + len(sig))
    if j > i >= 0:
        out[i:j] += sig[: j - i] * g


add(M.zap(), 0.25, 0.7); add(M.zap(), 0.9, 0.6)
add(M.zap(0.5), wt("nikola"), 0.6)
add(M.thud(), wt("lightning"), 0.5)                       # thunder-ish hit
add(M.slide_whistle(True, 0.8), wt("walk"), 0.35)
add(M.pop(), wt("eighteen"), 0.6)
add(M.wobble(0.9), wt("two", 1), 0.4)
add(M.record_scratch(), wt("refused"), 0.5)
add(M.boing(), wt("weirder"), 0.6)
add(M.kaching(), wt("fifty"), 0.7)
add(M.record_scratch(), wt("joke"), 0.45)
add(M.thud(0.6), wt("shook"), 0.8); add(M.thud(0.6), wt("shook") + 0.35, 0.6)
add(M.fall_whistle(0.6), wt("like"), 0.4); add(M.thud(), wt("like") + 0.6, 0.8)
add(M.zap(0.4), wt("signals"), 0.4)
add(M.boing(), wt("all"), 0.5)
add(M.coo(), wt("pigeon") + 0.1, 0.8)
add(M.coo(), wt("woman"), 0.6)
for t, b in R.BADGES:
    if b:
        add(M.drumroll_hit(0.5), t - 0.1, 0.35)
out = out / max(1e-9, np.abs(out).max()) * 0.95
pcm = (out * 32767).astype(np.int16)
subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-f", "s16le", "-ac", "2", "-ar", str(SR), "-i", "-", os.path.join(HERE, "sfx.wav")], input=pcm.tobytes())
print("ok")
