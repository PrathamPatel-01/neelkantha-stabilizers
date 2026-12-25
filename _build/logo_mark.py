"""Cut the gold N|S trident monogram out of the black square logo (company_logo.jpeg) onto a transparent
background, and rebuild the parts of the strokes that the "NEELKANTHA STABILIZERS" band hides.

Used by images.py. Returns an RGBA image cropped to the mark, filled with a soft metallic gold gradient.
"""
from PIL import Image, ImageDraw
import numpy as np

BAND = (372, 441)          # rows of the light name band in the 1080x1080 source
GOLD = np.array([187, 154, 64.])
GRADIENT = [(0.0, (222, 190, 104)), (0.5, (190, 151, 58)), (1.0, (146, 110, 30))]  # top → bottom


def _runs(row):
    out, x = [], 0
    while x < len(row):
        if row[x]:
            s = x
            while x < len(row) and row[x]:
                x += 1
            out.append((s, x - 1))
        else:
            x += 1
    return out


def build_mark(src_path):
    src = np.asarray(Image.open(src_path).convert("RGB")).astype(float)
    if src.shape[:2] != (1080, 1080):
        raise ValueError("logo_mark expects the 1080x1080 company_logo.jpeg")
    b0, b1 = BAND
    # Gold is the only saturated colour: black background and grey/white band both have ~0 saturation.
    alpha = np.clip((src.max(axis=2) - src.min(axis=2)) / (GOLD.max() - GOLD.min()), 0, 1)
    alpha[580:, :] = 0                      # tagline and lightning bolt
    raw = alpha.copy()
    alpha[b0 - 1:b1 + 2, :] = 0             # the band and its gold lettering

    yt, yb, d = b0 - 3, b1 + 3, 14
    rt, rb = _runs(alpha[yt] > .5), _runs(alpha[yb] > .5)
    rt2, rb2 = _runs(alpha[yt - d] > .5), _runs(alpha[yb + d] > .5)
    assert len(rt) == len(rb) == len(rt2) == len(rb2), "stroke count above and below the band differs"

    h, w = alpha.shape
    s = 4
    poly = Image.new("L", (w * s, h * s), 0)
    draw = ImageDraw.Draw(poly)
    span = yb - yt

    def herm(x0, x1, m0, m1, t):  # cubic Hermite: keeps each edge's slope where it meets the band
        return (2*t**3 - 3*t**2 + 1)*x0 + (t**3 - 2*t**2 + t)*span*m0 + (-2*t**3 + 3*t**2)*x1 + (t**3 - t**2)*span*m1

    for (a0, a1), (c0, c1), (p0, p1), (q0, q1) in zip(rt, rb, rt2, rb2):
        left, right = [], []
        for i in range(101):
            t = i / 100
            y = (yt + t * span) * s
            left.append((herm(a0, c0, (a0 - p0) / d, (q0 - c0) / d, t) * s, y))
            right.append(((herm(a1, c1, (a1 - p1) / d, (q1 - c1) / d, t) + 1) * s, y))
        draw.polygon(left + right[::-1], fill=255)
    fill = np.asarray(poly.resize((w, h), Image.LANCZOS)).astype(float) / 255
    band = np.zeros_like(alpha)
    band[yt:yb + 1, :] = 1
    alpha = np.maximum(alpha, fill * band)

    keep = np.zeros(w, bool)
    for (a0, a1), (c0, c1) in zip(rt, rb):
        if abs(a0 - c0) <= 1 and abs(a1 - c1) <= 1:      # thin vertical strokes: reuse the real column profile
            x0, x1 = min(a0, c0) - 3, max(a1, c1) + 4
            alpha[yt:yb + 1, x0:x1] = raw[yt - 6:yt - 1, x0:x1].mean(axis=0)
        keep[min(a0, c0) - 4:max(a1, c1) + 5] = True
    for y in list(range(b0 - 6, yt)) + list(range(yb + 1, b1 + 7)):
        alpha[y, ~keep] = 0                               # JPEG halo left by the band edges

    ys = np.nonzero(alpha.max(axis=1) > .02)[0]
    top, bottom = ys[0], ys[-1]
    rgb = np.zeros((h, w, 3))
    for y in range(h):
        t = min(1, max(0, (y - top) / max(1, bottom - top)))
        for (t0, c0), (t1, c1) in zip(GRADIENT, GRADIENT[1:]):
            if t0 <= t <= t1:
                k = (t - t0) / (t1 - t0)
                rgb[y] = np.array(c0) * (1 - k) + np.array(c1) * k
                break
    out = np.zeros((h, w, 4), np.uint8)
    out[..., :3] = rgb.round()
    out[..., 3] = (alpha * 255).round()
    img = Image.fromarray(out, "RGBA")
    return img.crop(img.getbbox())
