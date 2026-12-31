"""Build every image the site serves, into assets/img/ (needs Pillow and numpy).

Run: python _build/images.py

- Product images: the cutouts in _build/source-images/cutouts/ (made once by cutouts.py)
  placed on a clean studio background with a floor shadow and a small Neelkantha
  Stabilizers mark, 4:3, as <slug>-480/960/1440.webp.
- photo-on-request-*.webp: placeholder for products without a photo.
- Open Graph image, logo files and favicons.
Writes _build/image-manifest.json (sizes used by build.mjs).
"""
import json, pathlib
import numpy as np
from PIL import Image, ImageOps, ImageDraw, ImageFilter, ImageFont

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = ROOT / "_build" / "source-images"
CUT = SRC / "cutouts"
OUT = ROOT / "assets" / "img"
FONT = ROOT / "assets" / "fonts" / "inter-latin-var.woff2"

MAP = {
    "single-phase-servo-stabilizer-5-20-kva-studio.webp": "single-phase-servo-stabilizer-5-20-kva",
    "outdoor-ip65-servo-stabilizer-10-50-kva-studio.webp": "outdoor-ip65-servo-stabilizer-10-50-kva",
    "indoor-air-cooled-servo-stabilizer-10-50-kva-studio.webp": "indoor-air-cooled-servo-stabilizer-10-50-kva",
    "air-cooled-servo-stabilizer-60-80-kva-studio.webp": "air-cooled-servo-stabilizer-60-80-kva",
    "three-phase-servo-stabilizer-100-kva-studio.webp": "three-phase-servo-stabilizer-100-kva",
    "oil-cooled-servo-stabilizer-60-75-kva-studio.webp": "oil-cooled-servo-stabilizer-60-75-kva",
    "oil-cooled-servo-stabilizer-100-150-kva-studio.webp": "oil-cooled-servo-stabilizer-100-150-kva",
    "oil-cooled-servo-stabilizer-200-500-kva-studio.webp": "oil-cooled-servo-stabilizer-200-500-kva",
    "isolation-transformer-core-and-windings-studio.webp": "isolation-transformer",
    "auto-transformer-variable-studio.webp": "auto-transformer",
}
# The *-studio.webp sources are product renders supplied by the owner (Dec 2026), cleaned so
# they carry no AI mark, no third-party brand, and no rating plate, display reading or claim
# that disagrees with the product page. Products without a photo get NO_PHOTO, a plain
# placeholder; never another product's picture.
NO_PHOTO = "photo-on-request"
WIDTHS = [480, 960, 1440]
W, H = 1440, 1080  # studio canvas, 4:3 like the product cards

GOLD = (176, 138, 52)
INK = (24, 24, 28)


def font(size, weight=b"SemiBold"):
    f = ImageFont.truetype(str(FONT), size)
    f.set_variation_by_name(weight)
    return f


def tracked(draw, xy, text, f, fill, tracking):
    """Draw text with extra letter spacing."""
    x, y = xy
    for ch in text:
        draw.text((x, y), ch, font=f, fill=fill)
        x += draw.textlength(ch, font=f) + tracking


def tracked_len(draw, text, f, tracking):
    return sum(draw.textlength(c, font=f) for c in text) + tracking * (len(text) - 1)


def brand_lockup(mark, height, ink=INK, sub=GOLD):
    """Gold NS monogram + 'NEELKANTHA / STABILIZERS', as an RGBA image `height` px tall."""
    m = mark.resize((round(mark.width * height / mark.height), height), Image.LANCZOS)
    f1, f2 = font(round(height * 0.40), b"Bold"), font(round(height * 0.25), b"SemiBold")
    t1, t2 = round(height * 0.035), round(height * 0.11)
    tmp = ImageDraw.Draw(Image.new("L", (1, 1)))
    tw = max(tracked_len(tmp, "NEELKANTHA", f1, t1), tracked_len(tmp, "STABILIZERS", f2, t2))
    gap = round(height * 0.26)
    img = Image.new("RGBA", (m.width + gap + round(tw) + 4, height), (0, 0, 0, 0))
    img.alpha_composite(m, (0, 0))
    d = ImageDraw.Draw(img)
    x = m.width + gap
    tracked(d, (x, round(height * 0.06)), "NEELKANTHA", f1, ink, t1)
    tracked(d, (x + 1, round(height * 0.60)), "STABILIZERS", f2, sub, t2)
    return img


def studio_bg(w, h):
    """Soft seamless studio sweep: white at the top, a light cool grey floor, a faint spotlight."""
    y = np.linspace(0, 1, h)[:, None]
    x = np.linspace(-1, 1, w)[None, :]
    top, floor = np.array([255, 255, 255.0]), np.array([233, 236, 240.0])
    t = np.clip((y - 0.35) / 0.65, 0, 1) ** 1.3
    base = top * (1 - t[..., None]) + floor * t[..., None]
    spot = np.exp(-((x / 0.9) ** 2 + ((y - 0.48) / 0.55) ** 2))[..., None]
    base = base * (0.975 + 0.025 * spot) + 6 * spot
    return Image.fromarray(np.clip(base, 0, 255).astype(np.uint8)).convert("RGBA")


def shadow_layer(alpha, pos, size, fade, canvas):
    """Contact shadow under the product: squashed silhouette + wide soft ellipse."""
    cw, ch = canvas
    w, h = size
    x0, y0 = pos
    lay = Image.new("L", (cw, ch), 0)
    if fade < 0.05:
        foot = alpha.resize((w, max(4, round(h * 0.035))))
        foot = foot.point(lambda v: v * 0.55)
        lay.paste(foot, (x0, y0 + h - foot.height // 2 - 2), foot)
        lay = lay.filter(ImageFilter.GaussianBlur(5))
    ell = Image.new("L", (cw, ch), 0)
    ImageDraw.Draw(ell).ellipse((x0 + w * 0.02, y0 + h - h * 0.035, x0 + w * 0.98, y0 + h + h * 0.05), fill=70 if fade < 0.05 else 40)
    ell = ell.filter(ImageFilter.GaussianBlur(max(14, w * 0.03)))
    return Image.fromarray(np.maximum(np.asarray(lay), np.asarray(ell)))


def place(bg, cut, box, base_y, center_x, fade):
    """Fit the cutout into box (w, h), stand it on base_y, add its shadow."""
    k = min(box[0] / cut.width, box[1] / cut.height)
    size = (round(cut.width * k), round(cut.height * k))
    prod = cut.resize(size, Image.LANCZOS)
    rgb = prod.convert("RGB").filter(ImageFilter.UnsharpMask(radius=1.2, percent=55, threshold=2))
    prod = Image.merge("RGBA", (*rgb.split(), prod.getchannel("A")))
    pos = (round(center_x - size[0] / 2), round(base_y - size[1]))
    sh = shadow_layer(prod.getchannel("A"), pos, size, fade, bg.size)
    bg = Image.composite(Image.new("RGBA", bg.size, (28, 32, 40, 255)), bg, sh)
    bg.alpha_composite(prod, pos)
    return bg


def studio(cut, fade, lockup):
    bg = place(studio_bg(W, H), cut, (W * 0.78, H * 0.70), H * 0.875, W / 2, fade)
    bg.alpha_composite(lockup, (W - lockup.width - 56, 112))  # clear of the 16:10 mobile card crop
    return bg.convert("RGB")


def placeholder(mark):
    """Studio background, brand lockup and a plain note, for products that have no photo yet."""
    bg = studio_bg(W, H)
    lock = brand_lockup(mark, 120)
    bg.alpha_composite(lock, ((W - lock.width) // 2, 400))
    d = ImageDraw.Draw(bg)
    f = font(40, b"Medium")
    t = "Product photo on request"
    d.text(((W - d.textlength(t, font=f)) / 2, 580), t, font=f, fill=(90, 92, 100))
    return bg.convert("RGB")


def save_sizes(im, slug, manifest, quality=80):
    w, h = im.size
    files = []
    for tw in sorted({min(x, w) for x in WIDTHS}):
        th = round(h * tw / w)
        name = f"{slug}-{tw}.webp"
        im.resize((tw, th), Image.LANCZOS).save(OUT / name, "WEBP", quality=quality, method=6)
        files.append({"file": name, "w": tw, "h": th})
    manifest[slug] = {"w": w, "h": h, "files": files}


def og_image(cut, lockup):
    """1200x630 share image: brand and headline on the left, product on the right."""
    bg = place(studio_bg(1200, 630), cut, (560, 450), 560, 1200 - 50 - 280, 0)
    bg.alpha_composite(lockup, (64, 64))
    d = ImageDraw.Draw(bg)
    f = font(58, b"Bold")
    d.text((64, 196), "Servo Voltage", font=f, fill=INK)
    d.text((64, 264), "Stabilizers", font=f, fill=INK)
    d.rectangle((64, 360, 136, 364), fill=GOLD)
    f2 = font(27, b"Medium")
    d.text((64, 390), "5 to 500 KVA, air and oil cooled", font=f2, fill=(70, 72, 80))
    d.text((64, 428), "Made in Odhav, Ahmedabad", font=f2, fill=(70, 72, 80))
    return bg.convert("RGB")


def main():
    import sys
    OUT.mkdir(parents=True, exist_ok=True)
    sys.path.insert(0, str(ROOT / "_build"))
    from logo_mark import build_mark
    gold_mark = build_mark(SRC / "company_logo.jpeg")
    info = json.loads((CUT / "info.json").read_text())
    lockup = brand_lockup(gold_mark, 50)
    manifest = {}

    for slug in MAP.values():
        cut = Image.open(CUT / f"{slug}.webp").convert("RGBA")
        save_sizes(studio(cut, info[slug]["fade"], lockup), slug, manifest)

    save_sizes(placeholder(gold_mark), NO_PHOTO, manifest)

    # Open Graph image (JPEG for WhatsApp/LinkedIn previews)
    og = og_image(Image.open(CUT / "oil-cooled-servo-stabilizer-200-500-kva.webp").convert("RGBA"), brand_lockup(gold_mark, 64))
    og.save(OUT / "og-servo-voltage-stabilizer.jpg", "JPEG", quality=86, optimize=True, progressive=True)

    # Logo files
    logo = Image.open(SRC / "company_logo.jpeg").convert("RGB")
    mark = logo.crop((250, 160, 830, 740))
    wide = logo.crop((80, 175, 1000, 585))  # monogram + name band, 920x410
    wide.resize((198, 88), Image.LANCZOS).save(OUT / "logo-wide.webp", "WEBP", quality=90)
    # Transparent gold monogram for the header and footer (no black box). 3x the 44px display height.
    gold_mark.resize((round(gold_mark.width * 132 / gold_mark.height), 132), Image.LANCZOS).save(OUT / "logo-mark.webp", "WEBP", quality=92, method=6)
    # 1x and 2x copies so normal screens do not download the 3x file (srcset in build.mjs).
    for h, name in ((44, "logo-mark-1x.webp"), (88, "logo-mark-2x.webp")):
        gold_mark.resize((round(gold_mark.width * h / gold_mark.height), h), Image.LANCZOS).save(OUT / name, "WEBP", quality=92, method=6)
    gold_mark.resize((round(gold_mark.width * 512 / gold_mark.height), 512), Image.LANCZOS).save(OUT / "logo-mark.png", optimize=True)
    mark.resize((180, 180), Image.LANCZOS).save(ROOT / "apple-touch-icon.png", optimize=True)
    mark.resize((48, 48), Image.LANCZOS).save(ROOT / "favicon.png", optimize=True)
    logo.resize((512, 512), Image.LANCZOS).save(OUT / "neelkantha-stabilizers-logo.jpg", "JPEG", quality=85)

    (ROOT / "_build" / "image-manifest.json").write_text(json.dumps(manifest, indent=1), newline="\n")
    print(f"{len(manifest)} images, {sum(len(v['files']) for v in manifest.values())} files")


if __name__ == "__main__":
    main()
