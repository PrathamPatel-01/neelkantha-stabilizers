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
    window.matchMedia('(min-width: 961px)').addEventListener('change', (m) => { if (m.matches) setOpen(false); });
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
      track('generate_lead', { form: 'quote', product: d.interest || '(none)', page: d.page });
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
