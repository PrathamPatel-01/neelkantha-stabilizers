// Neelkantha Stabilizers – small progressive enhancements. The site works without this file.
(() => {
  const WA_NUMBER = '919316042665';
  const EMAIL = 'sales.neelkanthastabilizers@gmail.com';
  const STORE_KEY = 'ns-enquiry';
  window.dataLayer = window.dataLayer || [];
  const track = (event, data = {}) => window.dataLayer.push({ event, ...data });

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  // Footer year
  document.querySelectorAll('[data-year]').forEach((el) => { el.textContent = new Date().getFullYear(); });

  // ---- Header: add a shadow once the page scrolls ----
  const headerEl = document.querySelector('.site-header');
  if (headerEl) {
    const onScroll = () => headerEl.classList.toggle('is-scrolled', window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  // ---- Scroll reveal: only for content below the first screen, so nothing visible blinks ----
  if (!reduceMotion && 'IntersectionObserver' in window) {
    const targets = document.querySelectorAll('main .section-head, main .grid > *, main .bento > *, main .faq-item, main .split > *, main .steps > li, main .callout, main .quote-copy, main .quote-form, .trust-bar > li, .cta-inner, .hero-stage-wrap');
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    const fold = window.innerHeight * 0.95;
    targets.forEach((el) => {
      if (el.getBoundingClientRect().top < fold) return;
      const idx = [...el.parentElement.children].indexOf(el);
      el.style.setProperty('--d', String(Math.min(idx % 4, 3)));
      el.setAttribute('data-reveal', '');
      io.observe(el);
    });
    document.documentElement.classList.add('reveal-ready');
  }

  // ---- Animated counters ----
  const counters = document.querySelectorAll('[data-count]');
  if (counters.length && !reduceMotion && 'IntersectionObserver' in window) {
    const run = (el) => {
      const target = Number(el.dataset.count);
      const t0 = performance.now();
      const dur = 1600;
      const step = (t) => {
        const p = Math.min(1, (t - t0) / dur);
        el.textContent = String(Math.round(target * (1 - Math.pow(2, -10 * p))));
        if (p < 1) requestAnimationFrame(step); else el.textContent = String(target);
      };
      requestAnimationFrame(step);
    };
    const co = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { run(en.target); co.unobserve(en.target); } });
    }, { threshold: 0.6 });
    counters.forEach((el) => { el.textContent = '0'; co.observe(el); });
  }

  // ---- Hero monitor: tilts back and straightens as it scrolls into view ----
  const monitor = document.querySelector('[data-tilt]');
  if (monitor && !reduceMotion && window.innerWidth > 860) {
    let ticking = false;
    const update = () => {
      ticking = false;
      const r = monitor.getBoundingClientRect();
      if (r.bottom < 0 || r.top > window.innerHeight) return;
      // 1 when the monitor's top is at the bottom of the screen, 0 once it reaches 35% from the top
      const p = Math.max(0, Math.min(1, (r.top - window.innerHeight * 0.35) / (window.innerHeight * 0.65)));
      monitor.style.setProperty('--tilt', `${(p * 14).toFixed(2)}deg`);
      monitor.style.setProperty('--sc', (1 - p * 0.05).toFixed(3));
    };
    window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    update();
  }

  // ---- Hero monitor: live-looking voltage readings ----
  const vIn = document.querySelector('[data-volt-in]');
  const vOut = document.querySelector('[data-volt-out]');
  if (vIn && !reduceMotion) {
    const inputs = [338, 452, 401, 312, 468, 389, 427, 356, 441, 305, 396, 462];
    const outputs = [415, 415, 416, 415, 414, 415];
    let i = 0;
    setInterval(() => {
      if (document.hidden) return;
      i += 1;
      const v = inputs[i % inputs.length];
      vIn.textContent = String(v);
      vIn.classList.toggle('is-high', v > 440);
      vIn.classList.toggle('is-low', v < 360);
      if (vOut) vOut.textContent = String(outputs[i % outputs.length]);
    }, 900);
  }

  // ---- Pointer-following glow on cards ----
  if (finePointer && !reduceMotion) {
    document.addEventListener('pointermove', (e) => {
      const c = e.target.closest && e.target.closest('.card, .industry-card, .bento-tile, .quote-card');
      if (!c) return;
      const r = c.getBoundingClientRect();
      c.style.setProperty('--mx', `${e.clientX - r.left}px`);
      c.style.setProperty('--my', `${e.clientY - r.top}px`);
    }, { passive: true });
  }

  // ---- Industries marquee pause ----
  document.querySelectorAll('.marquee-toggle').forEach((b) => b.addEventListener('click', () => {
    const paused = b.getAttribute('aria-pressed') !== 'true';
    b.setAttribute('aria-pressed', String(paused));
    b.closest('.marquee-section').classList.toggle('is-paused', paused);
  }));

  // ---- Mobile menu ----
  const toggle = document.querySelector('.nav-toggle');
  const list = document.getElementById('nav-list');
  if (toggle && list) {
    const setOpen = (open) => {
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      list.classList.toggle('is-open', open);
    };
    toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') { setOpen(false); toggle.focus(); }
    });
    document.addEventListener('click', (e) => {
      if (toggle.getAttribute('aria-expanded') === 'true' && !e.target.closest('.site-header')) setOpen(false);
    });
    window.matchMedia('(min-width: 1181px)').addEventListener('change', (m) => { if (m.matches) setOpen(false); });
  }

  // ---- Product filter (homepage) ----
  const filterBtns = document.querySelectorAll('.filter-btn');
  if (filterBtns.length) {
    const cards = document.querySelectorAll('.product-grid .product-card');
    const status = document.getElementById('filter-status');
    filterBtns.forEach((btn) => btn.addEventListener('click', () => {
      const f = btn.dataset.filter;
      filterBtns.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      let shown = 0;
      cards.forEach((c) => {
        const match = f === 'all' || c.dataset.cats.split(' ').includes(f);
        c.classList.toggle('is-hidden', !match);
        c.classList.remove('is-entering');
        if (match) {
          c.classList.add('is-in');
          if (!reduceMotion) { void c.offsetWidth; c.style.animationDelay = `${shown * 50}ms`; c.classList.add('is-entering'); }
          shown += 1;
        }
      });
      if (status) status.textContent = `Showing ${shown} ${shown === 1 ? 'product' : 'products'}`;
    }));
  }

  // ---- Product gallery ----
  document.querySelectorAll('[data-gallery]').forEach((g) => {
    const main = g.querySelector('.gallery-main img');
    const thumbs = g.querySelectorAll('.thumb');
    thumbs.forEach((t) => t.addEventListener('click', () => {
      if (!reduceMotion && main.animate) main.animate([{ opacity: 0.2 }, { opacity: 1 }], { duration: 350, easing: 'ease-out' });
      main.src = t.dataset.src;
      const small = t.querySelector('img');
      if (small) main.parentElement.style.setProperty('--bg', `url(${small.getAttribute('src')})`);
      main.srcset = t.dataset.srcset;
      main.alt = t.dataset.alt;
      main.width = Number(t.dataset.w);
      main.height = Number(t.dataset.h);
      thumbs.forEach((x) => x.setAttribute('aria-pressed', String(x === t)));
    }));
  });

  // ---- Quote form ----
  const form = document.getElementById('quote-form');
  const field = (name) => form && form.elements.namedItem(name);

  // "Request quote" buttons prefill product and rating
  document.addEventListener('click', (e) => {
    const a = e.target.closest('[data-quote]');
    if (!a || !form) return;
    const interest = field('interest');
    if (interest && [...interest.options].some((o) => o.value === a.dataset.quote || o.text === a.dataset.quote)) interest.value = a.dataset.quote;
    if (a.dataset.kva) field('kva').value = a.dataset.kva;
    // Let the anchor scroll, then move focus to the first empty required field
    setTimeout(() => (field('name').value ? field('phone') : field('name')).focus({ preventScroll: true }), 350);
  });

  const MESSAGES = {
    name: 'Enter your name.',
    phone: 'Enter a phone number with at least 10 digits, e.g. 98765 43210.',
    email: 'Enter an email like name@example.com, or leave it empty.',
  };
  const validate = (input) => {
    if (!input) return true;
    let ok = input.checkValidity();
    if (ok && input.name === 'phone') ok = input.value.replace(/\D/g, '').length >= 10;
    const err = document.getElementById(`${input.id}-err`);
    input.setAttribute('aria-invalid', String(!ok));
    if (err) { err.hidden = ok; err.textContent = ok ? '' : MESSAGES[input.name]; }
    return ok;
  };

  const buildText = (d) => {
    const lines = ['New enquiry from neelkanthastabilizers.in', `Name: ${d.name}`, `Phone: ${d.phone}`];
    if (d.email) lines.push(`Email: ${d.email}`);
    if (d.city) lines.push(`City: ${d.city}`);
    if (d.kva) lines.push(`KVA / load: ${d.kva}`);
    if (d.phase) lines.push(`Phase: ${d.phase}`);
    if (d.range) lines.push(`Input voltage: ${d.range}`);
    if (d.application) lines.push(`Application: ${d.application}`);
    if (d.interest) lines.push(`Interested in: ${d.interest}`);
    if (d.message) lines.push(`Message: ${d.message}`);
    lines.push(`Page: ${d.page}`);
    return lines.join('\n');
  };
  const waUrl = (text) => `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(text)}`;
  const mailUrl = (text) => `mailto:${EMAIL}?subject=${encodeURIComponent('Stabilizer enquiry')}&body=${encodeURIComponent(text)}`;

  if (form) {
    ['name', 'phone', 'email'].forEach((n) => {
      const input = field(n);
      input.addEventListener('blur', () => { if (input.value || input.getAttribute('aria-invalid') === 'true') validate(input); });
      input.addEventListener('input', () => { if (input.getAttribute('aria-invalid') === 'true') validate(input); });
    });

    const mailFallback = form.querySelector('[data-mailto-fallback]');
    const collect = () => {
      const fd = new FormData(form);
      const d = Object.fromEntries([...fd.entries()].map(([k, v]) => [k, String(v).trim()]));
      d.page = location.pathname;
      return d;
    };
    if (mailFallback) mailFallback.addEventListener('click', () => { mailFallback.href = mailUrl(buildText(collect())); });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const invalid = ['name', 'phone', 'email'].map(field).filter((i) => !validate(i));
      if (invalid.length) { invalid[0].focus(); return; }
      const d = collect();
      const text = buildText(d);
      try { sessionStorage.setItem(STORE_KEY, text); } catch { /* storage blocked: thank-you page falls back to a plain link */ }
      track('generate_lead', { form: 'quote', product: d.interest || '(none)', phase: d.phase || '(none)', application: d.application || '(none)', page: d.page });
      const w = window.open(waUrl(text), '_blank');
      if (w) w.opener = null;
      window.location.href = form.dataset.thanks + (w ? '' : '?blocked=1');
    });
  }

  // ---- Thank-you page ----
  const tyBox = document.querySelector('[data-ty-box]');
  if (tyBox) {
    let text = null;
    try { text = sessionStorage.getItem(STORE_KEY); } catch { /* ignore */ }
    const lead = document.querySelector('[data-ty-lead]');
    if (text) {
      tyBox.querySelector('[data-ty-wa]').href = waUrl(text);
      tyBox.querySelector('[data-ty-mail]').href = mailUrl(text);
      const sum = tyBox.querySelector('[data-ty-summary]');
      sum.textContent = text;
      sum.hidden = false;
      if (new URLSearchParams(location.search).has('blocked') && lead) {
        lead.textContent = 'Your browser blocked the WhatsApp window. Use a button below to send your enquiry; your details are filled in.';
      }
    } else if (lead) {
      lead.textContent = 'Thank you for contacting us. If you have not sent your details yet, use WhatsApp, email or call us below.';
    }
  }

  // ---- KVA calculator (guides/servo-stabilizer-kva-calculator) ----
  const calc = document.querySelector('[data-calc]');
  if (calc) {
    calc.hidden = false;
    const rows = calc.querySelector('[data-calc-rows]');
    const out = calc.querySelector('[data-calc-out]');
    const pf = calc.querySelector('#c-pf');
    const margin = calc.querySelector('#c-margin');
    const RATINGS = {
      1: [5, 7.5, 10, 15, 20],
      3: [10, 15, 20, 25, 30, 40, 50, 60, 70, 75, 80, 100, 125, 150, 200, 300, 400, 450, 500],
    };
    const pick = (phase, kva) => {
      if (phase === 1) {
        if (kva <= 20) return ['Single Phase Servo Stabilizer 5–20 KVA', '/servo-voltage-stabilizer/single-phase-5-20-kva/'];
        return ['a three phase supply (single phase tops out at 20 KVA)', '/servo-voltage-stabilizer/three-phase/'];
      }
      if (kva <= 50) return ['Indoor Air Cooled Servo Stabilizer 10–50 KVA', '/servo-voltage-stabilizer/air-cooled-indoor-10-50-kva/'];
      if (kva <= 80) return ['Air Cooled 60–80 KVA or Oil Cooled 60–75 KVA', '/servo-voltage-stabilizer/three-phase/'];
      if (kva <= 150) return ['Oil Cooled Servo Stabilizer 100–150 KVA', '/servo-voltage-stabilizer/oil-cooled-100-150-kva/'];
      return ['Oil Cooled Servo Stabilizer 200–500 KVA', '/servo-voltage-stabilizer/oil-cooled-200-500-kva/'];
    };
    let n = 0;
    const addRow = (name = '', qty = 1, val = '', unit = 'kW') => {
      n += 1;
      const tr = document.createElement('tr');
      tr.innerHTML = `<td><label class="visually-hidden" for="cm-${n}">Machine ${n} name</label><input id="cm-${n}" type="text" value="${name}" placeholder="e.g. CNC lathe"></td>
        <td><label class="visually-hidden" for="cq-${n}">Machine ${n} quantity</label><input id="cq-${n}" type="number" inputmode="numeric" min="1" step="1" value="${qty}" placeholder="Qty" data-q></td>
        <td><label class="visually-hidden" for="cv-${n}">Machine ${n} rating</label><input id="cv-${n}" type="number" inputmode="decimal" min="0" step="any" value="${val}" placeholder="Rating" data-v></td>
        <td><label class="visually-hidden" for="cu-${n}">Machine ${n} unit</label><select id="cu-${n}" data-u>${['kW', 'HP', 'KVA', 'Amps'].map((u) => `<option${u === unit ? ' selected' : ''}>${u}</option>`).join('')}</select></td>
        <td><button type="button" class="calc-remove" aria-label="Remove machine ${n}">×</button></td>`;
      rows.appendChild(tr);
      return tr;
    };
    // Only redraw when the result changes: a blur fires `change`, and redrawing then would swallow the click on the button.
    let lastHtml = '';
    const show = (html) => { if (html !== lastHtml) { out.innerHTML = html; lastHtml = html; } };
    const fmt = (x) => (Math.round(x * 10) / 10).toLocaleString('en-IN');
    const compute = () => {
      const phase = Number(calc.querySelector('input[name="cphase"]:checked').value);
      const p = Math.min(1, Math.max(0.5, Number(pf.value) || 0.8));
      const m = Math.max(0, Number(margin.value) || 0);
      const volts = phase === 3 ? 415 : 230;
      let kva = 0;
      let count = 0;
      rows.querySelectorAll('tr').forEach((tr) => {
        const q = Math.max(0, Number(tr.querySelector('[data-q]').value) || 0);
        const v = Math.max(0, Number(tr.querySelector('[data-v]').value) || 0);
        if (!q || !v) return;
        count += 1;
        const u = tr.querySelector('[data-u]').value;
        let k;
        if (u === 'kW') k = v / p;
        else if (u === 'HP') k = (v * 0.746) / p;
        else if (u === 'KVA') k = v;
        else k = ((phase === 3 ? Math.sqrt(3) : 1) * volts * v) / 1000;
        kva += q * k;
      });
      if (!count) { show('<p class="muted">Enter at least one machine rating to see the result.</p>'); return; }
      const need = kva * (1 + m / 100);
      const rating = RATINGS[phase].find((r) => r >= need);
      const [label, href] = pick(phase, need);
      const summary = `Load ${fmt(kva)} KVA, with ${m}% margin ${fmt(need)} KVA`;
      show(rating
        ? `<p class="calc-big"><strong>${rating} KVA</strong> ${phase === 3 ? 'three' : 'single'} phase</p>
           <p>${summary}. Suggested model: <a href="${href}">${label}</a>.</p>
           <p class="btn-row"><a class="btn btn-primary btn-sm" href="#quote" data-calc-use="${rating} KVA">Use ${rating} KVA in my quote</a></p>
           <p class="small muted">A guide only. Starting current, diversity and supply conditions change the final rating; our engineer confirms it free.</p>`
        : `<p class="calc-big"><strong>${fmt(need)} KVA</strong></p><p>${summary}. That is above our standard ${phase === 3 ? '500 KVA' : 'single phase'} range: <a href="#quote">send us your load list</a> and we will tell you what we can build.</p>`);
    };
    addRow('', 1, '', 'kW');
    calc.addEventListener('input', compute);
    calc.addEventListener('change', compute);
    calc.querySelector('[data-calc-add]').addEventListener('click', () => { addRow().querySelector('input').focus(); compute(); });
    rows.addEventListener('click', (e) => {
      const b = e.target.closest('.calc-remove');
      if (!b) return;
      if (rows.children.length > 1) b.closest('tr').remove(); else b.closest('tr').querySelectorAll('input[data-v]').forEach((i) => { i.value = ''; });
      compute();
      const first = rows.querySelector('input');
      if (first) first.focus();
    });
    calc.addEventListener('click', (e) => {
      const use = e.target.closest('[data-calc-use]');
      if (!use || !form) return;
      field('kva').value = use.dataset.calcUse;
      const ph = field('phase');
      if (ph) ph.value = calc.querySelector('input[name="cphase"]:checked').value === '3' ? 'Three phase (415V)' : 'Single phase (230V)';
      track('kva_calculator_use', { kva: use.dataset.calcUse });
      setTimeout(() => (field('name').value ? field('phone') : field('name')).focus({ preventScroll: true }), 350);
    });
    compute();
  }

  // ---- Analytics: calls, WhatsApp, email ----
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href]');
    if (!a) return;
    const href = a.getAttribute('href');
    if (href.startsWith('tel:')) track('call_click', { link_url: href });
    else if (href.includes('wa.me/')) track('whatsapp_click', { link_url: location.pathname });
    else if (href.startsWith('mailto:')) track('email_click', { link_url: location.pathname });
  });
})();
