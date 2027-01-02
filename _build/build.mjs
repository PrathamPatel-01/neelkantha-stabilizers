// Static site generator for neelkanthastabilizers.in (no dependencies).
// Usage: node _build/build.mjs   → writes every page as <path>/index.html in the repo root,
// plus sitemap.xml, robots.txt, 404.html and CONTENT-CHECKLIST.md.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SITE, FAQ, PRODUCTS, SERVICES, INDUSTRIES, INDUSTRY_CARDS, TESTIMONIALS, CASE_STUDIES, AHMEDABAD_AREAS, CATEGORIES, GUIDES } from './data.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MANIFEST = JSON.parse(readFileSync(path.join(ROOT, '_build/image-manifest.json'), 'utf8'));
const BUILD_DATE = new Date().toISOString().slice(0, 10);
// Date the page copy last changed: shown as "Updated" on guides and "Last updated" on legal pages. Change it when you edit text.
const CONTENT_UPDATED = '2026-12-25';
const CONTENT_UPDATED_LABEL = new Date(`${CONTENT_UPDATED}T12:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
const YEAR = new Date().getFullYear();
const ASSET_V = Date.now().toString(36);
// Chrome/Edge start loading an internal page when the visitor hovers or presses its link,
// so the click opens it at once. Browsers without support ignore this. Never the thank-you page.
const SPECULATION = {
  prerender: [{
    where: { and: [
      { href_matches: '/*' },
      { not: { href_matches: '/thank-you/*' } },
      { not: { selector_matches: '[rel~="nofollow"], [target="_blank"], [download]' } },
    ] },
    eagerness: 'moderate',
  }],
};
// Runs inline right after the loader markup, before the page content:
// - moving between our own pages: hide the loader at once;
// - otherwise: while the loader shows, the browser's jump back to the old scroll position on reload
//   is instant (no smooth scroll sliding behind the glass), and wheel/touch/keys cannot scroll the page.
//   site.js calls nsUnlockInput() when it hides the loader; the scroll style returns after the load event.
const LOADER_JS = `(function(){var d=document,h=d.documentElement,l=d.getElementById('ns-loader');
try{var n=performance.getEntriesByType('navigation')[0];if((!n||n.type!=='reload')&&d.referrer&&d.referrer.indexOf(location.origin+'/')===0){l.classList.add('is-hidden');return}}catch(e){}
h.classList.add('ns-loading');
var K={32:1,33:1,34:1,35:1,36:1,37:1,38:1,39:1,40:1},o={passive:false},T=['wheel','touchmove','keydown'];
function stop(e){if(e.type!=='keydown'||K[e.keyCode])e.preventDefault()}
T.forEach(function(t){addEventListener(t,stop,o)});
window.nsUnlockInput=function(){T.forEach(function(t){removeEventListener(t,stop,o)})};
function done(){setTimeout(function(){h.classList.remove('ns-loading')},150)}
if(d.readyState==='complete')done();else addEventListener('load',done);
setTimeout(function(){window.nsUnlockInput();h.classList.remove('ns-loading')},5000)})();`;
// Brand loader: shown when a visitor arrives from outside the site or reloads, never when moving
// between our own pages (those fade in place). site.js hides it; CSS hides it anyway after a few
// seconds in case site.js fails to load.
const LOADER = `<div class="ns-loader-screen" id="ns-loader" role="status" aria-label="Loading">
  <div class="ns-loader" aria-hidden="true">
    <div class="ns-ring-outer"></div>
    <div class="ns-ring-inner"></div>
    <div class="ns-core"><svg class="ns-bolt" viewBox="0 0 24 24" focusable="false"><path d="M13.5 2 4.5 13h6.5l-1 9 9.5-11h-6.5l.5-9z"/></svg></div>
  </div>
  <div class="ns-text" aria-hidden="true">
    <p class="ns-brand">Neelkantha</p>
    <p class="ns-sub">servo stabilizer</p>
  </div>
  <p class="ns-status" aria-hidden="true">Powering steady voltage</p>
</div>
<script>${LOADER_JS}</script>`;

// ---------- helpers ----------
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// Shown email: on a narrow screen it may wrap only after the @, never in the middle of a word.
const mailText = (e) => esc(e).replace('@', '@<wbr>');
const plain = (html) => String(html).replace(/<[^>]+>/g, '');
const abs = (p) => SITE.origin + p;
const productBy = (slug) => {
  const p = PRODUCTS.find((x) => x.slug === slug);
  if (!p) throw new Error(`Unknown product ${slug}`);
  return p;
};
const productUrl = (p) => (p.group === 'servo' ? `/servo-voltage-stabilizer/${p.slug}/` : `/transformers/${p.slug}/`);
const industryBy = (slug) => INDUSTRIES.find((x) => x.slug === slug);
const waLink = (text) => `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(text)}`;
// Both numbers and both emails, each on one line with a small label (Sales / Office) after it.
const phoneLines = () => SITE.phones.map((ph) => `<span class="ct-line"><a href="tel:${ph.tel}">${ph.label}</a><span class="ct-role">${ph.role}</span></span>`).join('');
const emailLines = () => SITE.emails.map((em, i) => `<span class="ct-line"><a href="mailto:${em}">${mailText(em)}</a><span class="ct-role">${SITE.emailRoles[i]}</span></span>`).join('');

const HANDSET = 'M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z';
const ICONS = {
  // Handset with two signal waves.
  phone: `<path d="${HANDSET}"/><path d="M15.05 5A5 5 0 0 1 19 8.95M15.05 1A9 9 0 0 1 23 8.94"/>`,
  // WhatsApp mark, drawn for this site: a line speech bubble with a solid handset inside.
  whatsapp: `<path d="M7.2 18.5A8.5 8.5 0 1 0 5 16.3L3.3 20.4z"/><path d="${HANDSET}" transform="translate(6.72 6.22) scale(.44)" fill="currentColor" stroke="none"/>`,
  // mail, pin, clock and truck: the owner's icon set, redrawn on this 24 grid at the site line weight.
  mail: '<rect x="2.2" y="5" width="19.6" height="13.4" rx="1.7"/><path d="M3.2 5.8 12 13.6l8.8-7.8M3 17.4l5.8-6.7M21 17.4l-5.8-6.7"/>',
  pin: '<path d="M12 22.41C8.27 16.67 4.5 13.66 4.24 9.92A7.78 7.78 0 1 1 19.76 9.92C19.5 13.66 15.73 16.67 12 22.41Z"/><circle cx="12" cy="9.32" r="2.8"/>',
  clock: '<circle cx="12" cy="12" r="10"/><path d="M12 7v5.25l3.26 2.29"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  arrow: '<path d="M5 12h14M12 5l7 7-7 7"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  close: '<path d="M18 6 6 18M6 6l12 12"/>',
  chevron: '<path d="m6 9 6 6 6-6"/>',
  zap: '<path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z"/>',
  shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
  truck: '<path d="M15.69 16.75V6.27a1 1 0 0 0-1-1H2a1 1 0 0 0-1 1V16a.75.75 0 0 0 .75.75h1.21M7.36 16.75h9.86M21.62 16.75h.62a.75.75 0 0 0 .75-.75v-2.18q0-1-.5-1.86l-2.01-3.45q-.5-.86-1.5-.86h-3.29M17.6 7.65v4.75h5.1"/><circle cx="5.16" cy="16.75" r="2.2"/><circle cx="19.42" cy="16.75" r="2.2"/>',
  tool: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>',
  layers: '<path d="m12 2 10 5-10 5L2 7z"/><path d="m2 17 10 5 10-5M2 12l10 5 10-5"/>',
  cpu: '<rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><path d="M9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 14h3M1 9h3M1 14h3"/>',
  box: '<path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><path d="M3.3 7 12 12l8.7-5M12 22V12"/>',
  plus: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M12 8v8M8 12h8"/>',
  droplet: '<path d="M12 2.7 17.7 8.3a8 8 0 1 1-11.3 0z"/>',
  thermo: '<path d="M14 14.76V3.5a2.5 2.5 0 0 0-5 0v11.26a4.5 4.5 0 1 0 5 0z"/>',
  monitor: '<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/>',
  activity: '<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>',
  award: '<circle cx="12" cy="8" r="7"/><path d="M8.2 13.9 7 23l5-3 5 3-1.2-9.1"/>',
  chat: '<path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/>',
  instagram: '<rect x="1.5" y="1.5" width="21" height="21" rx="6"/><circle cx="12" cy="12" r="5"/><circle cx="18.5" cy="5.5" r="1.4" fill="currentColor" stroke="none"/>',
  // LinkedIn "in" mark, drawn as a line icon to sit next to Instagram.
  linkedin: '<path fill="currentColor" stroke="none" fill-rule="evenodd" d="M5.5 1h13A4.5 4.5 0 0 1 23 5.5v13a4.5 4.5 0 0 1-4.5 4.5h-13A4.5 4.5 0 0 1 1 18.5v-13A4.5 4.5 0 0 1 5.5 1zM5.67 8.16a1.66 1.66 0 1 0 3.32 0a1.66 1.66 0 1 0-3.32 0zM5.67 11.07h3.32v8.3H5.67zM10.86 19.37V11.07h2.94v1.23C14.4 11.3 15.5 10.85 16.8 10.85c1.9 0 2.78 1.25 2.78 3.55v4.97h-3.11V14.9c0-1-.37-1.55-1.22-1.55s-1.28.6-1.28 1.55v4.47z"/>',
  pause: '<path d="M8 5v14M16 5v14"/>',
  play: '<path d="M7 4v16l13-8z"/>',
  gauge: '<path d="M12 14l4-4"/><path d="M3.34 19a10 10 0 1 1 17.32 0"/>',
  // Owner-supplied line icons (industries, trust block, product types, factory) and matching icons drawn in the same style, on this 24 grid. Drawn for a 1.5 stroke.
  'ind-cnc': '<path d="M3.6 2.4V4.4H14V2.4M5.4 4.4V7.9H12.2V4.4M6.9 7.9V9.6L8.8 11.8 10.7 9.6V7.9M8.8 11.8V16.4M5.2 14.9 6.5 16.2M12.4 14.9 11.1 16.2"/><path d="M2.3 17.7H6.8L7.6 19.2H10L10.8 17.7H21.2V22H2.3Z"/><path d="M16.36 8.67L16.58 7.48 18.22 7.48 18.44 8.67 18.8 8.82 19.8 8.14 20.96 9.3 20.28 10.3 20.43 10.66 21.62 10.88 21.62 12.52 20.43 12.74 20.28 13.1 20.96 14.1 19.8 15.26 18.8 14.58 18.44 14.73 18.22 15.92 16.58 15.92 16.36 14.73 16 14.58 15 15.26 13.84 14.1 14.52 13.1 14.37 12.74 13.18 12.52 13.18 10.88 14.37 10.66 14.52 10.3 13.84 9.3 15 8.14 16 8.82Z"/><circle cx="17.4" cy="11.7" r="1.4"/>',
  'ind-textile': '<path d="M3.4 4.8H12.2L13.2 19.6H2.3Z"/><rect x="5.8" y="2.2" width="4.7" height="2.6" rx=".8"/><rect x="5.8" y="19.6" width="4.7" height="2.4" rx=".8"/><path d="M3.2 8.2 12.4 6.4M2.9 12.6 12.7 9.4M2.6 17 13 13.2M3.1 9.7 9.4 13.3M2.8 14.1 7 17.1"/><path d="M13.1 15C15.5 14.8 15.2 11.2 15.5 8.6C15.9 5.9 17.4 4.6 18.9 4.8C20.7 5.1 21.4 7.6 20.6 9.8C19.6 12.6 17.6 14.1 17.8 16.7C17.9 18.2 18.6 19.1 19.6 19.7M18 8.3 19.3 2.3"/>',
  'ind-plastic': '<path d="M4.9 2.2H13.9V4.4H4.9ZM4.9 4.4 7.9 9.6H10.9L13.9 4.4M8.1 9.6V11.4L9.4 12.9 10.7 11.4V9.6"/><path d="M2.2 10.5H5.1V21.8H2.2ZM5.1 12.8H8.2L9.4 15.6 8.2 18.6H5.1"/><path d="M9.4 15.6 12.6 12.4 14.4 10.5H21.8V21.8H14.4L12.6 18.8 9.4 15.6M21.8 14.2H16.6L15.2 15.8 16.6 17.4H21.8"/>',
  'ind-pharma': '<path d="M5.6 4.4C5.6 5.6 3 6 3 8V20.2Q3 21.6 4.4 21.6H11.2M14.3 13.8V8C14.3 6 12.4 5.6 12.4 4.4M3 9.9H14.3M3 18H11.2M8.7 12.1V15.6M6.9 13.9H10.5"/><rect x="4.4" y="2" width="9.4" height="2.4" rx=".8"/><g transform="rotate(-45 17.4 17.4)"><rect x="12.9" y="15.2" width="9" height="4.4" rx="2.2"/><path d="M17.4 15.2V19.6"/></g>',
  'ind-ceramic': '<path d="M12 2.4 21.6 7.2 12 12 2.4 7.2ZM7.2 4.8 16.8 9.6M16.8 4.8 7.2 9.6"/><path d="M6.8 9.4 2.4 11.6 12 16.4 21.6 11.6 17.2 9.4M7.2 14 12 11.8 16.8 14"/><path d="M6.8 13.8 2.4 16 12 20.8 21.6 16 17.2 13.8M5.6 16.6 7.4 15.7M7.2 17.8 9.6 16.6"/>',
  'ind-agro': '<path d="M7.4 21.6V6.6M7.4 2.2C9 3.8 9 6 7.4 7.6 5.8 6 5.8 3.8 7.4 2.2Z"/><path d="M7.4 10.6C5 10.6 2.8 9 2.8 6.6 5 6.6 7 8.2 7.4 10.6ZM7.4 10.6C9.8 10.6 12 9 12 6.6 9.8 6.6 7.8 8.2 7.4 10.6Z"/><path d="M7.4 14.6C5 14.6 2.8 13 2.8 10.6 5 10.6 7 12.2 7.4 14.6ZM7.4 18.4C5 18.4 2.8 16.8 2.8 14.4 5 14.4 7 16 7.4 18.4ZM7.4 14.6C9 14.4 10.2 13.4 10.8 12"/><path d="M16.4 11.6V21.2M12.2 14 20.6 18.8M12.2 18.8 20.6 14M15.2 12.4 16.4 13.4 17.6 12.4M15.2 20.4 16.4 19.4 17.6 20.4M12.6 15.8 14.1 15.2 13.8 13.7M20.2 17 18.7 17.6 19 19.1M12.6 17 14.1 17.6 13.8 19.1M20.2 15.8 18.7 15.2 19 13.7"/>',
  'ind-lift': '<path d="M2.3 21.7H17.3M4.2 21.7V4.6H15.6V21.7M6.1 4.6V2.4H13.6V4.6M7.1 21.7V16.3H12.6V21.7M9.85 16.3V21.7"/><path d="M6.6 7.2H7.6M9.35 7.2H10.35M12.1 7.2H13.1M6.6 9.6H7.6M9.35 9.6H10.35M12.1 9.6H13.1M6.6 12H7.6M9.35 12H10.35M12.1 12H13.1"/><path d="M20 7V10.8M18.3 8.7 20 7 21.7 8.7M20 13.2V17M18.3 15.3 20 17 21.7 15.3"/>',
  'ind-hospital': '<path d="M9.1 2.2H14.9Q16.1 2.2 16.1 3.4V7.9H20.6Q21.8 7.9 21.8 9.1V14.9Q21.8 16.1 20.6 16.1H16.1V20.6Q16.1 21.8 14.9 21.8H9.1Q7.9 21.8 7.9 20.6V16.1H3.4Q2.2 16.1 2.2 14.9V9.1Q2.2 7.9 3.4 7.9H7.9V3.4Q7.9 2.2 9.1 2.2Z"/><path d="M5.5 12H9.1L10.5 8.8 13 15.2 14.5 11.2 15.4 12H18.6"/>',
  'reg': '<path d="M12 2.2C9.7 3.9 6.9 4.9 4.2 5.1Q3.5 5.2 3.5 5.9C3.4 13.9 6.4 18.9 12 21.8 17.6 18.9 20.6 13.9 20.5 5.9Q20.5 5.2 19.8 5.1C17.1 4.9 14.3 3.9 12 2.2Z"/><path d="M12 4.9C10.1 6.1 8.1 6.9 6.1 7.2V7.8C6.2 12.9 8.3 16.6 12 18.9 15.7 16.6 17.8 12.9 17.9 7.8V7.2C15.9 6.9 13.9 6.1 12 4.9ZM12 4.9V18.9"/>',
  'visit': '<path d="M12 20.8L6.45 13.56A7 7 0 1 1 17.55 13.56Z"/><circle cx="12" cy="9.3" r="3.4"/><path d="M8.6 21.7H15.4"/>',
  'reviews': '<path d="M4 2.8H20Q21.8 2.8 21.8 4.6V15.8Q21.8 17.6 20 17.6H10.1L6.4 21.2V17.6H4Q2.2 17.6 2.2 15.8V4.6Q2.2 2.8 4 2.8Z"/><path d="M6.9 6.1L7.48 7.4 8.9 7.55 7.84 8.5 8.13 9.9 6.9 9.19 5.67 9.9 5.96 8.5 4.9 7.55 6.32 7.4Z"/><path d="M12 5.7L12.64 7.13 14.19 7.29 13.03 8.33 13.35 9.86 12 9.08 10.65 9.86 10.97 8.33 9.81 7.29 11.36 7.13Z"/><path d="M17.1 6.1L17.68 7.4 19.1 7.55 18.04 8.5 18.33 9.9 17.1 9.19 15.87 9.9 16.16 8.5 15.1 7.55 16.52 7.4Z"/><path d="M5.3 12.4H7.2M9.4 12.4H18.7M5.3 14.6H13.8"/>',
  'units': '<path d="M10.47 3.5L11.03 2.27 12.97 2.27 13.53 3.5 14.62 2.71 16.31 3.68 16.17 5.03 17.52 4.89 18.49 6.58 17.7 7.67 18.93 8.23 18.93 10.17 17.7 10.73 18.49 11.82 17.52 13.51 16.17 13.37 16.31 14.72 14.62 15.69 13.53 14.9 12.97 16.13 11.03 16.13 10.47 14.9 9.38 15.69 7.69 14.72 7.83 13.37 6.48 13.51 5.51 11.82 6.3 10.73 5.07 10.17 5.07 8.23 6.3 7.67 5.51 6.58 6.48 4.89 7.83 5.03 7.69 3.68 9.38 2.71Z"/><circle cx="12" cy="9.2" r="4.3"/><circle cx="12" cy="9.2" r="2.1"/><path d="M7.6 14.6 4.9 20.2 8.1 19.8 9.3 21.8 11.2 16.9M16.4 14.6 19.1 20.2 15.9 19.8 14.7 21.8 12.8 16.9"/>',
  'tested': '<circle cx="12" cy="12" r="9.7"/><path d="M7.6 16.4A6.1 6.1 0 0 1 11.1 6M12.9 6A6.1 6.1 0 0 1 14.9 6.7M17.4 9.2A6.1 6.1 0 0 1 16.4 16.4"/><path d="M12 4.4V6M4.4 12H6M18 12H19.6M6.6 6.6 7.7 7.7M17.4 6.6 16.3 7.7M6.6 17.4 7.7 16.3M17.4 17.4 16.3 16.3"/><circle cx="12" cy="12" r="1.6"/><path d="M13.2 10.9 17.4 6.6"/>',
  'oil': '<path d="M12 2.2L6.15 10.03A7.3 7.3 0 1 0 17.85 10.03Z"/><path d="M7.6 14.6C7.8 12.2 8.9 9.9 10.7 7.9"/>',
  'air': '<path d="M9.8 14V4.4A2.2 2.2 0 0 1 14.2 4.4V14A4.4 4.4 0 1 1 9.8 14Z"/><path d="M12 7.6V15.6M10.6 15.9A2.1 2.1 0 1 0 13.5 16.2"/><path d="M9.8 5.8H10.8M9.8 8.2H10.8M9.8 10.6H10.8M13.2 5.8H14.2M13.2 8.2H14.2M13.2 10.6H14.2"/>',
  'three': '<path d="M13.8 2.4 5 13.6H11.6L10.3 21.6 19.1 10.4H12.6Z"/>',
  'single': '<rect x="2.2" y="2.2" width="19.6" height="19.6" rx="1.8"/><rect x="4.8" y="4.8" width="14.4" height="14.4" rx=".9"/><circle cx="8.3" cy="8.4" r="1.4"/><circle cx="15.7" cy="8.4" r="1.4"/><path d="M12 12.4V17M9.7 14.7H14.3"/>',
  'factory': '<path d="M12.1 10.6L9.59 7.11A3.1 3.1 0 1 1 14.61 7.11Z"/><circle cx="12.1" cy="5.3" r="1.3"/><path d="M1.4 21.8H22.6M2.4 21.8V14.6L7.3 12.2V14.6L11.6 12.2V14.6L16 12.2V21.8M16 15.2H21.6V21.8M17.5 15.2 18 8.2H20L20.5 15.2M18 9.8H20"/><path d="M3.8 16.6H6.4V17.8H3.8ZM7.9 16.6H10.5V17.8H7.9ZM11.9 16.6H14.5V17.8H11.9ZM6.1 18.8H12.4M6.7 18.8V21.8M11.8 18.8V21.8M6.7 20.3H11.8M17.4 16.8H20.2V19.8H17.4ZM18.8 16.8V19.8"/>',
  'verified': '<path d="M9.67 3.31Q12 0 14.33 3.31Q18 1.61 18.36 5.64Q22.39 6 20.69 9.67Q24 12 20.69 14.33Q22.39 18 18.36 18.36Q18 22.39 14.33 20.69Q12 24 9.67 20.69Q6 22.39 5.64 18.36Q1.61 18 3.31 14.33Q0 12 3.31 9.67Q1.61 6 5.64 5.64Q6 1.61 9.67 3.31Z"/><circle cx="12" cy="12" r="6.4"/><path d="M9 12.1 11.1 14.2 15.1 10.1"/>',
  'stack': '<rect x="5" y="3" width="14" height="4" rx=".8"/><path d="M10.6 4.3H13.4V5.7H10.6ZM7.4 4.4H9M7.4 5.6H9M16.4 5H16.4"/><rect x="5" y="8" width="14" height="4" rx=".8"/><path d="M10.6 9.3H13.4V10.7H10.6ZM7.4 9.4H9M7.4 10.6H9M16.4 10H16.4"/><rect x="5" y="13" width="14" height="4" rx=".8"/><path d="M10.6 14.3H13.4V15.7H10.6ZM7.4 14.4H9M7.4 15.6H9M16.4 15H16.4"/><path d="M3.4 7.4Q1.6 12 3.4 16.6M20.6 7.4Q22.4 12 20.6 16.6M8.2 17 7 21.4 8.7 20.8 9.7 22 10.8 17M15.8 17 17 21.4 15.3 20.8 14.3 22 13.2 17"/>',
  'precision': '<rect x="2.2" y="4.6" width="19.6" height="14.8" rx="2"/><path d="M5 12C5.9 8.6 7.3 8.6 8.2 12S10.5 15.4 11.4 12C12 10.6 12.7 10.8 13.3 12H19M5 16.6H7M17 16.6H19"/>',
  'blueprint': '<path d="M4.4 2.2H13.4Q14.6 2.2 14.6 3.4V20.6Q14.6 21.8 13.4 21.8H4.4Q3.2 21.8 3.2 20.6V3.4Q3.2 2.2 4.4 2.2Z"/><path d="M5.8 5.6H12V13.8H5.8ZM7.2 7.2H10.6V9.4H7.2ZM5.8 16.8H12M5.8 19H9.6"/><path d="M17.6 4.4H20.6V17.4L19.1 20.2 17.6 17.4ZM17.6 7H20.6"/>',
  'install': '<g transform="rotate(-45 12 12)"><path d="M10.5 1.7V4.4H13.5V1.7A3.62 3.62 0 1 1 10.5 1.7ZM11 8.6V20.8A1 1 0 0 0 13 20.8V8.6"/></g><g transform="rotate(45 12 12)"><path d="M12 12.2V3.4M10.9 3.4H13.1M10.5 12.2H13.5V13.4M10.6 13.4H13.4Q13.8 13.4 13.8 13.8V20.6Q13.8 21.8 12.6 21.8H11.4Q10.2 21.8 10.2 20.6V13.8Q10.2 13.4 10.6 13.4ZM12 15.4V19.6"/></g>',
  'amc': '<rect x="2.6" y="4.4" width="18.8" height="16.8" rx="1.8"/><path d="M7.6 2.4V6.4M16.4 2.4V6.4M2.6 9.4H21.4M8.8 15.2 11 17.4 15.4 12.8"/>',
  'local': '<path d="M15.32 21.28V11.84a0.9 0.9 0 0 0 -0.9 -0.9H3a0.9 0.9 0 0 0 -0.9 0.9V20.6a0.68 0.68 0 0 0 0.68 0.68h1.09M7.82 21.28h8.87M20.66 21.28h0.56a0.68 0.68 0 0 0 0.68 -0.68v-1.96q0 -0.9 -0.45 -1.67l-1.81 -3.11q-0.45 -0.77 -1.35 -0.77h-2.96M17.04 13.09v4.28h4.59"/><circle cx="5.84" cy="21.28" r="1.98"/><circle cx="18.68" cy="21.28" r="1.98"/><path d="M8.3 9.6L6.08 5.95A2.6 2.6 0 1 1 10.52 5.95Z"/><circle cx="8.3" cy="4.6" r=".9"/>',
  'calc': '<rect x="5" y="2.2" width="14" height="19.6" rx="1.8"/><rect x="7.6" y="4.8" width="8.8" height="3.8" rx=".6"/><path d="M8.6 12.2h0M12 12.2h0M15.4 12.2h0M8.6 15.6h0M12 15.6h0M15.4 15.6h0M8.6 19h0M12 19h0M15.4 19h0"/>',
  'guide': '<path d="M14 2.2H6.2A1.6 1.6 0 0 0 4.6 3.8V20.2A1.6 1.6 0 0 0 6.2 21.8H17.8A1.6 1.6 0 0 0 19.4 20.2V7.6ZM14 2.2V7.6H19.4M8 11.6H16M8 14.8H16M8 18H12.6"/>',
  'warn': '<path d="M10.7 4.2Q12 2 13.3 4.2L21 17.6Q22.2 19.8 19.7 19.8H4.3Q1.8 19.8 3 17.6ZM12 9V13.6M12 16.6h0"/>',
  'wave': '<path d="M2 12C3.6 5.6 5.6 5.6 7 12S10.4 18.4 12 12 15.4 5.6 17 12 20.4 18.4 22 12"/>',
};
const ART = new Set(['ind-cnc', 'ind-textile', 'ind-plastic', 'ind-pharma', 'ind-ceramic', 'ind-agro', 'ind-lift', 'ind-hospital', 'reg', 'visit', 'reviews', 'units', 'tested', 'oil', 'air', 'three', 'single', 'factory', 'verified', 'stack', 'precision', 'blueprint', 'install', 'amc', 'local', 'calc', 'guide', 'warn', 'wave']);
const icon = (name, cls = 'i') => `<svg class="${cls}${name === 'whatsapp' ? ' i-wa' : ART.has(name) ? ' i-art' : ''}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${ICONS[name]}</svg>`;

function img(slug, alt, { sizes = '(min-width: 1024px) 560px, 100vw', eager = false, cls = '' } = {}) {
  const m = MANIFEST[slug];
  if (!m) throw new Error(`Missing image ${slug}`);
  const files = m.files;
  const def = files.find((f) => f.w >= 900) || files[files.length - 1];
  const srcset = files.map((f) => `/assets/img/${f.file} ${f.w}w`).join(', ');
  return `<img src="/assets/img/${def.file}" srcset="${srcset}" sizes="${sizes}" width="${def.w}" height="${def.h}" alt="${esc(alt)}"${cls ? ` class="${cls}"` : ''}${eager ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async">`;
}

// ---------- schema ----------
// One entity graph (WebSite + LocalBusiness) is printed on every page; products, services and guides point to it by @id.
// No FAQPage (FAQ rich results were retired in 2026), no ratings or reviews (none verified), no prices (none published).
const ORG_ID = `${SITE.origin}/#organization`;
const SITE_ID = `${SITE.origin}/#website`;
const LOGO = { w: 512, h: 512, path: '/assets/img/neelkantha-stabilizers-logo.jpg' };
const NO_PHOTO = 'photo-on-request'; // placeholder image for products without a photo
const OG_DEFAULT = { path: '/assets/img/og-servo-voltage-stabilizer.jpg', w: 1200, h: 630 };
const orgGraph = () => ({
  '@context': 'https://schema.org',
  '@graph': [
    { '@type': 'WebSite', '@id': SITE_ID, url: SITE.origin + '/', name: SITE.name, alternateName: SITE.altName, inLanguage: 'en-IN', publisher: { '@id': ORG_ID } },
    {
      '@type': ['LocalBusiness', 'Organization'],
      '@id': ORG_ID,
      name: SITE.name,
      alternateName: SITE.altName,
      description: 'Manufacturer, supplier and service provider of air cooled and oil cooled servo voltage stabilizers (10–2500 KVA), auto transformers and isolation transformers in Odhav, Ahmedabad, Gujarat.',
      url: SITE.origin + '/',
      logo: { '@type': 'ImageObject', url: abs(LOGO.path), width: LOGO.w, height: LOGO.h },
      image: abs(OG_DEFAULT.path),
      telephone: SITE.phones[0].schema,
      email: SITE.emails[0],
      foundingDate: SITE.founded,
      founder: { '@type': 'Person', name: SITE.founder.name, jobTitle: SITE.founder.role },
      taxID: SITE.gst,
      contactPoint: SITE.phones.map((ph) => ({ '@type': 'ContactPoint', telephone: ph.schema, contactType: 'sales', areaServed: 'IN' })),
      address: { '@type': 'PostalAddress', streetAddress: SITE.address.street, addressLocality: SITE.address.city, addressRegion: SITE.address.region, postalCode: SITE.address.postcode, addressCountry: 'IN' },
      geo: { '@type': 'GeoCoordinates', latitude: SITE.geo.lat, longitude: SITE.geo.lng },
      hasMap: SITE.mapsCid,
      openingHoursSpecification: [{ '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], opens: '09:00', closes: '19:00' }],
      areaServed: [
        { '@type': 'City', name: 'Ahmedabad' },
        { '@type': 'State', name: 'Gujarat' },
        { '@type': 'Country', name: 'India' },
      ],
      knowsAbout: ['Servo voltage stabilizers', 'Oil cooled servo stabilizers', 'Air cooled servo stabilizers', 'Isolation transformers', 'Auto transformers', 'Stabilizer installation and AMC'],
      sameAs: [SITE.instagram, SITE.linkedin, SITE.mapsCid, ...SITE.profiles],
    },
  ],
});
const breadcrumbSchema = (trail) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: trail.map(([name, p], i) => ({ '@type': 'ListItem', position: i + 1, name, item: abs(p) })),
});
const productNode = (p) => ({
  '@type': 'Product',
  '@id': abs(productUrl(p)) + '#product',
  name: p.name,
  url: abs(productUrl(p)),
  description: plain(p.intro),
  ...(() => { const imgs = [p.image, ...(p.gallery || []).map((g) => g[0])].filter((s) => s !== NO_PHOTO); return imgs.length ? { image: imgs.map((s) => abs(`/assets/img/${MANIFEST[s].files.at(-1).file}`)) } : {}; })(),
  brand: { '@type': 'Brand', name: SITE.name },
  manufacturer: { '@id': ORG_ID },
  category: p.group === 'servo' ? 'Servo Voltage Stabilizer' : 'Transformer',
  additionalProperty: p.specs.map(([name, value]) => ({ '@type': 'PropertyValue', name, value: plain(value) })),
});
const productSchema = (p) => ({ '@context': 'https://schema.org', ...productNode(p) });
const itemListSchema = (list, name, id) => ({
  '@context': 'https://schema.org',
  '@type': 'ItemList',
  ...(id ? { '@id': id } : {}),
  name,
  itemListElement: list.map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: abs(productUrl(p)), name: p.name })),
});
const serviceSchema = (s) => ({
  '@context': 'https://schema.org',
  '@type': 'Service',
  name: s.h1,
  serviceType: s.name,
  description: plain(s.lead),
  provider: { '@id': ORG_ID },
  areaServed: [{ '@type': 'City', name: 'Ahmedabad' }, { '@type': 'State', name: 'Gujarat' }, { '@type': 'Country', name: 'India' }],
  url: abs(`/services/${s.slug}/`),
});
const articleSchema = (g, url) => ({
  '@context': 'https://schema.org',
  '@type': 'Article',
  headline: g.h1,
  description: g.desc,
  url: abs(url),
  mainEntityOfPage: abs(url),
  image: abs(OG_DEFAULT.path),
  inLanguage: 'en-IN',
  datePublished: GUIDES_PUBLISHED,
  dateModified: CONTENT_UPDATED,
  author: { '@id': ORG_ID },
  publisher: { '@id': ORG_ID },
});
const GUIDES_PUBLISHED = '2026-12-19';

// ---------- shared components ----------
const NAV = [
  ['Stabilizers', '/servo-voltage-stabilizer/'],
  ['Transformers', '/transformers/'],
  ['Services', '/services/'],
  ['Industries', '/industries/'],
  ['Guides', '/guides/'],
  ['About', '/about/'],
  ['Contact', '/contact/'],
];

function header(current) {
  const links = NAV.map(([label, href]) => {
    const active = current !== '/' && current.startsWith(href);
    return `<li><a href="${href}"${active ? ' aria-current="page"' : ''}>${label}</a></li>`;
  }).join('');
  return `<a class="skip-link" href="#main">Skip to content</a>
<header class="site-header" id="top">
  <div class="container header-inner">
    <a class="brand" href="/" aria-label="${SITE.name}, home">
      <img class="brand-mark" src="/assets/img/logo-mark-1x.webp" srcset="/assets/img/logo-mark-1x.webp 1x, /assets/img/logo-mark-2x.webp 2x, /assets/img/logo-mark.webp 3x" width="59" height="44" alt="">
      <span class="brand-text">Neelkantha <span>Stabilizers</span></span>
    </a>
    <nav class="main-nav" aria-label="Main">
      <ul class="nav-list" id="nav-list">${links}
        <li class="nav-mobile-only"><a href="/faq/">FAQ</a></li>
      </ul>
    </nav>
    <div class="header-actions">
      <a class="header-phone" href="tel:${SITE.phones[0].tel}">${icon('phone')}<span>${SITE.phones[0].label}</span></a>
      <a class="btn btn-primary btn-sm header-cta" href="/contact/#quote">Get a quote</a>
      <button class="nav-toggle" type="button" aria-expanded="false" aria-controls="nav-list" aria-label="Open menu">${icon('menu', 'i i-open')}${icon('close', 'i i-close')}</button>
    </div>
  </div>
</header>`;
}

function breadcrumbs(trail) {
  const items = trail.map(([label, href], i) =>
    i === trail.length - 1 ? `<li aria-current="page">${esc(label)}</li>` : `<li><a href="${href}">${esc(label)}</a></li>`
  ).join('');
  return `<nav class="breadcrumbs" aria-label="Breadcrumb"><ol>${items}</ol></nav>`;
}

function footer() {
  const li = (href, label) => `<li><a href="${href}">${label}</a></li>`;
  return `<footer class="site-footer">
  <div class="container footer-grid">
    <div class="footer-brand">
      <a class="brand" href="/"><img class="brand-mark" src="/assets/img/logo-mark-1x.webp" srcset="/assets/img/logo-mark-1x.webp 1x, /assets/img/logo-mark-2x.webp 2x, /assets/img/logo-mark.webp 3x" width="59" height="44" alt=""><span class="brand-text">Neelkantha <span>Stabilizers</span></span></a>
      <p>Servo voltage stabilizer manufacturer in Odhav, Ahmedabad. Air and oil cooled stabilizers from 10 to 2500 KVA, auto and isolation transformers, installation and AMC.</p>
      <address>
        <a href="${SITE.maps}" rel="noopener" target="_blank">${icon('pin')}<span>${SITE.address.line1}, ${SITE.address.line2}, ${SITE.address.city}, ${SITE.address.region} ${SITE.address.postcode}</span></a>
        ${SITE.phones.map((ph) => `<a href="tel:${ph.tel}">${icon('phone')}<span class="ct-line"><span>${ph.label}</span><span class="ct-role">${ph.role}</span></span></a>`).join('')}
        ${SITE.emails.map((em, i) => `<a href="mailto:${em}">${icon('mail')}<span class="ct-line"><span>${mailText(em)}</span><span class="ct-role">${SITE.emailRoles[i]}</span></span></a>`).join('')}
        <span class="footer-hours">${icon('clock')}<span>${SITE.hours}</span></span>
      </address>
    </div>
    <div>
      <h2 class="footer-h">Products</h2>
      <ul>${li('/servo-voltage-stabilizer/', 'All servo stabilizers')}${CATEGORIES.map((c) => li(`/servo-voltage-stabilizer/${c.slug}/`, c.name)).join('')}${li('/servo-voltage-stabilizer/single-phase-10-20-kva/', 'Single phase stabilizers')}${li('/transformers/isolation-transformer/', 'Isolation transformers')}${li('/transformers/auto-transformer/', 'Auto transformers')}</ul>
      <h2 class="footer-h">Buying guides</h2>
      <ul>${GUIDES.map((g) => li(`/guides/${g.slug}/`, g.name)).join('')}</ul>
    </div>
    <div>
      <h2 class="footer-h">Services</h2>
      <ul>${SERVICES.map((s) => li(`/services/${s.slug}/`, s.name)).join('')}</ul>
      <h2 class="footer-h">Industries</h2>
      <ul>${INDUSTRIES.map((x) => li(`/industries/${x.slug}/`, x.name)).join('')}</ul>
    </div>
    <div>
      <h2 class="footer-h">Company</h2>
      <ul>${li('/about/', 'About us')}${li('/faq/', 'FAQs')}${li('/contact/', 'Contact')}${li('/locations/ahmedabad/', 'Stabilizers in Ahmedabad')}${li(SITE.mapsCid, 'Google reviews')}${li('/privacy-policy/', 'Privacy policy')}${li('/terms/', 'Terms and conditions')}${li('/warranty-policy/', 'Warranty policy')}</ul>
      <div class="footer-socials">
        <a class="footer-social" href="${SITE.instagram}" rel="noopener" target="_blank">${icon('instagram')}<span>Instagram</span></a>
        <a class="footer-social" href="${SITE.linkedin}" rel="noopener" target="_blank">${icon('linkedin')}<span>LinkedIn</span></a>
      </div>
    </div>
  </div>
  <div class="container footer-bottom">
    <p>© <span data-year>${YEAR}</span> ${SITE.name} (also written ${SITE.altName}). All rights reserved.</p>
    <p>GST: ${SITE.gst}</p>
  </div>
</footer>
<div class="mobile-bar" aria-label="Quick contact">
  <a class="mb-call" href="tel:${SITE.phones[0].tel}">${icon('phone')}<span>Call</span></a>
  <a href="${waLink('Hi Neelkantha Stabilizers, I need a stabilizer quote.')}" target="_blank" rel="noopener" class="mb-wa">${icon('whatsapp')}<span>WhatsApp</span></a>
  <a href="/contact/#quote" class="mb-quote">${icon('three')}<span>Quote</span></a>
</div>
<a class="wa-float" href="${waLink('Hi Neelkantha Stabilizers, I need a stabilizer quote.')}" target="_blank" rel="noopener" aria-label="Chat with us on WhatsApp">${icon('whatsapp')}</a>`;
}

const INTEREST_OPTIONS = [
  ...PRODUCTS.map((p) => p.name),
  'Custom stabilizer design',
  'Installation',
  'AMC or repair',
  'Not sure, help me choose',
];

const APPLICATIONS = ['CNC / VMC machines', 'Textile and processing', 'Plastic and moulding', 'Pharma or lab', 'Hospital or clinic', 'Ceramic and tiles', 'Lift or commercial building', 'Home or shop', 'Other'];

function quoteForm({ interest = '', heading = 'Get a servo stabilizer quote', intro = '' } = {}) {
  const opts = INTEREST_OPTIONS.map((o) => `<option${o === interest ? ' selected' : ''}>${esc(o)}</option>`).join('');
  return `<section class="section quote-section" id="quote" aria-labelledby="quote-h">
  <div class="container quote-grid">
    <div class="quote-copy">
      <p class="eyebrow">Free consultation · No obligation</p>
      <h2 id="quote-h">${heading}</h2>
      <p>${intro || 'Tell us your load, phase and location. We will suggest the right KVA and reply within 2 business hours (Mon–Sat, 9 AM – 7 PM).'}</p>
      <ul class="contact-list">
        <li>${icon('phone')}<div><span class="label">Call</span>${phoneLines()}</div></li>
        <li>${icon('whatsapp')}<div><span class="label">WhatsApp</span><a href="${waLink('Hi Neelkantha Stabilizers, I need a stabilizer quote.')}" target="_blank" rel="noopener">Chat on WhatsApp</a></div></li>
        <li>${icon('mail')}<div><span class="label">Email</span>${emailLines()}</div></li>
        <li>${icon('clock')}<div><span class="label">Hours</span>${SITE.hours}</div></li>
      </ul>
    </div>
    <form class="quote-form" id="quote-form" novalidate data-thanks="/thank-you/">
      <div class="form-row">
        <div class="field">
          <label for="q-name">Name <span class="req">(required)</span></label>
          <input id="q-name" name="name" type="text" autocomplete="name" required aria-describedby="q-name-err">
          <p class="field-error" id="q-name-err" hidden></p>
        </div>
        <div class="field">
          <label for="q-phone">Phone <span class="req">(required)</span></label>
          <input id="q-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" required aria-describedby="q-phone-hint q-phone-err">
          <p class="field-hint" id="q-phone-hint">10-digit mobile, e.g. 98765 43210</p>
          <p class="field-error" id="q-phone-err" hidden></p>
        </div>
      </div>
      <div class="form-row">
        <div class="field">
          <label for="q-email">Email</label>
          <input id="q-email" name="email" type="email" autocomplete="email" aria-describedby="q-email-err">
          <p class="field-error" id="q-email-err" hidden></p>
        </div>
        <div class="field">
          <label for="q-city">City</label>
          <input id="q-city" name="city" type="text" autocomplete="address-level2">
        </div>
      </div>
      <div class="form-row">
        <div class="field">
          <label for="q-kva">KVA or connected load</label>
          <input id="q-kva" name="kva" type="text" aria-describedby="q-kva-hint">
          <p class="field-hint" id="q-kva-hint">e.g. 75 KVA, or 40 kW of machines. <a href="/guides/servo-stabilizer-kva-calculator/">Work it out</a></p>
        </div>
        <div class="field">
          <label for="q-phase">Supply phase</label>
          <select id="q-phase" name="phase"><option value="">Select one</option><option>Three phase (415V)</option><option>Single phase (230V)</option><option>Not sure</option></select>
        </div>
      </div>
      <div class="form-row">
        <div class="field">
          <label for="q-range">Input voltage you see</label>
          <input id="q-range" name="range" type="text" aria-describedby="q-range-hint">
          <p class="field-hint" id="q-range-hint">Lowest and highest, e.g. 330–440 V</p>
        </div>
        <div class="field">
          <label for="q-app">Application</label>
          <select id="q-app" name="application"><option value="">Select one</option>${APPLICATIONS.map((o) => `<option>${esc(o)}</option>`).join('')}</select>
        </div>
      </div>
      <div class="field">
        <label for="q-interest">Product or service</label>
        <select id="q-interest" name="interest"><option value="">Select one</option>${opts}</select>
      </div>
      <div class="field">
        <label for="q-msg">Message</label>
        <textarea id="q-msg" name="message" rows="3"></textarea>
      </div>
      <button class="btn btn-primary btn-block btn-lg" type="submit">${icon('whatsapp')}Send enquiry on WhatsApp</button>
      <p class="form-note">Your details open in WhatsApp so you can check them and press send. Prefer email? <a href="mailto:${SITE.emails[0]}" data-mailto-fallback>Email us instead</a>.</p>
      <p class="form-status" role="status" aria-live="polite"></p>
    </form>
  </div>
</section>`;
}

function faqBlock(items, { heading = 'Frequently asked questions', id = 'faq' } = {}) {
  return `<section class="section" aria-labelledby="${id}-h">
  <div class="container narrow">
    <h2 id="${id}-h">${heading}</h2>
    <div class="faq-list">${items.map(([q, a]) => `
      <details class="faq-item"><summary><h3>${esc(q)}</h3>${icon('chevron', 'i faq-chev')}</summary><div class="faq-a"><p>${a}</p></div></details>`).join('')}
    </div>
  </div>
</section>`;
}

function productCard(p, { heading = 'h3', sizes = '(min-width: 1100px) 360px, (min-width: 700px) 45vw, 92vw' } = {}) {
  return `<article class="card product-card" data-cats="${p.cats.join(' ')}">
  <div class="card-media">${img(p.image, p.alt, { sizes })}${p.badge ? `<span class="badge">${esc(p.badge)}</span>` : ''}</div>
  <div class="card-body">
    <p class="card-kicker">${p.group === 'servo' ? (p.cats.includes('oil') ? 'Oil cooled' : p.cats.includes('air') ? 'Air cooled' : 'Three phase') : 'Transformer'}</p>
    <${heading} class="card-title"><a href="${productUrl(p)}" class="stretched">${esc(p.name)}</a></${heading}>
    <p>${esc(p.card)}</p>
    <ul class="chips">${p.chips.map((c) => `<li>${esc(c)}</li>`).join('')}</ul>
    <span class="card-more" aria-hidden="true">View specifications ${icon('arrow')}</span>
  </div>
</article>`;
}

const productGrid = (list, opts) => `<div class="grid grid-3 product-grid">${list.map((p) => productCard(p, opts)).join('')}</div>`;

const GST_SEARCH = 'https://services.gst.gov.in/services/searchtp';

// Trust block: each item is something a buyer can check themselves (audit: every trust claim needs a visible source).
function verifyBlock({ id = 'verify', eyebrow = '', heading, intro = '', muted = false } = {}) {
  const items = [
    ['reg', 'Registered business', `GSTIN <strong>${SITE.gst}</strong>. Look it up on the <a href="${GST_SEARCH}" target="_blank" rel="noopener">GST portal</a> to see our legal name and registered address.`],
    ['visit', 'A workshop you can visit', `${SITE.address.line1}, ${SITE.address.line2}, ${SITE.address.city} ${SITE.address.postcode}. Call first and visit us. <a href="${SITE.maps}" target="_blank" rel="noopener">Directions</a>.`],
    ['reviews', 'Reviews on Google', `See our <a href="${SITE.mapsCid}" target="_blank" rel="noopener">Google Business Profile</a>.`],
    ['units', `${SITE.unitsInstalled} units installed`, `Built in Odhav and installed since ${SITE.founded}, for factories, workshops, clinics and homes.`],
    ['tested', 'Tested before dispatch', 'Every unit is tested before it ships.'],
    ['instagram', 'Recent builds', `See recent stabilizers and installations on <a href="${SITE.instagram}" target="_blank" rel="noopener">Instagram</a>.`],
  ];
  return `<section class="section${muted ? ' section-muted' : ''}" aria-labelledby="${id}-h">
  <div class="container">
    <div class="section-head center">
      ${eyebrow ? `<p class="eyebrow">${eyebrow}</p>` : ''}
      <h2 id="${id}-h">${heading}</h2>
      ${intro ? `<p>${intro}</p>` : ''}
    </div>
    <ul class="grid grid-3 verify-grid">${items.map(([ic, t, d]) => `<li class="feature">${icon(ic, 'i feature-icon')}<h3>${t}</h3><p>${d}</p></li>`).join('')}</ul>
  </div>
</section>`;
}

// Real installations only; renders nothing until CASE_STUDIES has entries.
function caseStudies(list, heading = 'Recent installations') {
  if (!list.length) return '';
  return `<section class="section" aria-labelledby="cs-h">
  <div class="container">
    <h2 id="cs-h">${heading}</h2>
    <div class="grid grid-3">${list.map((c) => `<article class="card card-pad case-card"><p class="card-kicker">${esc(c.customer)}${c.date ? ` · ${esc(c.date)}` : ''}</p><h3>${esc(c.title)}</h3><dl class="facts"><div><dt>Problem</dt><dd>${c.problem}</dd></div><div><dt>Solution</dt><dd>${c.solution}</dd></div><div><dt>Result</dt><dd>${c.result}</dd></div></dl>${c.product ? `<a class="link-arrow" href="${productUrl(productBy(c.product))}">${esc(productBy(c.product).name)} ${icon('arrow')}</a>` : ''}</article>`).join('')}</div>
  </div>
</section>`;
}

function guideCards(list) {
  return `<div class="grid grid-3">${list.map((g) => `<article class="card card-pad guide-card">${icon(g.calculator ? 'calc' : 'guide', 'i feature-icon')}<h3><a class="stretched" href="/guides/${g.slug}/">${esc(g.h1)}</a></h3><p>${esc(g.question)}</p><span class="card-more" aria-hidden="true">Read the answer ${icon('arrow')}</span></article>`).join('')}</div>`;
}

function answerBlock(question, answer, id) {
  return `<div class="answer-block"${id ? ` id="${id}"` : ''}><h2>${esc(question)}</h2><p>${answer}</p></div>`;
}

function ctaBand(title = 'Not sure which stabilizer you need?', text = 'Send us your load list or a photo of the machine nameplate. We will recommend the KVA and cooling type, free.') {
  return `<section class="cta-band">
  <div class="container cta-inner">
    <div><h2>${title}</h2><p>${text}</p></div>
    <div class="btn-row">
      <a class="btn btn-gold" href="#quote">Get a quote</a>
      <a class="btn btn-ghost-light" href="${waLink('Hi Neelkantha Stabilizers, please help me choose a stabilizer.')}" target="_blank" rel="noopener">${icon('whatsapp')}WhatsApp us</a>
    </div>
  </div>
</section>`;
}

function pageHero({ trail, eyebrow, h1, lead, actions = true, extra = '' }) {
  return `<section class="page-hero">
  <div class="container">
    ${breadcrumbs(trail)}
    ${eyebrow ? `<p class="eyebrow">${eyebrow}</p>` : ''}
    <h1>${h1}</h1>
    ${lead ? `<p class="lead">${lead}</p>` : ''}
    ${actions ? `<div class="btn-row"><a class="btn btn-primary" href="#quote">Get a quote</a><a class="btn btn-secondary" href="tel:${SITE.phones[0].tel}">${icon('phone')}Call ${SITE.phones[0].label}</a></div>` : ''}
    ${extra}
  </div>
</section>`;
}

// ---------- layout ----------
const pages = [];
function addPage(p) { pages.push(p); }

function layout(p) {
  const canonical = abs(p.path);
  const og = p.ogImage || { url: abs(OG_DEFAULT.path), w: OG_DEFAULT.w, h: OG_DEFAULT.h };
  const schema = p.noindex ? [] : [orgGraph(), ...(p.schema || [])];
  if (p.trail && p.trail.length > 1) schema.push(breadcrumbSchema(p.trail));
  const ld = schema.map((s) => `<script type="application/ld+json">${JSON.stringify(s).replace(/</g, '\\u003c')}</script>`).join('\n');
  const preload = p.preload ? `<link rel="preload" as="image" href="${p.preload.href}" imagesrcset="${p.preload.srcset}" imagesizes="${p.preload.sizes}" fetchpriority="high">` : '';
  return `<!DOCTYPE html>
<html lang="en-IN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(p.title)}</title>
<meta name="description" content="${esc(p.desc)}">
<meta name="robots" content="${p.noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large'}">
${p.path === '/' ? `<meta name="google-site-verification" content="${SITE.googleVerification}">\n` : ''}${p.noCanonical ? '' : `<link rel="canonical" href="${canonical}">`}
<meta property="og:locale" content="en_IN">
<meta property="og:site_name" content="${SITE.name}">
<meta property="og:type" content="${p.ogType || 'website'}">
<meta property="og:title" content="${esc(p.title)}">
<meta property="og:description" content="${esc(p.desc)}">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${og.url}">
<meta property="og:image:width" content="${og.w}">
<meta property="og:image:height" content="${og.h}">
<meta property="og:image:alt" content="${esc(p.ogAlt || 'Neelkantha oil cooled servo voltage stabilizer')}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(p.title)}">
<meta name="twitter:description" content="${esc(p.desc)}">
<meta name="twitter:image" content="${og.url}">
<meta name="theme-color" content="#0e0e0e">
<link rel="icon" type="image/png" href="/favicon.png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="preload" href="/assets/fonts/inter-latin-var.woff2" as="font" type="font/woff2" crossorigin>
${p.body.includes('class="eyebrow') ? '<link rel="preload" href="/assets/fonts/space-grotesk-latin-var.woff2" as="font" type="font/woff2" crossorigin>\n' : ''}${preload}
<link rel="stylesheet" href="/assets/css/site.css?v=${ASSET_V}">
<script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${SITE.gtm}');</script>
${ld}
<script src="/assets/js/site.js?v=${ASSET_V}" defer></script>
<script type="speculationrules">${JSON.stringify(SPECULATION)}</script>
<noscript><style>.ns-loader-screen{display:none!important}</style></noscript>
</head>
<body class="${p.bodyClass || ''}">
<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=${SITE.gtm}" height="0" width="0" style="display:none;visibility:hidden" title="Google Tag Manager"></iframe></noscript>
${LOADER}
${header(p.path)}
<main id="main" tabindex="-1">
${p.body}
</main>
${footer()}
</body>
</html>
`;
}

// ---------- pages ----------
const servo = PRODUCTS.filter((p) => p.group === 'servo');
const transformers = PRODUCTS.filter((p) => p.group === 'transformer');

// HOME
{
  // Hero visual: input voltage swings (one period repeated twice so it loops seamlessly), output stays flat
  const wave = (ys) => {
    const step = 600 / ys.length;
    const pts = [...ys, ...ys, ys[0]].map((y, i) => `${(i * step).toFixed(1)},${y}`);
    return { line: 'M' + pts.join(' L'), area: 'M' + pts.join(' L') + ' L1200,140 L0,140 Z' };
  };
  const waveIn = wave([70, 38, 92, 54, 108, 30, 76, 46, 100, 62, 24, 84, 50, 112, 66, 34, 96, 58, 80, 42]);
  const waveOut = wave([70, 69, 71, 70, 70, 69, 71, 70, 69, 70, 71, 70, 70, 69, 71, 70, 70, 71, 69, 70]);
  const waveSvg = (w, cls) => `<svg class="mon-wave ${cls}" viewBox="0 0 600 140" preserveAspectRatio="none" aria-hidden="true" focusable="false">
          <line class="mon-ref" x1="0" y1="70" x2="600" y2="70"/>
          <g class="wave-move"><path class="wave-area" d="${w.area}"/><path class="wave-line" d="${w.line}"/></g>
        </svg>`;
  const homeFaq = [FAQ.what, FAQ.airOil, FAQ.kva, FAQ.servoStatic, FAQ.custom];
  const why = [
    ['precision', 'Precision servo correction', 'Servo-controlled correction with microprocessor-based control and a digital display.'],
    ['verified', 'Tested before dispatch', 'Every stabilizer is tested before it ships.'],
    ['stack', 'Custom-built to your load', 'Tell us your connected load, input voltage range and location; we size the KVA and cooling type for you in 3–5 working days.'],
    ['local', 'Local service', 'Same-day installation available in Ahmedabad, Annual Maintenance Contracts with planned visits, and spares in stock.'],
  ];
  const filters = [['all', 'All'], ['air', 'Air cooled'], ['oil', 'Oil cooled'], ['three', 'Three phase'], ['transformer', 'Transformers']];
  const body = `
<section class="hero">
  <div class="hero-bg" aria-hidden="true"><span class="blob blob-1"></span><span class="blob blob-2"></span><span class="blob blob-3"></span></div>
  <div class="container hero-copy">
    <p class="hero-pill"><span class="pulse" aria-hidden="true"></span>Odhav, Ahmedabad · Since ${SITE.founded}</p>
    <h1>Servo Voltage Stabilizer <span class="text-grad">Manufacturer in Ahmedabad</span></h1>
    <p class="lead">Air-cooled and oil-cooled servo stabilizers from 10 to 2500 KVA, built in Odhav, Ahmedabad for factories, CNC workshops, clinics and homes. Designed, installed and serviced by our own team.</p>
    <div class="btn-row btn-row-center">
      <a class="btn btn-primary btn-lg" href="#quote">Get a quote <span class="btn-sub">reply within 2 business hours</span></a>
      <a class="btn btn-secondary btn-lg" href="${waLink('Hi Neelkantha Stabilizers, I need a stabilizer quote.')}" target="_blank" rel="noopener">${icon('whatsapp')}WhatsApp us</a>
    </div>
  </div>
  <div class="container hero-stage-wrap">
    <div class="hero-stage monitor" data-tilt role="img" aria-label="Diagram: grid voltage that sags and surges goes into a Neelkantha servo stabilizer, which sends a steady 415 volts to your machines.">
      <div class="mon-bar">
        <span class="mon-dots"><i></i><i></i><i></i></span>
        <span class="mon-title">Voltage monitor · three phase</span>
        <span class="mon-status"><span class="pulse"></span>Servo correcting</span>
      </div>
      <div class="mon-flow">
        <div class="mon-card mon-in">
          <div class="mon-head"><span class="mon-label">${icon('wave')}Input from grid</span><span class="mon-read"><b data-volt-in>338</b> V</span></div>
          ${waveSvg(waveIn, 'is-in-wave')}
          <div class="mon-foot"><span>Grid supply</span><span class="mon-tag bad">Sags and surges</span></div>
        </div>
        <div class="mon-link"><span></span></div>
        <div class="mon-core">
          <span class="core-ring"></span><span class="core-ring r2"></span>
          ${icon('three', 'i core-icon')}
          <span class="core-label">Neelkantha<br>servo stabilizer</span>
        </div>
        <div class="mon-link"><span></span></div>
        <div class="mon-card mon-out">
          <div class="mon-head"><span class="mon-label">${icon('reg')}Output to your machines</span><span class="mon-read gold"><b data-volt-out>415</b> V</span></div>
          ${waveSvg(waveOut, 'is-out-wave')}
          <div class="mon-foot"><span>Held steady</span><span class="mon-tag good">Machines protected</span></div>
        </div>
      </div>
    </div>
  </div>
  <div class="container">
    <ul class="trust-bar">
      <li><strong><span data-count="${parseInt(SITE.unitsInstalled, 10)}">${parseInt(SITE.unitsInstalled, 10)}</span>${SITE.unitsInstalled.replace(/^\d+/, '')}</strong><span>units installed since ${SITE.founded}</span></li>
      <li><strong>5–<span data-count="500">500</span> KVA</strong><span>air and oil cooled range</span></li>
      <li><strong>Pan-India</strong><span>dispatch by road, rail and air</span></li>
      <li><strong><span data-count="6">6</span> days</strong><span>a week support, Mon–Sat</span></li>
    </ul>
  </div>
</section>

<section class="marquee-section" aria-labelledby="mq-h">
  <h2 class="marquee-label" id="mq-h">Built for the machines that run Gujarat</h2>
  <div class="marquee">
    ${[0, 1].map((n) => `<ul class="marquee-track"${n ? ' aria-hidden="true"' : ''}>${INDUSTRY_CARDS.map((c) => `<li>${icon(c.icon)}${c.name}</li>`).join('')}</ul>`).join('')}
  </div>
</section>

<section class="section" id="products" aria-labelledby="products-h">
  <div class="container">
    <div class="section-head center">
      <p class="eyebrow">Products</p>
      <h2 id="products-h">Servo Voltage Stabilizers – Air Cooled and Oil Cooled, 10 to 2500 KVA</h2>
      <p>Choose by phase, capacity and cooling. Air-cooled models suit workshops, offices and indoor plants. Oil-cooled models suit continuous heavy duty, dusty or hot conditions and larger loads. Not sure? <a href="#quote">Send us your load details</a> and we will recommend a size.</p>
    </div>
    <div class="filter-bar center" role="group" aria-label="Filter products">
      ${filters.map(([v, l], i) => `<button type="button" class="filter-btn" data-filter="${v}" aria-pressed="${i === 0}">${l}</button>`).join('')}
    </div>
    <p class="visually-hidden" id="filter-status" role="status" aria-live="polite"></p>
    ${productGrid(PRODUCTS)}
    <p class="center-link"><a class="link-arrow" href="/servo-voltage-stabilizer/">Compare all servo stabilizers ${icon('arrow')}</a></p>
  </div>
</section>

<section class="section section-muted" aria-labelledby="why-h">
  <div class="container">
    <div class="section-head center">
      <p class="eyebrow">Why Neelkantha</p>
      <h2 id="why-h">Why Industries and Homes Choose Neelkantha Stabilizers</h2>
    </div>
    <div class="bento">
      <div class="bento-tile bento-photo">
        ${img('oil-cooled-servo-stabilizer-60-75-kva', 'Neelkantha oil cooled servo voltage stabilizer, 60 to 75 KVA, with digital panel and SERVO BYPASS switch', { sizes: '(min-width: 1024px) 520px, 100vw' })}
        <div class="bento-photo-copy">${icon(why[1][0], 'i feature-icon')}<h3>${why[1][1]}</h3><p>${why[1][2]}</p></div>
      </div>
      ${[why[0], why[2], why[3]].map(([ic, t, d], i) => `<div class="bento-tile${i === 2 ? ' bento-wide' : ''}">${icon(ic, 'i feature-icon')}<h3>${t}</h3><p>${d}</p></div>`).join('')}
    </div>
  </div>
</section>

<section class="section" aria-labelledby="ind-h">
  <div class="container">
    <div class="section-head center">
      <p class="eyebrow">Industries</p>
      <h2 id="ind-h">Voltage Stabilizers for Industries in Gujarat</h2>
      <p>Each industry has its own voltage problem. Pick yours to see which stabilizer fits and how to size it.</p>
    </div>
    <ul class="grid grid-4 industry-grid">
      ${INDUSTRY_CARDS.map((c) => `<li class="industry-card">${icon(c.icon, 'i industry-icon')}<h3><a class="stretched" href="${c.href}">${c.name}</a></h3><p>${c.text}</p></li>`).join('')}
    </ul>
  </div>
</section>

<section class="section section-dark" aria-labelledby="svc-h">
  <div class="container">
    <div class="section-head center">
      <p class="eyebrow">Services</p>
      <h2 id="svc-h">Stabilizer Design, Installation and AMC Services in Ahmedabad</h2>
    </div>
    <div class="grid grid-3">
      ${SERVICES.map((s) => `<article class="card card-dark">${icon(s.icon, 'i feature-icon')}<h3><a class="stretched" href="/services/${s.slug}/">${s.name}</a></h3><p>${s.card}</p><span class="card-more" aria-hidden="true">Learn more ${icon('arrow')}</span></article>`).join('')}
    </div>
  </div>
</section>

<section class="section" aria-labelledby="about-h">
  <div class="container split">
    <div class="split-media">${img('oil-cooled-servo-stabilizer-100-150-kva', 'Neelkantha oil cooled three phase servo voltage stabilizer, 100 to 150 KVA', { sizes: '(min-width: 1024px) 540px, 100vw' })}<p class="media-badge">${icon('factory')}<span><strong>Odhav workshop</strong>Ahmedabad, since ${SITE.founded}</span></p></div>
    <div>
      <p class="eyebrow">About us</p>
      <h2 id="about-h">Servo Stabilizer Manufacturer and Service Provider in Ahmedabad</h2>
      <p>${SITE.name} is an Ahmedabad-based manufacturer of servo voltage stabilizers, auto transformers and isolation transformers. Since ${SITE.founded} we have built air-cooled and oil-cooled stabilizers for factories, CNC and machine shops, agro-processing units, clinics and homes across Gujarat and India.</p>
      <p>Voltage fluctuation shortens the life of motors, drives, PLCs, compressors and medical equipment. Our stabilizers hold the output steady while the grid swings; for example, the <a href="/servo-voltage-stabilizer/oil-cooled-60-75-kva/">60–75 KVA oil cooled model</a> corrects a 300–470V input to 415V ±1%, with servo and bypass modes for safe maintenance.</p>
      <p>Every unit is assembled and tested at our Odhav workshop. Our team helps you choose the right KVA, installs the unit on site and supports it through AMC, spares and repair.</p>
      <a class="link-arrow" href="/about/">More about our company ${icon('arrow')}</a>
    </div>
  </div>
</section>

${verifyBlock({ id: 'verify', eyebrow: 'Proof', heading: 'Check Us Before You Buy', intro: 'Here is how to verify Neelkantha Stabilizers before you place an order.', muted: true })}
${caseStudies(CASE_STUDIES)}
<section class="section" aria-labelledby="g-h">
  <div class="container">
    <div class="section-head center">
      <p class="eyebrow">Buying guides</p>
      <h2 id="g-h">Choose the Right Stabilizer</h2>
      <p>Plain answers to common buying questions, with worked examples.</p>
    </div>
    ${guideCards(GUIDES)}
  </div>
</section>

${faqBlock(homeFaq, { heading: 'Servo Stabilizer FAQs' })}
<p class="center-link"><a class="link-arrow" href="/faq/">See all FAQs ${icon('arrow')}</a></p>

${quoteForm({ heading: 'Get a Servo Stabilizer Quote for Your Factory or Home' })}`;
  addPage({
    path: '/', title: 'Servo Stabilizer Manufacturer in Ahmedabad | Neelkantha',
    desc: 'Manufacturer of air & oil cooled servo voltage stabilizers, 10–2500 KVA, in Odhav, Ahmedabad. Custom builds, installation & AMC. Call for a quote.',
    schema: [itemListSchema(PRODUCTS, `${SITE.name} product range`, `${SITE.origin}/#products`)],
    bodyClass: 'home', body, priority: '1.0',
  });
}

// SERVO HUB
{
  const trail = [['Home', '/'], ['Servo Voltage Stabilizer', '/servo-voltage-stabilizer/']];
  const hubFaq = [FAQ.what, FAQ.airOil, FAQ.kva, FAQ.servoStatic, FAQ.delivery];
  const body = `${pageHero({ trail, eyebrow: '10 to 2500 KVA · Made in Ahmedabad', h1: 'Servo Voltage Stabilizers: Air Cooled and Oil Cooled, 10–2500 KVA', lead: 'A servo voltage stabilizer keeps your output voltage steady when the grid sags or surges, protecting motors, drives, PLCs, compressors and medical equipment. We build single-phase and three-phase models, air cooled and oil cooled, at our Odhav workshop in Ahmedabad.' })}
<section class="section section-tight" aria-labelledby="types-h">
  <div class="container">
    <h2 id="types-h" class="visually-hidden">Browse by type</h2>
    <ul class="type-links">
      ${CATEGORIES.map((c) => `<li><a href="/servo-voltage-stabilizer/${c.slug}/">${icon(c.slug === 'oil-cooled' ? 'oil' : c.slug === 'air-cooled' ? 'air' : 'three')}<span><strong>${c.name}</strong>${esc(c.h1.split(', ').pop())}</span></a></li>`).join('')}
      <li><a href="/servo-voltage-stabilizer/single-phase-10-20-kva/">${icon('single')}<span><strong>Single phase servo stabilizers</strong>10–20 KVA</span></a></li>
    </ul>
  </div>
</section>
<section class="section" aria-labelledby="how-h">
  <div class="container narrow">
    <div class="answer-block"><h2 id="how-h">How does a servo voltage stabilizer work?</h2><p>A control card measures the output voltage continuously. When it drifts, the card drives a small servo motor that moves a carbon brush along a variable transformer. That feeds a buck-boost transformer in series with the supply, which adds or removes just enough voltage to bring the output back to the set value, smoothly and without steps.</p></div>
    <div class="answer-block"><h2>What output accuracy do I need: ±1% or ±3%?</h2><p>Accuracy is how far the output may drift from the set voltage. On 415V, ±1% means about 411–419V and ±3% means about 403–427V. CNC controls, medical and lab equipment are happiest at ±1%; general motor loads work fine with a wider band. Our 60–75 KVA oil cooled datasheet states ±1%; ask for the figure on other models.</p></div>
    <p>More detail: <a href="/guides/servo-vs-static-stabilizer/">servo vs static stabilizers</a> · <a href="/guides/air-vs-oil-cooled-stabilizer/">air vs oil cooled</a> · <a href="/guides/servo-stabilizer-kva-calculator/">KVA calculator</a> · <a href="/guides/servo-stabilizer-price/">what decides the price</a></p>
  </div>
</section>
<section class="section section-muted" aria-labelledby="choose-h">
  <div class="container">
    <div class="section-head"><h2 id="choose-h">How to choose: phase, capacity and cooling</h2></div>
    <div class="grid grid-3">
      <div class="feature">${icon('three', 'i feature-icon')}<h3>1. Phase</h3><p>Homes, clinics and shops usually have a single-phase supply (10–20 KVA). Factories and larger buildings use three phase (10–2500 KVA).</p></div>
      <div class="feature">${icon('tested', 'i feature-icon')}<h3>2. Capacity (KVA)</h3><p>${quickKva()}</p></div>
      <div class="feature">${icon('air', 'i feature-icon')}<h3>3. Cooling</h3><p>Air cooled for clean indoor rooms and lighter duty. Oil cooled for heavy, continuous loads and hot or dusty sites.</p></div>
    </div>
    <div class="table-wrap" tabindex="0" role="region" aria-labelledby="cmp-cap">
      <table class="spec-table">
        <caption id="cmp-cap">Air cooled vs oil cooled servo stabilizers</caption>
        <thead><tr><th scope="col">Feature</th><th scope="col">Air cooled</th><th scope="col">Oil cooled</th></tr></thead>
        <tbody>
          <tr><th scope="row">Our range</th><td>10–80 KVA</td><td>60–2500 KVA</td></tr>
          <tr><th scope="row">Best for</th><td>Workshops, offices, clinics, homes</td><td>Factories, three-shift plants, large buildings</td></tr>
          <tr><th scope="row">Site</th><td>Clean, ventilated indoor rooms (IP65 model for outdoors)</td><td>Hot sheds, dusty sites, continuous duty</td></tr>
          <tr><th scope="row">Maintenance</th><td>Cleaning and brush checks</td><td>Brush checks plus yearly oil check</td></tr>
        </tbody>
      </table>
    </div>
  </div>
</section>
<section class="section" aria-labelledby="range-h">
  <div class="container">
    <div class="section-head"><h2 id="range-h">Our servo stabilizer range</h2></div>
    ${productGrid(servo)}
  </div>
</section>
${ctaBand()}
${faqBlock(hubFaq)}
${quoteForm({ interest: 'Not sure, help me choose' })}`;
  addPage({
    path: '/servo-voltage-stabilizer/', trail,
    title: 'Servo Voltage Stabilizer 10–2500 KVA | Neelkantha',
    desc: 'Air and oil cooled servo voltage stabilizers, single and three phase, 10 to 2500 KVA. Built in Odhav, Ahmedabad with installation and AMC. Compare models.',
    schema: [itemListSchema(servo, 'Neelkantha servo voltage stabilizers')],
    body, priority: '0.9',
  });
}
// CATEGORY PAGES (oil cooled, air cooled, three phase)
for (const c of CATEGORIES) {
  const url = `/servo-voltage-stabilizer/${c.slug}/`;
  const trail = [['Home', '/'], ['Servo Voltage Stabilizer', '/servo-voltage-stabilizer/'], [c.name.replace(/ servo stabilizers$/, '').replace(/^./, (m) => m.toUpperCase()), url]];
  const list = c.products.map(productBy);
  const capacity = (p) => (p.specs.find(([k]) => k === 'Capacity') || ['', p.chips[0]])[1];
  const body = `${pageHero({ trail, eyebrow: c.name, h1: c.h1, lead: c.answer })}
<section class="section" aria-labelledby="when-h">
  <div class="container split split-top">
    <div>
      <h2 id="when-h">When to choose ${c.name.toLowerCase()}</h2>
      <ul class="check-list">${c.when.map((w) => `<li>${icon('check')}<span>${w}</span></li>`).join('')}</ul>
    </div>
    <div class="callout">
      <h2 class="h3">How to choose the right KVA</h2>
      <p>${quickKva()}</p>
      <a class="link-arrow" href="/guides/servo-stabilizer-kva-calculator/">Use the KVA calculator ${icon('arrow')}</a>
    </div>
  </div>
</section>
<section class="section section-muted" aria-labelledby="cmpm-h">
  <div class="container">
    <h2 id="cmpm-h">Compare ${c.name.toLowerCase()}</h2>
    <div class="table-wrap" tabindex="0" role="region" aria-labelledby="cmpm-h">
      <table class="spec-table">
        <thead><tr><th scope="col">Model</th><th scope="col">Capacity</th><th scope="col">Phase</th><th scope="col">Cooling</th><th scope="col">Best for</th></tr></thead>
        <tbody>${list.map((p) => `<tr><th scope="row"><a href="${productUrl(p)}">${esc(p.name)}</a></th><td>${capacity(p)}</td><td>${p.modelPhase}</td><td>${p.modelCooling}</td><td>${p.uses.slice(0, 2).join(', ')}</td></tr>`).join('')}</tbody>
      </table>
    </div>
  </div>
</section>
<section class="section" aria-labelledby="cm-h">
  <div class="container">
    <h2 id="cm-h">Models in this range</h2>
    ${productGrid(list)}
  </div>
</section>
<section class="section section-muted" aria-labelledby="cg-h">
  <div class="container">
    <h2 id="cg-h">Guides for this choice</h2>
    ${guideCards(c.guides.map((sl) => GUIDES.find((g) => g.slug === sl)))}
  </div>
</section>
${faqBlock([...c.faq, FAQ.custom])}
${ctaBand()}
${quoteForm({ interest: 'Not sure, help me choose', heading: `Get a quote for ${c.name.toLowerCase()}` })}`;
  addPage({ path: url, trail, title: c.title, desc: c.desc, schema: [itemListSchema(list, c.name)], body, priority: '0.9' });
}

function quickKva() { return 'Add the running load of every machine in kW, divide by 0.8 to get KVA and add 20–25% for motor starting and future machines.'; }

// TRANSFORMER HUB
{
  const trail = [['Home', '/'], ['Transformers', '/transformers/']];
  const body = `${pageHero({ trail, eyebrow: 'Custom KVA · Single and three phase', h1: 'Auto and Isolation Transformers', lead: 'We design and build auto transformers and isolation transformers to your KVA and voltage ratio at our Odhav workshop. Use an auto transformer to match voltages, and an isolation transformer when your equipment needs clean, isolated power.' })}
<section class="section" aria-labelledby="tr-h">
  <div class="container">
    <div class="section-head"><h2 id="tr-h">Transformer range</h2></div>
    <div class="grid grid-2 product-grid">${transformers.map((p) => productCard(p, { sizes: '(min-width: 1100px) 560px, 92vw' })).join('')}</div>
  </div>
</section>
${faqBlock([productBy('auto-transformer').faq[0], productBy('auto-transformer').faq[1], productBy('isolation-transformer').faq[0]])}
${quoteForm({ interest: 'Isolation Transformer' })}`;
  addPage({
    path: '/transformers/', trail,
    title: 'Auto & Isolation Transformer Manufacturer | Neelkantha',
    desc: 'Auto and isolation transformers built to your KVA and voltage ratio in Odhav, Ahmedabad. Single and three phase, with installation and service.',
    body, priority: '0.7',
  });
}

// PRODUCT PAGES
for (const p of PRODUCTS) {
  const url = productUrl(p);
  const parent = p.group === 'servo' ? ['Servo Voltage Stabilizer', '/servo-voltage-stabilizer/'] : ['Transformers', '/transformers/'];
  const trail = [['Home', '/'], parent, [p.crumb, url]];
  const shots = [[p.image, p.alt], ...p.gallery];
  const waText = `Hi Neelkantha Stabilizers, I need a quote for the ${p.name}.`;
  const related = p.related.map(productBy);
  const inds = (p.industries || []).map(industryBy).filter(Boolean);
  const gallery = `<div class="gallery" data-gallery>
    <div class="gallery-main">${img(shots[0][0], shots[0][1], { sizes: '(min-width: 1024px) 560px, 100vw', eager: true })}</div>
    ${shots.length > 1 ? `<div class="gallery-thumbs" role="group" aria-label="Product photos">${shots.map(([s, a], i) => {
      const f = MANIFEST[s].files;
      return `<button type="button" class="thumb" aria-pressed="${i === 0}" data-src="/assets/img/${(f.find((x) => x.w >= 900) || f.at(-1)).file}" data-srcset="${f.map((x) => `/assets/img/${x.file} ${x.w}w`).join(', ')}" data-alt="${esc(a)}" data-w="${(f.find((x) => x.w >= 900) || f.at(-1)).w}" data-h="${(f.find((x) => x.w >= 900) || f.at(-1)).h}"><img src="/assets/img/${f[0].file}" width="${f[0].w}" height="${f[0].h}" alt="" loading="lazy"><span class="visually-hidden">Show photo ${i + 1}: ${esc(a)}</span></button>`;
    }).join('')}</div>` : ''}
  </div>`;
  const featured = p.featured ? `<section class="section section-muted" aria-labelledby="feat-h">
  <div class="container narrow">
    <div>
      <p class="eyebrow">Example build</p>
      <h2 id="feat-h">${p.featured.title}</h2>
      <p>${p.featured.text}</p>
      <div class="table-wrap"><table class="spec-table"><caption class="visually-hidden">${p.featured.title} specifications</caption><tbody>${p.featured.specs.map(([k, v]) => `<tr><th scope="row">${k}</th><td>${v}</td></tr>`).join('')}</tbody></table></div>
    </div>
  </div>
</section>` : '';
  const body = `<section class="page-hero page-hero-product">
  <div class="container">
    ${breadcrumbs(trail)}
    <div class="product-top">
      ${gallery}
      <div class="product-info">
        <p class="eyebrow">${p.group === 'servo' ? 'Servo voltage stabilizer' : 'Transformer'}</p>
        <h1>${p.h1}</h1>
        <p class="lead">${p.intro}</p>
        <ul class="chips chips-light">${p.chips.map((c) => `<li>${esc(c)}</li>`).join('')}</ul>
        <div class="btn-row">
          <a class="btn btn-primary" href="#quote" data-quote="${esc(p.name)}">Request a quote</a>
          <a class="btn btn-secondary" href="${waLink(waText)}" target="_blank" rel="noopener">${icon('whatsapp')}WhatsApp</a>
        </div>
        <ul class="assurance">
          <li>${icon('verified')}Tested before dispatch</li>
          <li>${icon('truck')}Pan-India dispatch by road, rail and air</li>
          <li>${icon('install')}Installation and AMC from our own team</li>
        </ul>
      </div>
    </div>
  </div>
</section>

<section class="section" aria-labelledby="spec-h">
  <div class="container split split-top">
    <div>
      <h2 id="spec-h">Specifications</h2>
      <div class="table-wrap"><table class="spec-table"><caption class="visually-hidden">${esc(p.name)} specifications</caption><tbody>
        ${p.specs.map(([k, v]) => `<tr><th scope="row">${k}</th><td>${v}</td></tr>`).join('')}
      </tbody></table></div>
      <p class="muted small">Need the full datasheet with input range, protections and efficiency? <a href="#quote" data-quote="${esc(p.name)}">Ask for it with your quote</a>.</p>
    </div>
    <div>
      <h2>Key features</h2>
      <ul class="check-list">${p.features.map((f) => `<li>${icon('check')}<span>${f}</span></li>`).join('')}</ul>
    </div>
  </div>
</section>

<section class="section section-muted" aria-labelledby="apps-h">
  <div class="container split split-top">
    <div>
      <h2 id="apps-h">Applications</h2>
      <ul class="tag-list">${p.uses.map((u) => `<li>${u}</li>`).join('')}</ul>
      ${inds.length ? `<p>Industry guides: ${inds.map((x) => `<a href="/industries/${x.slug}/">${x.name}</a>`).join(' · ')}</p>` : ''}
    </div>
    <div class="callout">
      <h2 class="h3">How to choose the right KVA</h2>
      <p>${quickKva()}</p>
      <p>Not sure about the numbers? Send us your load list or a photo of the machine nameplate and we will size it for you.</p>
      <a class="link-arrow" href="/guides/servo-stabilizer-kva-calculator/">Use the KVA calculator ${icon('arrow')}</a>
    </div>
  </div>
</section>

<section class="section" aria-labelledby="models-h">
  <div class="container">
    <h2 id="models-h">Capacities and models</h2>
    <ul class="model-grid" aria-labelledby="models-h">
      ${p.models.map((m) => `<li class="model-tile"><p class="model-kva">${m}</p><p class="model-meta">${p.modelPhase}</p><p class="model-meta">${p.modelCooling}</p><a class="btn btn-outline btn-sm" href="#quote" data-quote="${esc(p.name)}" data-kva="${esc(m)}">Request quote<span class="visually-hidden"> for ${esc(m)}</span></a></li>`).join('')}
    </ul>
  </div>
</section>
${featured}
${(p.sections || []).length ? `<section class="section" aria-label="More about the ${esc(p.name.toLowerCase())}"><div class="container narrow">${p.sections.map(([h, t]) => `<div class="answer-block"><h2>${h}</h2><p>${t}</p></div>`).join('')}</div></section>` : ''}
${faqBlock(p.faq, { heading: `${p.name}: FAQs` })}

<section class="section section-muted" aria-labelledby="rel-h">
  <div class="container">
    <h2 id="rel-h">Related products</h2>
    ${productGrid(related)}
    <p class="related-services">Services for this product: <a href="/services/stabilizer-installation/">installation and commissioning</a> · <a href="/services/amc-repair/">AMC and repair</a> · <a href="/services/custom-stabilizer-design/">custom design</a> · <a href="${parent[1]}">all ${p.group === 'servo' ? 'servo stabilizers' : 'transformers'}</a>${CATEGORIES.filter((c) => c.products.includes(p.slug)).map((c) => ` · <a href="/servo-voltage-stabilizer/${c.slug}/">${c.name.toLowerCase()}</a>`).join('')}</p>
  </div>
</section>
${quoteForm({ interest: p.name, heading: `Get a quote for the ${p.name}` })}`;
  addPage({
    path: url, trail, title: p.title, desc: p.desc, ogType: 'product',
    ogImage: p.image === NO_PHOTO ? undefined : (() => { const f = MANIFEST[p.image].files.find((x) => x.w >= 900) || MANIFEST[p.image].files.at(-1); return { url: abs(`/assets/img/${f.file}`), w: f.w, h: f.h }; })(), ogAlt: p.alt,
    schema: [productSchema(p)],
    body, priority: '0.8',
  });
}

// SERVICES HUB + PAGES
{
  const trail = [['Home', '/'], ['Services', '/services/']];
  const body = `${pageHero({ trail, eyebrow: 'Design · Installation · AMC', h1: 'Stabilizer Design, Installation and AMC Services in Ahmedabad', lead: 'From choosing the right KVA to keeping the stabilizer running for years, our own team handles every step. Same-day installation is available in Ahmedabad, and our Annual Maintenance Contracts keep the stabilizer correcting accurately for years.' })}
<section class="section" aria-labelledby="sv-h">
  <div class="container">
    <h2 id="sv-h" class="visually-hidden">Our services</h2>
    <div class="grid grid-3">
      ${SERVICES.map((s) => `<article class="card card-pad">${icon(s.icon, 'i feature-icon')}<h3><a class="stretched" href="/services/${s.slug}/">${s.name}</a></h3><p>${s.card}</p><span class="card-more" aria-hidden="true">Learn more ${icon('arrow')}</span></article>`).join('')}
    </div>
  </div>
</section>
${faqBlock([FAQ.amc, FAQ.custom, FAQ.delivery])}
${quoteForm({ interest: 'Installation' })}`;
  addPage({ path: '/services/', trail, title: 'Stabilizer Design, Installation & AMC | Neelkantha', desc: 'Servo stabilizer services in Ahmedabad: custom design in 3–5 days, same-day installation, AMC, repair and spares from our Odhav workshop. Call or WhatsApp.', body, priority: '0.7' });
}
for (const s of SERVICES) {
  const url = `/services/${s.slug}/`;
  const trail = [['Home', '/'], ['Services', '/services/'], [s.name, url]];
  const body = `${pageHero({ trail, eyebrow: 'Service', h1: s.h1, lead: s.lead })}
<section class="section" aria-labelledby="who-h">
  <div class="container split split-top">
    <div>
      <h2 id="who-h">Who it is for</h2>
      <ul class="check-list">${s.who.map((w) => `<li>${icon('check')}<span>${w}</span></li>`).join('')}</ul>
    </div>
    <div class="callout">
      <h2 class="h3">What is included</h2>
      <ul class="check-list">${s.included.map((w) => `<li>${icon('check')}<span>${w}</span></li>`).join('')}</ul>
      <h3>Pricing</h3>
      <p>${s.pricing}</p>
    </div>
  </div>
</section>
<section class="section section-muted" aria-labelledby="steps-h">
  <div class="container">
    <h2 id="steps-h">How it works</h2>
    <ol class="steps">${s.steps.map(([t, d]) => `<li><h3>${t}</h3><p>${d}</p></li>`).join('')}</ol>
  </div>
</section>
<section class="section" aria-labelledby="area-h">
  <div class="container split split-top">
    <div>
      <h2 id="area-h">Areas we serve</h2>
      <p>Our workshop is in Odhav, Ahmedabad. We serve Ahmedabad and dispatch across Gujarat and India by road, rail and air. <a href="/locations/ahmedabad/">Stabilizer service in Ahmedabad</a>.</p>
    </div>
    <div>
      <h2>Products we support</h2>
      <ul class="link-list">${s.products.map(productBy).map((p) => `<li><a href="${productUrl(p)}">${p.name}</a></li>`).join('')}</ul>
    </div>
  </div>
</section>
${faqBlock(s.faq)}
${quoteForm({ interest: s.slug === 'amc-repair' ? 'AMC or repair' : s.slug === 'stabilizer-installation' ? 'Installation' : 'Custom stabilizer design', heading: `Book ${s.name.toLowerCase()}` })}`;
  addPage({ path: url, trail, title: s.title, desc: s.desc, schema: [serviceSchema(s)], body, priority: '0.7' });
}

// INDUSTRIES HUB + PAGES
{
  const trail = [['Home', '/'], ['Industries', '/industries/']];
  const body = `${pageHero({ trail, eyebrow: 'Industries', h1: 'Voltage Stabilizers for Industries in Gujarat', lead: 'Every industry has its own voltage problem: drives that trip, motors that overheat, instruments that reset. These guides explain which stabilizer fits and how to size it.' })}
<section class="section" aria-labelledby="il-h">
  <div class="container">
    <h2 id="il-h" class="visually-hidden">Industry guides</h2>
    <ul class="grid grid-4 industry-grid">
      ${INDUSTRY_CARDS.map((c) => `<li class="industry-card">${icon(c.icon, 'i industry-icon')}<h3><a class="stretched" href="${c.href}">${c.name}</a></h3><p>${c.text}</p></li>`).join('')}
    </ul>
  </div>
</section>
${ctaBand('Your industry not listed?', 'Send us your machine list and we will recommend a stabilizer.')}
${quoteForm({ interest: 'Not sure, help me choose' })}`;
  addPage({ path: '/industries/', trail, title: 'Voltage Stabilizers for Industries in Gujarat | Neelkantha', desc: 'Which servo stabilizer fits your industry: CNC, textile, pharma, hospitals, lifts, ceramic and more. Sizing examples and quotes from Ahmedabad.', body, priority: '0.6' });
}
for (const x of INDUSTRIES) {
  const url = `/industries/${x.slug}/`;
  const trail = [['Home', '/'], ['Industries', '/industries/'], [x.name, url]];
  const body = `${pageHero({ trail, eyebrow: 'Industry guide', h1: x.h1, lead: x.lead })}
<section class="section" aria-labelledby="prob-h">
  <div class="container split split-top">
    <div>
      <h2 id="prob-h">The voltage problem</h2>
      <ul class="check-list warn">${x.problem.map((w) => `<li>${icon('warn')}<span>${w}</span></li>`).join('')}</ul>
    </div>
    <div>
      <h2>Which stabilizer fits</h2>
      <p>${x.fit}</p>
      <div class="callout">
        <h3>Worked example</h3>
        <p>${x.example}</p>
      </div>
    </div>
  </div>
</section>
<section class="section section-muted" aria-labelledby="ip-h">
  <div class="container">
    <h2 id="ip-h">Recommended products</h2>
    ${productGrid(x.products.map(productBy))}
  </div>
</section>
${caseStudies(CASE_STUDIES.filter((c) => c.industry === x.slug), `Installations in ${x.name.toLowerCase()}`)}
${faqBlock(x.faq)}
${quoteForm({ heading: `Get a stabilizer quote for your ${x.name.split(' ')[0].toLowerCase()} unit`, interest: 'Not sure, help me choose' })}`;
  addPage({ path: url, trail, title: x.title, desc: x.desc, body, priority: '0.6' });
}

// GUIDES HUB + PAGES
{
  const trail = [['Home', '/'], ['Guides', '/guides/']];
  const body = `${pageHero({ trail, eyebrow: 'Buying guides', h1: 'Servo Stabilizer Buying Guides', lead: 'Short, plain answers to the questions buyers ask before ordering a servo stabilizer or transformer: how to size it, which type to choose and what decides the price.', actions: false })}
<section class="section" aria-labelledby="gl-h">
  <div class="container">
    <h2 id="gl-h" class="visually-hidden">All guides</h2>
    ${guideCards(GUIDES)}
  </div>
</section>
${ctaBand('Prefer to ask us?', 'Send us your load list or a photo of the machine nameplate. We will recommend the KVA and cooling type, free.')}
${quoteForm({ interest: 'Not sure, help me choose' })}`;
  addPage({ path: '/guides/', trail, title: 'Servo Stabilizer Buying Guides | Neelkantha', desc: 'Guides to choosing a servo stabilizer: KVA calculator, servo vs static, air vs oil cooled, auto vs isolation transformer and what decides the price.', body, priority: '0.7' });
}
const CALC = `<div class="calc" data-calc hidden>
  <h2 class="h3" id="calc-h">KVA calculator</h2>
  <form class="calc-form" aria-labelledby="calc-h" novalidate>
    <fieldset class="calc-phase">
      <legend>Supply</legend>
      <div class="calc-seg">
        <label><input type="radio" name="cphase" value="3" checked><span>Three phase <small>415V</small></span></label>
        <label><input type="radio" name="cphase" value="1"><span>Single phase <small>230V</small></span></label>
      </div>
    </fieldset>
    <table class="calc-table">
      <caption class="visually-hidden">Machines and their ratings</caption>
      <thead><tr><th scope="col">Machine <span class="calc-opt">(optional)</span></th><th scope="col">Qty</th><th scope="col">Rating</th><th scope="col">Unit</th><th scope="col"><span class="visually-hidden">Remove</span></th></tr></thead>
      <tbody data-calc-rows></tbody>
    </table>
    <button type="button" class="calc-add" data-calc-add><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 5v14M5 12h14"/></svg>Add another machine</button>
    <div class="calc-settings">
      <div class="calc-setting"><label for="c-pf">Power factor</label><div class="calc-input"><input id="c-pf" type="number" inputmode="decimal" min="0.5" max="1" step="0.05" value="0.8" aria-describedby="c-pf-hint"></div><p class="field-hint" id="c-pf-hint">0.8 suits most motor loads</p></div>
      <div class="calc-setting"><label for="c-margin">Margin <span class="visually-hidden">in percent</span></label><div class="calc-input calc-input-suffix"><input id="c-margin" type="number" inputmode="numeric" min="0" max="100" step="5" value="25" aria-describedby="c-margin-hint"><span aria-hidden="true">%</span></div><p class="field-hint" id="c-margin-hint">For motor starting and future machines</p></div>
    </div>
  </form>
  <div class="calc-result" aria-live="polite" data-calc-out></div>
</div>`;
for (const g of GUIDES) {
  const url = `/guides/${g.slug}/`;
  const trail = [['Home', '/'], ['Guides', '/guides/'], [g.name, url]];
  const updated = CONTENT_UPDATED_LABEL;
  const table = g.table ? `<div class="table-wrap" tabindex="0" role="region" aria-labelledby="${g.slug}-cap"><table class="spec-table${g.table.head.length > 2 ? ' cmp-table' : ''}"><caption id="${g.slug}-cap">${g.table.caption}</caption><thead><tr>${g.table.head.map((h) => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${g.table.rows.map(([k, ...v]) => `<tr><th scope="row">${k}</th>${v.map((x) => `<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` : '';
  const body = `${pageHero({ trail, eyebrow: 'Buying guide', h1: g.h1, lead: '', actions: false, extra: `<p class="byline">By ${SITE.name}, Odhav, Ahmedabad · Updated ${updated}</p>` })}
<section class="section section-tight">
  <div class="container narrow">
    <div class="answer-block answer-lead"><h2>${esc(g.question)}</h2><p>${g.answer}</p></div>
    ${g.calculator ? CALC : ''}
    ${g.sections.map(([h, t]) => `<h2>${h}</h2><p>${t}</p>`).join('\n    ')}
    ${table}
  </div>
</section>
${faqBlock(g.faq, { heading: 'More questions' })}
<section class="section section-muted" aria-labelledby="rg-h">
  <div class="container">
    <h2 id="rg-h">Related guides</h2>
    ${guideCards(g.related.map((sl) => GUIDES.find((x) => x.slug === sl)))}
  </div>
</section>
${quoteForm({ interest: 'Not sure, help me choose', heading: 'Get a free sizing and quote' })}`;
  addPage({ path: url, trail, title: g.title, desc: g.desc, ogType: 'article', schema: [articleSchema(g, url)], body, priority: '0.6' });
}

// AHMEDABAD
{
  const trail = [['Home', '/'], ['Ahmedabad', '/locations/ahmedabad/']];
  const faq = [
    ['Is installation really same day in Ahmedabad?', 'Same-day installation is available in Ahmedabad when the unit is in stock and the site cabling is ready. We confirm the date when you order.'],
    ['Can I visit your workshop?', 'Yes. Call us first so the right person is available: ' + SITE.address.line1 + ', ' + SITE.address.line2 + ', Ahmedabad ' + SITE.address.postcode + '.'],
    FAQ.amc,
  ];
  const body = `${pageHero({ trail, eyebrow: 'Workshop in Odhav', h1: 'Servo Stabilizer Sales, Installation and Service in Ahmedabad', lead: 'We build stabilizers in Odhav and serve the whole of Ahmedabad: industrial estates, offices, clinics and homes. Being local means faster site visits, same-day installation when cabling is ready, and spares close by.' })}
<section class="section" aria-labelledby="areas-h">
  <div class="container">
    <h2 id="areas-h">Industrial areas in and around Ahmedabad</h2>
    <div class="grid grid-3">${AHMEDABAD_AREAS.map(([a, d]) => `<div class="feature">${icon('factory', 'i feature-icon')}<h3>${a}</h3><p>${d}</p></div>`).join('')}</div>
  </div>
</section>
<section class="section section-muted" aria-labelledby="fit-h">
  <div class="container split split-top">
    <div>
      <h2 id="fit-h">Which stabilizer fits your site</h2>
      <ul class="link-list">
        <li><a href="/servo-voltage-stabilizer/single-phase-10-20-kva/">Single phase 10–20 KVA</a> for homes, clinics and shops</li>
        <li><a href="/servo-voltage-stabilizer/air-cooled-indoor-10-50-kva/">Indoor air cooled 10–50 KVA</a> for CNC shops and offices</li>
        <li><a href="/servo-voltage-stabilizer/oil-cooled-60-75-kva/">Oil cooled 60–75 KVA</a> for moulding and processing units</li>
        <li><a href="/servo-voltage-stabilizer/oil-cooled-100-150-kva/">Oil cooled 100–150 KVA</a> for three-shift factories</li>
      </ul>
      <h2>Delivery and service</h2>
      <p>We deliver within Ahmedabad, install with our trained technicians (same-day installation is available when the site cabling is ready) and support the unit through AMC, spares and repair.</p>
    </div>
    <div>
      <h2>Find our workshop</h2>
      <div class="map-wrap"><iframe title="Map: ${SITE.name}, Odhav, Ahmedabad" src="https://www.google.com/maps?q=${SITE.geo.lat},${SITE.geo.lng}&z=15&output=embed" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe></div>
      <p class="small">${SITE.address.line1}, ${SITE.address.line2}, Ahmedabad, Gujarat ${SITE.address.postcode} · <a href="${SITE.maps}" target="_blank" rel="noopener">Open in Google Maps</a></p>
    </div>
  </div>
</section>
<section class="section" aria-labelledby="vm-a">
  <div class="container narrow">
    <div class="answer-block"><h2 id="vm-a">How do I verify a servo stabilizer manufacturer in Ahmedabad?</h2><p>Check four things before you order: a valid GST registration on the GST portal, a workshop address you can visit, reviews on the company’s Google Business Profile, and a written quotation that states the KVA, input voltage range, output accuracy, cooling and warranty. A real manufacturer will show you all four. Here is ours:</p></div>
  </div>
</section>
${verifyBlock({ id: 'verify-a', heading: 'Neelkantha Stabilizers: Check Us', muted: true })}
${faqBlock(faq)}
${quoteForm({ heading: 'Get a stabilizer quote in Ahmedabad' })}`;
  addPage({ path: '/locations/ahmedabad/', trail, title: 'Stabilizer Supplier & Service in Ahmedabad | Neelkantha', desc: 'Servo stabilizer sales, same-day installation and AMC in Ahmedabad, from our workshop in Odhav. Air and oil cooled, 10–2500 KVA.', body, priority: '0.7' });
}

// ABOUT
{
  const trail = [['Home', '/'], ['About', '/about/']];
  const facts = [
    ['Business type', 'Manufacturer, supplier and service provider'],
    ['Location', 'Odhav, Ahmedabad, Gujarat'],
    ['Established', SITE.founded],
    ['Founder', SITE.founder.name],
    ['Units installed', `${SITE.unitsInstalled} since ${SITE.founded}`],
    ['GST', SITE.gst],
    ['Shipping', 'Road, rail and air'],
    ['Payment', 'UPI, cheque/DD, cash'],
  ];
  const body = `${pageHero({ trail, eyebrow: 'About us', h1: 'About Neelkantha Stabilizers', lead: `${SITE.name} (also written ${SITE.altName}) is an Ahmedabad-based manufacturer of servo voltage stabilizers, auto transformers and isolation transformers.`, actions: false })}
<section class="section" aria-labelledby="story-h">
  <div class="container split split-top">
    <div>
      <h2 id="story-h">Servo Stabilizer Manufacturer and Service Provider in Ahmedabad</h2>
      <p>Since ${SITE.founded} we have built air-cooled and oil-cooled stabilizers for factories, CNC and machine shops, agro-processing units, clinics and homes across Gujarat and India.</p>
      <p>Voltage fluctuation shortens the life of motors, drives, PLCs, compressors and medical equipment. Our stabilizers hold the output steady while the grid swings; for example, the <a href="/servo-voltage-stabilizer/oil-cooled-60-75-kva/">60–75 KVA oil cooled model</a> corrects a 300–470V input to 415V ±1%, with servo and bypass modes for safe maintenance.</p>
      <p>Every unit is assembled and tested at our Odhav workshop. Our team helps you choose the right KVA, installs the unit on site and supports it through AMC, spares and repair.</p>
    </div>
    <div class="callout">
      <h2 class="h3">Key facts</h2>
      <dl class="facts">${facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
    </div>
  </div>
</section>
<section class="section section-muted" aria-labelledby="team-h">
  <div class="container split split-top">
    <div>
      <p class="eyebrow">Who you deal with</p>
      <h2 id="team-h">Founded by ${SITE.founder.name}</h2>
      <p>${SITE.name} was founded in ${SITE.founded} by ${SITE.founder.name}. Our team of skilled professionals helps with product selection, installation and maintenance.</p>
      <p>Our trained technicians install units in Ahmedabad, with same-day installation available, and support them through AMC and repair. For sites outside Ahmedabad, ask us about installation when you order.</p>
    </div>
    <div class="callout">
      <h2 class="h3">How we work</h2>
      <ul class="check-list">
        <li>${icon('check')}<span>We size the KVA from your load list, free</span></li>
        <li>${icon('check')}<span>Every unit is tested before dispatch</span></li>
        <li>${icon('check')}<span>Same-day installation available in Ahmedabad</span></li>
        <li>${icon('check')}<span>We reply within 2 business hours, ${SITE.hours}</span></li>
      </ul>
    </div>
  </div>
</section>
${verifyBlock({ id: 'verify-ab', heading: 'Check Us Before You Buy' })}
<section class="section section-muted" aria-labelledby="ab-gal">
  <div class="container">
    <h2 id="ab-gal">Our range</h2>
    <div class="grid grid-3 photo-grid">
      <figure>${img('oil-cooled-servo-stabilizer-200-500-kva', 'Neelkantha heavy duty oil cooled servo voltage stabilizer, 200 to 2500 KVA', { sizes: '(min-width: 1100px) 360px, 92vw' })}<figcaption>Oil cooled 200–2500 KVA</figcaption></figure>
      <figure>${img('outdoor-ip65-servo-stabilizer-10-50-kva', 'Neelkantha outdoor IP65 servo voltage stabilizer, 10 to 50 KVA, with top canopy', { sizes: '(min-width: 1100px) 360px, 92vw' })}<figcaption>Outdoor IP65, 10–50 KVA</figcaption></figure>
      <figure>${img('isolation-transformer', 'Neelkantha three phase isolation transformer core and windings', { sizes: '(min-width: 1100px) 360px, 92vw' })}<figcaption>Isolation transformer</figcaption></figure>
    </div>
  </div>
</section>
${ctaBand('Talk to our team', 'Tell us about your machines and supply. We will recommend the right stabilizer, free.')}
${quoteForm()}`;
  addPage({ path: '/about/', trail, title: 'About Neelkantha Stabilizers, Odhav, Ahmedabad', desc: 'Neelkantha Stabilizers, founded in 2023 by Chintan Patel, builds servo voltage stabilizers and transformers in Odhav, Ahmedabad. 500+ units installed.', body, priority: '0.6' });
}

// CONTACT
{
  const trail = [['Home', '/'], ['Contact', '/contact/']];
  const body = `${pageHero({ trail, eyebrow: 'Contact', h1: 'Contact Us for a Servo Stabilizer Quote', lead: 'Call, WhatsApp or send the form. We reply within 2 business hours, Mon–Sat, 9 AM – 7 PM.', actions: false })}
<section class="section" aria-labelledby="ct-h">
  <div class="container split split-top">
    <div>
      <h2 id="ct-h">Visit or call</h2>
      <address class="contact-block">
        <p>${icon('pin')}<span><strong>${SITE.name}</strong><br>${SITE.address.line1},<br>${SITE.address.line2},<br>${SITE.address.city}, ${SITE.address.region} ${SITE.address.postcode}</span></p>
        <p>${icon('phone')}<span>${phoneLines()}</span></p>
        <p>${icon('mail')}<span>${emailLines()}</span></p>
        <p>${icon('clock')}<span>${SITE.hours}</span></p>
      </address>
    </div>
    <div class="map-wrap"><iframe title="Map: ${SITE.name}, Odhav, Ahmedabad" src="https://www.google.com/maps?q=${SITE.geo.lat},${SITE.geo.lng}&z=15&output=embed" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe></div>
  </div>
</section>
${quoteForm({ heading: 'Request a quote' })}`;
  addPage({ path: '/contact/', trail, title: 'Contact Neelkantha Stabilizers | Get a Stabilizer Quote', desc: 'Call +91 93160 42665, WhatsApp or send the form for a servo stabilizer quote. Workshop at Odhav, Ahmedabad. Reply within 2 business hours, Mon–Sat.', body, priority: '0.7' });
}

// FAQ
{
  const trail = [['Home', '/'], ['FAQ', '/faq/']];
  const all = Object.values(FAQ);
  const body = `${pageHero({ trail, eyebrow: 'Help', h1: 'Servo Stabilizer FAQs', lead: 'Straight answers on choosing, installing and maintaining a servo voltage stabilizer. Can’t find yours? Call or WhatsApp us.', actions: false })}
${faqBlock(all, { heading: 'Questions and answers' })}
${quoteForm()}`;
  addPage({ path: '/faq/', trail, title: 'Servo Stabilizer FAQs: KVA, Cooling, AMC | Neelkantha', desc: 'Answers on servo voltage stabilizers: how they work, air vs oil cooled, how to choose KVA, servo vs static, warranty, delivery, installation and AMC costs.', body, priority: '0.6' });
}

// LEGAL
const legal = [
  {
    path: '/privacy-policy/', name: 'Privacy policy', title: 'Privacy Policy | Neelkantha Stabilizers',
    desc: 'How Neelkantha Stabilizers collects and uses the details you share through our website, WhatsApp, phone and email enquiries.',
    html: `<p>This policy explains what information ${SITE.name} collects through this website and how we use it.</p>
<h2>What we collect</h2>
<p>When you send an enquiry we receive the details you type: name, phone number, email, city, load or KVA and your message. The quote form does not store these on our website; it opens WhatsApp (or your email app) with your details so you can send them to us.</p>
<p>Like most websites, we use Google Tag Manager and Google Analytics to count visits and see which pages are useful. These tools use cookies and collect information such as pages viewed, device type and approximate location. They do not give us your name or phone number.</p>
<h2>How we use it</h2>
<p>We use your details only to reply to your enquiry, prepare a quote, deliver and install products, and provide service. We do not sell or rent your details to anyone.</p>
<h2>How long we keep it</h2>
<p>We keep enquiry and customer records for as long as needed for quotes, orders, warranty, service and our legal and tax obligations.</p>
<h2>Your choices</h2>
<p>You can ask us to see, correct or delete your details by calling ${SITE.phones[0].label} or emailing <a href="mailto:${SITE.emails[0]}">${mailText(SITE.emails[0])}</a>. You can block or delete cookies in your browser settings.</p>`,
  },
  {
    path: '/terms/', name: 'Terms and conditions', title: 'Terms and Conditions | Neelkantha Stabilizers',
    desc: 'Terms for quotations, orders, payment, delivery and installation of servo stabilizers and transformers from Neelkantha Stabilizers, Ahmedabad.',
    html: `<p>These terms apply to quotations, orders, delivery and installation by ${SITE.name}, ${SITE.address.street}, ${SITE.address.city}, ${SITE.address.region} ${SITE.address.postcode}. The specific terms on your quotation or invoice take priority over this page.</p>
<h2>Quotations</h2>
<p>Quotations are based on the load, voltage and site details you give us. Prices, validity, delivery time and taxes are stated on each quotation.</p>
<h2>Payment</h2>
<p>We accept UPI, cheque/DD and cash. Advance and balance amounts are stated on the quotation.</p>
<h2>Delivery</h2>
<p>We dispatch by road, rail and air. Delivery times are estimates and depend on rating, customisation and transport.</p>
<h2>Installation</h2>
<p>Installation, where included, assumes the site is ready: cabling, earthing and space as agreed. Extra work is quoted separately.</p>
<h2>Warranty</h2>
<p>Warranty terms are written on your quotation and invoice. Our <a href="/warranty-policy/">Warranty Policy</a> explains how to raise a claim.</p>`,
  },
  {
    path: '/warranty-policy/', name: 'Warranty policy', title: 'Warranty Policy | Neelkantha Stabilizers',
    desc: 'Warranty on Neelkantha servo stabilizers and transformers: where the warranty terms are written and how to raise a warranty claim.',
    html: `<p>Installation warranty is included with every purchase.</p>
<h2>Warranty terms</h2>
<p>Warranty terms are written on your quotation and invoice.</p>
<h2>How to raise a claim</h2>
<p>Call ${SITE.phones[0].label} or WhatsApp us with your invoice number, the model and a photo of the display.</p>`,
  },
];
for (const l of legal) {
  const trail = [['Home', '/'], [l.name, l.path]];
  addPage({ path: l.path, trail, title: l.title, desc: l.desc, priority: '0.3', body: `${pageHero({ trail, h1: l.name.charAt(0).toUpperCase() + l.name.slice(1), lead: `Last updated ${CONTENT_UPDATED_LABEL}`, actions: false })}
<section class="section"><div class="container narrow prose">${l.html}</div></section>` });
}

// THANK YOU (not indexed)
addPage({
  path: '/thank-you/', noindex: true, inSitemap: false, title: 'Thank you | Neelkantha Stabilizers', desc: 'Thank you for your enquiry.',
  body: `<section class="page-hero"><div class="container narrow">
  <p class="eyebrow">Enquiry</p>
  <h1>Thank you. One last step</h1>
  <p class="lead" data-ty-lead>WhatsApp has opened in a new tab with your details. Press <strong>Send</strong> there and we will reply within 2 business hours (${SITE.hours}).</p>
</div></section>
<section class="section"><div class="container narrow">
  <div class="callout" data-ty-box>
    <h2 class="h3">WhatsApp didn’t open?</h2>
    <p>Send the same details another way:</p>
    <div class="btn-row">
      <a class="btn btn-primary" data-ty-wa href="https://wa.me/${SITE.whatsapp}" target="_blank" rel="noopener">${icon('whatsapp')}Open WhatsApp</a>
      <a class="btn btn-outline" data-ty-mail href="mailto:${SITE.emails[0]}">${icon('mail')}Send by email</a>
      <a class="btn btn-outline" href="tel:${SITE.phones[0].tel}">${icon('phone')}Call ${SITE.phones[0].label}</a>
    </div>
    <pre class="ty-summary" data-ty-summary hidden></pre>
  </div>
  <p><a class="link-arrow" href="/servo-voltage-stabilizer/">Browse servo stabilizers ${icon('arrow')}</a></p>
</div></section>`,
});

// 404
const notFound = {
  path: '/404.html', noindex: true, inSitemap: false, noCanonical: true, title: 'Page not found | Neelkantha Stabilizers', desc: 'This page does not exist.',
  body: `<section class="page-hero"><div class="container narrow">
  <p class="eyebrow">Error 404</p>
  <h1>We couldn’t find that page</h1>
  <p class="lead">The link may be old or mistyped. These pages will help:</p>
</div></section>
<section class="section"><div class="container narrow">
  <ul class="link-list">
    <li><a href="/">Home</a></li>
    <li><a href="/servo-voltage-stabilizer/">Servo voltage stabilizers (10–2500 KVA)</a></li>
    <li><a href="/transformers/">Auto and isolation transformers</a></li>
    <li><a href="/services/">Installation and AMC services</a></li>
    <li><a href="/contact/">Contact us for a quote</a></li>
  </ul>
</div></section>`,
};

// ---------- write ----------
const outFile = (p) => (p.endsWith('.html') ? path.join(ROOT, p) : path.join(ROOT, p, 'index.html'));
for (const p of [...pages, notFound]) {
  const f = outFile(p.path);
  mkdirSync(path.dirname(f), { recursive: true });
  writeFileSync(f, layout(p));
}

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.filter((p) => p.inSitemap !== false && !p.noindex).map((p) => `  <url><loc>${abs(p.path)}</loc><lastmod>${BUILD_DATE}</lastmod><priority>${p.priority || '0.5'}</priority></url>`).join('\n')}
</urlset>
`;
writeFileSync(path.join(ROOT, 'sitemap.xml'), sitemap);
writeFileSync(path.join(ROOT, 'robots.txt'), `# ${SITE.name}: every page may be crawled. AI search and assistant crawlers are welcome.
# Optional AI-use policy (Content-Signal is a draft standard; add it only once the owner has decided):
# Content-Signal: search=yes, ai-input=yes, ai-train=no
User-agent: *
Allow: /
Disallow: /_build/

Sitemap: ${SITE.origin}/sitemap.xml
`);

// llms.txt: a plain-text map of the site for AI assistants (optional; Google Search ignores it).
const indexed = pages.filter((p) => p.inSitemap !== false && !p.noindex);
const linkLine = (p) => `- [${plain(p.title).replace(/ \| Neelkantha.*$/, '')}](${abs(p.path)}): ${plain(p.desc)}`;
const group = (test) => indexed.filter((p) => test(p.path)).map(linkLine).join('\n');
writeFileSync(path.join(ROOT, 'llms.txt'), `# ${SITE.name}

> ${SITE.name} (also written ${SITE.altName}) manufactures air cooled and oil cooled servo voltage stabilizers from 10 to 2500 KVA, auto transformers and isolation transformers at its workshop in Odhav, Ahmedabad, Gujarat, India, and installs and services them.

## Key facts
- Founded: ${SITE.founded}, by ${SITE.founder.name}
- Address: ${SITE.address.street}, ${SITE.address.city}, ${SITE.address.region} ${SITE.address.postcode}, India
- Phone: ${SITE.phones.map((x) => `${x.role} ${x.label}`).join(', ')} (WhatsApp: ${SITE.phones[0].label})
- Email: ${SITE.emails.map((em, i) => `${SITE.emailRoles[i]} ${em}`).join(', ')}
- Hours: ${SITE.hours}
- GSTIN: ${SITE.gst}
- Units installed: ${SITE.unitsInstalled} since ${SITE.founded}
- Range: single phase 10–20 KVA; three phase 10–2500 KVA (air cooled up to 80 KVA, oil cooled 60–2500 KVA); custom auto and isolation transformers
- Service: same-day installation available in Ahmedabad; AMC and repair; dispatch across India

## Products
${group((x) => x.startsWith('/servo-voltage-stabilizer/') || x.startsWith('/transformers/'))}

## Buying guides
${group((x) => x.startsWith('/guides/'))}

## Services and industries
${group((x) => x.startsWith('/services/') || x.startsWith('/industries/') || x.startsWith('/locations/'))}

## Company
${group((x) => ['/', '/about/', '/contact/', '/faq/'].includes(x))}
`);

// Netlify headers: caching (the audit found max-age=0 on everything) and security headers.
const CSP = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' https://www.googletagmanager.com https://*.googletagmanager.com https://*.google-analytics.com",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: https://*.google-analytics.com https://*.googletagmanager.com https://*.google.com https://*.google.co.in https://*.gstatic.com https://*.googleapis.com",
  "font-src 'self'",
  "connect-src 'self' https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com https://stats.g.doubleclick.net",
  "frame-src https://www.google.com https://maps.google.com https://www.googletagmanager.com",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'self'",
  'upgrade-insecure-requests',
].join('; ');
writeFileSync(path.join(ROOT, '_headers'), `# Netlify headers. Generated by _build/build.mjs; edit there.
# If you add a new third-party tag in Google Tag Manager (e.g. Meta Pixel), add its domains to the CSP below.
/*
  Strict-Transport-Security: max-age=31536000; includeSubDomains
  X-Content-Type-Options: nosniff
  X-Frame-Options: SAMEORIGIN
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()
  Content-Security-Policy: ${CSP}

# CSS and JS are versioned with ?v= on every build, fonts never change: cache for a year.
/assets/css/*
  Cache-Control: public, max-age=31536000, immutable
/assets/js/*
  Cache-Control: public, max-age=31536000, immutable
/assets/fonts/*
  Cache-Control: public, max-age=31536000, immutable
  Access-Control-Allow-Origin: *
# Images keep their file names when replaced, so cache for 30 days.
/assets/img/*
  Cache-Control: public, max-age=2592000
/favicon.png
  Cache-Control: public, max-age=604800
/apple-touch-icon.png
  Cache-Control: public, max-age=604800
/llms.txt
  Content-Type: text/plain; charset=utf-8
`);

// Netlify redirects: old one-page-site image URLs (indexed in Google Images and shared on WhatsApp)
// go to the new files; build files and notes are never served.
const OLD_IMAGES = {
  'Single phase sarvo voltage stabilizer Air cooled 5 kva 7.5 kva 10 kva 15 kva 20 kva.jpeg': 'single-phase-servo-stabilizer-5-20-kva',
  'In door 10 kva to 50 kva.jpeg': 'indoor-air-cooled-servo-stabilizer-10-50-kva',
  '10 kva upto 50 kva Air cooled servo voltage stabilizer indore type.jpeg': 'air-cooled-servo-stabilizer-10-50-kva-indoor-cabinet',
  'Outdoor 10 to 50 kva IP 65.jpeg': 'outdoor-ip65-servo-stabilizer-10-50-kva',
  '60 kva  70 kva 75 kva 80 kva Air cooled servo voltage stabilizer.jpeg': 'air-cooled-servo-stabilizer-60-80-kva',
  '100 kva three phase servo voltage stabilizer.jpeg': 'three-phase-servo-stabilizer-100-kva',
  '60 kva 70 kva 75 kva oil cooled servo voltage stabilizer.jpeg': 'oil-cooled-servo-stabilizer-60-75-kva',
  '100 125 150 kva Three phase servo voltage stabilizer Oil COOLED.jpeg': 'oil-cooled-servo-stabilizer-100-150-kva',
  'oil-cooled-100-150kva.jpeg': 'oil-cooled-servo-stabilizer-100-150-kva',
  '125 kva Three phase servo voltage stabilizer Oil COOLED.jpeg': 'oil-cooled-servo-stabilizer-125-kva',
  '200 kva 300 kva 400 kva 450 kva 500 kva Three phase servo voltage stabilizer Oil COOLED.jpeg': 'oil-cooled-servo-stabilizer-200-500-kva',
  'AUTO TRANSFORMER.jpeg': 'auto-transformer',
  'ISOLATION TRANSFORMER.jpeg': 'isolation-transformer',
  '125 kva Three phase isolation transformer 415v to 208v.jpeg': 'isolation-transformer-125-kva-415v-208v',
};
const bigFile = (slug) => (MANIFEST[slug].files.find((f) => f.w >= 900) || MANIFEST[slug].files.at(-1)).file;
writeFileSync(path.join(ROOT, '_redirects'), `# Netlify redirects. Generated by _build/build.mjs; edit there.
# Never serve build sources or internal notes.
/_build/*                 /404.html  404!
/README.md                /404.html  404!
/CONTENT-CHECKLIST.md     /404.html  404!
/SEO-IMPLEMENTATION.md    /404.html  404!
/OFFSITE-SEO-PLAYBOOK.md  /404.html  404!

# Old one-page site files
${Object.entries(OLD_IMAGES).filter(([, slug]) => MANIFEST[slug]).map(([old, slug]) => `/images/${encodeURI(old)}  /assets/img/${bigFile(slug)}  301!`).join('\n')}
/images/company_logo.jpeg  /assets/img/neelkantha-stabilizers-logo.jpg  301!
/images/servo-stabilizer-showcase.png  /assets/img/og-servo-voltage-stabilizer.jpg  301!
/styles.css               /assets/css/site.css  301!
/script.js                /assets/js/site.js  301!

# Product pages renamed when the range changed (2027-01-02)
/servo-voltage-stabilizer/single-phase-5-20-kva    /servo-voltage-stabilizer/single-phase-10-20-kva/  301!
/servo-voltage-stabilizer/single-phase-5-20-kva/   /servo-voltage-stabilizer/single-phase-10-20-kva/  301!
/servo-voltage-stabilizer/oil-cooled-200-500-kva   /servo-voltage-stabilizer/oil-cooled-200-2500-kva/  301!
/servo-voltage-stabilizer/oil-cooled-200-500-kva/  /servo-voltage-stabilizer/oil-cooled-200-2500-kva/  301!
`);

// Owner checklist: what was confirmed, what still needs proof.
const checklist = `# Content checklist

Generated by \`node _build/build.mjs\` on ${BUILD_DATE}. Edit \`_build/data.mjs\`, then rebuild.

## Confirmed by the owner (2026-12-19) – use these exact values everywhere
- Name: **${SITE.name}** (alternate spelling ${SITE.altName})
- Founded: **${SITE.founded}** · Founder: **${SITE.founder.name}**
- Address: **${SITE.address.street}, ${SITE.address.city}, ${SITE.address.region} ${SITE.address.postcode}**
- Phones: ${SITE.phones.map((x) => x.label).join(' · ')} · Hours: ${SITE.hours}
- Claims kept: ${SITE.unitsInstalled} units installed since ${SITE.founded}; same-day installation available in Ahmedabad; reply within 2 business hours.

Also kept from the client's original site: custom design in 3–5 business days; payment by cash, cheque/DD and UPI.

## Removed on 2026-12-19 (do not re-add without proof)
10,000+ customers · 100% quality assured · ISO 9001 and BIS (no certificate numbers) · correction under 20 ms · up to 1200 KVA · 24/7 support · "No. of employees: 5" · AMC price (₹2,000/yr, 2 free visits) · the 3 unverified testimonials.

## Removed or softened on 2026-12-25 (re-add only with proof)
- "Load-tested at our Odhav workshop before dispatch" (product pages, About, proof section, warranty page) → "Tested before dispatch" (old-site wording). Send test-bench photos or a test report to restore "load-tested".
- "Every claim on this site/page can be checked" (proof sections) → removed.
- Home hero diagram "300–470 V range" and "Live voltage monitor" → "Grid supply" and "Voltage monitor" (300–470V is the 60–75 KVA oil cooled value only).
- Quote form "send a quote within 2 business hours" → "reply within 2 business hours"; hero button now says "2 business hours".
- AMC page description "Same-day visits in Ahmedabad" → removed (only same-day installation is confirmed).
- Installation FAQ "units up to 100 KVA are installed the same day; larger units may need a second visit" → removed.
- Installation outside Ahmedabad ("across Gujarat", "other states", "plan installation with you") → "we will confirm whether we can install there".
- About "Our technicians install and commission every unit we sell in Ahmedabad" → "Our trained technicians install units in Ahmedabad".
- "We deliver within Ahmedabad on our own transport" → "own transport" removed.
- Ahmedabad page area notes ("service visits … quickest we offer", "oil cooled 60–150 KVA units are common", "long supply lines with low daytime voltage"), "Which stabilizers Ahmedabad customers choose", "three-shift factories in Naroda and Vatva", and the area list on service pages → neutral area descriptions only.
- Textile page "around Ahmedabad and Surat the supply often sags during the day" → removed.
- AMC terms: parts charged separately unless stated, service report, priority breakdown support, "we keep common spares in stock", "we check oil at every AMC visit and test it once a year" → "written in your AMC quotation"; "Spare parts are readily available" (old-site wording).
- AMC "Owners of older stabilizers that trip or hunt" and "Yes … we can usually fix it on the first visit" (implied repair of other brands) → removed.
- Warranty policy: warranty starts from invoice date, what is covered, exclusions, "repair or replace the faulty part"; terms page "courts in Ahmedabad" → removed. Now: "Installation warranty is included with every purchase" (old site) + terms on quotation and invoice.
- Hospital FAQ "install without stopping the hospital … at night or on a Sunday … bypass switch" → a short planned shutdown is needed.
- Pharma FAQ "Can you install outside working hours? Yes" → "we will confirm what timing is possible".
- "We add surge protection at the panel" (CNC page, servo vs static guide) → general advice to use a surge protection device.
- Three phase: "independent correction keeps all three phases steady", "each phase is corrected", "one phase is often lower", "keeps the phases in step" → depends on balanced or unbalanced design. Tell us which type you build.
- Oil cooled "the tank is sealed" / "sealed construction suits dusty sheds" → removed.
- "Outdoor units above 50 KVA: yes, on request"; 60–75 KVA oil cooled "for indoor or covered use … ask us for an outdoor enclosure" → "ask us".
- Servo vs static FAQ "No" (we do not make static stabilizers) → softened.
- Ceramic page "Installation and AMC included" → "available".
- About "runs the business from our workshop … not a call centre" → old-site team wording.
- Installation "same checklist … test it on your real load before they leave", "before the unit arrives", "pre-installation site check" → old-site wording / "site check".
- "Our engineer" (design steps, guides call to action, KVA calculator note) → "we".
- Oil cooled 60–75 KVA FAQ "most customers choose 50–60 KVA" → calculated 50 KVA.
- 100 KVA FAQ "65–70 kW fits 100 KVA" → "up to about 64 kW" (matches the site's own sizing rule).
- CNC example "30–35 KVA" → "30 KVA with a 20% margin, or 40 KVA with 25%".
- Auto transformer: single or three phase, fixed or variable variants, "we build single and three phase variable units and fixed-ratio units" → "as per your requirement". Isolation transformer: single phase option and the single phase section → removed.
- Indoor and outdoor 10–50 KVA model lists (15, 20, 25, 30, 40 KVA) → "10–50 KVA, rated to your load".
- "Digital display for input, output and load" → "Digital display" (confirm that the display shows load current).
- "the questions buyers ask us most" → "common buying questions".
- "We protect any three-phase or single-phase load" → removed.
- Proof block "Read what customers say" on Google → "See our Google Business Profile".
- Schema contact languages (English, Hindi, Gujarati) → removed. Confirm the languages you speak to restore.
- Guides "Updated" and legal pages "Last updated" now use CONTENT_UPDATED in build.mjs instead of the build date.

## Still to confirm (each line is shown on the site today)
- [ ] "415V ±1%" is quoted only for the 60–75 KVA oil cooled model (from its datasheet). Send datasheets for the others.
- [ ] Business-domain email (e.g. sales@neelkanthastabilizers.in) to replace the Gmail addresses.
- [ ] Do you repair other brands? If yes, add a line to the AMC and repair page.

## Proof to add when available (each one renders automatically once added to data.mjs)
- [ ] Real installations → \`CASE_STUDIES\` (customer or anonymised description, problem, solution, result, product, month). One per industry page is the goal.
- [ ] Testimonials → \`TESTIMONIALS\`, only with written permission, company name and date.
- [ ] Workshop and testing photos (factory floor, test bench, dispatch) → \`_build/source-images/\`, then \`python _build/images.py\`.
- [ ] Profile URLs with identical NAP (IndiaMART, JustDial, LinkedIn company page, TradeIndia after the address fix) → \`SITE.profiles\`.
- [ ] A published price ("from ₹…") or rating would let Google show Product rich results. Without one, Search Console may list the Product markup as "missing offers"; that is expected and does not hurt rankings.

## Datasheet values missing per product
${PRODUCTS.map((p) => `- **${p.name}**: ${p.toConfirm.join(', ')}`).join('\n')}

## Worked sizing examples to check with your engineer
${INDUSTRIES.map((x) => `- ${x.name}: "${plain(x.example).slice(0, 110)}…"`).join('\n')}
- Oil cooled 60–75 KVA FAQ: 40 HP motor load → 50 KVA.
- Three phase 100 KVA FAQ: up to about 64 kW connected load fits 100 KVA.
- KVA calculator guide: the four worked examples in the table.

## Legal pages
- [ ] Privacy policy, terms and warranty policy are plain-language starting points. Have them reviewed, and add the warranty period per model.
`;
writeFileSync(path.join(ROOT, 'CONTENT-CHECKLIST.md'), checklist);

console.log(`Built ${pages.length + 1} pages, sitemap with ${indexed.length} URLs, plus robots.txt, llms.txt, _headers and _redirects.`);
