// ATOKIAI – paieška, planas, kainos skaičiuoklė, užklausa. Be priklausomybių.
(() => {
  const D = JSON.parse(document.getElementById('site-data').textContent);
  const S = D.s; const lt = D.lang === 'lt';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const cabinBy = slug => D.cabins.find(c => c.slug === slug);
  const money = new Intl.NumberFormat(D.locale, { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 });
  const eur = n => money.format(n);
  const dayFmt = new Intl.DateTimeFormat(D.locale, { month: 'short', day: 'numeric', timeZone: 'UTC' });
  const plural = (n, one, few, many) => {
    if (!lt) return n === 1 ? one : few;
    if (n % 10 === 1 && n % 100 !== 11) return one;
    if (n % 10 >= 2 && (n % 100 < 10 || n % 100 >= 20)) return few;
    return many;
  };
  const nightsTxt = n => `${n} ${lt ? plural(n, 'naktis', 'naktys', 'naktų') : plural(n, 'night', 'nights')}`;
  const guestsTxt = n => `${n} ${lt ? plural(n, 'svečias', 'svečiai', 'svečių') : plural(n, 'guest', 'guests')}`;
  const DAY = 864e5;
  const toUTC = s => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ''); return m ? Date.UTC(+m[1], +m[2] - 1, +m[3]) : NaN; };
  const iso = ms => new Date(ms).toISOString().slice(0, 10);
  const now = new Date(); const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());

  // ---------- State (URL is the single source; carried between pages and languages) ----------
  const KEYS = ['in', 'out', 'ad', 'ch', 'pet', 'sauna', 'tub', 'cabin'];
  const params = new URLSearchParams(location.search);
  const st = { in: params.get('in') || '', out: params.get('out') || '', ad: +params.get('ad') || 2, ch: +params.get('ch') || 0,
    pet: params.get('pet') === '1', sauna: params.get('sauna') === '1', tub: params.get('tub') === '1', cabin: params.get('cabin') || '' };
  const query = (extra = {}, keys = ['in', 'out', 'ad', 'ch', 'pet']) => {
    const q = new URLSearchParams(); const v = { ...st, ...extra };
    keys.forEach(k => { const x = v[k]; if (x === true) q.set(k, '1'); else if (x && x !== false) q.set(k, String(x)); });
    if (v.ad === 2 && q.get('ad') === '2' && !v.in) q.delete('ad');
    return q.toString();
  };
  const syncUrl = () => { const q = query({}, KEYS); history.replaceState(null, '', location.pathname + (q ? `?${q}` : '') + location.hash); keepLinks(); };
  function keepLinks() {
    $$('a[data-keep]').forEach(a => {
      const u = new URL(a.getAttribute('href'), location.href);
      ['in', 'out', 'ad', 'ch', 'pet'].forEach(k => u.searchParams.delete(k));
      new URLSearchParams(query()).forEach((v, k) => u.searchParams.set(k, v));
      a.setAttribute('href', u.pathname + u.search + u.hash);
    });
  }

  // ---------- Rules ----------
  function check(s = st) {
    if (!s.in && !s.out) return { ok: false, empty: true };
    const a = toUTC(s.in), b = toUTC(s.out);
    if (isNaN(a) || isNaN(b)) return { ok: false, err: S.search.errMissing };
    if (a < today) return { ok: false, err: S.search.errPast };
    if (b <= a) return { ok: false, err: S.search.errOrder };
    const nights = []; for (let d = a; d < b; d += DAY) nights.push(d);
    if (nights.length > D.pricing.maxNights) return { ok: false, err: S.search.errMax };
    const weekend = nights.some(d => [5, 6].includes(new Date(d).getUTCDay()));
    if (weekend && nights.length < D.pricing.minNightsWeekend) return { ok: false, err: S.search.errMin };
    return { ok: true, a, b, nights };
  }
  const isFree = (slug, a, b) => !(D.availability[slug] || []).some(([x, y]) => toUTC(x) < b && a < toUTC(y));
  const fits = (c, s = st) => (s.ad + s.ch) <= c.cap && (!s.pet || c.pets);
  const status = (c, chk, s = st) => !fits(c, s) ? 'unfit' : chk.ok ? (isFree(c.slug, chk.a, chk.b) ? 'free' : 'booked') : '';
  const nightPrice = (c, d) => { const dt = new Date(d); let p = c.base;
    if ([5, 6].includes(dt.getUTCDay())) p += D.pricing.weekendSurcharge;
    if (D.pricing.summerMonths.includes(dt.getUTCMonth() + 1)) p += D.pricing.summerSurcharge; return p; };
  function quote(c, chk, s = st) {
    const groups = {}; chk.nights.forEach(d => { const p = nightPrice(c, d); groups[p] = (groups[p] || 0) + 1; });
    const lines = Object.entries(groups).sort((x, y) => x[0] - y[0]).map(([p, n]) => [`${nightsTxt(n)} × ${eur(+p)}`, n * p]);
    lines.push([S.price.cleaning, D.pricing.cleaning]);
    if (s.sauna && !c.ownSauna) lines.push([S.price.sauna, D.pricing.extras.sauna.price]);
    if (s.tub) lines.push([S.price.tub, D.pricing.extras.tub.price]);
    if (s.pet && c.pets) lines.push([`${S.price.pet}, ${nightsTxt(chk.nights.length)}`, D.pricing.extras.pet.price * chk.nights.length]);
    return { lines, total: lines.reduce((t, l) => t + l[1], 0) };
  }
  const breakdownHTML = q => `<table class="bd"><tbody>${q.lines.map(([l, v]) => `<tr><td>${l}</td><td>${eur(v)}</td></tr>`).join('')}</tbody><tfoot><tr><td>${S.price.total}</td><td class="total" data-testid="total">${eur(q.total)}</td></tr></tfoot></table>`;
  // Nearest stays of the same length (up to 3 weeks either way) that pass the same rules and are free
  // for at least one suitable cabin in `list` – computed only from the availability data.
  function alternatives(chk, list, max = 3) {
    const n = chk.nights.length, out = [];
    for (let k = 1; k <= 21 && out.length < max; k++) for (const sgn of [1, -1]) {
      const a = chk.a + sgn * k * DAY; if (a < today || out.length >= max) continue;
      const t = { in: iso(a), out: iso(a + n * DAY) }; const c2 = check({ ...st, ...t });
      if (!c2.ok) continue;
      const free = list.filter(c => fits(c) && isFree(c.slug, c2.a, c2.b));
      if (free.length) out.push({ ...t, chk: c2, free });
    }
    return out.sort((x, y) => x.chk.a - y.chk.a);
  }
  const altHTML = (alts, names) => !alts.length ? '' : `<div class="alts" data-testid="alt-dates"><p class="alts__h">${S.plan.altH}</p><ul class="alts__list">${alts.map(x =>
    `<li><button type="button" class="alts__btn" data-alt-in="${x.in}" data-alt-out="${x.out}">${rangeTxt(x.chk)}${names ? `<span class="alts__names">${x.free.map(c => c.name).join(', ')}</span>` : ''}</button></li>`).join('')}</ul></div>`;
  // Clicking a suggestion sets the dates in the form and re-renders that view.
  const onAlt = (root, form, after) => root.addEventListener('click', e => {
    const b = e.target.closest('[data-alt-in]'); if (!b) return;
    st.in = b.dataset.altIn; st.out = b.dataset.altOut;
    ['in', 'out'].forEach(k => { const f = $(`[data-field=${k}]`, form); if (f) f.value = st[k]; });
    after();
  });
  // "liepos 2–5" / "2 – 5 July"; older browsers without formatRange get two short dates.
  const rangeFmt = new Intl.DateTimeFormat(D.locale, { month: 'long', day: 'numeric', timeZone: 'UTC' });
  const rangeTxt = chk => rangeFmt.formatRange ? rangeFmt.formatRange(chk.a, chk.b) : `${dayFmt.format(chk.a)} – ${dayFmt.format(chk.b)}`;

  // ---------- Fields ----------
  function bindFields(form, onChange) {
    if (!form) return;
    const minDate = iso(today);
    $$('[data-field]', form).forEach(el => {
      const k = el.dataset.field;
      if (el.type === 'date') el.min = minDate;
      if (el.type === 'checkbox') el.checked = !!st[k];
      else if (el.type === 'radio') return;
      else if (k in st && st[k] !== '') el.value = st[k];
      const update = () => {
        if (el.type === 'checkbox') st[k] = el.checked;
        else if (k === 'ad' || k === 'ch') st[k] = +el.value;
        else st[k] = el.value;
        if (k === 'in' && toUTC(st.in) && !(toUTC(st.out) > toUTC(st.in))) {
          st.out = iso(toUTC(st.in) + 2 * DAY); const o = $('[data-field=out]', form); if (o) o.value = st.out;
        }
        onChange && onChange(k);
      };
      el.addEventListener('change', update);
      // Number fields (voucher amount) update the summary while typing, not only on blur.
      if (el.type === 'number') el.addEventListener('input', update);
    });
  }
  function showErr(form, msg) {
    const p = $('[data-testid=search-error]', form); if (!p) return;
    p.hidden = !msg; p.textContent = msg || '';
    $$('input[type=date]', form).forEach(i => msg ? i.setAttribute('aria-invalid', 'true') : i.removeAttribute('aria-invalid'));
  }

  // ---------- Navigation ----------
  const toggle = $('.nav-toggle');
  toggle?.addEventListener('click', () => {
    const open = toggle.getAttribute('aria-expanded') !== 'true';
    toggle.setAttribute('aria-expanded', String(open)); document.body.classList.toggle('nav-open', open);
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && document.body.classList.contains('nav-open')) { toggle.click(); toggle.focus(); } });
  $$('#site-nav a').forEach(a => a.addEventListener('click', () => { if (document.body.classList.contains('nav-open')) toggle.click(); }));

  // ---------- Home: search + plan + card ----------
  const plan = $('[data-testid=plan]');
  if (plan) {
    const search = $('[data-search]'); const card = $('#cabin-card'); const body = $('[data-card-body]', card);
    let current = null; let lastPin = null;
    const altsHome = document.createElement('div'); $('[data-testid=plan-none]').before(altsHome);
    onAlt(altsHome, search, () => { showErr(search, ''); syncUrl(); renderPlan(true); });
    bindFields(search, () => showErr(search, ''));
    search.addEventListener('submit', e => {
      e.preventDefault();
      const chk = check();
      if (!chk.ok && !chk.empty) { showErr(search, chk.err); $('[data-field=in]', search).focus(); return; }
      showErr(search, ''); syncUrl(); renderPlan(true);
      if (!matchMedia('(min-width: 1024px)').matches) plan.scrollIntoView({ block: 'start' });
    });
    $('[data-testid=primary-cta]')?.addEventListener('click', () => setTimeout(() => $('[data-field=in]', search).focus({ preventScroll: true }), 0));
    function renderPlan(animate) {
      const chk = check(); let free = 0;
      D.cabins.forEach((c, i) => {
        const s = status(c, chk); if (s === 'free') free++;
        const g = $(`#plan-${c.slug}`, plan); const pin = $(`.pin[data-cabin=${c.slug}]`, plan);
        [g, pin].forEach(el => { el.classList.remove('is-free', 'is-booked', 'is-unfit'); if (s) el.classList.add(`is-${s}`); el.style.setProperty('--delay', animate ? `${i * 70}ms` : '0s'); });
        const txt = s === 'free' ? S.plan.free : s === 'booked' ? S.plan.booked : s === 'unfit' ? S.plan.unfit : '';
        $('[data-state-text]', pin).textContent = txt;
        pin.dataset.state = s || 'all';
      });
      plan.dataset.state = chk.ok ? 'dates' : 'all';
      $('[data-testid=plan-result]').textContent = !chk.ok ? S.plan.resultAll
        : free ? (lt ? `Laisvi ${free} iš 5 namelių, ${rangeTxt(chk)}.` : `${free} of 5 cabins available, ${rangeTxt(chk)}.`)
        : (lt ? 'Šiomis datomis tinkamų laisvų namelių nėra.' : 'No suitable cabins are free on these dates.');
      $('[data-testid=plan-none]').hidden = !(chk.ok && !free);
      altsHome.innerHTML = chk.ok && !free ? altHTML(alternatives(chk, D.cabins), true) : '';
      if (current) openCard(current, false);
      renderBar(chk);
    }
    function openCard(slug, focus = true) {
      const c = cabinBy(slug); current = slug; const chk = check(); const s = status(c, chk);
      body.replaceChildren($(`template[data-card="${slug}"]`, card).content.cloneNode(true));
      const stEl = $('[data-card-state]', body);
      if (s === 'unfit') stEl.textContent = `${S.plan.unfit}: ${(st.ad + st.ch) > c.cap ? (lt ? `telpa iki ${c.cap} žm.` : `sleeps up to ${c.cap}`) : S.plan.unfitPet.toLowerCase()}`;
      else if (s) stEl.textContent = `${s === 'free' ? S.plan.free : S.plan.booked}, ${rangeTxt(chk)}`;
      if (s === 'free') { const q = quote(c, chk); $('[data-card-price]', body).innerHTML = `<p>${nightsTxt(chk.nights.length)}, ${guestsTxt(st.ad + st.ch)}</p>${breakdownHTML(q)}`; }
      const cta = $('[data-card-cta]', body); cta.href = `${D.routes.enquiry}?${query({ cabin: slug }, [...['in', 'out', 'ad', 'ch', 'pet'], 'cabin'])}`;
      if (s === 'booked' || s === 'unfit') cta.classList.add('btn--ghost');
      keepLinks();
      $$('.pin', plan).forEach(p => p.setAttribute('aria-expanded', String(p.dataset.cabin === slug)));
      $$('.plan__svg .cabin', plan).forEach(g => g.classList.toggle('is-selected', g.dataset.cabin === slug));
      card.hidden = false;
      const desktop = matchMedia('(min-width: 1024px)').matches;
      if (focus) $('.card__close', card).focus({ preventScroll: true });
      if (!desktop) { // keep the selected cabin visible above the bottom sheet
        const r = $(`#plan-${slug}`, plan).getBoundingClientRect();
        window.scrollBy({ top: r.top - innerHeight * 0.18, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      }
    }
    function closeCard() {
      card.hidden = true; current = null;
      $$('.pin', plan).forEach(p => p.setAttribute('aria-expanded', 'false'));
      $$('.plan__svg .cabin', plan).forEach(g => g.classList.remove('is-selected'));
      lastPin?.focus();
    }
    $$('.pin', plan).forEach(p => { p.setAttribute('aria-expanded', 'false'); p.addEventListener('click', () => { lastPin = p; openCard(p.dataset.cabin); }); });
    $$('.plan__svg .cabin', plan).forEach(g => g.addEventListener('click', () => { lastPin = $(`.pin[data-cabin=${g.dataset.cabin}]`, plan); openCard(g.dataset.cabin); }));
    $('[data-close]', card).addEventListener('click', closeCard);
    $$('[data-step]', card).forEach(b => b.addEventListener('click', () => {
      const i = D.cabins.findIndex(c => c.slug === current); const n = D.cabins[(i + +b.dataset.step + D.cabins.length) % D.cabins.length];
      lastPin = $(`.pin[data-cabin=${n.slug}]`, plan); openCard(n.slug, false);
    }));
    card.addEventListener('keydown', e => { if (e.key === 'Escape') closeCard(); });

    // Sticky search summary (mobile) when the search form is off screen
    const bar = $('[data-testid=search-bar]');
    function renderBar(chk = check()) { $('[data-search-summary]', bar).textContent = chk.ok ? `${rangeTxt(chk)}, ${nightsTxt(chk.nights.length)}, ${guestsTxt(st.ad + st.ch)}` : S.search.none; }
    const seen = new Map(); const hero = $('.hero');
    new IntersectionObserver(es => { es.forEach(e => seen.set(e.target, e.isIntersecting)); bar.hidden = [...seen.values()].some(Boolean) || !card.hidden; }).observe(search);
    new IntersectionObserver(es => { es.forEach(e => seen.set(e.target, e.isIntersecting)); bar.hidden = [...seen.values()].some(Boolean) || !card.hidden; }).observe(hero);
    $('[data-testid=search-change]', bar).addEventListener('click', e => { e.preventDefault(); search.scrollIntoView({ block: 'center' }); $('[data-field=in]', search).focus({ preventScroll: true }); });
    const chk0 = check(); if (!chk0.ok && !chk0.empty) showErr(search, chk0.err);
    renderPlan(false);

    // A. First sight of the plan: it draws itself, then the lights come on. Interactive throughout.
    if (matchMedia('(prefers-reduced-motion: no-preference)').matches && 'IntersectionObserver' in window) {
      plan.classList.add('pre');
      const io = new IntersectionObserver(([e]) => {
        if (!e.isIntersecting) return; io.disconnect();
        plan.classList.add('run'); plan.getBoundingClientRect(); plan.classList.remove('pre');
        setTimeout(() => plan.classList.remove('run'), 4400);
      }, { threshold: 0.3 });
      io.observe(plan);
    }
  }

  // ---------- Cabin page: price box ----------
  const box = $('[data-testid=pricebox]');
  if (box) {
    const c = cabinBy(box.dataset.cabin); const form = $('[data-price-form]', box); const out = $('[data-testid=breakdown]', box);
    const bar = $('[data-testid=cabin-bar]');
    // The bar steps aside while the price box (with its own button) is on screen.
    if (bar && 'IntersectionObserver' in window) new IntersectionObserver(([e]) => bar.classList.toggle('is-away', e.isIntersecting), { rootMargin: '0px 0px -30% 0px' }).observe(box);
    if (!c.pets) st.pet = false;
    bindFields(form, render);
    onAlt(out, form, () => render('in'));
    function render(k) {
      if (k === 'in' && toUTC(st.in)) view = startOf(toUTC(st.in));
      const chk = check(); syncUrl();
      showErr(form, chk.ok || chk.empty || (st.in && !st.out) ? '' : chk.err);
      cal?.render();
      let barTxt = `${lt ? 'nuo' : 'from'} ${eur(c.base)} ${S.card.perNight}`, barDates = '';
      if (chk.ok) {
        const s = status(c, chk);
        if (s === 'free') { const q = quote(c, chk); out.classList.add('is-updating'); out.innerHTML = `<p>${rangeTxt(chk)}, ${nightsTxt(chk.nights.length)}</p>${breakdownHTML(q)}`; requestAnimationFrame(() => out.classList.remove('is-updating')); barTxt = `${S.price.total}: ${eur(q.total)}`; barDates = `${rangeTxt(chk)} · ${nightsTxt(chk.nights.length)}`; }
        else out.innerHTML = `<p class="field-error">${s === 'booked' ? S.enquiry.errBooked : S.enquiry.errUnfit}</p>${s === 'booked' ? altHTML(alternatives(chk, [c]), false) : ''}`;
      } else out.innerHTML = `<p class="muted">${st.in && !st.out ? S.cal.hint : S.price.pick}</p>`;
      const q = query({ cabin: c.slug }, ['cabin', 'in', 'out', 'ad', 'ch', 'pet', 'sauna', 'tub']);
      $$('[data-enquiry-link]').forEach(a => { a.href = `${D.routes.enquiry}?${q}`; });
      // Phone bar: before dates it leads to the calendar; with free dates it shows the total and goes to the enquiry.
      if (bar) {
        const t = $('[data-bar-total]', bar), d = $('[data-bar-dates]', bar), cta = $('[data-bar-cta]', bar);
        if (t.textContent !== barTxt) { t.textContent = barTxt; bar.classList.remove('is-new'); void bar.offsetWidth; if (barDates) bar.classList.add('is-new'); }
        d.textContent = barDates; d.hidden = !barDates;
        cta.textContent = barDates ? cta.dataset.send : cta.dataset.pick;
        cta.href = barDates ? `${D.routes.enquiry}?${q}` : '#price-h';
      }
    }
    // Availability calendar (shared data): first click = check-in, second = check-out.
    const calEl = $('[data-cal]', box);
    const monthFmt = new Intl.DateTimeFormat(D.locale, { month: 'long', year: 'numeric', timeZone: 'UTC' });
    const fullFmt = new Intl.DateTimeFormat(D.locale, { dateStyle: 'long', timeZone: 'UTC' });
    const wd = [...Array(7)].map((_, i) => new Intl.DateTimeFormat(D.locale, { weekday: 'short', timeZone: 'UTC' }).format(Date.UTC(2024, 0, 1 + i)));
    const bookedNight = d => (D.availability[c.slug] || []).some(([x, y]) => d >= toUTC(x) && d < toUTC(y));
    const startOf = ms => { const x = new Date(ms); return Date.UTC(x.getUTCFullYear(), x.getUTCMonth(), 1); };
    let view = startOf(toUTC(st.in) || today);
    const cal = {
      render() {
        const a = toUTC(st.in), b = toUTC(st.out); const picking = a && !b;
        const first = new Date(view); const y = first.getUTCFullYear(), m = first.getUTCMonth();
        const days = new Date(Date.UTC(y, m + 1, 0)).getUTCDate(); const lead = (first.getUTCDay() + 6) % 7;
        const limit = picking ? (() => { let d = a; while (d - a < D.pricing.maxNights * DAY && !bookedNight(d)) d += DAY; return d; })() : 0;
        let cells = Array(lead).fill('<td></td>');
        for (let i = 1; i <= days; i++) {
          const d = Date.UTC(y, m, i); const past = d < today; const bk = bookedNight(d);
          const disabled = past || (picking ? (d <= a || d > limit) : bk);
          const cls = ['cal__day', bk && 'is-booked', past && 'is-past', (d === a || d === b) && 'is-edge', a && b && d > a && d < b && 'is-range'].filter(Boolean).join(' ');
          cells.push(`<td><button type="button" class="${cls}" data-day="${iso(d)}"${disabled ? ' disabled' : ''} aria-pressed="${d === a || d === b}" aria-label="${fullFmt.format(d)}${bk ? `, ${S.cal.booked}` : ''}">${i}</button></td>`);
        }
        const rows = []; for (let i = 0; i < cells.length; i += 7) rows.push(`<tr>${cells.slice(i, i + 7).join('')}</tr>`);
        calEl.innerHTML = `<p class="cal__h">${S.cal.h}</p><div class="cal__bar"><button type="button" class="cal__nav" data-m="-1" aria-label="${S.cal.prev}"${view <= startOf(today) ? ' disabled' : ''}>‹</button><p class="cal__month" aria-live="polite">${monthFmt.format(view)}</p><button type="button" class="cal__nav" data-m="1" aria-label="${S.cal.next}">›</button></div>
          <table><thead><tr>${wd.map(w => `<th scope="col">${w}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody></table>
          <p class="cal__legend"><span class="b">${S.cal.legendBooked}</span><span class="s">${S.cal.legendSel}</span></p>${picking ? `<p class="cal__hint">${S.cal.hint}</p>` : ''}`;
      },
    };
    // Pointer devices: after the check-in click, hovering a day previews the nights it would book.
    if (matchMedia('(hover: hover)').matches) {
      const clear = () => $$('.is-preview', calEl).forEach(x => x.classList.remove('is-preview'));
      calEl.addEventListener('pointerover', e => {
        const btn = e.target.closest('.cal__day'); const a = toUTC(st.in);
        if (!btn || !a || st.out || btn.disabled) return clear();
        const h = toUTC(btn.dataset.day);
        $$('.cal__day', calEl).forEach(x => { const d = toUTC(x.dataset.day); x.classList.toggle('is-preview', d > a && d <= h); });
      });
      calEl.addEventListener('pointerleave', clear);
    }
    calEl.addEventListener('click', e => {
      const nav = e.target.closest('[data-m]'); const day = e.target.closest('[data-day]');
      if (nav) { const v = new Date(view); view = Date.UTC(v.getUTCFullYear(), v.getUTCMonth() + +nav.dataset.m, 1); cal.render(); $(`[data-m="${nav.dataset.m}"]`, calEl)?.focus(); return; }
      if (!day) return;
      if (toUTC(st.in) && !st.out && toUTC(day.dataset.day) > toUTC(st.in)) st.out = day.dataset.day; else { st.in = day.dataset.day; st.out = ''; }
      $$('[data-field=in]', form).forEach(i => { i.value = st.in; }); $$('[data-field=out]', form).forEach(i => { i.value = st.out; });
      render(); $(`[data-day="${day.dataset.day}"]`, calEl)?.focus();
    });
    render();
  }

  // ---------- Before you arrive: map on click ----------
  $('[data-load-map]')?.addEventListener('click', e => {
    const b = e.currentTarget; const f = document.createElement('iframe');
    f.src = b.dataset.src; f.title = b.dataset.title; f.loading = 'lazy'; f.referrerPolicy = 'no-referrer';
    b.replaceWith(f);
  });

  // ---------- Enquiry ----------
  const enq = $('[data-enquiry]');
  if (enq) {
    const sum = $('[data-testid=summary] [data-testid=breakdown]'); const submit = $('[data-testid=submit]', enq);
    const sel = $('[data-field=cabin]', enq);
    if (!cabinBy(st.cabin)) st.cabin = D.cabins[0].slug;
    sel.value = st.cabin;
    let type = 'booking';
    bindFields(enq, render);
    const altsEnq = document.createElement('div'); $('[data-testid=avail-error]', enq).after(altsEnq);
    onAlt(altsEnq, enq, () => render('in'));
    $$('input[name=type]', enq).forEach(r => r.addEventListener('change', () => { type = r.value; render(); }));
    function avail() {
      const c = cabinBy(st.cabin); const chk = check();
      $('[data-extra=sauna]', enq).hidden = c.ownSauna;
      if (!chk.ok) return { chk, c, err: chk.empty ? S.search.errMissing : chk.err, field: 'dates' };
      const s = status(c, chk);
      if (s === 'booked') return { chk, c, err: S.enquiry.errBooked, field: 'cabin' };
      if (s === 'unfit') return { chk, c, err: S.enquiry.errUnfit, field: 'cabin' };
      return { chk, c };
    }
    function render(changed) {
      $$('[data-when]', enq).forEach(el => { el.hidden = el.dataset.when !== type; });
      // Only touch the label when it changes: replacing the button's text between mousedown and
      // mouseup (a field's 'change' fires on that click in Safari) cancels the click in WebKit.
      const label = type === 'voucher' ? submit.dataset.labelVoucher : submit.dataset.labelBooking;
      if (submit.textContent !== label) submit.textContent = label;
      if (typeof changed === 'string') syncUrl();
      if (type === 'voucher') { const a = +$('[data-field=amount]', enq).value; sum.innerHTML = a >= 50 ? `<p>${S.enquiry.typeVoucher}: <strong>${eur(a)}</strong></p>` : `<p class="muted">${S.enquiry.voucherHint}</p>`; return; }
      const r = avail();
      const dateErr = r.field === 'dates' && !check().empty ? r.err : '';
      showErr(enq, dateErr);
      const ae = $('[data-testid=avail-error]', enq); ae.hidden = r.field !== 'cabin'; ae.textContent = r.field === 'cabin' ? r.err : '';
      altsEnq.innerHTML = r.err === S.enquiry.errBooked ? altHTML(alternatives(r.chk, [r.c]), false) : '';
      sel.toggleAttribute('aria-invalid', r.field === 'cabin'); if (r.field !== 'cabin') sel.removeAttribute('aria-invalid');
      sum.innerHTML = r.err ? `<p class="muted">${r.field === 'cabin' ? r.err : S.price.pick}</p>` : `<p><strong>${r.c.name}</strong>, ${rangeTxt(r.chk)}, ${guestsTxt(st.ad + st.ch)}</p>${breakdownHTML(quote(r.c, r.chk))}`;
    }
    const setErr = (name, msg) => { const p = $(`[data-err=${name}]`, enq); const f = name === 'consent' ? $('#eq-consent') : $(`[data-field=${name}]`, enq);
      if (p) { p.hidden = !msg; p.textContent = msg || ''; }
      if (f) { msg ? f.setAttribute('aria-invalid', 'true') : f.removeAttribute('aria-invalid'); if (p) msg ? f.setAttribute('aria-errormessage', p.id || (p.id = `err-${name}`)) : f.removeAttribute('aria-errormessage'); } return !msg; };
    enq.addEventListener('submit', e => {
      e.preventDefault();
      const E = S.enquiry; const v = n => ($(`[data-field=${n}]`, enq)?.value || '').trim();
      const errs = [];
      if (type === 'booking') { const r = avail(); if (r.err) { errs.push(r.field === 'dates' ? $('[data-field=in]', enq) : sel); if (r.field === 'dates') showErr(enq, r.err); } }
      else if (!setErr('amount', +v('amount') >= 50 ? '' : E.errAmount)) errs.push($('[data-field=amount]', enq));
      if (!setErr('name', v('name') ? '' : E.errName)) errs.push($('[data-field=name]', enq));
      const email = v('email'), phone = v('phone');
      const emailMsg = !email && !phone ? E.errContact : email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) ? E.errEmail : '';
      if (!setErr('email', emailMsg)) errs.push($('[data-field=email]', enq));
      if (!setErr('consent', $('#eq-consent').checked ? '' : E.errConsent)) errs.push($('#eq-consent'));
      $('[data-testid=form-error]', enq).hidden = !errs.length;
      if (errs.length) { errs[0].focus(); return; }
      // [DEMO] Realiam klientui: fetch(Formspree / el. pašto endpoint) su tais pačiais laukais.
      enq.hidden = true; const ok = $('[data-testid=form-success]'); ok.hidden = false; ok.focus();
    });
    render();
  }

  keepLinks();
})();

// ---------- Cabin gallery viewer (native <dialog>: focus trap, Esc, focus return) ----------
(() => {
  const lb = document.querySelector('.lb'); if (!lb) return;
  const items = [...document.querySelectorAll('.zoom')].sort((a, b) => a.dataset.zoom - b.dataset.zoom);
  const img = lb.querySelector('.lb__img'), cap = lb.querySelector('.lb__cap'), count = lb.querySelector('.lb__count');
  let i = 0, opener = null;
  const show = n => { i = (n + items.length) % items.length; const z = items[i].dataset;
    img.src = z.full; img.width = +z.w; img.height = +z.h; img.alt = z.caption; cap.textContent = z.caption; count.textContent = `${i + 1} / ${items.length}`; };
  const open = (btn) => { opener = btn; show(items.indexOf(btn)); lb.showModal(); lb.querySelector('.lb__close').focus(); };
  items.forEach(b => { b.addEventListener('click', () => open(b)); b.closest('.gal')?.querySelector('img')?.addEventListener('click', () => open(b)); });
  lb.addEventListener('click', e => { const a = e.target.closest('[data-lb]')?.dataset.lb; if (a === 'close' || e.target === lb) lb.close(); else if (a) show(i + +a); });
  lb.addEventListener('keydown', e => { if (e.key === 'ArrowRight') show(i + 1); if (e.key === 'ArrowLeft') show(i - 1); });
  lb.addEventListener('close', () => opener?.focus());
})();
