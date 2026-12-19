# Off-site SEO playbook – Neelkantha Stabilizers

These steps can't be done in code. Work through them in order after the new site is live. Every value
below matches the website exactly; keep it identical everywhere (Google treats small differences as different businesses).

## The NAP block (copy this everywhere)

```
Name:     Neelkantha Stabilizers
Address:  F-112, Tirupati Akruti Industrial Estate, Nr. Abhi Shree Estate, GVMM, Odhav, Ahmedabad, Gujarat 382415, India
Phone:    +91 93160 42665  (second line: +91 76005 83667)
Website:  https://neelkanthastabilizers.in/
Email:    sales.neelkanthastabilizers@gmail.com   (switch to sales@neelkanthastabilizers.in once created)
Hours:    Monday–Saturday, 9:00 AM – 7:00 PM
Founded:  2023
Owner:    Chintan Patel
GSTIN:    24ECWPP9663N1ZA
```

Short description (use on directories, Instagram bio, LinkedIn tagline):

> Servo voltage stabilizer manufacturer in Odhav, Ahmedabad. Air and oil cooled stabilizers from 5 to 500 KVA, auto and isolation transformers, installation and AMC.

## 1. Hosting: stop the HTTP 500s (audit task 1)

1. **Deploy the new site.** The audit's 500 errors came from the old site. The new one is static files only, so there is no server code left to fail.
2. **Netlify → Site configuration → Build & deploy:** publish directory = the repository root (where `index.html` is), build command empty. The `_headers` and `_redirects` files in the root are picked up automatically.
3. **Netlify → Logs → Deploys:** the latest deploy must say *Published* with no warnings about `_redirects` or `_headers`.
4. **Netlify → Domain management:** both `neelkanthastabilizers.in` and `www` show *Netlify DNS* or *Pending → Verified*, and HTTPS shows a valid certificate. If the apex domain uses an external DNS provider, make sure its A record matches the value Netlify shows there (an old record is a common cause of intermittent 5xx).
5. **Netlify → Usage / Team billing:** confirm the site is not over its bandwidth or request limits.
6. **Uptime monitor:** create a free account at an uptime service (for example UptimeRobot or Better Stack), add an HTTP(S) monitor for `https://neelkanthastabilizers.in/` at the shortest interval your plan allows (the audit's target is 1 minute), and alerts to the owner's phone and email.
7. **Check:** 14 days with zero 5xx in Search Console → Settings → Crawl stats, and uptime above 99.9%.

## 2. Search Console, Bing and analytics (audit task 4, 16)

1. **Google Search Console:** add a *URL-prefix* property for `https://neelkanthastabilizers.in/`. Choose *HTML tag*: the tag is already in the homepage, so click Verify. (Or add a *Domain* property with a DNS TXT record if you control DNS.)
2. **Sitemaps:** submit `https://neelkanthastabilizers.in/sitemap.xml`. Status must be *Success* with 40 discovered URLs.
3. **URL Inspection → Request indexing** for these first (one per day is enough): `/`, `/servo-voltage-stabilizer/`, `/servo-voltage-stabilizer/oil-cooled/`, `/servo-voltage-stabilizer/three-phase/`, `/transformers/isolation-transformer/`, `/transformers/auto-transformer/`, `/locations/ahmedabad/`, `/guides/servo-stabilizer-kva-calculator/`.
4. **Bing Webmaster Tools:** sign in, choose *Import from Google Search Console*. This also covers Microsoft Copilot, which uses the Bing index.
5. **Rich Results Test** (search.google.com/test/rich-results) on the homepage: *LocalBusiness* valid. On a product page: *Product* will show "missing offers" until a price is published; that is expected.
6. **Google Tag Manager (GTM-PWV8RXHC):** create *Custom Event* triggers for `generate_lead`, `call_click`, `whatsapp_click`, `email_click` and `kva_calculator_use`, and a *GA4 Event* tag for each. Mark `generate_lead`, `call_click` and `whatsapp_click` as key events in GA4. Test with GTM Preview.
7. If you add any other tag in GTM (for example a Meta Pixel), add its domains to the `Content-Security-Policy` in `_build/build.mjs`, rebuild and redeploy, or the browser will block it.

## 3. Google Business Profile (audit task 3)

**Rename first:** the current name contains keywords ("… | servo Stabilizer Manufacturer And service in Ahmedabad Gujarat India"), which breaks Google's rules and risks suspension.

| Field | Value |
|---|---|
| Business name | `Neelkantha Stabilizers` (nothing else) |
| Primary category | The closest of: *Electrical equipment manufacturer* or *Voltage stabilizer supplier* (pick from Google's list) |
| Additional categories | *Transformer supplier*, *Electrical repair shop* (only if repairs are offered), *Electrical equipment supplier* |
| Address | The NAP address above, exactly |
| Service area | Ahmedabad, Gandhinagar, and the Gujarat districts you really serve |
| Phone | +91 93160 42665 |
| Website | https://neelkanthastabilizers.in/ |
| Hours | Mon–Sat 9:00–19:00, Sunday closed |
| Opening date | 2023 |

Description (under 750 characters):

> Neelkantha Stabilizers manufactures servo voltage stabilizers at our workshop in Odhav, Ahmedabad. We build single phase stabilizers from 5 to 20 KVA and three phase stabilizers from 10 to 500 KVA, air cooled and oil cooled, plus auto transformers and isolation transformers to your KVA and voltage ratio. Every unit is load-tested before dispatch. We help you size the KVA from your load list, install and commission the stabilizer, with same-day installation available in Ahmedabad, and support it with AMC, spares and repair. We serve factories, CNC workshops, textile and pharma units, hospitals, lifts, shops and homes across Gujarat and dispatch across India.

**Products** (add each with a photo from `assets/img/` and a link to its page): the 8 servo models, auto transformer, isolation transformer.
**Services:** Custom stabilizer design, Installation and commissioning, AMC and repair.
**Photos:** logo, workshop exterior with signage, workshop interior, testing, 10+ product photos. Add new ones every month.
**Posts:** one a month: a new installation (with the customer's permission), a guide link, or a product.

## 4. Citations and profiles (audit task 12)

Use the NAP block and short description above, the same logo and the website link on each.

| Platform | Action |
|---|---|
| IndiaMART | Create or claim the seller profile. Add all products with photos and links to their pages on the site. |
| JustDial | Create or claim the listing. Category: Servo Voltage Stabilizer Manufacturers. |
| TradeIndia | **Fix the address**: it shows Vastral Road 382418; change to the Odhav address. Check the founding year shows 2023. |
| ExportersIndia | Fix the Vastral address to Odhav; add the website. |
| GlobalLinker | Change "established April 2024" to 2023; owner Chintan Patel is already correct. |
| LinkedIn | Create a **company page** "Neelkantha Stabilizers" (website, Odhav address, founded 2023). Chintan Patel adds it as his current employer. |
| Instagram (`neelkanthastabilizers1998`) | Put the website in the bio and the short description. If "1998" is not meaningful, consider a handle without it, since the site says 2023. |
| Facebook | Optional: a page with the same NAP. |
| Bing Places | Import from Google Business Profile. |

After each profile is live, add its URL to `SITE.profiles` in `_build/data.mjs`, run `node _build/build.mjs` and redeploy. The URL then appears in the site's `sameAs` schema, which helps Google and AI assistants tell this company apart from similarly named firms.

## 5. Reviews (audit task 14)

1. In the Business Profile dashboard, click **Ask for reviews** and copy the short review link.
2. After every installation, send the customer this WhatsApp message (from the business phone):

> Namaste {name}, thank you for choosing Neelkantha Stabilizers. Your {KVA} stabilizer is installed and tested. If you are happy with our work, could you leave us a short review on Google? It helps other businesses find us: {review link}. – Chintan Patel, Neelkantha Stabilizers

3. Reply to every review within 2 days. Positive: thank them by name and mention the product. Negative: apologise, give the phone number and fix it offline.
4. Never offer discounts or gifts for reviews, and never write reviews yourselves (both break Google's rules).
5. With the customer's written permission, add strong reviews as testimonials (name, company, date) to `TESTIMONIALS` in `_build/data.mjs`, and real jobs to `CASE_STUDIES`.

## 6. 30-day recheck: 2027-01-18

1. **Uptime:** zero 5xx in GSC Crawl stats; monitor above 99.9%.
2. **Indexing:** `/robots.txt` and `/sitemap.xml` return 200; sitemap *Success*; at least 6 pages show "URL is on Google".
3. **Structured data:** Rich Results Test valid for LocalBusiness; Schema Markup Validator (validator.schema.org) clean for the Product list on the homepage.
4. **Performance:** PageSpeed Insights (mobile) for `/`, a product page and a guide: LCP under 2.5 s, INP under 200 ms, CLS under 0.1.
5. **Re-run these searches** and note whether the brand appears and whether neelkanthastabilizers.in is cited:
   - servo stabilizer manufacturer Ahmedabad
   - Neelkantha Stabilizers Ahmedabad
   - oil cooled servo stabilizer manufacturer Ahmedabad Gujarat
   - Neelkantha Stabilizers IndiaMART OR JustDial OR TradeIndia Odhav Ahmedabad
   - "neelkanthastabilizers" servo voltage stabilizer 9316042665
   - best voltage stabilizer manufacturer for CNC machines Gujarat
6. **Targets:** domain cited in 2 of 6 searches; one founding year and address across the top 5 brand results; impressions for at least 5 non-brand queries in GSC.
7. **Drift baseline:** after launch, run `/seo drift baseline https://neelkanthastabilizers.in/` so future changes can be compared.
