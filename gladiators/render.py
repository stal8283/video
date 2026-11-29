"""10 Weird Things You Didn't Know About Roman Gladiators: Vikings-reference style.

Photo backgrounds + full-body cutouts with cartoon heads; ~1.7 s shots; continuous push-in;
1-2 word comic captions mid-screen; countdown badge top-left; mouth flaps and face changes only on words;
pose swaps; drawn props (flies, honey, stink lines, brain, Like & Subscribe sign).
Usage: python3 render.py [--preview T1,T2,...]"""
import json, math, os, random, subprocess, sys
from multiprocessing import Pool
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageFont
import characters as CH

HERE = os.path.dirname(os.path.abspath(__file__))
W, H = 1080, 1920
FPS = 30
WORDS = json.load(open(os.path.join(HERE, "words.json")))
DUR = WORDS[-1][2] + 0.35
F_CAP = os.path.join(HERE, "fonts", "ComicNeue-Bold.ttf")
F_BADGE = os.path.join(HERE, "fonts", "Chewy-Regular.ttf")
RED = (232, 30, 30)


def ease_out(x):
    x = max(0.0, min(1.0, x))
    return 1 - (1 - x) ** 3


def font(p, s, _c={}):
    if (p, s) not in _c:
        _c[(p, s)] = ImageFont.truetype(p, s)
    return _c[(p, s)]


def wt(word, n=1):
    """Start time of the n-th occurrence of `word` (case/punct-insensitive)."""
    k = 0
    for w, s, e in WORDS:
        if w.lower().strip(".,?!") == word:
            k += 1
            if k == n:
                return s
    raise KeyError(word)


# ---------------- backgrounds ----------------
_BG = {}


def bg(name):
    if name not in _BG:
        im = Image.open(os.path.join(HERE, "leo", name + ".jpg")).convert("RGB").resize((W, H), Image.LANCZOS)
        _BG[name] = im.filter(ImageFilter.UnsharpMask(2, 50, 2)).convert("RGBA")
    return _BG[name].copy()


# ---------------- placing characters ----------------
def _paste_clip(img, s, px, py):
    x0, y0 = max(0, px), max(0, py)
    x1, y1 = min(img.width, px + s.width), min(img.height, py + s.height)
    if x1 > x0 and y1 > y0:
        img.alpha_composite(s.crop((x0 - px, y0 - py, x1 - px, y1 - py)), (x0, y0))


def place(img, name, expr, x, feet, height, gt, enter=None, t_enter=-1.0, move=None, bob=0.0, rot=0.0, flip=False, bounce=0.0):
    """Feet at (x, feet), body height `height`. enter: left/right/up slide-in at t_enter.
    move = (t0, t1, x1, feet1, height1) walk; bob = step bob px; rot = rotation degrees."""
    if gt < t_enter:
        return img
    if move:
        t0, t1, x1, f1, h1 = move
        k = max(0.0, min(1.0, (gt - t0) / (t1 - t0)))
        x, feet, height = x + (x1 - x) * k, feet + (f1 - feet) * k, height + (h1 - height) * k
        if bob and 0 < k < 1:
            feet -= abs(math.sin((gt - t0) * 9)) * bob
    if bounce:
        feet -= abs(math.sin(gt * 7.5)) * bounce
    if enter:
        k = ease_out((gt - t_enter) / 0.3)
        if enter == "left":
            x = -W * 0.45 + (x + W * 0.45) * k
        elif enter == "right":
            x = W * 1.45 + (x - W * 1.45) * k
        elif enter == "up":
            feet = feet + (1 - k) * height * 0.7
    s, _ = CH.sprite_h(name, expr, int(height))
    if flip:
        s = s.transpose(Image.FLIP_LEFT_RIGHT)
    if rot:
        s = s.rotate(rot, resample=Image.BICUBIC, expand=True)
    _paste_clip(img, s, int(x - s.width / 2), int(feet - s.height))
    return img


def prop(img, name, x, bottom, height, gt=0.0, enter=None, t_enter=-1.0, move=None, flip=False, alpha=1.0, reveal=None):
    """Animal / object cutout. reveal = fraction (0..1) of the image visible from the bottom up."""
    if gt < t_enter:
        return img
    s = Image.open(os.path.join(HERE, "cut", name + ".png")).convert("RGBA")
    if move:
        t0, t1, x1 = move
        x = x + (x1 - x) * max(0.0, min(1.0, (gt - t0) / (t1 - t0)))
    if enter:
        k = ease_out((gt - t_enter) / 0.3)
        x = (-W * 0.5 + (x + W * 0.5) * k) if enter == "left" else (W * 1.5 + (x - W * 1.5) * k)
    k = height / s.height
    s = s.resize((max(1, int(s.width * k)), max(1, int(height))), Image.LANCZOS)
    if flip:
        s = s.transpose(Image.FLIP_LEFT_RIGHT)
    if reveal is not None:
        cut = int(s.height * (1 - max(0.0, min(1.0, reveal))))
        a = s.getchannel("A")
        ImageDraw.Draw(a).rectangle([0, 0, s.width, cut], fill=0)
        s.putalpha(a)
    if alpha < 1:
        s.putalpha(s.getchannel("A").point(lambda v: int(v * alpha)))
    _paste_clip(img, s, int(x - s.width / 2), int(bottom - s.height))
    return img


def expr_at(track, gt):
    cur = track[0][1]
    for t, e in track:
        if gt >= t:
            cur = e
    return cur


def flap(base, gt, spans, rate=0.18, open_expr="talk"):
    """Mouth flap: alternate base/open_expr every `rate` s while gt is inside any (t0, t1) span."""
    for t0, t1 in spans:
        if t0 <= gt < t1:
            return open_expr if int((gt - t0) / rate) % 2 == 0 else base
    return base


# ---------------- drawn props & fx ----------------
def marker(img, kind, box, t_in, gt, seed=0):
    if gt < t_in:
        return img
    p = min(1.0, (gt - t_in) / 0.22)
    x0, y0, x1, y1 = box
    lay = Image.new("RGBA", img.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(lay)
    if kind == "circle":
        cx, cy, rx, ry = (x0 + x1) / 2, (y0 + y1) / 2, (x1 - x0) / 2, (y1 - y0) / 2
        n = int(64 * p * 1.08)
        pts = [(cx + rx * (1 + 0.04 * math.sin(i * 0.4 + seed)) * math.cos(-math.pi / 2 + i / 60 * 2 * math.pi),
                cy + ry * (1 + 0.04 * math.cos(i * 0.3)) * math.sin(-math.pi / 2 + i / 60 * 2 * math.pi)) for i in range(n)]
        if len(pts) > 1:
            d.line(pts, fill=RED + (255,), width=11, joint="curve")
    elif kind == "x":
        q1 = min(1, p * 2)
        d.line([(x0, y0), (x0 + (x1 - x0) * q1, y0 + (y1 - y0) * q1)], fill=RED + (255,), width=16)
        if p > 0.5:
            q = (p - 0.5) * 2
            d.line([(x1, y0), (x1 - (x1 - x0) * q, y0 + (y1 - y0) * q)], fill=RED + (255,), width=16)
    return Image.alpha_composite(img, lay)


def flies(img, gt, cx, cy, n=14, spread=260, t_in=0.0, seed=1):
    """Cartoon flies buzzing in loops around (cx, cy)."""
    if gt < t_in:
        return img
    k = ease_out((gt - t_in) / 0.6)
    lay = Image.new("RGBA", img.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(lay)
    rnd = random.Random(seed)
    for i in range(int(n * k) + 1):
        ph, sp, rx, ry = rnd.uniform(0, 6.3), rnd.uniform(3, 7), rnd.uniform(0.3, 1) * spread, rnd.uniform(0.2, 0.8) * spread
        a = gt * sp + ph
        x, y = cx + math.cos(a) * rx + math.sin(a * 2.3) * 30, cy + math.sin(a * 1.3) * ry
        wing = 1 + 0.6 * math.sin(gt * 90 + i)
        d.ellipse([x - 14 * wing, y - 18, x, y - 4], fill=(235, 240, 255, 170), outline=(20, 20, 20, 220), width=2)
        d.ellipse([x, y - 18, x + 14 * wing, y - 4], fill=(235, 240, 255, 170), outline=(20, 20, 20, 220), width=2)
        d.ellipse([x - 9, y - 7, x + 9, y + 7], fill=(18, 18, 18, 255))
        d.ellipse([x + 4, y - 5, x + 11, y + 2], fill=(150, 20, 20, 255))
    return Image.alpha_composite(img, lay)


def stink(img, gt, x, y, t_in, n=3):
    """Green wavy stink lines rising (REF2 'stink' gag)."""
    if gt < t_in:
        return img
    lay = Image.new("RGBA", img.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(lay)
    for i in range(n):
        x0 = x + (i - (n - 1) / 2) * 60
        ph = gt * 4 + i * 2
        pts = [(x0 + 18 * math.sin(ph + t * 7), y - t * 220) for t in [j / 16 for j in range(17)]]
        a = int(220 * min(1.0, (gt - t_in) / 0.3))
        d.line(pts, fill=(110, 200, 60, a), width=12, joint="curve")
        d.line(pts, fill=(190, 240, 120, a), width=4, joint="curve")
    return Image.alpha_composite(img, lay)


def honey(sprite_img, k):
    """Glossy honey glaze + drips over a character sprite (by its alpha), k = 0..1 coverage."""
    a = sprite_img.getchannel("A")
    ys = int(sprite_img.height * (0.24 + 0.55 * k))
    m = Image.new("L", sprite_img.size, 0)
    md = ImageDraw.Draw(m)
    md.rectangle([0, int(sprite_img.height * 0.22), sprite_img.width, ys], fill=170)
    rnd = random.Random(3)
    for i in range(9):
        x = rnd.uniform(0.1, 0.9) * sprite_img.width
        md.rounded_rectangle([x - 10, ys - 20, x + 10, ys + rnd.uniform(30, 120) * k], 10, fill=200)
    from PIL import ImageChops
    m = ImageChops.multiply(m, a)
    glaze = Image.new("RGBA", sprite_img.size, (236, 164, 30, 0))
    glaze.putalpha(m)
    out = sprite_img.copy()
    out.alpha_composite(glaze)
    shine = Image.new("RGBA", sprite_img.size, (255, 240, 200, 0))
    sm = Image.new("L", sprite_img.size, 0)
    sd = ImageDraw.Draw(sm)
    for i in range(6):
        x = rnd.uniform(0.2, 0.8) * sprite_img.width
        y = rnd.uniform(0.2, 0.2 + 0.55 * k) * sprite_img.height
        sd.ellipse([x, y, x + 14, y + 34], fill=200)
    shine.putalpha(ImageChops.multiply(sm, a))
    out.alpha_composite(shine)
    return out


def brain(img, x, y, s=1.0, rot=0):
    lay = Image.new("RGBA", (int(180 * s), int(130 * s)), (0, 0, 0, 0))
    d = ImageDraw.Draw(lay)
    d.ellipse([4, 4, lay.width - 4, lay.height - 4], fill=(240, 160, 180, 255), outline=(30, 20, 20, 255), width=max(3, int(6 * s)))
    rnd = random.Random(2)
    for i in range(7):
        x0 = rnd.uniform(0.15, 0.6) * lay.width
        y0 = rnd.uniform(0.2, 0.7) * lay.height
        d.arc([x0, y0, x0 + 50 * s, y0 + 36 * s], rnd.uniform(0, 180), rnd.uniform(200, 360), fill=(160, 60, 90, 255), width=max(2, int(5 * s)))
    d.line([(lay.width / 2, 10), (lay.width / 2, lay.height - 10)], fill=(160, 60, 90, 255), width=max(2, int(5 * s)))
    if rot:
        lay = lay.rotate(rot, resample=Image.BICUBIC, expand=True)
    _paste_clip(img, lay, int(x - lay.width / 2), int(y - lay.height / 2))
    return img


def wood_sign(img, text, x, y, w, h, t_in=0.0, gt=0.0, rot=-4, size=None):
    """Wooden sign (Like & Subscribe gag / protest sign) held up at (x, y) centre."""
    if gt < t_in:
        return img
    lay = Image.new("RGBA", (w + 40, h + 260), (0, 0, 0, 0))
    d = ImageDraw.Draw(lay)
    d.rectangle([w / 2 + 12, h - 10, w / 2 + 34, h + 250], fill=(108, 72, 40, 255), outline=(40, 26, 14, 255), width=3)  # stick
    d.rounded_rectangle([20, 0, w + 20, h], 10, fill=(176, 130, 82, 255), outline=(70, 44, 22, 255), width=6)
    for i in range(1, 4):
        d.line([(26, h * i / 4), (w + 14, h * i / 4 + 4)], fill=(140, 98, 58, 255), width=3)
    f = font(F_BADGE, size or int(h * 0.3))
    lines = text.split("\n")
    lh = f.getbbox("Ag")[3] + 6
    y0 = h / 2 - lh * len(lines) / 2
    for i, ln in enumerate(lines):
        bb = d.textbbox((0, 0), ln, font=f)
        d.text((20 + w / 2 - (bb[2] - bb[0]) / 2, y0 + i * lh), ln, font=f, fill=(250, 245, 235, 255), stroke_width=3, stroke_fill=(50, 30, 15, 255))
    k = ease_out((gt - t_in) / 0.3)
    lay = lay.rotate(rot + 6 * math.sin(gt * 3), resample=Image.BICUBIC, expand=True)
    _paste_clip(img, lay, int(x - lay.width / 2), int(y - h / 2 + (1 - k) * 300))
    return img


def coin_burst(img, gt, x, y, t_in, n=8):
    if not (t_in <= gt < t_in + 1.0):
        return img
    t = gt - t_in
    lay = Image.new("RGBA", img.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(lay)
    rnd = random.Random(5)
    for i in range(n):
        vx, vy = rnd.uniform(-420, 420), rnd.uniform(-900, -500)
        cx, cy = x + vx * t, y + vy * t + 1400 * t * t
        r = 26 * (0.6 + 0.4 * abs(math.cos(gt * 9 + i)))
        d.ellipse([cx - r, cy - 26, cx + r, cy + 26], fill=(240, 196, 50, 255), outline=(150, 100, 10, 255), width=4)
    return Image.alpha_composite(img, lay)


def sparkle(img, gt, pts, t_in, dur=0.7):
    if not (t_in <= gt < t_in + dur):
        return img
    k = (gt - t_in) / dur
    lay = Image.new("RGBA", img.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(lay)
    for i, (x, y) in enumerate(pts):
        s = 40 * math.sin(min(1, k * 1.3) * math.pi) * (1 + 0.2 * i)
        d.polygon([(x, y - s), (x + s * 0.25, y - s * 0.25), (x + s, y), (x + s * 0.25, y + s * 0.25), (x, y + s), (x - s * 0.25, y + s * 0.25), (x - s, y), (x - s * 0.25, y - s * 0.25)], fill=(255, 255, 240, 240))
    return Image.alpha_composite(img, lay)


def hair_poof(img, gt, pts, t_in):
    if not (t_in <= gt < t_in + 0.8):
        return img
    t = gt - t_in
    lay = Image.new("RGBA", img.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(lay)
    rnd = random.Random(9)
    for (x, y) in pts:
        for i in range(14):
            vx, vy = rnd.uniform(-260, 260), rnd.uniform(-300, 60)
            cx, cy = x + vx * t, y + vy * t + 500 * t * t
            ang = rnd.uniform(0, 3.14)
            d.line([(cx, cy), (cx + 16 * math.cos(ang), cy + 16 * math.sin(ang))], fill=(30, 22, 16, int(255 * (1 - t / 0.8))), width=4)
    return Image.alpha_composite(img, lay)


def dust(img, gt, n=40, seed=4):
    """Floating dust motes in sunbeams (keeps interiors alive)."""
    lay = Image.new("RGBA", img.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(lay)
    rnd = random.Random(seed)
    for i in range(n):
        x0, y0, sp = rnd.uniform(0, W), rnd.uniform(0, H), rnd.uniform(10, 40)
        x = (x0 + gt * sp) % W
        y = (y0 - gt * sp * 0.6 + 30 * math.sin(gt + i)) % H
        r = rnd.uniform(2, 5)
        d.ellipse([x - r, y - r, x + r, y + r], fill=(255, 230, 180, int(rnd.uniform(60, 140))))
    return Image.alpha_composite(img, lay)


def heat(img, gt):
    """Desert heat shimmer: tiny vertical wobble of the bottom half."""
    strip = img.crop((0, H // 2, W, H))
    out = img.copy()
    for y in range(0, strip.height, 24):
        dx = int(3 * math.sin(gt * 6 + y * 0.05))
        out.paste(strip.crop((0, y, W, min(strip.height, y + 24))), (dx, H // 2 + y))
    return out



def hearts(img, gt, x, y, t_in, n=7):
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
        s = 34 + 10 * math.sin(t * 6)
        a = int(255 * max(0.0, 1 - t / 2.2))
        d.ellipse([hx - s, hy - s * 0.6, hx, hy + s * 0.3], fill=(235, 40, 70, a))
        d.ellipse([hx, hy - s * 0.6, hx + s, hy + s * 0.3], fill=(235, 40, 70, a))
        d.polygon([(hx - s * 0.97, hy - 0.05 * s), (hx + s * 0.97, hy - 0.05 * s), (hx, hy + s * 1.1)], fill=(235, 40, 70, a))
    return Image.alpha_composite(img, lay)


def drops(img, gt, pts, t_in, col=(120, 190, 255), fall=True, period=0.9):
    """Sweat (blue) or blood (red) drops dripping from points."""
    if gt < t_in:
        return img
    lay = Image.new("RGBA", img.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(lay)
    for i, (x, y) in enumerate(pts):
        t = ((gt - t_in) + i * 0.3) % period
        yy = y + (300 * t * t if fall else 0)
        d.ellipse([x - 11, yy - 6, x + 11, yy + 22], fill=col + (235,), outline=(20, 20, 20, 230), width=3)
        d.polygon([(x - 9, yy + 2), (x + 9, yy + 2), (x, yy - 22)], fill=col + (235,))
    return Image.alpha_composite(img, lay)


def shake(img, gt, t0, t1, amp=14):
    if not (t0 <= gt < t1):
        return img
    r = random.Random(int(gt * 60))
    return img.transform(img.size, Image.AFFINE, (1, 0, r.randint(-amp, amp), 0, 1, r.randint(-amp, amp)), resample=Image.BILINEAR)


def qmarks(img, gt, pts, t_in):
    if gt < t_in:
        return img
    f = font(F_BADGE, 160)
    d = ImageDraw.Draw(img)
    for i, (x, y) in enumerate(pts):
        k = ease_out((gt - t_in - i * 0.1) / 0.25)
        if k <= 0:
            continue
        d.text((x, y - 40 * k + 10 * math.sin(gt * 5 + i)), "?", font=font(F_BADGE, int(60 + 100 * k)), fill=(255, 255, 255, 255), stroke_width=8, stroke_fill=(10, 10, 10, 255))
    return img

# ---------------- the edit ----------------
T10, T9, T8, T7, T6, T5, T4, T3, T2, T1 = (wt("ten", 2), wt("nine"), wt("eight"), wt("seven"), wt("six"),
                                            wt("five"), wt("four"), wt("three"), wt("two"), wt("one", 2))
WEIRDER, WEIRDEST = wt("but", 1), wt("but", 2)
BADGES = [(T10, "10."), (T9, "9."), (T8, "8."), (T7, "7."), (T6, "6."), (WEIRDER, None), (T5, "5."), (T4, "4."),
          (T3, "3."), (T2, "2."), (WEIRDEST, None), (T1, "1.")]
SHOTS = []


def shot(t):
    def deco(fn):
        SHOTS.append((t, fn))
        return fn
    return deco


@shot(0.0)
def s_hook(gt, f):  # fight in the arena
    img = bg("R2")
    e = flap("angry", gt, [(wt("things"), 1.8)], rate=0.16, open_expr="yell")
    img = place(img, "G2b", e, 330, 1960, 1500, gt, enter="left", t_enter=wt("things"))
    img = place(img, "G2a", e, 780, 1990, 1500, gt, enter="right", t_enter=wt("things") + 0.12, flip=True)
    return shake(img, gt, wt("things") + 0.35, wt("things") + 0.6)


@shot(T10 - 0.1)
def s10a(gt, f):
    img = bg("R3")
    e = expr_at([(0, "neutral"), (wt("vegetarians"), "smug")], gt)
    img = place(img, "G1a", e, 540, 1980, 1550, gt, enter="up", t_enter=T10 - 0.1)
    return wood_sign(img, "Like &\nSubscribe", 900, 1250, 260, 170, t_in=T10 + 0.4, gt=gt, rot=6)


@shot(wt("they", 1))
def s10b(gt, f):
    img = bg("R4")
    e = flap("content", gt, [(wt("ate"), wt("beans") + 0.3)], rate=0.22, open_expr="talk")
    img = place(img, "G1b", e, 540, 1980, 1550, gt)
    return prop(img, "P1", 820, 1900, 300, gt, enter="right", t_enter=wt("barley"))


@shot(wt("people"))
def s10c(gt, f):
    img = bg("R10")
    e = flap("happy", gt, [(wt("called"), wt("men") + 0.4)], rate=0.18, open_expr="yell")
    img = place(img, "G10a", (e,) * 5, 540, 2000, 1250, gt, bounce=14)
    return wood_sign(img, "BARLEY\nMEN!", 540, 520, 460, 230, t_in=wt("barley", 2), gt=gt, rot=-3, size=80)


@shot(T9 - 0.1)
def s9a(gt, f):
    img = dust(bg("R3"), gt)
    e = expr_at([(0, "neutral"), (wt("ash"), "disgust")], gt)
    return place(img, "G1c", e, 540, 1980, 1550, gt, enter="left", t_enter=T9 - 0.1)


@shot(wt("to", 1))
def s9b(gt, f):
    img = dust(bg("R3"), gt)
    e = expr_at([(0, "neutral"), (wt("stronger"), "happy")], gt)
    img = place(img, "G1a", e, 540, 2600, 2400, gt)
    return sparkle(img, gt, [(250, 1400), (830, 1380), (540, 1150)], wt("stronger"))


@shot(T8 - 0.1)
def s8(gt, f):
    img = bg("R2")
    br = wt("break")
    ef = expr_at([(0, "angry"), (br, "shock")], gt)
    img = place(img, "G2b", ef, 250 - (60 * ease_out((gt - br) / 0.3) if gt >= br else 0), 1990, 1350, gt)
    img = place(img, "G2a", ef, 860 + (60 * ease_out((gt - br) / 0.3) if gt >= br else 0), 2000, 1350, gt, flip=True)
    er = expr_at([(0, "suspicious"), (wt("sticks"), "angry")], gt)
    return place(img, "G3a", er, 540, 1960, 1350, gt, enter="up", t_enter=wt("referees"))


@shot(T7 - 0.1)
def s7a(gt, f):
    img = bg("R2")
    e = flap("happy", gt, [(wt("celebrities"), wt("celebrities") + 1.2)], rate=0.16, open_expr="yell")
    img = place(img, "G9a", (e,) * 3, 540, 2000, 1500, gt, bounce=16)
    return img


@shot(wt("in", 1))
def s7b(gt, f):
    img = bg("R5")
    e = expr_at([(0, "neutral"), (wt("heartthrob"), "smugsmile")], gt)
    img = place(img, "G1a", e, 600, 1990, 1450, gt, enter="right", t_enter=wt("in", 1))
    img = hearts(img, gt, 600, 900, wt("heartthrob"))
    return marker(img, "circle", (20, 700, 500, 1000), wt("graffiti"), gt, 1)


@shot(T6 - 0.1)
def s6a(gt, f):
    img = bg("R2")
    e = expr_at([(0, "dead"), (wt("death") + 0.1, "happy")], gt)
    rot = 90 if gt < wt("death") + 0.1 else 0
    if rot:
        return place(img, "G2b", e, 560, 1960, 1350, gt, rot=90)
    return place(img, "G2b", e, 560, 1990, 1350, gt, enter="up", t_enter=wt("death") + 0.1)


@shot(wt("because"))
def s6b(gt, f):
    img = heat(bg("R1"), gt)
    e = expr_at([(0, "neutral"), (wt("expensive"), "shock")], gt)
    img = place(img, "G6b", e, 520, 1990, 1450, gt, enter="left", t_enter=wt("because"))
    return coin_burst(img, gt, 760, 900, wt("expensive"), n=12)


@shot(WEIRDER)
def s_weirder(gt, f):
    img = bg("R2")
    e = expr_at([(0, "suspicious"), (wt("weirder"), "shock")], gt)
    return place(img, "G10a", (e,) * 5, 540, 3000, 2600, gt)


@shot(T5 - 0.1)
def s5a(gt, f):
    img = bg("R3")
    e = expr_at([(0, "neutral"), (wt("female"), "smug")], gt)
    return place(img, "G4a", e, 540, 1980, 1550, gt, enter="left", t_enter=T5 - 0.1)


@shot(wt("until"))
def s5b(gt, f):
    img = bg("R6")
    ban = wt("banned")
    img = place(img, "G4a", expr_at([(0, "neutral"), (ban, "shock")], gt), 300, 2000, 1300, gt)
    img = place(img, "G6a", flap("angry", gt, [(wt("emperor", 1), ban + 0.4)], open_expr="yell"), 760, 2000, 1350, gt, enter="right", t_enter=wt("until") + 0.1, flip=True)
    return marker(img, "x", (120, 820, 480, 1500), ban, gt)


@shot(T4 - 0.1)
def s4a(gt, f):
    img = bg("R2")
    e = flap("smug", gt, [(wt("fought"), wt("himself") + 0.3)], rate=0.18, open_expr="yell")
    img = place(img, "G5a", e, 540, 1990, 1600, gt, enter="up", t_enter=T4 - 0.1)
    return shake(img, gt, wt("fought"), wt("fought") + 0.3)


@shot(wt("and", 2))
def s4b(gt, f):
    img = bg("R6")
    e = expr_at([(0, "smug"), (wt("fortune"), "smugsmile")], gt)
    img = place(img, "G5b", e, 540, 1990, 1600, gt)
    return coin_burst(img, gt, 300, 900, wt("fortune"), n=14)


@shot(T3 - 0.1)
def s3a(gt, f):
    img = bg("R2")
    img = place(img, "G6a", expr_at([(0, "angry")], gt), 330, 1990, 1350, gt, enter="left", t_enter=T3 - 0.1)
    img = place(img, "G6b", expr_at([(0, "happy")], gt), 820, 1990, 1350, gt, enter="right", t_enter=wt("thumbs"))
    return img


@shot(wt("historians"))
def s3b(gt, f):
    img = bg("R2")
    e = "confused"
    img = place(img, "G6a", e, 330, 2300, 1650, gt)
    img = place(img, "G6b", e, 760, 2300, 1650, gt)
    return qmarks(img, gt, [(150, 300), (780, 280)], wt("know"))


@shot(T2 - 0.1)
def s2a(gt, f):
    img = bg("R7")
    e = expr_at([(0, "neutral"), (wt("sweat"), "disgust")], gt)
    img = place(img, "G1a", e, 540, 1990, 1550, gt, enter="up", t_enter=T2 - 0.1)
    img = drops(img, gt, [(420, 520), (680, 500), (380, 900), (720, 1000)], wt("sweat"))
    return stink(img, gt, 540, 1000, wt("dirt"))


@shot(wt("sold"))
def s2b(gt, f):
    img = bg("R7")
    e = expr_at([(0, "content"), (wt("cream"), "happy")], gt)
    img = place(img, "G7a", e, 450, 1990, 1550, gt)
    img = prop(img, "P2", 860, 1900, 380, gt, enter="right", t_enter=wt("beauty"))
    return sparkle(img, gt, [(410, 420), (520, 410)], wt("cream"))


@shot(WEIRDEST)
def s_weirdest(gt, f):
    img = dust(bg("R8"), gt)
    e = expr_at([(0, "suspicious"), (wt("all"), "shock")], gt)
    return place(img, "G6a", e, 600, 2750, 2450, gt)


@shot(T1 - 0.1)
def s1(gt, f):
    img = dust(bg("R8"), gt)
    img = place(img, "G2b", "dead", 760, 1990, 900, gt, rot=90)
    e = expr_at([(0, "neutral"), (wt("believing"), "happy"), (wt("epilepsy"), "dizzy")], gt)
    img = place(img, "G8a", e, 330, 1990, 1500, gt, enter="left", t_enter=T1 - 0.1)
    return drops(img, gt, [(360, 680), (395, 690)], wt("blood"), col=(200, 20, 30))


SHOTS.sort(key=lambda s: s[0])
STARTS = [s[0] for s in SHOTS] + [DUR]


def camera(img, gt, i):
    """Continuous push-in, ~2.4%/s like REF2, plus a small punch on each cut."""
    s0 = STARTS[i]
    z = 1 + 0.034 * (gt - s0) + 0.045 * (1 - ease_out((gt - s0) / 0.18))
    cw, ch = W / z, H / z
    x0, y0 = (W - cw) / 2, (H - ch) * 0.45
    return img.resize((W, H), Image.BILINEAR, box=(x0, y0, x0 + cw, y0 + ch))


def grade(img):
    img = ImageEnhance.Color(img).enhance(0.72)
    return ImageEnhance.Contrast(img).enhance(1.04)


def caption(img, gt):
    """1-2 words, comic font, mid-screen, sentence case (REF2)."""
    idx = None
    for i, (w, s, e) in enumerate(WORDS):
        nxt = WORDS[i + 1][1] if i + 1 < len(WORDS) else e + 0.5
        if s - 0.02 <= gt < min(nxt, e + 0.5):
            idx = i
    if idx is None:
        return img
    w = WORDS[idx][0]
    # pair short words with their neighbour, like REF2 ("they bit", "the spirits")
    if idx > 0 and len(WORDS[idx - 1][0].strip(".,?!")) <= 3 and not WORDS[idx - 1][0].endswith((".", ",", "?")) and WORDS[idx][1] - WORDS[idx - 1][1] < 0.35:
        w = WORDS[idx - 1][0] + " " + w
    txt = w.strip(".,!?").replace("didn't", "didn't")
    if txt.lower() in ("number",):
        return img
    f = font(F_CAP, 84)
    d = ImageDraw.Draw(img)
    bb = d.textbbox((0, 0), txt, font=f, stroke_width=8)
    tw, th = bb[2] - bb[0], bb[3] - bb[1]
    if tw > 980:
        f = font(F_CAP, int(84 * 980 / tw)); bb = d.textbbox((0, 0), txt, font=f, stroke_width=8); tw, th = bb[2] - bb[0], bb[3] - bb[1]
    x, y = (W - tw) / 2 - bb[0], H * 0.56 - th / 2 - bb[1]
    d.text((x, y), txt, font=f, fill=(255, 255, 255, 255), stroke_width=8, stroke_fill=(10, 10, 10, 255))
    return img


def badge(img, gt):
    cur, t0 = None, 0
    for t, b in BADGES:
        if gt >= t - 0.1:
            cur, t0 = b, t - 0.1
    if not cur:
        return img
    k = 1 + 0.35 * (1 - ease_out((gt - t0) / 0.2))
    f = font(F_BADGE, int(100 * k))
    d = ImageDraw.Draw(img)
    d.text((48, 90), cur, font=f, fill=(255, 255, 255, 255), stroke_width=8, stroke_fill=(10, 10, 10, 255))
    return img


def frame(fi):
    gt = fi / FPS
    i = max(j for j, (t, fn) in enumerate(SHOTS) if t <= gt)
    img = SHOTS[i][1](gt, fi)
    img = grade(camera(img, gt, i).convert("RGB")).convert("RGBA")
    img = badge(img, gt)
    return caption(img, gt).convert("RGB")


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
                           "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-preset", "medium", "-crf", "19",
                           "-pix_fmt", "yuv420p", out], stdin=subprocess.PIPE)
    with Pool(4) as pool:
        for i, b in enumerate(pool.imap(render_bytes, range(n), chunksize=8)):
            ff.stdin.write(b)
            if i % 300 == 0:
                print("frame", i, "/", n, flush=True)
    ff.stdin.close(); ff.wait()
    print("done", out)
