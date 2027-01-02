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

  // ---- Initial page loader (first entry & reload; skipped on internal links) ----
  const loader = document.getElementById('ns-loader');
  if (loader) {
    if (loader.classList.contains('is-hidden')) {
      loader.remove();
    } else {
      let done = false;
      const hideLoader = () => {
        if (done) return;
        done = true;
        // Show the brand for a moment at least, counted from when the page started loading.
        const minMs = reduceMotion ? 300 : 900;
        setTimeout(() => {
          loader.classList.add('is-hidden');
          if (window.nsUnlockInput) window.nsUnlockInput(); // page can scroll again
          setTimeout(() => loader.remove(), 500);
        }, Math.max(0, minMs - performance.now()));
      };
      // The page is ready to look at once the HTML is in (this script is deferred) and the font
      // is loaded. Do not wait for the Google Map, Tag Manager or images further down.
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(hideLoader, hideLoader);
      else hideLoader();
      setTimeout(hideLoader, 2500);
    }
  }

  // ---- Header: add a shadow once the page scrolls ----
  const headerEl = document.querySelector('.site-header');
  if (headerEl) {
    const onScroll = () => headerEl.classList.toggle('is-scrolled', window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  // ---- Page-change bar: a thin gold bar at the top while the next page loads ----
  // Shown only after a short wait, so a prerendered (instant) page never flashes it.
  const bar = document.createElement('div');
  bar.className = 'nav-progress';
  bar.setAttribute('aria-hidden', 'true');
  document.body.appendChild(bar);
  let barWait;
  let barGiveUp;
  const stopBar = () => { clearTimeout(barWait); clearTimeout(barGiveUp); bar.classList.remove('is-active'); };
  const startBar = () => {
    stopBar();
    barWait = setTimeout(() => bar.classList.add('is-active'), 150);
    barGiveUp = setTimeout(stopBar, 15000); // e.g. the visitor pressed Stop
  };
  document.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest('a[href]');
    if (!a || (a.target && a.target !== '_self') || a.hasAttribute('download')) return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin) return;
    if (url.pathname === location.pathname && url.search === location.search) return; // same page, e.g. #quote
    startBar();
  });
  // Back/forward restores the page from memory with the bar still on: clear it.
  window.addEventListener('pageshow', stopBar);

  // ---- Scroll reveal: only for content below the first screen, so nothing visible blinks ----
  if (!reduceMotion && 'IntersectionObserver' in window) {
    const targets = document.querySelectorAll('main .section-head, main .grid > *, main .bento > *, main .faq-item, main .split > *, main .steps > li, main .callout:not([data-ty-box]), main .quote-copy, main .quote-form, .trust-bar > li, .cta-inner, .hero-stage-wrap');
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
    // Close the menu as soon as a link in it is tapped, so it never shows over the next page
    // during the page fade, or comes back open when the visitor presses Back.
    list.addEventListener('click', (e) => { if (e.target.closest('a[href]')) setOpen(false); });
    window.addEventListener('pageswap', () => setOpen(false));
    window.addEventListener('pageshow', (e) => { if (e.persisted) setOpen(false); });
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
      main.srcset = t.dataset.srcset;
      main.alt = t.dataset.alt;
      main.width = Number(t.dataset.w);
      main.height = Number(t.dataset.h);
      thumbs.forEach((x) => x.setAttribute('aria-pressed', String(x === t)));
    }));
  });

  // ---- Drop-down lists ----
  // A phone opens a plain <select> as a list over the whole screen. Show a short list under
  // the field instead (ARIA "select-only combobox"). The real <select> stays in the form,
  // hidden, and keeps the value, so the form and the calculator read it as before.
  let closeOpenList = null;
  const enhanceSelect = (sel) => {
    if (!sel || !sel.id || sel.multiple || sel.size > 1 || sel.dataset.nsel) return;
    sel.dataset.nsel = '1';
    const label = document.querySelector(`label[for="${sel.id}"]`);
    if (label && !label.id) label.id = `${sel.id}-label`;

    const wrap = document.createElement('div');
    wrap.className = 'nsel';
    const box = document.createElement('div');
    box.className = 'nsel-box';
    box.tabIndex = 0;
    box.setAttribute('role', 'combobox');
    box.setAttribute('aria-haspopup', 'listbox');
    box.setAttribute('aria-expanded', 'false');
    box.setAttribute('aria-controls', `${sel.id}-list`);
    if (label) box.setAttribute('aria-labelledby', label.id);
    box.innerHTML = '<span class="nsel-value"></span><svg class="nsel-chev" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6 9l6 6 6-6"/></svg>';
    const valueEl = box.firstChild;
    const list = document.createElement('ul');
    list.className = 'nsel-list';
    list.id = `${sel.id}-list`;
    list.tabIndex = -1;
    list.hidden = true;
    list.setAttribute('role', 'listbox');
    if (label) list.setAttribute('aria-labelledby', label.id);
    const opts = [...sel.options].map((o, i) => {
      const li = document.createElement('li');
      li.id = `${sel.id}-opt-${i}`;
      li.className = o.value === '' ? 'nsel-opt is-empty' : 'nsel-opt';
      li.setAttribute('role', 'option');
      li.innerHTML = '<span></span><svg class="nsel-tick" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
      li.firstChild.textContent = o.text;
      list.appendChild(li);
      return li;
    });
    sel.parentNode.insertBefore(wrap, sel);
    wrap.append(sel, box, list);
    sel.hidden = true;
    sel.tabIndex = -1;

    const isOpen = () => box.getAttribute('aria-expanded') === 'true';
    const render = () => {
      const i = sel.selectedIndex;
      const o = sel.options[i];
      valueEl.textContent = o ? o.text : '';
      box.classList.toggle('is-empty', !o || o.value === '');
      opts.forEach((li, k) => li.setAttribute('aria-selected', String(k === i)));
    };
    let active = 0;
    const setActive = (i, scroll = true) => {
      active = Math.max(0, Math.min(opts.length - 1, i));
      opts.forEach((li, k) => li.classList.toggle('is-active', k === active));
      box.setAttribute('aria-activedescendant', opts[active].id);
      if (!scroll) return;
      const li = opts[active];
      if (li.offsetTop < list.scrollTop) list.scrollTop = li.offsetTop - 6;
      else if (li.offsetTop + li.offsetHeight > list.scrollTop + list.clientHeight) list.scrollTop = li.offsetTop + li.offsetHeight - list.clientHeight + 6;
    };
    // Open downwards, or upwards when the space below (above the phone's bottom bar) is too short.
    const place = () => {
      const r = box.getBoundingClientRect();
      const head = document.querySelector('.site-header');
      const top = head ? Math.max(0, head.getBoundingClientRect().bottom) : 0;
      const bar = document.querySelector('.mobile-bar');
      const bottom = bar && bar.getClientRects().length ? bar.getBoundingClientRect().top : window.innerHeight;
      const below = bottom - r.bottom - 16;
      const above = r.top - top - 16;
      const want = Math.min(list.scrollHeight, 320);
      const up = below < want && above > below;
      list.classList.toggle('is-up', up);
      list.style.maxHeight = `${Math.max(132, Math.min(320, up ? above : below))}px`;
    };
    const close = () => {
      if (!isOpen()) return;
      box.setAttribute('aria-expanded', 'false');
      box.removeAttribute('aria-activedescendant');
      wrap.classList.remove('is-open');
      list.hidden = true;
      if (closeOpenList === close) closeOpenList = null;
    };
    const open = (at) => {
      if (!isOpen()) {
        if (closeOpenList) closeOpenList();
        list.hidden = false;
        list.style.maxHeight = '';
        place();
        box.setAttribute('aria-expanded', 'true');
        wrap.classList.add('is-open');
        closeOpenList = close;
      }
      setActive(at == null ? Math.max(0, sel.selectedIndex) : at);
    };
    const choose = (i) => {
      if (i !== sel.selectedIndex) {
        sel.selectedIndex = i;
        sel.dispatchEvent(new Event('input', { bubbles: true }));
        sel.dispatchEvent(new Event('change', { bubbles: true }));
      }
      render();
    };

    // Type a letter to jump to the option that starts with it.
    let typed = '';
    let typedAt = 0;
    const typeAhead = (ch) => {
      const now = Date.now();
      typed = now - typedAt > 700 ? ch : typed + ch;
      typedAt = now;
      const q = typed.toLowerCase();
      const from = (isOpen() ? active : sel.selectedIndex) + (typed.length === 1 ? 1 : 0);
      for (let k = 0; k < opts.length; k += 1) {
        const i = (from + k) % opts.length;
        if (sel.options[i].text.toLowerCase().startsWith(q)) return i;
      }
      return -1;
    };

    box.addEventListener('click', () => (isOpen() ? close() : open()));
    box.addEventListener('blur', (e) => { if (!list.contains(e.relatedTarget)) close(); });
    box.addEventListener('keydown', (e) => {
      const k = e.key;
      const typing = Date.now() - typedAt < 700;
      if (k.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey && (k !== ' ' || typing)) {
        e.preventDefault();
        const i = typeAhead(k);
        if (i < 0) return;
        if (isOpen()) setActive(i); else choose(i);
        return;
      }
      if (!isOpen()) {
        if (k === 'ArrowDown' || k === 'ArrowUp' || k === 'Enter' || k === ' ') { e.preventDefault(); open(); }
        else if (k === 'Home') { e.preventDefault(); open(0); }
        else if (k === 'End') { e.preventDefault(); open(opts.length - 1); }
        return;
      }
      if (e.altKey && k === 'ArrowUp') { e.preventDefault(); choose(active); close(); }
      else if (k === 'ArrowDown') { e.preventDefault(); setActive(active + 1); }
      else if (k === 'ArrowUp') { e.preventDefault(); setActive(active - 1); }
      else if (k === 'Home') { e.preventDefault(); setActive(0); }
      else if (k === 'End') { e.preventDefault(); setActive(opts.length - 1); }
      else if (k === 'PageDown') { e.preventDefault(); setActive(active + 8); }
      else if (k === 'PageUp') { e.preventDefault(); setActive(active - 8); }
      else if (k === 'Enter' || k === ' ') { e.preventDefault(); choose(active); close(); }
      else if (k === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); }
      else if (k === 'Tab') { choose(active); close(); }
    });
    list.addEventListener('mousedown', (e) => e.preventDefault()); // keep focus on the field
    list.addEventListener('click', (e) => {
      const li = e.target.closest('[role="option"]');
      if (!li) return;
      choose(opts.indexOf(li));
      close();
      box.focus({ preventScroll: true });
    });
    list.addEventListener('mousemove', (e) => {
      const li = e.target.closest('[role="option"]');
      if (li && opts.indexOf(li) !== active) setActive(opts.indexOf(li), false);
    });
    if (label) label.addEventListener('click', (e) => { e.preventDefault(); box.focus(); });
    sel.addEventListener('change', render); // also when other code sets the value
    window.addEventListener('pageshow', render); // Back restores the old choice
    render();
  };
  document.querySelectorAll('select').forEach(enhanceSelect);
  // A tap outside closes the list (phones do not always move focus on a tap).
  document.addEventListener('pointerdown', (e) => {
    if (closeOpenList && !e.target.closest('.nsel.is-open')) closeOpenList();
  });

  // ---- Quote form ----
  const form = document.getElementById('quote-form');
  const field = (name) => form && form.elements.namedItem(name);

  // "Request quote" buttons prefill product and rating
  document.addEventListener('click', (e) => {
    const a = e.target.closest('[data-quote]');
    if (!a || !form) return;
    const interest = field('interest');
    if (interest && [...interest.options].some((o) => o.value === a.dataset.quote || o.text === a.dataset.quote)) {
      interest.value = a.dataset.quote;
      interest.dispatchEvent(new Event('change', { bubbles: true })); // the drop-down shows it
    }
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
    // WhatsApp opens over this tab, so this page loads out of sight and the browser skips the
    // usual page fade. Play the same fade when the visitor comes back to the tab.
    const main = document.querySelector('main');
    if (main && !reduceMotion && document.visibilityState === 'hidden') {
      const onShow = () => {
        if (document.visibilityState !== 'visible') return;
        document.removeEventListener('visibilitychange', onShow);
        main.addEventListener('animationend', () => main.classList.remove('ns-page-in'), { once: true });
        main.classList.add('ns-page-in');
      };
      document.addEventListener('visibilitychange', onShow);
    }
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
      1: [10, 15, 20],
      3: [10, 15, 20, 25, 30, 40, 50, 60, 70, 75, 80, 100, 125, 150, 200, 300, 400, 450, 500],
    };
    const pick = (phase, kva) => {
      if (phase === 1) {
        if (kva <= 20) return ['Single Phase Servo Stabilizer 10–20 KVA', '/servo-voltage-stabilizer/single-phase-10-20-kva/'];
        return ['a three phase supply (single phase tops out at 20 KVA)', '/servo-voltage-stabilizer/three-phase/'];
      }
      if (kva <= 50) return ['Indoor Air Cooled Servo Stabilizer 10–50 KVA', '/servo-voltage-stabilizer/air-cooled-indoor-10-50-kva/'];
      if (kva <= 80) return ['Air Cooled 60–80 KVA or Oil Cooled 60–75 KVA', '/servo-voltage-stabilizer/three-phase/'];
      if (kva <= 150) return ['Oil Cooled Servo Stabilizer 100–150 KVA', '/servo-voltage-stabilizer/oil-cooled-100-150-kva/'];
      return ['Oil Cooled Servo Stabilizer 200–2500 KVA', '/servo-voltage-stabilizer/oil-cooled-200-2500-kva/'];
    };
    // Heavy duty units above 500 KVA are built to the load (no fixed list of ratings), up to 2500 KVA.
    const HEAVY_MAX = 2500;
    let n = 0;
    const addRow = (name = '', qty = 1, val = '', unit = 'kW') => {
      n += 1;
      const tr = document.createElement('tr');
      tr.innerHTML = `<td data-label="Machine"><label class="visually-hidden" for="cm-${n}">Machine ${n} name</label><input id="cm-${n}" type="text" value="${name}" placeholder="e.g. CNC lathe" autocomplete="off"></td>
        <td data-label="Qty"><label class="visually-hidden" for="cq-${n}">Machine ${n} quantity</label><input id="cq-${n}" type="number" inputmode="numeric" min="1" step="1" value="${qty}" data-q></td>
        <td data-label="Rating"><label class="visually-hidden" for="cv-${n}">Machine ${n} rating</label><input id="cv-${n}" type="number" inputmode="decimal" min="0" step="any" value="${val}" placeholder="e.g. 7.5" data-v></td>
        <td data-label="Unit"><label class="visually-hidden" for="cu-${n}">Machine ${n} unit</label><select id="cu-${n}" data-u>${['kW', 'HP', 'KVA', 'Amps'].map((u) => `<option${u === unit ? ' selected' : ''}>${u}</option>`).join('')}</select></td>
        <td><button type="button" class="calc-remove" aria-label="Remove machine ${n}"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6 6l12 12M18 6L6 18"/></svg></button></td>`;
      rows.appendChild(tr);
      enhanceSelect(tr.querySelector('select'));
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
      const phaseName = phase === 3 ? 'Three phase, 415V' : 'Single phase, 230V';
      const readout = (value, unit, note, label) => `<div class="calc-readout${value === '&ndash;' ? ' is-empty' : ''}"><p class="calc-readout-label">${label}</p><p class="calc-readout-value">${value} <small>${unit}</small></p><p class="calc-readout-note">${note}</p></div>`;
      if (!count) {
        show(`${readout('&ndash;', 'KVA', phaseName, 'Your rating')}<div class="calc-detail"><p>Enter the rating of at least one machine. The KVA you need appears here.</p></div>`);
        return;
      }
      const need = kva * (1 + m / 100);
      const rating = RATINGS[phase].find((r) => r >= need);
      const [label, href] = pick(phase, need);
      const summary = `Connected load ${fmt(kva)} KVA. With ${m}% margin: ${fmt(need)} KVA.`;
      const heavy = !rating && phase === 3 && need <= HEAVY_MAX;
      show(rating
        ? `${readout(rating, 'KVA', phaseName, 'Recommended rating')}<div class="calc-detail"><p>${summary}</p><p>Suggested model: <a href="${href}">${label}</a></p>
           <p><a class="btn btn-gold btn-sm" href="#quote" data-calc-use="${rating} KVA">Use ${rating} KVA in my quote</a></p>
           <p class="calc-note">A guide only. Starting current, diversity and supply conditions change the final rating; we confirm it free.</p></div>`
        : heavy
        ? `${readout(fmt(need), 'KVA', phaseName, 'Load with margin')}<div class="calc-detail"><p>${summary}</p><p>Suggested model: <a href="${href}">${label}</a>, built to your load.</p>
           <p><a class="btn btn-gold btn-sm" href="#quote" data-calc-use="${fmt(need)} KVA">Use ${fmt(need)} KVA in my quote</a></p>
           <p class="calc-note">A guide only. Starting current, diversity and supply conditions change the final rating; we confirm it free.</p></div>`
        : `${readout(fmt(need), 'KVA', phaseName, 'Load with margin')}<div class="calc-detail"><p>${summary}</p><p>That is above our standard ${phase === 3 ? '2500 KVA' : 'single phase'} range. <a href="#quote">Send us your load list</a> and we will tell you what we can build.</p></div>`);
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
      if (ph) {
        ph.value = calc.querySelector('input[name="cphase"]:checked').value === '3' ? 'Three phase (415V)' : 'Single phase (230V)';
        ph.dispatchEvent(new Event('change', { bubbles: true }));
      }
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

  // ---- Google map embeds ----
  const maps = document.querySelectorAll('.map-wrap iframe');
  if (maps.length) {
    // The embed draws its tiles for the pixel density it loaded with. When that changes later
    // (browser zoom, a window moved to another screen, phone mode in DevTools) it keeps the old
    // drawing, squeezed into a corner. Reload it once the density changes.
    let drawnAt = devicePixelRatio;
    const redrawIfDensityChanged = () => {
      if (devicePixelRatio === drawnAt) return;
      drawnAt = devicePixelRatio;
      maps.forEach((f) => { if (f.src) f.src = f.src; });
    };
    addEventListener('resize', redrawIfDensityChanged);
    if ('ResizeObserver' in window) {
      const ro = new ResizeObserver(redrawIfDensityChanged);
      maps.forEach((f) => ro.observe(f));
    }
    // Show the gold focus ring only when the map was reached with Tab, not after a tap or click.
    // Focus moving into the map makes this window lose focus; Tab just before means keyboard.
    let tabbedAt = 0;
    document.addEventListener('keydown', (e) => { if (e.key === 'Tab') tabbedAt = Date.now(); });
    addEventListener('blur', () => setTimeout(() => {
      const f = document.activeElement;
      if (f && f.matches('.map-wrap iframe')) f.parentElement.classList.toggle('kbd-focus', Date.now() - tabbedAt < 600);
    }));
    addEventListener('focus', () => document.querySelectorAll('.map-wrap.kbd-focus').forEach((w) => w.classList.remove('kbd-focus')));
  }
})();
