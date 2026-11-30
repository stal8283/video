"""10 Weird Things You Didn't Know About Nikola Tesla: Picasso/Van Gogh reference style.
One hero in nearly every shot, many poses, profile/back heads, ~1.3 s cuts with punch-ins,
gag FX (lightning, money rain, orbit stars, ear steam, Zzz, hearts, pigeons), comic captions + countdown badge.
Usage: python3 render.py [--preview T1,T2,...]"""
import json, math, os, random, subprocess, sys
from multiprocessing import Pool
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "lib"))
import chars  # configures lib/characters
import characters as C
import fx

W, H = 1080, 1920
FPS = 30
WORDS = json.load(open(os.path.join(HERE, "words.json")))
DUR = WORDS[-1][2] + 0.45
F_CAP = os.path.join(HERE, "fonts", "ComicNeue-Bold.ttf")
F_BADGE = os.path.join(HERE, "fonts", "Chewy-Regular.ttf")
RED = (232, 30, 30)
ease = fx.ease_out


def font(p, s, _c={}):
    if (p, s) not in _c:
        _c[(p, s)] = ImageFont.truetype(p, s)
    return _c[(p, s)]


def wt(word, n=1):
    k = 0
    for w, s, e in WORDS:
        if w.lower().strip(".,?!") == word:
            k += 1
            if k == n:
                return s
    raise KeyError(word)


# ---------------- assets ----------------
_BG = {}


def bg(name, mode=""):
    k = (name, mode)
    if k not in _BG:
        im = Image.open(os.path.join(HERE, "leo", name + ".jpg")).convert("RGB")
        if im.width > im.height:  # landscape (I1): centre crop to 9:16
            cw = int(im.height * 9 / 16)
            x0 = int(im.width * 0.47 - cw / 2)
            im = im.crop((x0, 0, x0 + cw, im.height))
        im = im.resize((W, H), Image.LANCZOS).filter(ImageFilter.UnsharpMask(2, 50, 2))
        if mode == "blur":
            im = im.filter(ImageFilter.GaussianBlur(10))
        if mode == "dark":
            im = ImageEnhance.Brightness(im).enhance(0.55)
        _BG[k] = im.convert("RGBA")
    return _BG[k].copy()


def _paste(img, s, px, py):
    x0, y0 = max(0, px), max(0, py)
    x1, y1 = min(W, px + s.width), min(H, py + s.height)
    if x1 > x0 and y1 > y0:
        img.alpha_composite(s.crop((x0 - px, y0 - py, x1 - px, y1 - py)), (x0, y0))


def place(img, name, expr, x, feet, height, gt, enter=None, t_enter=-1.0, move=None, bob=0.0, rot=0.0, flip=False):
    if gt < t_enter:
        return img
    if move:
        t0, t1, x1, f1, h1 = move
        k = max(0.0, min(1.0, (gt - t0) / (t1 - t0)))
        x, feet, height = x + (x1 - x) * k, feet + (f1 - feet) * k, height + (h1 - height) * k
        if bob and 0 < k < 1:
            feet -= abs(math.sin((gt - t0) * 9)) * bob
    if enter:
        k = ease((gt - t_enter) / 0.3)
        if enter == "left":
            x = -W * 0.45 + (x + W * 0.45) * k
        elif enter == "right":
            x = W * 1.45 + (x - W * 1.45) * k
        elif enter == "up":
            feet += (1 - k) * height * 0.7
    s, _ = C.sprite_h(name, expr, int(height))
    if flip:
        s = s.transpose(Image.FLIP_LEFT_RIGHT)
    if rot:
        s = s.rotate(rot, resample=Image.BICUBIC, expand=True)
    _paste(img, s, int(x - s.width / 2), int(feet - s.height))
    return img


def prop(img, name, x, bottom, height, rot=0, flip=False, alpha=1.0):
    s = Image.open(os.path.join(HERE, "cut", name + ".png")).convert("RGBA")
    k = height / s.height
    s = s.resize((max(1, int(s.width * k)), int(height)), Image.LANCZOS)
    if flip:
        s = s.transpose(Image.FLIP_LEFT_RIGHT)
    if rot:
        s = s.rotate(rot, resample=Image.BICUBIC, expand=True)
    if alpha < 1:
        s.putalpha(s.getchannel("A").point(lambda v: int(v * alpha)))
    _paste(img, s, int(x - s.width / 2), int(bottom - s.height))
    return img


def ex(track, gt):
    cur = track[0][1]
    for t, e in track:
        if gt >= t:
            cur = e
    return cur


def head(name, x, feet, height):
    return C.head_pos(name, x, feet, height)


def pop_text(img, text, cx, cy, size, t_in, gt, col=(255, 255, 255), t_out=99):
    if not (t_in <= gt < t_out):
        return img
    k = 1 + 0.4 * (1 - ease((gt - t_in) / 0.18))
    f = font(F_BADGE, int(size * k))
    d = ImageDraw.Draw(img)
    bb = d.textbbox((0, 0), text, font=f, stroke_width=10)
    d.text((cx - (bb[2] - bb[0]) / 2 - bb[0], cy - (bb[3] - bb[1]) / 2 - bb[1]), text, font=f, fill=col + (255,),
           stroke_width=10, stroke_fill=(12, 12, 12, 255))
    return img


def marker(img, box, t_in, gt, seed=0):
    if gt < t_in:
        return img
    p = min(1.0, (gt - t_in) / 0.22)
    x0, y0, x1, y1 = box
    lay = Image.new("RGBA", img.size, (0, 0, 0, 0))
    cx, cy, rx, ry = (x0 + x1) / 2, (y0 + y1) / 2, (x1 - x0) / 2, (y1 - y0) / 2
    pts = [(cx + rx * (1 + 0.04 * math.sin(i * 0.4 + seed)) * math.cos(-math.pi / 2 + i / 60 * 2 * math.pi),
            cy + ry * (1 + 0.04 * math.cos(i * 0.3)) * math.sin(-math.pi / 2 + i / 60 * 2 * math.pi)) for i in range(int(64 * p * 1.08))]
    if len(pts) > 1:
        ImageDraw.Draw(lay).line(pts, fill=RED + (255,), width=11, joint="curve")
    return Image.alpha_composite(img, lay)


def hearts(img, gt, x, y, t_in, n=8):
    if gt < t_in:
        return img
    lay = Image.new("RGBA", img.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(lay)
    rnd = random.Random(7)
    for i in range(n):
        t = gt - t_in - i * 0.12
        if t < 0:
            continue
        hx = x + rnd.uniform(-260, 260) + 30 * math.sin(t * 4 + i)
        hy = y - t * 260 - rnd.uniform(0, 120)
        s = 36 + 10 * math.sin(t * 6)
        a = int(255 * max(0.0, 1 - t / 2.4))
        d.ellipse([hx - s, hy - s * 0.6, hx, hy + s * 0.3], fill=(235, 40, 70, a))
        d.ellipse([hx, hy - s * 0.6, hx + s, hy + s * 0.3], fill=(235, 40, 70, a))
        d.polygon([(hx - s * 0.97, hy - 0.05 * s), (hx + s * 0.97, hy - 0.05 * s), (hx, hy + s * 1.1)], fill=(235, 40, 70, a))
    return Image.alpha_composite(img, lay)


def subscribe_man(img, gt, x, feet, height, t_in=-1, flip=False):
    return place(img, "S1", "neutral", x, feet, height, gt, enter="up", t_enter=t_in, flip=flip)


# ---------------- shot list ----------------
SHOTS = []


def shot(t, punch=()):
    def deco(fn):
        SHOTS.append((t, fn, punch))
        return fn
    return deco


T10, T9, T8, T7, T6, T5, T4, T3, T2, T1 = (wt("ten", 2), wt("nine"), wt("eight"), wt("seven"), wt("six"),
                                            wt("five"), wt("four"), wt("three", 3), wt("two", 2), wt("one"))
WEIRDER, WEIRDEST = wt("but", 1), wt("but", 2)
BADGES = [(T10, "10."), (T9, "9."), (T8, "8."), (T7, "7."), (T6, "6."), (WEIRDER, None), (T5, "5."), (T4, "4."),
          (T3, "3."), (T2, "2."), (WEIRDEST, None), (T1, "1.")]
COIL = (547, 322)


@shot(0.0)
def s_hook(gt, f):  # Tesla walks into his lab, coil zapping
    img = bg("B1")
    for k, t0 in enumerate((0.25, 0.9)):
        img = fx.lightning(img, gt, COIL[0], COIL[1], 860 - k * 520, 980 + k * 200, t0, 0.3, seed=k)
    return place(img, "T2", ex([(0, "neutral"), (0.9, "shock")], gt), 900, 1980, 1450, gt, move=(0, 1.2, 600, 1980, 1550), bob=10)


@shot(wt("about"), punch=(wt("nikola"),))
def s_hook2(gt, f):  # points at camera, hair-raising zap
    img = bg("B1", "blur")
    e = ex([(0, "smug"), (wt("tesla"), "wink")], gt)
    img = place(img, "T10", e, 540, 2600, 2300, gt)
    hx, hy, hw, hh = head("T10", 540, 2600, 2300)
    img = fx.lightning(img, gt, 0, 300, hx - hw * 0.3, hy - hh * 0.3, wt("nikola"), 0.3, seed=4)
    return fx.sparks(img, gt, hx, hy - hh * 0.4, wt("nikola"))


# 10. born at midnight in a lightning storm
@shot(T10 - 0.1)
def s10a(gt, f):
    img = bg("B2")
    img = fx.lightning(img, gt, 820, 0, 700, 900, wt("midnight") - 0.1, 0.35, seed=7)
    img = fx.lightning(img, gt, 200, 0, 330, 800, T10 + 0.2, 0.3, seed=5)
    img = fx.lightning(img, gt, 950, 0, 820, 700, wt("born"), 0.3, seed=6)
    img = pop_text(img, "BORN", 540, 1350, 130, wt("born"), gt, t_out=wt("midnight"))
    return pop_text(img, "12:00", 540, 520, 150, wt("midnight"), gt)


@shot(wt("during"))
def s10b(gt, f):
    img = bg("B2", "dark")
    e = ex([(0, "content"), (wt("lightning"), "shock")], gt)
    img = place(img, "S5", e, 540, 1990, 1600, gt, enter="up", t_enter=wt("during"))
    return fx.lightning(img, gt, 300, 0, 520, 760, wt("lightning"), 0.4, seed=9)


# 9. obsessed with the number three, walks around a building 3 times
@shot(T9 - 0.1)
def s9a(gt, f):
    img = bg("B3")
    img = subscribe_man(img, gt, 900, 1500, 600)
    e = ex([(0, "neutral"), (wt("obsessed"), "focused"), (wt("three", 1), "happy")], gt)
    img = place(img, "T1", e, 450, 1990, 1550, gt, enter="left", t_enter=T9 - 0.1)
    return pop_text(img, "3", 820, 700, 300, wt("three", 1), gt, col=(255, 214, 40))


@shot(wt("he", 3))
def s9b(gt, f):
    img = bg("B3")
    t0 = wt("walk")
    k = (gt - t0) / 0.8
    if k >= 0:
        lap = int(k)
        if lap < 3:
            fwd = lap % 2 == 0
            q = k - lap
            x = 120 + q * 840 if fwd else 960 - q * 840
            img = place(img, "T5", "focused" if lap < 2 else "dizzy", x, 1960, 1300, gt, bob=8, flip=not fwd)
        img = pop_text(img, str(min(3, lap + 1)), 540, 520, 220, t0 + min(2, lap) * 0.8, gt, col=(255, 214, 40))
    return img


# 8. 18 napkins + polished every fork
@shot(T8 - 0.1)
def s8a(gt, f):
    img = bg("B4")
    img = place(img, "S4", ex([(0, "neutral"), (wt("eighteen"), "worried")], gt), 600, 1990, 1600, gt, enter="right", t_enter=T8 - 0.1)
    return pop_text(img, "18", 300, 700, 260, wt("eighteen"), gt, col=(255, 214, 40))


@shot(wt("napkins"))
def s8b(gt, f):
    img = bg("B4", "blur")
    return prop(img, "P3", 540, 1850, 1500 + 140 * (gt - wt("napkins")))


@shot(wt("and", 1))
def s8c(gt, f):  # POV polishing
    img = bg("I1")
    return fx.sparks(img, gt, 560, 1050, wt("polished") + 0.15, n=16)


@shot(wt("plate"))
def s8d(gt, f):
    img = bg("B4")
    img = subscribe_man(img, gt, 170, 1600, 700)
    e = ex([(0, "focused"), (wt("himself"), "smug")], gt)
    return place(img, "T6", e, 560, 1990, 1500, gt)


# 7. slept two hours a night
@shot(T7 - 0.1)
def s7(gt, f):
    img = bg("B5", "blur")
    two = wt("two", 1)
    e = ex([(0, "sleep"), (two, "shock")], gt)
    img = place(img, "T7", e, 540, 2500, 2300, gt)
    hx, hy, hw, hh = head("T7", 540, 2500, 2300)
    img = fx.zzz(img, gt, hx + hw * 0.4, hy - hh * 0.3, T7, two)
    return pop_text(img, "2 HRS", 540, 1450, 170, two + 0.15, gt, col=(255, 214, 40))


# 6. hated pearls
@shot(T6 - 0.1)
def s6a(gt, f):
    img = bg("B6")
    img = place(img, "S3", ex([(0, "content")], gt), 540, 1990, 1650, gt, enter="right", t_enter=T6 - 0.1)
    hx, hy, hw, hh = head("S3", 540, 1990, 1650)
    return marker(img, (hx - 150, hy + hh * 0.45, hx + 150, hy + hh * 0.45 + 420), wt("pearls"), gt, 1)


@shot(wt("he", 8))
def s6b(gt, f):
    img = bg("B6")
    img = subscribe_man(img, gt, 880, 1650, 750, t_in=wt("he", 8) + 0.2)
    e = ex([(0, "disgust"), (wt("talk"), "angry")], gt)
    img = place(img, "T14", e, 420, 1990, 1600, gt)
    hx, hy, hw, hh = head("T14", 420, 1990, 1600)
    return fx.ear_steam(img, gt, hx, hy, hw, wt("talk"), 1.6)


# but it gets even weirder
@shot(WEIRDER)
def s_weirder(gt, f):
    img = bg("B1", "blur")
    e = ex([(0, "suspicious"), (wt("weirder"), "shock")], gt)
    img = place(img, "T8", e, 540, 2700, 2500, gt)
    hx, hy, hw, hh = head("T8", 540, 2700, 2500)
    return fx.orbit_stars(img, gt, hx, hy - hh * 0.42, hw * 0.65, wt("weirder"))


# 5. Edison's $50,000 joke
@shot(T5 - 0.1)
def s5a(gt, f):
    img = bg("B7")
    e = ex([(0, "smug"), (wt("fifty"), "greedy")], gt)
    img = place(img, "S2a", e, 540, 1990, 1600, gt, enter="up", t_enter=T5 - 0.1)
    img = fx.money_rain(img, gt, wt("fifty"), 2.2)
    return pop_text(img, "$50,000", 540, 480, 170, wt("fifty"), gt, col=(120, 230, 110))


@shot(wt("when"))
def s5b(gt, f):
    img = bg("B7")
    e = ex([(0, "focused"), (wt("did"), "happy")], gt)
    img = place(img, "T11", e, 540, 1990, 1600, gt)
    return fx.sparks(img, gt, 540, 1250, wt("did"))


@shot(wt("edison", 2))
def s5c(gt, f):
    img = bg("B7")
    laugh = wt("joke")
    img = place(img, "S2b", "happy" if int((gt - laugh) / 0.16) % 2 == 0 or gt < laugh else "yell", 330, 1990, 1500, gt)
    e = ex([(0, "suspicious"), (laugh, "rage")], gt)
    img = place(img, "T9", e, 800, 1990, 1500, gt)
    hx, hy, hw, hh = head("T9", 800, 1990, 1500)
    return fx.ear_steam(img, gt, hx, hy, hw, laugh, 1.8, col=(240, 240, 240))


# 4. earthquake machine
@shot(T4 - 0.1)
def s4a(gt, f):
    img = bg("B8")
    e = ex([(0, "smug"), (wt("tiny"), "focused"), (wt("shook"), "shock")], gt)
    img = place(img, "T11", e, 540, 1990, 1550, gt)
    img = fx.sparks(img, gt, 540, 1270, wt("shook"), 1.2)
    return fx.screen_shake(img, gt, wt("shook"), wt("like") + 0.1, amp=30)


@shot(wt("like"))
def s4b(gt, f):
    img = fx.screen_shake(bg("B8"), gt, wt("like"), wt("like") + 0.7, amp=24)
    t0 = wt("like")
    x, feet, h, rot = fx.fall_motion(gt, t0 + 0.15, 0.8, 540, 1900, 1250, "tip", dirn=-1)
    return place(img, "T15", "scared", x, feet, h, gt, rot=rot * 0.4)


# 3. radio signals from Mars
@shot(T3)
def s3a(gt, f):
    img = bg("B9")
    e = ex([(0, "neutral"), (wt("radio"), "focused"), (wt("mars"), "shock")], gt)
    img = place(img, "T12", e, 420, 1990, 1500, gt)
    img = prop(img, "P5", 860, 1990, 520)
    for k in range(3):
        img = fx.lightning(img, gt, 860, 1480, 860 + 60 * k, 600 - 40 * k, wt("signals") + 0.3 * k, 0.18, seed=20 + k, col=(255, 120, 90), width=6, flash=False)
    return marker(img, (860, 520, 1060, 720), wt("mars"), gt, 3)


# 2. tore up a contract, died broke in room 3327
@shot(T2)
def s2a(gt, f):
    img = bg("B10")
    img = place(img, "S6", ex([(0, "smug"), (wt("tore"), "shock")], gt), 270, 1990, 1450, gt)
    e = ex([(0, "neutral"), (wt("tore"), "angry")], gt)
    img = place(img, "T13", e, 790, 1990, 1500, gt)
    return pop_text(img, "$$$", 540, 500, 200, wt("millions"), gt, col=(120, 230, 110))


@shot(wt("and", 3))
def s2b(gt, f):
    img = bg("B11")
    return place(img, "T16", ex([(0, "sad")], gt), 600, 1990, 1500, gt)


@shot(wt("thirty-three"))
def s2c(gt, f):
    img = bg("B13")
    d = ImageDraw.Draw(img)
    d.text((W * 0.744, H * 0.356), "3327", font=font(F_BADGE, 46), fill=(40, 30, 15, 255), anchor="mm")
    return marker(img, (690, 570, 920, 800), wt("twenty-seven"), gt, 2)


# but the weirdest part of all?
@shot(WEIRDEST)
def s_weirdest(gt, f):
    img = bg("B12", "blur")
    e = ex([(0, "suspicious"), (wt("all"), "skeptical")], gt)
    return place(img, "T16", e, 540, 2600, 2300, gt)


# 1. in love with a pigeon
@shot(T1 - 0.1)
def s1a(gt, f):
    img = bg("B12")
    pig = wt("pigeon")
    img = fx.flock(img, gt, pig - 0.2, 2.5, n=4, seed=8)
    e = ex([(0, "content"), (wt("love", 1), "love")], gt)
    img = place(img, "T17", e, 540, 1990, 1600, gt, enter="up", t_enter=T1 - 0.1)
    return hearts(img, gt, 540, 900, wt("love", 1))


@shot(wt("and", 4))
def s1b(gt, f):
    img = bg("B12", "blur")
    e = ex([(0, "love"), (wt("loves"), "happy")], gt)
    img = place(img, "T17", e, 540, 2700, 2500, gt)
    img = prop(img, "P1", 540 + 200 * (gt - wt("and", 4)), 700 - 60 * (gt - wt("and", 4)), 360, rot=-8)
    return hearts(img, gt, 540, 1200, wt("woman") - 0.2, n=10)


SHOTS.sort(key=lambda s: s[0])
STARTS = [s[0] for s in SHOTS] + [DUR]


def camera(img, gt, i):
    s0 = STARTS[i]
    punches = [p for p in SHOTS[i][2] if p <= gt]
    zp = 1.25 if punches else 1.0
    t_ref = max(punches) if punches else s0
    z = zp * (1 + 0.03 * (gt - t_ref) + 0.04 * (1 - ease((gt - t_ref) / 0.18)))
    cw, ch = W / z, H / z
    x0, y0 = (W - cw) / 2, (H - ch) * 0.42
    return img.resize((W, H), Image.BILINEAR, box=(x0, y0, x0 + cw, y0 + ch))


def caption(img, gt):
    idx = None
    for i, (w, s, e) in enumerate(WORDS):
        nxt = WORDS[i + 1][1] if i + 1 < len(WORDS) else e + 0.5
        if s - 0.02 <= gt < min(nxt, e + 0.5):
            idx = i
    if idx is None:
        return img
    w = WORDS[idx][0]
    if idx > 0 and len(WORDS[idx - 1][0].strip(".,?!")) <= 3 and not WORDS[idx - 1][0].endswith((".", ",", "?")) and WORDS[idx][1] - WORDS[idx - 1][1] < 0.35:
        w = WORDS[idx - 1][0] + " " + w
    txt = w.strip(".,!?")
    if txt.lower() == "number":
        return img
    f = font(F_CAP, 84)
    d = ImageDraw.Draw(img)
    bb = d.textbbox((0, 0), txt, font=f, stroke_width=8)
    tw, th = bb[2] - bb[0], bb[3] - bb[1]
    if tw > 980:
        f = font(F_CAP, int(84 * 980 / tw)); bb = d.textbbox((0, 0), txt, font=f, stroke_width=8); tw, th = bb[2] - bb[0], bb[3] - bb[1]
    d.text(((W - tw) / 2 - bb[0], H * 0.56 - th / 2 - bb[1]), txt, font=f, fill=(255, 255, 255, 255), stroke_width=8, stroke_fill=(10, 10, 10, 255))
    return img


def badge(img, gt):
    cur, t0 = None, 0
    for t, b in BADGES:
        if gt >= t - 0.1:
            cur, t0 = b, t - 0.1
    if not cur:
        return img
    k = 1 + 0.35 * (1 - ease((gt - t0) / 0.2))
    ImageDraw.Draw(img).text((48, 90), cur, font=font(F_BADGE, int(100 * k)), fill=(255, 255, 255, 255), stroke_width=8, stroke_fill=(10, 10, 10, 255))
    return img


def grade(img):
    img = ImageEnhance.Color(img).enhance(0.92)
    img = ImageEnhance.Brightness(img).enhance(1.14)
    return ImageEnhance.Contrast(img).enhance(1.04)


def frame(fi):
    gt = fi / FPS
    i = max(j for j, s in enumerate(SHOTS) if s[0] <= gt)
    img = SHOTS[i][1](gt, fi)
    img = camera(img, gt, i)
    img = fx.zoom_blur(img, gt, STARTS[i], 0.12, 0.08) if i in (6, 13, 16, 22) else img
    img = grade(img.convert("RGB")).convert("RGBA")
    return caption(badge(img, gt), gt).convert("RGB")


def render_bytes(fi):
    return frame(fi).tobytes()


if __name__ == "__main__":
    if len(sys.argv) > 2 and sys.argv[1] == "--preview":
        os.makedirs(os.path.join(HERE, "previews"), exist_ok=True)
        for ts in sys.argv[2].split(","):
            frame(int(float(ts) * FPS)).save(os.path.join(HERE, "previews", f"p_{float(ts):05.1f}.jpg"), quality=85)
        sys.exit()
    n = int(DUR * FPS)
    out = os.path.join(HERE, "video_only.mp4")
    ff = subprocess.Popen(["ffmpeg", "-loglevel", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}",
                           "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-preset", "medium", "-crf", "19", "-pix_fmt", "yuv420p", out],
                          stdin=subprocess.PIPE)
    with Pool(4) as pool:
        for i, b in enumerate(pool.imap(render_bytes, range(n), chunksize=8)):
            ff.stdin.write(b)
            if i % 300 == 0:
                print("frame", i, "/", n, flush=True)
    ff.stdin.close(); ff.wait()
    print("done", out)
