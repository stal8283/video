"""Gladiators sound design: epic war-drum + low brass bed, arena crowd roar, sword clangs, coin jingles,
wood thwacks, countdown drum hits, whooshes and pops - synthesized here, plus the ElevenLabs library in
../flannan/sfx for risers/impacts. Writes sfx.wav (stereo, 44.1 kHz)."""
import os, subprocess
import numpy as np
from scipy import signal
import render as R

HERE = os.path.dirname(os.path.abspath(__file__))
LIB = os.path.join(HERE, "..", "flannan", "sfx")
SR = 44100
N = int(SR * (R.DUR + 0.6))
out = np.zeros((N, 2))
rng = np.random.default_rng(7)
wt = R.wt


def load(name):
    raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", os.path.join(LIB, name + ".mp3"), "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True).stdout
    return np.frombuffer(raw, dtype=np.float32).reshape(-1, 2).astype(np.float64)


def db(x):
    return 10 ** (x / 20)


def st(x, pan=0.0):
    return np.stack([x * (1 - max(0, pan)), x * (1 + min(0, pan))], 1)


def add(sig, at, gain_db=0.0, fade_out=0.02):
    s = sig.copy()
    fo = int(fade_out * SR)
    if 0 < fo < len(s):
        s[-fo:] *= np.linspace(1, 0, fo)[:, None]
    i = int(at * SR)
    j = min(N, i + len(s))
    if j > i >= 0:
        out[i:j] += s[: j - i] * db(gain_db)


def put(name, at, gain_db=0.0, fade_out=0.05):
    add(load(name), at, gain_db, fade_out)


def bp(x, lo, hi, order=2):
    b, a = signal.butter(order, [lo / (SR / 2), hi / (SR / 2)], "band")
    return signal.lfilter(b, a, x)


def lp(x, f, order=2):
    b, a = signal.butter(order, f / (SR / 2), "low")
    return signal.lfilter(b, a, x)


def tt(d):
    return np.arange(int(d * SR)) / SR


# ---------------- synth voices ----------------
def tom(f0=58, d=0.9, punch=1.0):
    t = tt(d)
    f = f0 * (1 + 1.2 * np.exp(-t * 28))
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 4.5)
    click = bp(rng.standard_normal(len(t)), 800, 5000) * np.exp(-t * 80) * 0.5 * punch
    return np.tanh((body + click) * 1.6) * 0.8


def frame_drum(d=0.35):
    t = tt(d)
    return (bp(rng.standard_normal(len(t)), 180, 1400) * 0.9 + np.sin(2 * np.pi * 140 * t) * 0.6) * np.exp(-t * 14)


def cymbal(d=1.8):
    t = tt(d)
    return bp(rng.standard_normal(len(t)), 5000, 14000) * np.exp(-t * 2.2) * 0.35


def brass_chord(d, notes=(73.4, 110, 146.8, 174.6)):  # D minor-ish, low and wide
    t = tt(d)
    s = np.zeros(len(t))
    for k, f in enumerate(notes):
        vib = 1 + 0.003 * np.sin(2 * np.pi * (4.8 + k * 0.3) * t)
        s += signal.sawtooth(2 * np.pi * np.cumsum(f * vib) / SR) * (0.5 if k == 0 else 0.35)
    s = lp(s, 900)
    env = np.minimum(1, t / 1.2) * np.minimum(1, (d - t) / 1.0)
    return s * env * 0.25


def crowd(d, swell=None):
    """Arena crowd roar: band-limited noise with voice-like formant wobble and slow swells."""
    t = tt(d)
    n = rng.standard_normal(len(t))
    v = bp(n, 350, 900) * (1 + 0.5 * np.sin(2 * np.pi * 3.1 * t)) + bp(rng.standard_normal(len(t)), 900, 2600) * 0.6 * (1 + 0.5 * np.sin(2 * np.pi * 4.3 * t + 1))
    env = 0.55 + 0.45 * lp(np.abs(rng.standard_normal(len(t))), 1.5) / 0.6
    env = np.clip(env, 0.3, 1.4)
    if swell is not None:
        env = env * swell(t)
    fade = np.minimum(1, t / 0.25) * np.minimum(1, (d - t) / 0.3)
    s = v * env * fade * 0.6
    return np.stack([s, np.roll(s, 331)], 1)


def clang(f0=520):
    t = tt(1.3)
    parts = [1.0, 2.41, 3.63, 5.27, 7.02]
    s = sum(np.sin(2 * np.pi * f0 * p * t + rng.uniform(0, 6)) * np.exp(-t * (3 + p * 1.8)) / (1 + p * 0.4) for p in parts)
    hit = bp(rng.standard_normal(len(t)), 2000, 9000) * np.exp(-t * 60)
    return st((s * 0.5 + hit * 0.8) * 0.7, rng.uniform(-0.4, 0.4))


def coins(d=0.9, n=14):
    s = np.zeros(int(d * SR))
    for _ in range(n):
        i = int(rng.uniform(0, d - 0.25) * SR)
        t = tt(0.25)
        f = rng.uniform(3200, 6200)
        ping = (np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 1.48 * t)) * np.exp(-t * rng.uniform(18, 30))
        s[i:i + len(t)] += ping[: len(s) - i] * rng.uniform(0.3, 0.7)
    return st(s * 0.45)


def thwack():
    t = tt(0.25)
    s = (np.sin(2 * np.pi * 240 * t) * 0.8 + np.sin(2 * np.pi * 610 * t) * 0.5) * np.exp(-t * 35) + bp(rng.standard_normal(len(t)), 1500, 6000) * np.exp(-t * 90) * 0.7
    return st(s * 0.8)


def whoosh(d=0.32, up=True):
    t = tt(d)
    n = rng.standard_normal(len(t))
    out_ = np.zeros(len(t))
    seg = 256
    for i in range(0, len(t) - seg, seg):
        k = i / len(t)
        fc = 600 + (3000 if up else -0) * (k if up else 1 - k) + 300
        out_[i:i + seg] = bp(n[i:i + seg * 2], fc * 0.6, min(fc * 1.6, 16000))[:seg]
    env = np.sin(np.pi * t / d) ** 2
    return np.stack([out_ * env * np.linspace(1, 0.3, len(t)), out_ * env * np.linspace(0.3, 1, len(t))], 1) * 0.6


def pop():
    t = tt(0.08)
    f = 900 * np.exp(-t * 25) + 250
    return st(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 30) * 0.7)


def boing(d=0.45):
    t = tt(d)
    f = 180 + 260 * np.exp(-t * 9) * np.sin(2 * np.pi * 14 * t) ** 2
    return st(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 6) * 0.5)


def chime(f0=1800, d=0.8):
    t = tt(d)
    return st((np.sin(2 * np.pi * f0 * t) + 0.4 * np.sin(2 * np.pi * f0 * 2.7 * t) + 0.25 * np.sin(2 * np.pi * f0 * 4.1 * t)) * np.exp(-t * 6) * 0.35)


def chew(n=5, gap=0.28):
    s = np.zeros(int((n * gap + 0.2) * SR))
    for k in range(n):
        t = tt(0.16)
        c = bp(rng.standard_normal(len(t)), 300, 2500) * np.exp(-t * 25) * (rng.random(len(t)) < 0.35)
        i = int(k * gap * SR)
        s[i:i + len(t)] += c
    return st(s * 0.9)


def hiccup():
    t = tt(0.18)
    return st(np.sin(2 * np.pi * (500 + 900 * t) * t) * np.exp(-t * 25) * 0.5)


def gulp():
    t = tt(0.22)
    return st(np.sin(2 * np.pi * np.cumsum(220 + 500 * np.exp(-t * 20)) / SR) * np.exp(-t * 14) * 0.6)


# ---------------- music: war drums + brass, ducked at the turns ----------------
BPM = 100
beat = 60 / BPM
L = R.DUR + 0.3
music = np.zeros((N, 2))


def m_add(sig, at, g=0.0):
    i = int(at * SR); j = min(N, i + len(sig))
    if j > i >= 0:
        music[i:j] += (sig if sig.ndim == 2 else st(sig))[: j - i] * db(g)


bar = 0.0
while bar < L:
    for b, kind in enumerate(["T", "f", "t", "f", "T", "f", "T", "t"]):  # 8 eighth-notes per bar
        at = bar + b * beat / 2
        if kind == "T":
            m_add(tom(55), at, -6)
        elif kind == "t":
            m_add(tom(82, 0.5, 0.7), at, -10)
        else:
            m_add(frame_drum(), at, -16)
    bar += 4 * beat
for k, t0 in enumerate(np.arange(0, L, 8 * beat)):
    chord = (73.4, 110, 146.8, 174.6) if k % 2 == 0 else (65.4, 98, 130.8, 155.6)
    m_add(st(brass_chord(8 * beat + 0.8, chord)), t0, -4)
# duck/drop the music for a beat at the turns, like the reference
for t0 in (R.WEIRDER, R.WEIRDEST):
    i0, i1 = int((t0 - 0.05) * SR), int((t0 + 0.9) * SR)
    music[i0:i1] *= np.linspace(0.15, 1, i1 - i0)[:, None]
out += music * db(-8)

# ---------------- turns: riser -> boom + cymbal ----------------
for t in (R.WEIRDER, R.WEIRDEST):
    put("riser", t - 2.4, -9, fade_out=0.02)
    put("impact", t + 0.05, -3)
    add(st(cymbal()), t + 0.05, -8)
put("impact2", 0.0, -5)
put("sting", wt("blood"), -9)

# ---------------- every cut: whoosh; every countdown number: drum hit + cymbal ----------------
for t, _ in R.SHOTS[1:]:
    add(whoosh(), t - 0.18, -12)
for t, b in R.BADGES:
    if b:
        add(st(tom(48, 1.2)), t - 0.1, -4)
        add(st(cymbal(1.2)), t - 0.1, -14)

# ---------------- face changes ----------------
for w in ("vegetarians", "ash", "stronger", "sticks", "heartthrob", "expensive", "female", "banned",
          "historians", "sweat", "cream", "all", "believing", "epilepsy"):
    add(pop(), wt(w) - 0.02, -9)

# ---------------- arena crowd ----------------
arena = [(0.0, wt("ten", 2) - 0.1), (R.T8 - 0.1, wt("in", 1)), (R.T6 - 0.1, wt("because")), (R.WEIRDER, R.T5 - 0.1),
         (R.T4 - 0.1, wt("and", 2)), (R.T3 - 0.1, R.T2 - 0.1)]
for a, b in arena:
    add(crowd(b - a + 0.4), a, -15, fade_out=0.3)
add(crowd(2.2, lambda t: 0.6 + 0.9 * np.exp(-((t - 0.6) / 0.5) ** 2)), R.T7 - 0.1, -8)       # fans scream
add(crowd(2.0, lambda t: 0.7 + 0.8 * np.exp(-((t - 0.5) / 0.6) ** 2)), wt("people"), -11)     # "barley men!" jeer
add(crowd(1.6, lambda t: 0.5 + 1.0 * np.exp(-((t - 0.4) / 0.4) ** 2)), wt("death") + 0.1, -10)  # cheer when he gets up
add(crowd(1.6, lambda t: 0.6 + 0.9 * np.exp(-((t - 0.3) / 0.4) ** 2)), wt("fought"), -9)

# ---------------- literal foley ----------------
for k, f0 in enumerate((520, 610, 470)):                         # hook sword clashes
    add(clang(f0), 0.35 + k * 0.3, -5)
add(chew(5), wt("ate"), -8)
add(gulp(), wt("drank") + 0.1, -8); add(gulp(), wt("drank") + 0.45, -9)
add(chime(), wt("stronger") + 0.05, -8)
add(thwack(), wt("sticks"), -4); add(thwack(), wt("sticks") + 0.25, -6)
add(clang(560), wt("break"), -7)
add(chime(2600, 0.9), wt("heartthrob"), -8)
add(boing(), wt("death") + 0.1, -8)
add(coins(1.0), wt("expensive") + 0.05, -6)
add(clang(480), wt("fought") - 0.02, -5)
add(coins(1.2, 22), wt("fortune") + 0.05, -4)
add(hiccup(), wt("know") + 0.1, -9)
add(chime(2000, 0.6), wt("cream") + 0.05, -9)
add(gulp(), wt("drank", 2) + 0.1, -7)
add(hiccup(), wt("epilepsy") + 0.2, -7)
for t in (0.0, R.T5 - 0.1, R.T10 - 0.1, wt("referees"), wt("until") + 0.1, R.T4 - 0.1, wt("beauty")):  # entrances
    add(whoosh(0.28), t - 0.05, -13)

peak = np.abs(out).max()
out *= 0.95 / max(peak, 1e-9)
pcm = (out * 32767).astype(np.int16)
subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-f", "s16le", "-ac", "2", "-ar", str(SR), "-i", "-", os.path.join(HERE, "sfx.wav")], input=pcm.tobytes())
print("ok")
