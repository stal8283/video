"""Reference-style gag effects and motion helpers (Picasso / Van Gogh / Vikings study).

All functions take and return a 1080x1920 RGBA frame; `gt` is global time in seconds."""
import math, random
from PIL import Image, ImageDraw, ImageFilter, ImageChops

LINE = (18, 16, 14)


def ease_out(x):
    x = max(0.0, min(1.0, x))
    return 1 - (1 - x) ** 3


def _layer(img):
    return Image.new("RGBA", img.size, (0, 0, 0, 0))


def _star(d, x, y, r, fill):
    pts = []
    for i in range(10):
        a = -math.pi / 2 + i * math.pi / 5
        rr = r if i % 2 == 0 else r * 0.45
        pts.append((x + math.cos(a) * rr, y + math.sin(a) * rr))
    d.polygon(pts, fill=fill, outline=LINE + (255,))


# ---------------- head gags ----------------
def orbit_stars(img, gt, cx, cy, rx, t_in, t_out=99, n=3):
    """Blue ring + yellow stars circling the head (dizzy)."""
    if not (t_in <= gt < t_out):
        return img
    lay = _layer(img); d = ImageDraw.Draw(lay)
    ry = rx * 0.22
    d.ellipse([cx - rx, cy - ry, cx + rx, cy + ry], outline=(70, 150, 230, 230), width=7)
    for i in range(n):
        a = gt * 5 + i * 2 * math.pi / n
        x, y = cx + math.cos(a) * rx, cy + math.sin(a) * ry
        _star(d, x, y, 26 + 6 * math.sin(a), (255, 214, 40, 255))
    return Image.alpha_composite(img, lay)


def ear_steam(img, gt, cx, cy, half_w, t_in, dur=1.6, col=(130, 210, 120)):
    """Puffs shooting out of both ears (anger / overload)."""
    if not (t_in <= gt < t_in + dur):
        return img
    lay = _layer(img); d = ImageDraw.Draw(lay)
    t = gt - t_in
    for side in (-1, 1):
        for k in range(4):
            tk = (t * 2.2 + k * 0.25) % 1.0
            x = cx + side * (half_w * 0.5 + 40 + tk * 180)
            y = cy - tk * 60
            r = 30 + tk * 60
            a = int(220 * (1 - tk))
            d.ellipse([x - r, y - r, x + r, y + r], fill=col + (a,), outline=LINE + (int(a * 0.8),), width=3)
    return Image.alpha_composite(img, lay)


def thought_bubble(img, gt, x, y, inner, t_in, t_out=99, w=360, h=240):
    """Cloud bubble with a small picture inside, anchored above-right of a head at (x, y)."""
    if not (t_in <= gt < t_out):
        return img
    k = ease_out((gt - t_in) / 0.25)
    lay = _layer(img); d = ImageDraw.Draw(lay)
    for i, r in enumerate((14, 22, 30)):
        bx, by = x + 40 + i * 45, y - 30 - i * 50
        d.ellipse([bx - r * k, by - r * k, bx + r * k, by + r * k], fill=(255, 255, 255, 255), outline=LINE + (255,), width=4)
    cx, cy = x + 130 + w / 2, y - 180 - h / 2
    ww, hh = w * k, h * k
    for dx, dy, rr in ((-0.35, 0, 0.35), (0, -0.2, 0.4), (0.35, 0, 0.35), (0, 0.22, 0.38), (-0.2, 0.15, 0.3), (0.2, -0.15, 0.3)):
        d.ellipse([cx + dx * ww - rr * ww, cy + dy * hh - rr * hh * 1.2, cx + dx * ww + rr * ww, cy + dy * hh + rr * hh * 1.2], fill=(255, 255, 255, 255), outline=LINE + (255,), width=5)
    for dx, dy, rr in ((-0.35, 0, 0.35), (0, -0.2, 0.4), (0.35, 0, 0.35), (0, 0.22, 0.38), (-0.2, 0.15, 0.3), (0.2, -0.15, 0.3)):
        d.ellipse([cx + dx * ww - rr * ww + 6, cy + dy * hh - rr * hh * 1.2 + 6, cx + dx * ww + rr * ww - 6, cy + dy * hh + rr * hh * 1.2 - 6], fill=(255, 255, 255, 255))
    if inner is not None and k > 0.6:
        pic = inner.convert("RGBA").copy()
        pic.thumbnail((int(ww * 0.62), int(hh * 0.62)))
        lay.alpha_composite(pic, (int(cx - pic.width / 2), int(cy - pic.height / 2)))
        ImageDraw.Draw(lay).rectangle([cx - pic.width / 2, cy - pic.height / 2, cx + pic.width / 2, cy + pic.height / 2], outline=LINE + (255,), width=4)
    return Image.alpha_composite(img, lay)


# ---------------- full-screen particle gags ----------------
def money_rain(img, gt, t_in, dur=2.0, n=140, seed=1):
    """Dollar bills pouring down over the whole frame (burst, then thinning)."""
    t = gt - t_in
    if not (0 <= t < dur):
        return img
    lay = _layer(img); rnd = random.Random(seed)
    for i in range(n):
        delay = rnd.uniform(0, 0.6)
        tt = t - delay
        if tt < 0:
            continue
        x0 = rnd.uniform(-60, img.width + 60)
        y = -120 + tt * rnd.uniform(700, 1300) + rnd.uniform(-200, 0)
        x = x0 + 60 * math.sin(tt * 4 + i)
        if y > img.height + 100:
            continue
        bill = Image.new("RGBA", (110, 50), (0, 0, 0, 0))
        bd = ImageDraw.Draw(bill)
        bd.rectangle([0, 0, 109, 49], fill=(156, 200, 140, 255), outline=(60, 110, 60, 255), width=3)
        bd.ellipse([40, 10, 70, 40], outline=(60, 110, 60, 255), width=3)
        bd.rectangle([6, 6, 103, 43], outline=(90, 140, 90, 255), width=1)
        bill = bill.rotate(rnd.uniform(0, 360) + tt * rnd.uniform(-300, 300), expand=True, resample=Image.BICUBIC)
        sc = rnd.uniform(0.6, 1.3)
        bill = bill.resize((int(bill.width * sc), int(bill.height * sc)))
        lay.alpha_composite(bill, (int(x), int(y))) if 0 <= int(x) < img.width and 0 <= int(y) < img.height else None
    return Image.alpha_composite(img, lay)


def flock(img, gt, t_in, dur=3.0, n=10, kind="bird", seed=3, col=(245, 245, 245)):
    """Flapping cartoon birds (pigeons) or butterflies fluttering across / around the frame."""
    t = gt - t_in
    if not (0 <= t < dur):
        return img
    lay = _layer(img); d = ImageDraw.Draw(lay); rnd = random.Random(seed)
    for i in range(n):
        ph = rnd.uniform(0, 6.3); sp = rnd.uniform(0.6, 1.2)
        x = (rnd.uniform(-0.2, 1.0) + t * 0.25 * sp) % 1.3 * img.width - 100
        y = img.height * rnd.uniform(0.1, 0.75) + 90 * math.sin(t * 2 * sp + ph)
        s = rnd.uniform(60, 110)
        flap = math.sin(t * 22 * sp + ph)
        if kind == "butterfly":
            c = (110, 120, 255, 230)
            for side in (-1, 1):
                d.ellipse([x + side * s * 0.1 - (s if side < 0 else 0), y - s * 0.8 * abs(flap), x + side * s * 0.1 + (s if side > 0 else 0), y + s * 0.2], fill=c)
                d.ellipse([x - (s * 0.6 if side < 0 else 0), y, x + (s * 0.6 if side > 0 else 0), y + s * 0.6 * abs(flap) + 4], fill=(150, 160, 255, 230))
            d.line([(x, y - s * 0.4), (x, y + s * 0.5)], fill=LINE + (255,), width=4)
        else:
            d.ellipse([x - s * 0.5, y - s * 0.22, x + s * 0.5, y + s * 0.22], fill=col + (255,), outline=LINE + (255,), width=3)
            d.ellipse([x + s * 0.35, y - s * 0.38, x + s * 0.7, y - s * 0.05], fill=col + (255,), outline=LINE + (255,), width=3)
            d.polygon([(x + s * 0.7, y - s * 0.24), (x + s * 0.88, y - s * 0.18), (x + s * 0.7, y - s * 0.12)], fill=(240, 170, 40, 255))
            for side in (-1, 1):
                wy = y - flap * s * 0.9 * side * 0 - abs(flap) * s * 0.8
                d.polygon([(x - s * 0.15, y - s * 0.1), (x + s * 0.15, y - s * 0.1), (x - s * 0.1 * side, wy)], fill=col + (255,), outline=LINE + (255,))
    return Image.alpha_composite(img, lay)


def lightning(img, gt, x0, y0, x1, y1, t_in, dur=0.35, seed=0, col=(200, 170, 255), width=10, flash=True):
    """Jagged glowing electric bolt from (x0,y0) to (x1,y1); flickers each frame."""
    t = gt - t_in
    if not (0 <= t < dur):
        return img
    rnd = random.Random(int(gt * 30) + seed)
    pts = [(x0, y0)]
    n = 12
    for i in range(1, n):
        f = i / n
        pts.append((x0 + (x1 - x0) * f + rnd.uniform(-60, 60), y0 + (y1 - y0) * f + rnd.uniform(-30, 30)))
    pts.append((x1, y1))
    glow = _layer(img); gd = ImageDraw.Draw(glow)
    gd.line(pts, fill=col + (200,), width=width * 4, joint="curve")
    glow = glow.filter(ImageFilter.GaussianBlur(14))
    core = _layer(img); cd = ImageDraw.Draw(core)
    cd.line(pts, fill=col + (255,), width=width, joint="curve")
    cd.line(pts, fill=(255, 255, 255, 255), width=max(2, width // 3), joint="curve")
    out = Image.alpha_composite(Image.alpha_composite(img, glow), core)
    if flash and t < 0.08:
        out = Image.alpha_composite(out, Image.new("RGBA", img.size, (230, 220, 255, 90)))
    return out


def sparks(img, gt, cx, cy, t_in, dur=1.0, n=24, seed=5):
    t = gt - t_in
    if not (0 <= t < dur):
        return img
    lay = _layer(img); d = ImageDraw.Draw(lay); rnd = random.Random(seed)
    for i in range(n):
        a = rnd.uniform(0, 6.3); sp = rnd.uniform(300, 900)
        x, y = cx + math.cos(a) * sp * t, cy + math.sin(a) * sp * t + 600 * t * t
        L = 26
        d.line([(x, y), (x - math.cos(a) * L, y - math.sin(a) * L)], fill=(255, 230, 140, int(255 * (1 - t / dur))), width=5)
    return Image.alpha_composite(img, lay)


def zzz(img, gt, x, y, t_in, t_out=99):
    if not (t_in <= gt < t_out):
        return img
    from PIL import ImageFont
    lay = _layer(img); d = ImageDraw.Draw(lay)
    for i in range(3):
        tt = (gt - t_in + i * 0.45) % 1.35
        f = ImageFont.truetype("/usr/share/fonts/opentype/inter/InterDisplay-Black.otf", int(50 + 25 * i))
        d.text((x + i * 50 + tt * 40, y - i * 70 - tt * 60), "Z", font=f, fill=(255, 255, 255, int(255 * (1 - tt / 1.35))), stroke_width=5, stroke_fill=LINE + (255,))
    return Image.alpha_composite(img, lay)


def puff(img, gt, cx, cy, t_in, r=160):
    """White cartoon dust puff (landing / entrance)."""
    t = gt - t_in
    if not (0 <= t < 0.5):
        return img
    lay = _layer(img); d = ImageDraw.Draw(lay); rnd = random.Random(int(cx))
    for i in range(10):
        a = rnd.uniform(math.pi, 2 * math.pi) if i % 2 else rnd.uniform(0, math.pi)
        dist = r * ease_out(t / 0.5)
        rr = 50 * (1 - t / 0.5) + 20
        x, y = cx + math.cos(a) * dist, cy + math.sin(a) * dist * 0.35
        d.ellipse([x - rr, y - rr, x + rr, y + rr], fill=(245, 245, 240, int(230 * (1 - t / 0.5))), outline=LINE + (int(200 * (1 - t / 0.5)),), width=3)
    return Image.alpha_composite(img, lay)


# ---------------- camera / transitions ----------------
def zoom_blur(img, gt, t_cut, dur=0.25, strength=0.18):
    """Radial zoom-blur at the start of a shot (REF Van Gogh 0:31.7)."""
    t = gt - t_cut
    if not (0 <= t < dur):
        return img
    k = 1 - t / dur
    acc = img.copy()
    W, H = img.size
    for i in range(1, 6):
        z = 1 + strength * k * i / 5
        cw, ch = W / z, H / z
        lay = img.resize((W, H), Image.BILINEAR, box=((W - cw) / 2, (H - ch) / 2, (W + cw) / 2, (H + ch) / 2))
        acc = Image.blend(acc, lay, 1 / (i + 1))
    return acc


def screen_shake(img, gt, t0, t1, amp=16):
    if not (t0 <= gt < t1):
        return img
    r = random.Random(int(gt * 60))
    return img.transform(img.size, Image.AFFINE, (1, 0, r.randint(-amp, amp), 0, 1, r.randint(-amp, amp)), resample=Image.BILINEAR)


def fall_motion(gt, t0, dur, x, feet, height, mode, dirn=1):
    """Returns (x, feet, height, rot) for body motions seen in the references.
    mode 'tip': tips over sideways out of frame (died at 37). 'launch': flies diagonally toward camera and lands face-down."""
    k = max(0.0, min(1.0, (gt - t0) / dur))
    if mode == "tip":
        e = k * k
        return x + dirn * 900 * e * e, feet + 80 * e, height, -dirn * 95 * e
    if mode == "launch":
        e = ease_out(k)
        return x + dirn * 120 * e, feet + 900 * e - 500 * math.sin(math.pi * k), height * (1 + 1.3 * e), -dirn * 70 * e
    return x, feet, height, 0.0
