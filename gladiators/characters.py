"""Egypt character sprites: green-screen cutouts + full-head cartoon faces (reference style).

Head boxes are in ORIGINAL Leonardo image coords (leo/*.jpg, 768x1344): (x, y, w, h) of the real face.
hat_y = bottom edge of the headdress/wig fringe (laid back over the cartoon head); None = drawn hair / bald.
front = optional (x0, y0, x1, y1) region whose non-skin pixels (e.g. bread, jug) are restored OVER the face."""
import json, os
from functools import lru_cache
from PIL import Image, ImageDraw, ImageFilter
from faces import draw_face, EXPR

HERE = os.path.dirname(os.path.abspath(__file__))
OFFS = json.load(open(os.path.join(HERE, "cut", "offsets.json")))
BLACK, BROWN, GREY = (26, 22, 20), (92, 58, 30), (196, 192, 184)

# skin: 0 tan 1 light tan 2 deeper tan 3 ruddy 4 dark
BLK, DBR, GRY, AUB = (26, 22, 20), (60, 38, 20), (170, 168, 162), (120, 60, 30)
def H(box, hat_y=None, scale=1.7, tilt=0, tuck=0.13, **ident):
    return dict(box=box, hat_y=hat_y, scale=scale, tilt=tilt, tuck=tuck, ident=ident)
HERO = dict(skin=1, brow_col=1, hair=BLK, nose="lines", wrinkles=0, eye_sz=1.05, long=1.1, wide=0.92, jaw=1.0, stubble=True)
COMM = dict(skin=3, brow_col=4, beard=DBR, nose="bulb", wrinkles=1, eye_sz=1.0, long=1.05)
SPEC = dict(skin=1, brow_col=3, hair=GRY, stubble=True, nose="hook", wrinkles=2, eye_sz=0.95, long=1.08)
CHARS = {
    "G1a": dict(heads=[H((318, 85, 124, 140), scale=1.6, **HERO)]),
    "G1b": dict(heads=[H((294, 85, 136, 140), scale=1.55, **HERO)], front=(330, 240, 470, 292)),
    "G1c": dict(heads=[H((300, 80, 138, 145), scale=1.55, **HERO)], front=(300, 178, 420, 262)),
    "G2a": dict(heads=[H((290, 150, 165, 270), scale=1.45, skin=2, brow_col=0, hair=BLK, beard=BLK, nose="hook", wrinkles=1, long=1.12, wide=0.95)]),
    "G2b": dict(heads=[H((315, 250, 150, 250), scale=1.45, tilt=-8, skin=3, brow_col=0, beard=(70, 60, 52), nose="bulb", wrinkles=2, long=1.12, jaw=1.0)]),
    "G3a": dict(heads=[H((315, 115, 138, 175), scale=1.55, skin=1, brow_col=3, hair=GRY, mustache=True, stubble=True, nose="lines", wrinkles=2, eye_sz=0.9, long=1.08)]),
    "G4a": dict(heads=[H((300, 90, 130, 155), scale=1.55, skin=1, brow_col=0, hair=BLK, nose="lines", wrinkles=0, eye_sz=1.12, long=1.1, wide=0.88, lashes=True)]),
    "G5a": dict(heads=[H((315, 255, 130, 150), hat_y=196, scale=1.8, tuck=0.22, **COMM)]),
    "G5b": dict(heads=[H((345, 200, 130, 155), hat_y=190, scale=1.8, tuck=0.22, **COMM)]),
    "G6a": dict(heads=[H((190, 100, 115, 170), scale=1.6, **SPEC)]),
    "G6b": dict(heads=[H((232, 80, 118, 165), scale=1.6, **SPEC)]),
    "G7a": dict(heads=[H((307, 215, 115, 150), hat_y=186, scale=1.75, tuck=0.2, skin=1, brow_col=4, nose="lines", wrinkles=0, eye_sz=1.12, long=1.1, wide=0.86, lashes=True)]),
    "G8a": dict(heads=[H((315, 92, 130, 184), scale=1.5, skin=3, brow_col=1, nose="bulb", wrinkles=1, stubble=True, eye_sz=0.95, long=1.1)], front=(320, 200, 400, 340)),
    "G9a": dict(heads=[H((100, 345, 107, 131), hat_y=350, scale=1.6, skin=1, brow_col=0, lashes=True, wrinkles=0, long=1.05, eye_sz=1.1),
                       H((330, 353, 115, 131), hat_y=358, scale=1.6, skin=3, brow_col=4, lashes=True, wrinkles=0, long=1.08, eye_sz=1.15, mole=True),
                       H((561, 353, 115, 138), hat_y=358, scale=1.6, skin=4, brow_col=0, lashes=True, wrinkles=0, long=1.0, eye_sz=1.1)]),
    "G10a": dict(heads=[H((46, 369, 100, 115), scale=1.65, skin=3, brow_col=3, hair=GRY, mustache=True, wrinkles=2, nose="bulb"),
                        H((200, 376, 92, 116), scale=1.7, skin=2, brow_col=0, hair=BLK, beard=BLK, nose="hook", wrinkles=0),
                        H((353, 384, 92, 115), scale=1.7, skin=4, brow_col=0, hair=BLK, nose="lines", wrinkles=0, long=1.12),
                        H((515, 384, 92, 115), scale=1.7, skin=1, brow_col=0, hair=(90, 88, 84), stubble=True, nose="lines", wrinkles=1),
                        H((668, 361, 92, 130), scale=1.65, skin=0, brow_col=4, hair=(130, 90, 50), beard=(130, 90, 50), nose="bulb", wrinkles=0)]),
    "P1": dict(heads=[]), "P2": dict(heads=[]),
}
BASE_IDENT = dict(wide=1.0, long=1.04, jaw=0.4, skin=0, brow_col=0, brow_th=1.15, eye_sz=1.0, eye_gap=0.2, eye_y=0.4,
                  nose="lines", wrinkles=1, mustache=False, stubble=False, mole=False, bags=0.9, mouth_w=1.0)


def ident_for(h):
    i = dict(BASE_IDENT)
    i.update(h["ident"])
    return i


def _extras(face, ident):
    """Woman lashes/lips and glasses, drawn over the generic face."""
    d = ImageDraw.Draw(face)
    W, H = face.size
    cx, ey, gap = W / 2, H * ident["eye_y"], W * ident["eye_gap"]
    erx, ery = W * 0.115 * ident["eye_sz"], W * 0.085 * ident["eye_sz"]
    if ident.get("lashes"):
        for side in (-1, 1):
            ex = cx + side * gap
            for k in range(3):
                x0 = ex + side * erx * (0.35 + 0.3 * k)
                d.line([(x0, ey - ery * 0.85), (x0 + side * W * 0.025, ey - ery * 1.35)], fill=(15, 12, 10, 255), width=max(2, int(W * 0.012)))
            d.line([(ex + side * erx * 1.0, ey), (ex + side * erx * 1.55, ey - ery * 0.25)], fill=(15, 12, 10, 255), width=max(2, int(W * 0.02)))  # kohl wing
    if ident.get("glasses"):
        for side in (-1, 1):
            ex = cx + side * gap
            d.rounded_rectangle([ex - erx * 1.35, ey - ery * 1.25, ex + erx * 1.35, ey + ery * 1.25], radius=int(W * 0.03), outline=(15, 12, 10, 255), width=max(3, int(W * 0.025)))
        d.line([(cx - gap + erx * 1.35, ey - ery * 0.4), (cx + gap - erx * 1.35, ey - ery * 0.4)], fill=(15, 12, 10, 255), width=max(3, int(W * 0.02)))
    return face


PADS = {}


@lru_cache(maxsize=256)
def sprite(name, exprs):
    """exprs = tuple of expression names, one per head (a single name applies to all)."""
    c = CHARS[name]
    cut = Image.open(os.path.join(HERE, "cut", name + ".png")).convert("RGBA")
    ox, oy = OFFS[name][0], OFFS[name][1]
    if isinstance(exprs, str):
        exprs = (exprs,) * max(1, len(c["heads"]))
    faces = []
    for i, h in enumerate(c["heads"]):
        ident = ident_for(h)
        x, y, w, hh = h["box"]
        x, y = x - ox, y - oy
        W = w * h["scale"]
        f = _extras(draw_face(W, ident, dict(EXPR[exprs[min(i, len(exprs) - 1)]]), hash(name + str(i)) % 97), ident)
        if h.get("tilt"):
            f = f.rotate(h["tilt"], resample=Image.BICUBIC, expand=True)
        fx = int(x + w / 2 - f.width / 2)
        fy = int(h["hat_y"] - oy - f.height * h.get("tuck", 0.13)) if h["hat_y"] is not None else int(y + hh * 0.5 - f.height / 2)
        faces.append((f, fx, fy, h, W))
    pad_l = max([0] + [-fx for f, fx, fy, h, W in faces])
    pad_t = max([0] + [-fy for f, fx, fy, h, W in faces])
    pad_r = max([0] + [fx + f.width - cut.width for f, fx, fy, h, W in faces])
    PADS[name] = (pad_l, pad_t)
    if pad_l or pad_t or pad_r:
        big = Image.new("RGBA", (cut.width + pad_l + pad_r, cut.height + pad_t), (0, 0, 0, 0))
        big.paste(cut, (pad_l, pad_t))
        cut = big
    out = cut.copy()
    for f, fx, fy, h, W in faces:
        fx, fy = fx + pad_l, fy + pad_t
        out.alpha_composite(f, (fx, fy))
        if h["hat_y"] is not None:  # real headdress / wig back on top
            hy = h["hat_y"] - oy + pad_t
            m = Image.new("L", out.size, 0)
            ImageDraw.Draw(m).ellipse([fx - W * 0.25, hy - f.height * 2, fx + f.width + W * 0.25, hy], fill=255)
            m = m.filter(ImageFilter.GaussianBlur(1.5))
            top = Image.new("RGBA", out.size, (0, 0, 0, 0))
            top.paste(cut, (0, 0), m)
            out.alpha_composite(top)
    if c.get("front"):  # props in front of the face (bread, jug)
        import numpy as np
        x0, y0, x1, y1 = c["front"]
        x0, x1, y0, y1 = x0 - ox + pad_l, x1 - ox + pad_l, y0 - oy + pad_t, y1 - oy + pad_t
        reg = np.asarray(cut.crop((x0, y0, x1, y1))).astype(float)
        r, g, b, a = reg[..., 0], reg[..., 1], reg[..., 2], reg[..., 3]
        skin = (r > b + 30) & (g < r * 0.82) & (r < 200)
        keep = ((a > 128) & ~skin).astype(np.uint8) * 255
        prop = Image.fromarray(reg.astype(np.uint8), "RGBA")
        prop.putalpha(Image.fromarray(keep).filter(ImageFilter.MedianFilter(5)))
        out.alpha_composite(prop, (x0, y0))
    return out


def sprite_h(name, expr, height):
    s = sprite(name, expr if isinstance(expr, (str, tuple)) else tuple(expr))
    k = height / CHARS_H(name)
    return s.resize((max(1, int(s.width * k)), max(1, int(s.height * k))), Image.LANCZOS), k


def CHARS_H(name):
    o = OFFS[name]
    return o[3] - o[1]


if __name__ == "__main__":
    row = Image.new("RGBA", (5200, 760), (110, 120, 130, 255))
    x = 10
    for n in ["G1a", "G1b", "G1c", "G2a", "G2b", "G3a", "G4a", "G5a", "G5b", "G6a", "G6b", "G7a", "G8a", "G9a", "G10a"]:
        s, k = sprite_h(n, "neutral", 720)
        row.alpha_composite(s, (x, 750 - s.height))
        x += s.width + 6
    row.convert("RGB").save("/tmp/claude-0/-home-user-video/18fe20f0-4620-537c-b127-40cecd611e8a/scratchpad/gl_chars.jpg")
