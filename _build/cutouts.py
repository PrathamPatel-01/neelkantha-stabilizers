"""Cut each product out of its workshop photo, once, for the studio images.

Writes _build/source-images/cutouts/<slug>.webp (RGBA, colour-corrected, long side <= 1800 px).
images.py then places these cutouts on a clean studio background. Run this only when a
product photo is added or replaced; the cutouts are kept in the repo so the normal build
needs nothing but Pillow.

Needs: pip install rembg torch transformers  (downloads BiRefNet ~930 MB and Swin2SR ~50 MB
on first run; a CUDA GPU makes the upscale take seconds instead of minutes).

Run: python _build/cutouts.py            (all photos)
     python _build/cutouts.py <slug> ...  (only these)
Add --cache <dir> to reuse masks (<name>.mask.png) and 4x upscales (<name>.png) from a folder.
"""
import json, sys, pathlib
import numpy as np
from PIL import Image, ImageOps, ImageFilter, ImageEnhance

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = ROOT / "_build" / "source-images"
OUT = SRC / "cutouts"
sys.path.insert(0, str(ROOT / "_build"))
from images import MAP  # noqa: E402  (source photo name -> slug)

# Per-photo fixes, in source-photo pixels.
#   fade: fraction of the product height to fade out at the bottom (product cut by the photo frame)
#   cut_below: drop everything under this row (cables running out of the frame)
#   extend_top: rows to add above the top edge (cabinet top touches the frame)
FIX = {
}
MAX_SIDE = 1800


def get_mask(name, im, cache):
    if cache and (cache / f"{pathlib.Path(name).stem}.mask.png").exists():
        return Image.open(cache / f"{pathlib.Path(name).stem}.mask.png").convert("L")
    from rembg import remove, new_session
    global _SESSION
    if "_SESSION" not in globals():
        _SESSION = new_session("birefnet-general")
    return remove(im, session=_SESSION, only_mask=True)


def get_upscale(name, im, cache):
    if cache and (cache / f"{pathlib.Path(name).stem}.png").exists():
        return Image.open(cache / f"{pathlib.Path(name).stem}.png").convert("RGB")
    import torch
    from transformers import Swin2SRForImageSuperResolution
    global _SR
    if "_SR" not in globals():
        _SR = Swin2SRForImageSuperResolution.from_pretrained("caidas/swin2SR-realworld-sr-x4-64-bsrgan-psnr")
        _SR = (_SR.half().cuda() if torch.cuda.is_available() else _SR.float()).eval()
    dev, dt = next(_SR.parameters()).device, next(_SR.parameters()).dtype
    a = np.asarray(im).astype(np.float32) / 255
    H, W, _ = a.shape
    out = np.zeros((H * 4, W * 4, 3), np.float32)
    tile, pad = 256, 16
    for y in range(0, H, tile):
        for x in range(0, W, tile):
            y0, x0, y1, x1 = max(0, y - pad), max(0, x - pad), min(H, y + tile + pad), min(W, x + tile + pad)
            t = torch.from_numpy(a[y0:y1, x0:x1]).permute(2, 0, 1)[None].to(dev, dt)
            h, w = t.shape[2:]
            t = torch.nn.functional.pad(t, (0, (8 - w % 8) % 8, 0, (8 - h % 8) % 8), mode="reflect")
            with torch.no_grad():
                r = _SR(pixel_values=t).reconstruction[0, :, : h * 4, : w * 4].float().clamp(0, 1).permute(1, 2, 0).cpu().numpy()
            th, tw = min(tile, H - y), min(tile, W - x)
            out[y * 4:(y + th) * 4, x * 4:(x + tw) * 4] = r[(y - y0) * 4:(y - y0 + th) * 4, (x - x0) * 4:(x - x0 + tw) * 4]
    return Image.fromarray((out * 255 + 0.5).astype(np.uint8))


def keep_main_parts(m):
    """Drop specks: keep connected parts at least 1.5% the size of the largest."""
    from scipy import ndimage
    lab, n = ndimage.label(m > 0.5)
    if n < 2:
        return m
    sizes = ndimage.sum(np.ones_like(lab), lab, range(1, n + 1))
    keep = np.isin(lab, [i + 1 for i, s in enumerate(sizes) if s >= sizes.max() * 0.015])
    keep = ndimage.binary_dilation(keep, iterations=6)
    return m * keep


def correct(rgb, alpha):
    """Neutral white balance on the grey/white cabinet paint, gentle levels and colour."""
    a = np.asarray(rgb).astype(np.float32)
    sel = np.asarray(alpha) > 230
    px = a[sel]
    mx, mn = px.max(1), px.min(1)
    neutral = px[(mx > 120) & ((mx - mn) < 0.12 * mx + 4)]
    if len(neutral) > 500:
        mean = neutral.mean(0)
        gain = np.clip(mean.mean() / mean, 0.92, 1.08)
        a *= 1 + 0.8 * (gain - 1)
    lum = (a[sel] @ [0.299, 0.587, 0.114])
    lo, hi = np.percentile(lum, 0.5), np.percentile(lum, 99.6)
    lo, hi = min(lo, 40), max(hi, 200)
    a = (a - lo) * (250 - 6) / (hi - lo) + 6
    im = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))
    im = ImageEnhance.Contrast(im).enhance(1.05)
    return ImageEnhance.Color(im).enhance(1.08)


def build(name, slug, cache=None):
    fix = FIX.get(name, {})
    src = ImageOps.exif_transpose(Image.open(SRC / name)).convert("RGB")
    w, h = src.size
    mask = get_mask(name, src, cache)
    # Small phone photos are upscaled 4x; large studio renders are used as they are.
    big = src if max(w, h) >= 1800 else get_upscale(name, src, cache)
    s = big.width / w
    m = np.asarray(mask.resize(big.size, Image.BILINEAR)).astype(np.float32) / 255
    m = np.clip((m - 0.15) / 0.7, 0, 1)
    m = keep_main_parts(m)
    if "cut_below" in fix:
        y = int(fix["cut_below"] * s)
        ramp = np.clip((y - np.arange(m.shape[0])) / (14 * s), 0, 1)
        m *= ramp[:, None]
    am = Image.fromarray((m * 255).astype(np.uint8))
    # pull the edge in about 1 source pixel so no background colour fringes the product
    am = am.filter(ImageFilter.MinFilter(5 if s >= 2 else 3)).filter(ImageFilter.GaussianBlur(1.4 if s >= 2 else 0.8))
    rgb = big
    if fix.get("extend_top"):
        n = int(fix["extend_top"] * s)
        rgb2 = Image.new("RGB", (rgb.width, rgb.height + n))
        rgb2.paste(rgb, (0, n))
        strip = rgb.crop((0, 2 * int(s), rgb.width, 3 * int(s))).resize((rgb.width, n))
        rgb2.paste(strip, (0, 0))
        # a thin darker lip so the cabinet top reads as an edge
        lip = ImageEnhance.Brightness(rgb2.crop((0, 0, rgb.width, max(2, n // 5)))).enhance(0.86)
        rgb2.paste(lip, (0, 0))
        a2 = Image.new("L", rgb2.size, 0)
        a2.paste(am, (0, n))
        a2.paste(am.crop((0, 3 * int(s), am.width, 4 * int(s))).resize((am.width, n)), (0, 0))
        rgb, am = rgb2, a2
    bbox = am.point(lambda v: 255 if v > 8 else 0).getbbox()
    rgb, am = rgb.crop(bbox), am.crop(bbox)
    if fix.get("fade"):
        H = am.height
        f = int(H * fix["fade"])
        ramp = np.ones(H, np.float32)
        ramp[H - f:] = np.linspace(1, 0, f) ** 1.4
        am = Image.fromarray((np.asarray(am).astype(np.float32) * ramp[:, None]).astype(np.uint8))
    rgb = correct(rgb, am)
    k = min(1, MAX_SIDE / max(rgb.size))
    size = (round(rgb.width * k), round(rgb.height * k))
    out = rgb.resize(size, Image.LANCZOS).convert("RGBA")
    out.putalpha(am.resize(size, Image.LANCZOS))
    OUT.mkdir(exist_ok=True)
    out.save(OUT / f"{slug}.webp", "WEBP", quality=93, method=6)
    return out


if __name__ == "__main__":
    args = sys.argv[1:]
    cache = None
    if "--cache" in args:
        i = args.index("--cache")
        cache = pathlib.Path(args[i + 1])
        del args[i:i + 2]
    info_path = OUT / "info.json"
    info = json.loads(info_path.read_text()) if info_path.exists() else {}
    for name, slug in MAP.items():
        if args and slug not in args:
            continue
        out = build(name, slug, cache)
        info[slug] = {"source": name, "fade": FIX.get(name, {}).get("fade", 0)}
        print(slug, out.size, flush=True)
    info_path.write_text(json.dumps(info, indent=1, sort_keys=True) + "\n", newline="\n")
