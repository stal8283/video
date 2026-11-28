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
CHARS = {
    "E1a": dict(heads=[dict(box=(330, 110, 108, 140), hat_y=None, scale=1.75,
                ident=dict(skin=2, brow_col=1, wrinkles=0, nose="lines", eye_sz=1.05, long=1.12, wide=0.9, bags=0.8))]),
    "E1b": dict(heads=[dict(box=(390, 178, 92, 104), hat_y=None, scale=1.9, tilt=28,
                ident=dict(skin=2, brow_col=1, wrinkles=0, nose="lines", eye_sz=1.05, long=1.12, wide=0.9, bags=0.8))],
                front=(300, 40, 420, 230)),
    "E2a": dict(heads=[dict(box=(346, 165, 99, 145), hat_y=150, scale=1.5,
                ident=dict(skin=1, brow_col=1, wrinkles=0, nose="lines", eye_sz=1.12, long=1.12, wide=0.86, bags=0.5, lashes=True, lips=True))]),
    "E2b": dict(heads=[dict(box=(330, 146, 108, 110), hat_y=146, scale=1.5,
                ident=dict(skin=1, brow_col=1, wrinkles=0, nose="lines", eye_sz=1.12, long=1.1, wide=0.88, bags=0.5, lashes=True, lips=True))]),
    "E3a": dict(heads=[dict(box=(346, 250, 76, 110), hat_y=253, scale=1.7,
                ident=dict(skin=0, brow_col=1, wrinkles=1, nose="hook", eye_sz=0.95, long=1.18, wide=0.86, bags=1.0))]),
    "E3b": dict(heads=[dict(box=(361, 235, 77, 110), hat_y=236, scale=1.7,
                ident=dict(skin=0, brow_col=1, wrinkles=1, nose="hook", eye_sz=0.95, long=1.18, wide=0.86, bags=1.0))]),
    "E5a": dict(heads=[]),  # the jackal mask is his face
    "E6a": dict(heads=[dict(box=(338, 135, 107, 150), hat_y=None, scale=1.6,
                ident=dict(skin=3, brow_col=3, wrinkles=2, nose="bulb", eye_sz=0.9, long=1.12, wide=0.92, bags=1.3))],
                front=(285, 215, 470, 345)),
    "E7a": dict(heads=[dict(box=(100, 500, 146, 170), hat_y=None, scale=1.35, tilt=-35,
                ident=dict(skin=2, brow_col=0, wrinkles=1, nose="lines", eye_sz=1.0, long=1.0, jaw=1.0, wide=1.0))]),
    "E8a": dict(heads=[dict(box=(126, 370, 70, 92), hat_y=None, scale=1.8, ident=dict(skin=2, brow_col=0, wrinkles=0, nose="lines", long=1.1, wide=0.9, eye_sz=1.0)),
                       dict(box=(349, 365, 70, 92), hat_y=None, scale=1.8, ident=dict(skin=4, brow_col=1, wrinkles=1, nose="bulb", long=1.0, wide=1.0, jaw=1.0, mustache=True)),
                       dict(box=(575, 368, 70, 92), hat_y=None, scale=1.8, ident=dict(skin=0, brow_col=0, wrinkles=0, nose="hook", long=1.16, wide=0.86, stubble=True))]),
    "E9a": dict(heads=[dict(box=(322, 110, 116, 150), hat_y=None, scale=1.55,
                ident=dict(skin=1, brow_col=4, hair=BROWN, stubble=True, nose="lines", eye_sz=1.05, long=1.06, glasses=True))]),
    "P1": dict(heads=[]), "P2": dict(heads=[]), "P3": dict(heads=[]), "P4": dict(heads=[]),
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
        fy = int(h["hat_y"] - oy - f.height * 0.13) if h["hat_y"] is not None else int(y + hh * 0.5 - f.height / 2)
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
    row = Image.new("RGBA", (3400, 760), (110, 120, 130, 255))
    x = 10
    for n in ["E1a", "E1b", "E2a", "E2b", "E3a", "E3b", "E5a", "E6a", "E7a", "E8a", "E9a"]:
        s, k = sprite_h(n, "neutral", 720)
        row.alpha_composite(s, (x, 750 - s.height))
        x += s.width + 6
    row.convert("RGB").save("/tmp/claude-0/-home-user-video/18fe20f0-4620-537c-b127-40cecd611e8a/scratchpad/eg_chars.jpg")
