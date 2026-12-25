# Neelkantha Stabilizers – website

Multi-page static website for **neelkanthastabilizers.in**. Every product, category, service, industry, guide
and location has its own pre-rendered page with its own title, H1, meta description, canonical URL,
Open Graph tags and JSON-LD. The SEO audit of 2026-12-19 is implemented: see `SEO-IMPLEMENTATION.md`
for the item-by-item status and `OFFSITE-SEO-PLAYBOOK.md` for the steps outside the code.

## Edit content

All text lives in `_build/data.mjs`:

| Export | What |
|---|---|
| `SITE` | Name, address, phones, founder, founding year, Google Maps links, profile URLs (`profiles` → schema `sameAs`) |
| `PRODUCTS` | 10 product pages (specs, features, models, FAQs, extra `sections`) |
| `CATEGORIES` | Oil cooled, air cooled and three phase category pages |
| `GUIDES` | Buying guides (answer block, sections, comparison table, FAQs); `calculator: true` adds the KVA calculator |
| `SERVICES`, `INDUSTRIES`, `INDUSTRY_CARDS`, `AHMEDABAD_AREAS`, `FAQ` | Service, industry, location and FAQ content |
| `TESTIMONIALS`, `CASE_STUDIES` | Empty on purpose. Add only real, permitted entries; they then appear on the site automatically. |

Then rebuild and check:

```bash
node _build/build.mjs   # Node 18+; writes every page, sitemap.xml, robots.txt, llms.txt, _headers, _redirects, 404.html, CONTENT-CHECKLIST.md
node _build/check.mjs   # must report 0 errors: links, images, titles, H1, canonicals, sitemap, JSON-LD, removed claims
```

`CONTENT-CHECKLIST.md` is regenerated on every build. It lists what the owner confirmed and the values
that still need proof before they go on the site. Never publish a number or claim that is not confirmed.

Product images are studio shots made from the real photos: the product is cut out of its background,
upscaled, colour-corrected and placed on a clean white-grey studio background with a floor shadow and a
small Neelkantha Stabilizers mark (4:3, like the product cards). Sources are the owner's product renders
(`_build/source-images/*-studio.webp`), cleaned of the AI mark, other brands, and any rating plate or
display reading that disagrees with the product page. A product with no photo shows `photo-on-request`,
never another product's picture.

New product photo:
1. Drop it in `_build/source-images/` and add a line to the `MAP` in `_build/images.py`.
2. `python _build/cutouts.py <slug>`: cuts it out once (needs `pip install rembg torch transformers`;
   the first run downloads about 1 GB of models; a GPU helps). If the product is cut off by the photo
   frame, add a fix for it in `FIX` in that file. Check the result in `_build/source-images/cutouts/`.
3. `python _build/images.py` (needs Pillow and numpy): writes the studio WebP files in three sizes,
   the OG image and logos to `assets/img/`. Then run the build and the check.

## Preview locally

```bash
python -m http.server 8765    # from this folder, then open http://127.0.0.1:8765/
```

Links are root-relative (`/servo-voltage-stabilizer/`), so serve the folder at the site root rather than
opening the HTML files directly. `_headers` and `_redirects` only work on Netlify.

## Structure

| Path | What |
|---|---|
| `index.html`, `*/index.html` | Generated pages (do not edit by hand) |
| `assets/css/site.css` | All styles (design tokens at the top) |
| `assets/js/site.js` | Menu, product filter, gallery, quote form, KVA calculator, analytics events |
| `assets/img/` | Optimised WebP images, OG image, logo |
| `assets/fonts/` | Inter variable font (SIL Open Font License), self-hosted |
| `_headers`, `_redirects` | Netlify caching, security headers, old-URL redirects (generated) |
| `robots.txt`, `sitemap.xml`, `llms.txt` | Generated crawler files |
| `_build/` | Generator, content, checks, image script, original photos (blocked from the public site by `_redirects`) |

## Quote form

The form validates the name and phone, then opens WhatsApp (+91 93160 42665) with every detail filled in
(name, phone, email, city, KVA, phase, input voltage range, application, product, message) and sends the
visitor to `/thank-you/`. That page offers WhatsApp, email and call buttons with the same details in case the
pop-up was blocked. Events pushed to `dataLayer`: `generate_lead`, `call_click`, `whatsapp_click`,
`email_click`, `kva_calculator_use`. Set up matching triggers in GTM (container GTM-PWV8RXHC); see the playbook.

## Deploy

Netlify, publish directory = this folder's root, no build command (the generated files are committed).
After deploying, follow `OFFSITE-SEO-PLAYBOOK.md` §1–2: Search Console, sitemap, uptime monitor.
