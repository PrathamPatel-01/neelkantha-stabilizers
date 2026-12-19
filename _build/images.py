"""Convert source photos in _build/source-images/ to hyphenated WebP files in assets/img/.

Run: python _build/images.py   (needs Pillow). Writes assets/img/*.webp, og image,
favicons and _build/image-manifest.json (sizes used by build.mjs).
"""
import json, pathlib
from PIL import Image, ImageOps

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = ROOT / "_build" / "source-images"
OUT = ROOT / "assets" / "img"
OUT.mkdir(parents=True, exist_ok=True)

MAP = {
    "Single phase sarvo voltage stabilizer Air cooled 5 kva 7.5 kva 10 kva 15 kva 20 kva.jpeg": "single-phase-servo-stabilizer-5-20-kva",
    "In door 10 kva to 50 kva.jpeg": "indoor-air-cooled-servo-stabilizer-10-50-kva",
    "10 kva upto 50 kva Air cooled servo voltage stabilizer indore type.jpeg": "air-cooled-servo-stabilizer-10-50-kva-indoor-cabinet",
    "Outdoor 10 to 50 kva IP 65.jpeg": "outdoor-ip65-servo-stabilizer-10-50-kva",
    "60 kva  70 kva 75 kva 80 kva Air cooled servo voltage stabilizer.jpeg": "air-cooled-servo-stabilizer-60-80-kva",
    "100 kva three phase servo voltage stabilizer.jpeg": "three-phase-servo-stabilizer-100-kva",
    "60 kva 70 kva 75 kva oil cooled servo voltage stabilizer.jpeg": "oil-cooled-servo-stabilizer-60-75-kva",
    "100 125 150 kva Three phase servo voltage stabilizer Oil COOLED.jpeg": "oil-cooled-servo-stabilizer-100-150-kva",
    "125 kva Three phase servo voltage stabilizer Oil COOLED.jpeg": "oil-cooled-servo-stabilizer-125-kva",
    "200 kva 300 kva 400 kva 450 kva 500 kva Three phase servo voltage stabilizer Oil COOLED.jpeg": "oil-cooled-servo-stabilizer-200-500-kva",
    "AUTO TRANSFORMER.jpeg": "auto-transformer",
    "ISOLATION TRANSFORMER.jpeg": "isolation-transformer",
    "125 kva Three phase isolation transformer 415v to 208v.jpeg": "isolation-transformer-125-kva-415v-208v",
}
WIDTHS = [480, 960, 1440]
manifest = {}

for src_name, slug in MAP.items():
    im = ImageOps.exif_transpose(Image.open(SRC / src_name)).convert("RGB")
    w, h = im.size
    sizes = sorted({min(x, w) for x in WIDTHS})
    files = []
    for tw in sizes:
        th = round(h * tw / w)
        name = f"{slug}-{tw}.webp"
        im.resize((tw, th), Image.LANCZOS).save(OUT / name, "WEBP", quality=78, method=6)
        files.append({"file": name, "w": tw, "h": th})
    manifest[slug] = {"w": w, "h": h, "files": files}

# Open Graph image (JPEG for WhatsApp/LinkedIn previews), 1200x630 cover crop of a real product photo
og = ImageOps.exif_transpose(Image.open(SRC / "60 kva 70 kva 75 kva oil cooled servo voltage stabilizer.jpeg")).convert("RGB")
ImageOps.fit(og, (1200, 630), Image.LANCZOS, centering=(0.5, 0.55)).save(OUT / "og-servo-voltage-stabilizer.jpg", "JPEG", quality=82, optimize=True, progressive=True)

# Logo mark: crop the NS monogram from the square logo
logo = Image.open(SRC / "company_logo.jpeg").convert("RGB")
mark = logo.crop((250, 160, 830, 740))
wide = logo.crop((80, 175, 1000, 585))  # monogram + name band, 920x410
wide.resize((198, 88), Image.LANCZOS).save(OUT / "logo-wide.webp", "WEBP", quality=90)
mark.resize((180, 180), Image.LANCZOS).save(ROOT / "apple-touch-icon.png", optimize=True)
mark.resize((48, 48), Image.LANCZOS).save(ROOT / "favicon.png", optimize=True)
logo.resize((512, 512), Image.LANCZOS).save(OUT / "neelkantha-stabilizers-logo.jpg", "JPEG", quality=85)

(ROOT / "_build" / "image-manifest.json").write_text(json.dumps(manifest, indent=1))
print(f"{len(manifest)} images, {sum(len(v['files']) for v in manifest.values())} files")
