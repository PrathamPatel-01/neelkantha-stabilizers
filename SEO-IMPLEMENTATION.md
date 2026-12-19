# SEO audit implementation – neelkanthastabilizers.in

Audit: `neelkanthastabilizers.in-audit` (2026-12-19, health score 57/100). This file maps every task in its
`ACTION-PLAN.md` and every finding in `FULL-AUDIT-REPORT.md` to what was done. Implemented 2026-12-19.

Status key: **Done** = in this code, verified by `node _build/check.mjs` and a browser test ·
**Owner** = needs the client (a fact, a photo, a decision) · **Off-site** = done outside the code; step-by-step
instructions with ready-to-paste text are in `OFFSITE-SEO-PLAYBOOK.md`.

## Owner decisions taken on 2026-12-19

| Fact | Value now used everywhere |
|---|---|
| Founding year | 2023 |
| Address | F-112, Tirupati Akruti Industrial Estate, Nr. Abhi Shree Estate, GVMM, Odhav, Ahmedabad, Gujarat 382415 |
| Founder | Chintan Patel |
| Claims kept | 500+ units installed since 2023 · same-day installation in Ahmedabad · reply within 2 business hours |
| Claims removed | 3 unverified testimonials · AMC ₹2,000/yr with 2 free visits (plus, earlier: 10K+ customers, 1200 KVA, 24/7, BIS, ISO, 5 employees) |
| Homepage H1 | "Servo Voltage Stabilizer Manufacturer in Ahmedabad" with the agreed sub-heading and "Get a Quote (reply within 2 hours)" / "WhatsApp Us" buttons |

## Quick wins (days 1–7)

| # | Task | Status | Where / what |
|---|---|---|---|
| 1 | Stop the intermittent HTTP 500s; uptime monitor | **Off-site** (code part Done) | The new site is plain static files: no functions, forms or edge code that can fail. `_headers` adds caching so repeat visits barely touch the server. Netlify checks and the monitor: playbook §1. |
| 2 | Owner confirms facts | **Done** | Table above. Single source: `SITE` in `_build/data.mjs`. Remaining datasheet values: `CONTENT-CHECKLIST.md`. |
| 3 | Rename the Google Business Profile | **Off-site** | Playbook §3 (name, categories, description text). |
| 4 | Search Console, robots.txt, sitemap.xml | **Done** + **Off-site** | `robots.txt` and `sitemap.xml` (40 URLs) are generated on every build. GSC verification tag is in the homepage `<head>`. Submitting: playbook §2. |
| 5 | Title, description, H1, OG/Twitter | **Done** | Every page has its own title (≤ 60 chars) and description (70–155 chars), checked by `check.mjs`. OG and Twitter tags match the title. |
| 6 | Broken og:image; filenames without spaces | **Done** | OG image `og-servo-voltage-stabilizer.jpg` (1200×630) with `og:image:width/height`; product pages use their own photo. All images are hyphenated WebP. Old `/images/*.jpeg` URLs 301 to the new files (`_redirects`). |
| 7 | New JSON-LD (fixes 01 and 02) | **Done** | One `@graph` on every page: WebSite + LocalBusiness/Organization with `@id`, logo, geo, `hasMap`, `contactPoint`, `foundingDate` 2023, `founder` Chintan Patel, `areaServed`, `sameAs` (Instagram, Google Maps). Product ItemList on the homepage, a Product per product page, Service, Article (guides) and BreadcrumbList. No FAQPage, ratings or prices. |
| 8 | Performance quick fixes | **Done** | Font self-hosted and preloaded (no Google Fonts `@import` or request); Font Awesome replaced by inline SVG; `defer` on JS; width/height on every `<img>`; responsive WebP with `srcset`; `_headers` with 1-year cache for CSS, JS and fonts, 30 days for images, plus HSTS includeSubDomains, CSP, X-Content-Type-Options, X-Frame-Options, Referrer-Policy and Permissions-Policy. |
| 9 | Mobile UI fixes | **Done** | On phones the floating WhatsApp button is replaced by a bottom bar (Call / WhatsApp / Quote) that never covers content. Menu button is 44×44 px. Tap-to-call icon in the header. Label text uses #5b5b62 on white (6.7:1). Tested at 17 widths from 320 to 1920 px with no horizontal scroll. |

## Strategic investments (weeks 2–8)

| # | Task | Status | Where / what |
|---|---|---|---|
| 10 | Split into real pages | **Done** | 40 indexable URLs. Servo hub `/servo-voltage-stabilizer/` with category pages `/oil-cooled/`, `/air-cooled/`, `/three-phase/` and 8 product pages (single phase is `/single-phase-5-20-kva/`); `/transformers/isolation-transformer/`, `/transformers/auto-transformer/`; `/locations/ahmedabad/`; `/services/` + 3; `/industries/` + 6; `/guides/` + 5; About, Contact, FAQ, legal. Each has its own title, H1, spec or comparison table, photos and quote form. |
| 11 | Buyer-decision content | **Done** | `/guides/`: KVA calculator (working tool), servo vs static, air vs oil cooled, auto vs isolation, price factors. Each opens with a 51–59 word answer block. "How it works" and "±1% vs ±3%" answer blocks on the servo hub; variant sections (dimmerstat, single and three phase isolation) on the transformer pages. |
| 12 | Consistent citations | **Off-site** | Playbook §4 (IndiaMART, JustDial, TradeIndia, ExportersIndia, GlobalLinker, LinkedIn, Instagram) with the exact NAP block. Add each profile URL to `SITE.profiles` and it goes into `sameAs`. |
| 13 | Proof | **Done** (code) + **Owner** | Testimonials removed. New "Check us before you buy" section on Home and About (GST with portal link, visitable workshop, Google reviews link, 500+ installs, testing, Instagram). Founder named on About. Case studies: add real ones to `CASE_STUDIES` and they appear on Home and the matching industry page. Factory photos, certificates: `CONTENT-CHECKLIST.md`. |
| 14 | Review programme | **Off-site** | Playbook §5 (WhatsApp message to send after each installation, reply templates). |
| 15 | Industry pages | **Done** | CNC/VMC, textile, pharma, ceramic, **hospitals** and **lifts** (new), each with the problem, which stabilizer fits, a worked sizing example and products. A real case note per page renders once added to `CASE_STUDIES`. |
| 16 | Better quote form + GA4 events | **Done** | New fields: supply phase, input voltage range and application (plus KVA, product, city). All go into the WhatsApp message. `dataLayer` events: `generate_lead` (with product, phase, application), `call_click`, `whatsapp_click`, `email_click`, `kva_calculator_use`. GA4 triggers in GTM: playbook §2. |
| 17 | llms.txt, Content-Signal | **Done** / **Owner** | `llms.txt` is generated from the same data as the pages. Content-Signal is left as a commented line in `robots.txt` until the owner decides on AI training. |

## Category findings not covered above

| Finding | Status |
|---|---|
| Thin product content (one-line cards) | **Done**: every product has its own page with intro, spec table, features, applications, model table and FAQ. Missing datasheet values are listed per product in `CONTENT-CHECKLIST.md`. |
| Anchor-only internal links | **Done**: real links in the nav, footer, cards, breadcrumbs, related products, category and guide links. `check.mjs` fails on any broken internal link. |
| Heading skips | **Done**: `check.mjs` warns on skipped levels; none remain. |
| Brand spelling Neelkantha / Neelkanth | **Done**: `alternateName` in schema, mentioned in the footer and About. |
| `#pd-image` empty `src`, JS-only product views | **Done**: gone; all content is server-rendered HTML. |
| No map embed / directions | **Done**: map embed on Contact and Ahmedabad pages, directions link in the proof section. |
| Branded 404 | **Done**: `404.html`. |
| ISO badge, BIS claim | **Done**: removed until certificate numbers exist. |
| Gmail addresses | **Owner**: create `sales@neelkanthastabilizers.in`, then change `SITE.emails`. |
| Product rich results | **Owner**: Google shows Product snippets only with a price, rating or review. None is published, so Search Console may report "missing field offers". That is expected and does not affect ranking; it clears if the client publishes "from ₹…" prices. |
| Backlinks unmeasured | **Off-site**: playbook §2 (GSC Links report, Bing Webmaster) and §4 (directories). |
| Core Web Vitals unmeasured | **Off-site**: measure after launch (playbook §6). |

## How to verify

```bash
node _build/build.mjs   # regenerate every page, sitemap, robots, llms.txt, _headers, _redirects
node _build/check.mjs   # 0 errors required: links, images, titles, H1, canonicals, sitemap, JSON-LD, removed claims
python -m http.server 8765   # preview at http://127.0.0.1:8765/
```

After deploying, run the 30-day recheck in playbook §6 on **2027-01-18**.
