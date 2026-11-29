"""Egypt short sound design (Vikings-reference density): continuous music bed, a whoosh on every cut and
entrance, pops on face changes, literal foley (buzzing flies, crunch, moo, splash), riser -> boom at the turns.
Reuses the ElevenLabs SFX library in ../flannan/sfx and synthesises the rest. Writes sfx.wav."""
import os, subprocess
import numpy as np
import render as R

HERE = os.path.dirname(os.path.abspath(__file__))
LIB = os.path.join(HERE, "..", "flannan", "sfx")
SR = 44100
N = int(SR * (R.DUR + 0.6))
out = np.zeros((N, 2))
rng = np.random.default_rng(2)
wt = R.wt


def load(name):
    raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", os.path.join(LIB, name + ".mp3"), "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True).stdout
    return np.frombuffer(raw, dtype=np.float32).reshape(-1, 2).astype(np.float64)


def db(x):
    return 10 ** (x / 20)


def add(sig, at, gain_db=0.0, fade_out=0.03):
    s = sig.copy()
    fo = int(fade_out * SR)
    if 0 < fo < len(s):
        s[-fo:] *= np.linspace(1, 0, fo)[:, None]
    i = int(at * SR)
    j = min(N, i + len(s))
    if j > i >= 0:
        out[i:j] += s[: j - i] * db(gain_db)


def put(name, at, gain_db=0.0, length=None, loop=False, fade_out=0.05):
    s = load(name)
    if length:
        L = int(length * SR)
        while loop and len(s) < L:
            s = np.concatenate([s, load(name)])
        s = s[:L]
    add(s, at, gain_db, fade_out)


def mono(x):
    return np.stack([x, x], 1)


def buzz(dur):
    t = np.arange(int(dur * SR)) / SR
    f = 210 + 30 * np.sin(2 * np.pi * 3 * t) + 15 * np.sin(2 * np.pi * 7.3 * t)
    ph = 2 * np.pi * np.cumsum(f) / SR
    s = np.sign(np.sin(ph)) * 0.5 + 0.3 * np.sin(ph * 2)
    am = 0.6 + 0.4 * np.sin(2 * np.pi * 1.7 * t) ** 2
    pan = 0.5 + 0.5 * np.sin(2 * np.pi * 0.8 * t)
    s = s * am * np.minimum(1, t / 0.2)
    return np.stack([s * pan, s * (1 - pan)], 1) * 0.25


def crunch(dur=0.5):
    n = int(dur * SR)
    s = rng.standard_normal(n) * (rng.random(n) < 0.08) * 3
    s = np.convolve(s, np.ones(30) / 30, mode="same") * np.exp(-np.arange(n) / SR * 3)
    return mono(s * 0.8)


def moo(dur=1.2):
    t = np.arange(int(dur * SR)) / SR
    f = 120 - 25 * t / dur
    ph = 2 * np.pi * np.cumsum(f) / SR
    s = sum(np.sin(ph * k) / k for k in range(1, 7)) * np.sin(np.pi * t / dur) ** 0.7
    return mono(s * 0.35)


def ding(f0=1800, dur=0.6):
    t = np.arange(int(dur * SR)) / SR
    return mono((np.sin(2 * np.pi * f0 * t) + 0.4 * np.sin(2 * np.pi * f0 * 2.7 * t)) * np.exp(-t * 7) * 0.4)


def boing(dur=0.45):
    t = np.arange(int(dur * SR)) / SR
    f = 180 + 260 * np.exp(-t * 9) * np.sin(2 * np.pi * 14 * t) ** 2
    return mono(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 6) * 0.5)


def hiccup():
    t = np.arange(int(0.18 * SR)) / SR
    return mono(np.sin(2 * np.pi * (500 + 900 * t) * t) * np.exp(-t * 25) * 0.5)


# ---- music: one continuous bed (curious plucks) + low drone under it, both looped ----
put("bed", 0.0, -15, length=R.DUR + 0.3, loop=True)
put("drone", 0.0, -22, length=R.DUR + 0.3, loop=True)

# ---- big turns: riser -> boom ----
for t in (WEIRDER := R.WEIRDER, R.WEIRDEST):
    put("riser", t - 2.4, -9, fade_out=0.02)
    put("impact", t + 0.05, -4)
put("impact2", 0.0, -6)                                     # cold-open hit
put("sting", wt("honey"), -10)

# ---- whoosh on every cut ----
for t, _ in R.SHOTS[1:]:
    put("swoosh", t - 0.06, -13)

# ---- countdown number pop ----
for t, b in R.BADGES:
    if b:
        add(boing(), t - 0.05, -10)

# ---- face changes / gags ----
pops = [wt("invented"), wt("hooves"), wt("died"), wt("shaved"), wt("sprouted"), wt("kind"), wt("paid"), wt("lots"),
        wt("weirder"), wt("late"), wt("sand"), wt("teeth"), wt("heavy"), wt("crocodile"), wt("dung"), wt("all"),
        wt("bite"), wt("instead")]
for t in pops:
    put("pop", t - 0.02, -14)

# literal foley
add(ding(), wt("toothpaste") + 0.05, -8)                     # sparkle teeth
add(moo(), wt("crushed") + 0.15, -9)                         # ox
put("poof", wt("shaved") + 0.2, -8)                          # eyebrows gone
add(ding(2400, 0.8), wt("sprouted") + 0.3, -9)
add(np.concatenate([crunch(0.4), crunch(0.4)]), wt("paid") + 0.05, -14)  # coins
add(hiccup(), wt("lots") + 0.5, -6)
add(hiccup(), wt("lots") + 1.1, -7)
put("door", wt("strike"), -16)                               # sign thump
for k in range(3):
    add(crunch(0.35), wt("grit") + 0.15 + k * 0.33, -4)      # sandy bread crunch
add(ding(2000, 0.5), wt("makeup") + 0.05, -10)
put("clothdrop", wt("threw") + 0.1, -10)                     # brain splat
put("swoosh", wt("threw"), -8)
put("dissolve", wt("pulled") + 0.1, -16)                     # squelchy pull
add(buzz(R.DUR - wt("flies") + 0.3), wt("flies"), -9)        # flies
put("wind", 0.0, -24, length=2.9)                            # desert air on the hook
put("wave", wt("control") - 0.4, -22)                        # Nile lapping

peak = np.abs(out).max()
out *= 0.95 / max(peak, 1e-9)
pcm = (out * 32767).astype(np.int16)
subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-f", "s16le", "-ac", "2", "-ar", str(SR), "-i", "-", os.path.join(HERE, "sfx.wav")], input=pcm.tobytes())
print("ok")
