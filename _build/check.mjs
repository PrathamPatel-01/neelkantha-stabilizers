// SEO checks for the built site (no dependencies). Run after the build: node _build/check.mjs
// Fails (exit 1) on broken internal links or images, missing/duplicate titles, H1 or canonical problems
// and invalid JSON-LD. Warns on title > 60 or description outside 70–155 characters.
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ORIGIN = 'https://neelkanthastabilizers.in';
const SKIP = new Set(['_build', '.git', 'node_modules', 'assets']);
const files = [];
(function walk(dir) {
  for (const n of readdirSync(dir)) {
    const f = path.join(dir, n);
    if (statSync(f).isDirectory()) { if (!SKIP.has(n)) walk(f); } else if (n.endsWith('.html')) files.push(f);
  }
})(ROOT);

const errors = [];
const warns = [];
const titles = new Map();
const decode = (s) => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>');
const urlPath = (f) => '/' + path.relative(ROOT, f).replace(/\\/g, '/').replace(/index\.html$/, '');
const exists = (p) => {
  const clean = decodeURIComponent(p.split('#')[0].split('?')[0]);
  if (clean === '' || clean === '/') return true;
  const f = path.join(ROOT, clean);
  return existsSync(f) && (statSync(f).isFile() || existsSync(path.join(f, 'index.html')));
};
const sitemap = readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8');

for (const f of files) {
  const html = readFileSync(f, 'utf8');
  const u = urlPath(f);
  const noindex = /<meta name="robots" content="noindex/.test(html);
  const title = decode((html.match(/<title>([^<]*)<\/title>/) || [])[1] || '');
  const desc = decode((html.match(/<meta name="description" content="([^"]*)"/) || [])[1] || '');
  if (!title) errors.push(`${u}: no <title>`);
  if (title.length > 60) warns.push(`${u}: title ${title.length} chars: ${title}`);
  if (!noindex && (desc.length < 70 || desc.length > 155)) warns.push(`${u}: description ${desc.length} chars`);
  if (!noindex) {
    if (titles.has(title)) errors.push(`${u}: duplicate title with ${titles.get(title)}`);
    titles.set(title, u);
    const canon = (html.match(/<link rel="canonical" href="([^"]+)"/) || [])[1];
    if (canon !== ORIGIN + u) errors.push(`${u}: canonical ${canon}`);
    if (!sitemap.includes(`<loc>${ORIGIN}${u}</loc>`)) errors.push(`${u}: not in sitemap.xml`);
  }
  const h1 = (html.match(/<h1[\s>]/g) || []).length;
  if (h1 !== 1) errors.push(`${u}: ${h1} <h1> tags`);
  // heading order inside <main>: no jump of more than one level downwards
  const main = html.slice(html.indexOf('<main'), html.indexOf('</main>'));
  let prev = 1;
  for (const m of main.matchAll(/<h([1-6])[\s>]/g)) {
    const lv = Number(m[1]);
    if (lv > prev + 1) { warns.push(`${u}: heading skips from h${prev} to h${lv}`); }
    prev = lv;
  }
  for (const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try { JSON.parse(m[1]); } catch (e) { errors.push(`${u}: invalid JSON-LD (${e.message})`); }
  }
  for (const m of html.matchAll(/\s(?:href|src)="(\/[^"]*)"/g)) {
    if (!exists(decode(m[1]))) errors.push(`${u}: broken link ${m[1]}`);
  }
  for (const m of html.matchAll(/srcset="([^"]+)"/g)) {
    for (const part of m[1].split(',')) { const p = part.trim().split(/\s+/)[0]; if (p.startsWith('/') && !exists(p)) errors.push(`${u}: missing image ${p}`); }
  }
  for (const m of html.matchAll(/content="(https:\/\/neelkanthastabilizers\.in\/assets\/[^"]+)"/g)) {
    if (!exists(m[1].slice(ORIGIN.length))) errors.push(`${u}: missing meta image ${m[1]}`);
  }
  for (const m of html.matchAll(/<img\b[^>]*>/g)) {
    if (!/\swidth="\d+"/.test(m[0]) || !/\sheight="\d+"/.test(m[0])) errors.push(`${u}: <img> without width/height`);
    if (!/\salt="/.test(m[0])) errors.push(`${u}: <img> without alt`);
  }
  if (/₹\s?2,000|2 free (service )?visits|10,000\+|10K\+|1200 KVA|24\/7|BIS|ISO 9001/i.test(main)) errors.push(`${u}: contains a removed claim`);
}
for (const p of sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)) if (!exists(p[1].slice(ORIGIN.length))) errors.push(`sitemap: ${p[1]} has no page`);

warns.forEach((w) => console.log('warn ', w));
errors.forEach((e) => console.log('ERROR', e));
console.log(`\nChecked ${files.length} HTML files: ${errors.length} errors, ${warns.length} warnings.`);
process.exit(errors.length ? 1 : 0);
