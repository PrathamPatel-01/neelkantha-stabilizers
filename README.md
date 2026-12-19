# Neelkantha Stabilizers – website

Multi-page static website for **neelkanthastabilizers.in**, built from the
"Website Content & Advanced SEO Revamp Plan" (October 2026). Every product,
service, industry and location has its own pre-rendered page with its own title,
H1, meta description, canonical URL, Open Graph tags and JSON-LD schema.

## Edit content

All text lives in `_build/data.mjs` (products, services, industries, FAQs,
contact details). Change it, then rebuild:

```bash
node _build/build.mjs      # Node 18+; writes every page, sitemap.xml, robots.txt, 404.html
```

`CONTENT-CHECKLIST.md` is regenerated on every build. It lists the claims and
datasheet values that still need proof before they go on the site.

New product photos: drop them in `_build/source-images/`, add a line to the `MAP`
in `_build/images.py`, then run `python _build/images.py` (needs Pillow). It
writes hyphenated WebP files in three sizes to `assets/img/`.

## Preview locally

```bash
python -m http.server 8765    # from this folder, then open http://127.0.0.1:8765/
```

Links are root-relative (`/servo-voltage-stabilizer/`), so serve the folder at the
site root rather than opening the HTML files directly.

## Structure

| Path | What |
|------|------|
| `index.html`, `*/index.html` | Generated pages (do not edit by hand) |
| `assets/css/site.css` | All styles (design tokens at the top) |
| `assets/js/site.js` | Menu, product filter, gallery, quote form, analytics events |
| `assets/img/` | Optimised WebP images, OG image, logo |
| `_build/` | Generator, content, image script, original photos |

## Quote form

The form validates the name and phone, then opens WhatsApp (+91 93160 42665)
with every detail filled in and sends the visitor to `/thank-you/`. That page
offers WhatsApp, email and call buttons with the same details in case the
pop-up was blocked. GA4 events pushed to `dataLayer`: `generate_lead`,
`call_click`, `whatsapp_click`, `email_click`. Set up matching triggers in GTM
(container GTM-PWV8RXHC).

## After deploying

1. Submit `https://neelkanthastabilizers.in/sitemap.xml` in Google Search Console and Bing Webmaster Tools.
2. Make sure the host serves `404.html` for missing pages (GitHub Pages and Netlify do this automatically).
3. Work through `CONTENT-CHECKLIST.md`.
