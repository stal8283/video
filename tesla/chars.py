"""Tesla project character table for lib/characters.py."""
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "lib"))
import characters as C
from characters import H

AUTO = json.load(open(os.path.join(HERE, "facebox_auto.json")))
FIX = {"T8": [318, 75, 115, 185], "T15": [200, 215, 105, 150], "S1": [318, 90, 110, 165], "T3": [300, 45, 120, 190]}

BLACK, WHITE_H, GREY, BROWN = (24, 20, 18), (222, 220, 214), (176, 174, 168), (92, 58, 30)
TESLA = dict(skin=1, brow_col=1, hair=BLACK, mustache=True, nose="lines", wrinkles=0, eye_sz=1.02, long=1.07, wide=0.92,
             jaw=0.8, bags=0.6, eye_y=0.42)
OLD = dict(TESLA, hair=WHITE_H, brow_col=3, wrinkles=2, bags=1.3, skin=0)


def box(n):
    x, y, w, h = FIX.get(n) or AUTO[n]
    return (x, y, w, int(h * 0.72))   # auto boxes include the neck


def T(n, view="front", scale=1.75, tilt=0, ident=TESLA):
    return dict(heads=[H(box(n), scale=scale, view=view, tilt=tilt, **ident)])


CHARS = {n: T(n) for n in ["T1", "T2", "T6", "T8", "T9", "T10", "T11", "T13"]}
CHARS["T7"] = T("T7", scale=1.8)
CHARS["T3"] = T("T3", view="back", scale=1.6)
for n in ("T4", "T5", "T14"):
    CHARS[n] = T(n, view="right")
CHARS["T12"] = dict(T("T12"), front=(262, 170, 340, 340))
CHARS["T15"] = T("T15", tilt=28, scale=1.75)
CHARS["T16"] = T("T16", ident=OLD, scale=1.65)
CHARS["T17"] = T("T17", ident=OLD, scale=1.7)
CHARS["S1"] = dict(heads=[H(box("S1"), scale=1.7, skin=3, brow_col=3, wrinkles=2, nose="bulb", long=1.08, wide=1.0, jaw=0.6, bags=1.2)])
ED = dict(skin=1, brow_col=3, hair=GREY, mustache=True, nose="bulb", wrinkles=1, long=1.05, wide=1.0, jaw=0.7)
CHARS["S2a"] = dict(heads=[H(box("S2a"), scale=1.7, **ED)])
CHARS["S2b"] = dict(heads=[H(box("S2b"), scale=1.7, **ED)])
x, y, w, h = AUTO["S3"]
CHARS["S3"] = dict(heads=[H((x, y, w, int(h * 0.66)), hat_y=y + 8, scale=1.5, tuck=0.08, skin=1, brow_col=1, wrinkles=0, nose="lines",
                            lashes=True, eye_sz=1.12, long=1.1, wide=0.86)])
CHARS["S4"] = dict(heads=[H(box("S4"), scale=1.7, skin=3, brow_col=4, hair=BROWN, mustache=True, nose="hook", wrinkles=0, long=1.1, wide=0.9)])
x, y, w, h = AUTO["S5"]
CHARS["S5"] = dict(heads=[H((x, y, w, int(h * 0.68)), hat_y=y + 6, scale=1.55, tuck=0.08, skin=3, brow_col=4, wrinkles=1, nose="bulb",
                            lashes=True, long=1.08, wide=0.9)])
CHARS["S6"] = dict(heads=[H((332, 95, 127, 150), scale=1.75, skin=3, brow_col=3, hair=GREY, mustache=True, nose="bulb", wrinkles=2,
                            long=1.0, wide=1.05, jaw=1.0)])
for p in ("P1", "P2", "P3", "P4", "P5"):
    CHARS[p] = dict(heads=[])

C.configure(HERE, CHARS)

if __name__ == "__main__":
    from PIL import Image
    names = [n for n in CHARS if not n.startswith("P")]
    row = Image.new("RGBA", (len(names) * 240, 560), (110, 120, 130, 255))
    for i, n in enumerate(names):
        s, _ = C.sprite_h(n, "neutral", 1100)
        s = s.crop((0, 0, s.width, min(s.height, 560)))
        s.thumbnail((235, 560))
        row.alpha_composite(s, (i * 240, 0))
    row.convert("RGB").save("/tmp/claude-0/-home-user-video/18fe20f0-4620-537c-b127-40cecd611e8a/scratchpad/tesla_heads.jpg")
