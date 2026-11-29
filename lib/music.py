"""Quirky comedic music bed + sparse cartoon SFX, modelled on the Picasso / Van Gogh references
(continuous ~120 BPM, bass-heavy, tritone-flavoured minor key, sits ~10 dB under the voice).
Everything is synthesised (pizzicato via Karplus-Strong, 808-style kick, clap, hats, bassoon-ish bass, glock)."""
import numpy as np
from scipy import signal

SR = 44100


def tt(d):
    return np.arange(int(d * SR)) / SR


def lp(x, f, order=2):
    b, a = signal.butter(order, min(0.99, f / (SR / 2)), "low")
    return signal.lfilter(b, a, x)


def hp(x, f, order=2):
    b, a = signal.butter(order, f / (SR / 2), "high")
    return signal.lfilter(b, a, x)


def bp(x, lo, hi, order=2):
    b, a = signal.butter(order, [lo / (SR / 2), min(0.99, hi / (SR / 2))], "band")
    return signal.lfilter(b, a, x)


def midi(n):
    return 440 * 2 ** ((n - 69) / 12)


_rng = np.random.default_rng(11)


# ---------------- instruments ----------------
def pluck(f, d=0.35, bright=0.5):
    """Karplus-Strong pizzicato string."""
    n = int(d * SR)
    p = max(2, int(SR / f))
    buf = _rng.uniform(-1, 1, p) * 0.8
    out = np.zeros(n)
    for i in range(n):
        out[i] = buf[i % p]
        buf[i % p] = 0.5 * (buf[i % p] + buf[(i + 1) % p]) * (0.994 + 0.004 * bright)
    return out * np.exp(-tt(d) * 3)


def bassoon(f, d):
    t = tt(d)
    s = signal.square(2 * np.pi * f * t, 0.32) * 0.6 + np.sin(2 * np.pi * f * t) * 0.6
    s = lp(s, 900)
    env = np.minimum(1, t / 0.015) * np.exp(-t * 2.2)
    return s * env * 0.6


def kick(d=0.45):
    t = tt(d)
    f = 48 + 110 * np.exp(-t * 30)
    return np.tanh(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 6) * 2.2) * 0.9


def clap(d=0.22):
    t = tt(d)
    n = _rng.standard_normal(len(t))
    env = np.exp(-t * 28) + 0.6 * np.exp(-((t - 0.012) / 0.004) ** 2) + 0.5 * np.exp(-((t - 0.024) / 0.004) ** 2)
    return bp(n, 900, 5000) * env * 0.55


def hat(d=0.06, open_=False):
    t = tt(0.25 if open_ else d)
    return hp(_rng.standard_normal(len(t)), 7000) * np.exp(-t * (14 if open_ else 70)) * 0.22


def glock(f, d=0.8):
    t = tt(d)
    return (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * f * 2.76 * t) + 0.15 * np.sin(2 * np.pi * f * 5.4 * t)) * np.exp(-t * 5) * 0.25


def _put(buf, sig, at, g=1.0, pan=0.0):
    i = int(at * SR)
    j = min(len(buf), i + len(sig))
    if j <= i or i < 0:
        return
    s = sig[: j - i] * g
    buf[i:j, 0] += s * (1 - max(0, pan))
    buf[i:j, 1] += s * (1 + min(0, pan))


def make_bed(duration, bpm=120, root=48, seed=0):
    """Returns stereo float array (n, 2). root=48 -> C3. Scale: C minor with raised 4th (F#) = sneaky/quirky."""
    global _rng
    _rng = np.random.default_rng(seed)
    beat = 60 / bpm
    n = int((duration + 1) * SR)
    out = np.zeros((n, 2))
    scale = [0, 2, 3, 6, 7, 8, 11, 12]  # C D Eb F# G Ab B C (Hungarian-minor-ish)
    # 2-bar motifs (in 8th notes, None = rest)
    motifs = [
        [0, None, 3, None, 4, 3, 2, None, 0, None, 3, None, 4, 5, 4, None],
        [7, None, 6, None, 4, None, 3, 2, 0, None, 2, 3, 4, None, None, None],
        [4, 4, None, 3, 2, None, 0, None, 1, None, 2, None, 3, 2, 1, None],
    ]
    bass_pat = [0, None, None, 0, 4, None, 3, None]  # degrees, 8ths per bar
    bar_len = 4 * beat
    nbars = int(duration / bar_len) + 2
    for b in range(nbars):
        t0 = b * bar_len
        # drums
        for q in range(4):
            if q in (0, 2) or (q == 3 and b % 2 == 1):
                _put(out, kick(), t0 + q * beat + (beat / 2 if q == 3 else 0), 0.85)
            if q in (1, 3):
                _put(out, clap(), t0 + q * beat, 0.6)
        for e in range(8):
            _put(out, hat(open_=(e == 7 and b % 4 == 3)), t0 + e * beat / 2 + (0.012 if e % 2 else 0), 0.8 if e % 2 else 0.55, pan=0.3)
        # bass (bouncy, staccato)
        for e, deg in enumerate(bass_pat):
            if deg is None:
                continue
            f = midi(root - 12 + scale[deg])
            _put(out, bassoon(f, beat * 0.45), t0 + e * beat / 2, 0.9)
        # pizzicato melody, 2-bar phrases, pick motif per 2 bars
        if b % 2 == 0:
            mot = motifs[(b // 2) % len(motifs)]
            for e, deg in enumerate(mot):
                if deg is None:
                    continue
                f = midi(root + 12 + scale[deg % len(scale)])
                _put(out, pluck(f, 0.4), t0 + e * beat / 2, 0.95, pan=-0.25)
        # glock sparkle every 4 bars
        if b % 4 == 3:
            for k, deg in enumerate((7, 6, 4)):
                _put(out, glock(midi(root + 24 + scale[deg])), t0 + 2 * beat + k * beat / 2, 0.7, pan=0.3)
    out = out[: int(duration * SR)]
    # gentle glue: soft clip + low shelf boost for the bass-heavy feel
    low = lp(out[:, 0] + out[:, 1], 120) * 0.25
    out[:, 0] += low; out[:, 1] += low
    out = np.tanh(out * 0.9)
    return out / max(1e-9, np.abs(out).max()) * 0.9


# ---------------- sparse cartoon SFX ----------------
def _st(x):
    return np.stack([x, x], 1)


def boing(d=0.5):
    t = tt(d)
    f = 160 + 320 * np.exp(-t * 7) * (0.5 + 0.5 * np.sin(2 * np.pi * 11 * t))
    return _st(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 5) * 0.6)


def slide_whistle(up=True, d=0.6):
    t = tt(d)
    f = (500 + 1400 * (t / d)) if up else (1900 - 1400 * (t / d))
    f = f * (1 + 0.02 * np.sin(2 * np.pi * 6 * t))
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.15 * hp(_rng.standard_normal(len(t)), 3000)
    return _st(s * np.sin(np.pi * t / d) * 0.4)


def fall_whistle(d=1.0):
    return slide_whistle(False, d)


def thud(d=0.4):
    t = tt(d)
    s = np.sin(2 * np.pi * np.cumsum(60 + 80 * np.exp(-t * 25)) / SR) * np.exp(-t * 9) + lp(_rng.standard_normal(len(t)), 400) * np.exp(-t * 18) * 0.6
    return _st(np.tanh(s * 1.8) * 0.8)


def zap(d=0.6):
    """Electric crackle-zap (Tesla)."""
    t = tt(d)
    buzz = signal.sawtooth(2 * np.pi * (120 + 40 * np.sin(2 * np.pi * 7 * t)) * t) * 0.5
    crackle = hp(_rng.standard_normal(len(t)), 2500) * (_rng.random(len(t)) < 0.08) * 2.5
    env = np.exp(-t * 4) * (0.6 + 0.4 * (_rng.random(len(t)) > 0.3))
    return _st(np.tanh((buzz + crackle) * env * 1.5) * 0.6)


def kaching(d=0.9):
    t = tt(d)
    bell = sum(np.sin(2 * np.pi * f * t) * np.exp(-t * k) for f, k in ((2100, 5), (3150, 6), (4200, 8))) * 0.25
    rattle = hp(_rng.standard_normal(len(t)), 4000) * np.exp(-((t - 0.05) / 0.04) ** 2) * 0.5
    return _st(bell + rattle)


def pop(d=0.09):
    t = tt(d)
    return _st(np.sin(2 * np.pi * np.cumsum(900 * np.exp(-t * 25) + 250) / SR) * np.exp(-t * 30) * 0.7)


def coo(d=0.8):
    t = tt(d)
    f = 300 + 60 * np.sin(np.pi * t / d * 2) - 40 * t
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * (0.5 + 0.5 * np.sin(2 * np.pi * 9 * t)) * np.sin(np.pi * t / d)
    return _st(lp(s, 1500) * 0.6)


def record_scratch(d=0.45):
    t = tt(d)
    f = 800 * np.abs(np.sin(2 * np.pi * 2.2 * t)) + 100
    s = bp(_rng.standard_normal(len(t)), 300, 4000) * (0.4 + 0.6 * np.abs(np.sin(2 * np.pi * np.cumsum(f) / SR / 40)))
    return _st(s * np.exp(-t * 3) * 0.6)


def wobble(d=1.2):
    """Wobbly 'dizzy / hallucination' tone (REF Van Gogh 0:47)."""
    t = tt(d)
    f = 700 + 250 * np.sin(2 * np.pi * 5 * t)
    return _st(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / d) * 0.35)


def gulp():
    t = tt(0.22)
    return _st(np.sin(2 * np.pi * np.cumsum(220 + 500 * np.exp(-t * 20)) / SR) * np.exp(-t * 14) * 0.6)


def drumroll_hit(d=1.0):
    """Countdown-number accent: short tom + cymbal tick."""
    t = tt(d)
    tom = np.sin(2 * np.pi * np.cumsum(70 * (1 + np.exp(-t * 25))) / SR) * np.exp(-t * 6)
    cym = hp(_rng.standard_normal(len(t)), 7000) * np.exp(-t * 6) * 0.25
    return _st(np.tanh((tom + cym) * 1.4) * 0.7)
