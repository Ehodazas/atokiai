// ATOKIAI statinio generatorius: src/data.mjs + src/i18n.mjs → dist/ (LT ir /en/).
// Usage: node scripts/build.mjs
import { readFileSync, writeFileSync, mkdirSync, rmSync, cpSync, existsSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { cabins, pricing, availability, shotNames } from '../src/data.mjs';
import { t, routes } from '../src/i18n.mjs';

const OUT = 'dist';
const cfg = JSON.parse(readFileSync('qa.config.json', 'utf8'));
const BASE = cfg.basePath || '/';
const imgs = existsSync('img/images.json') ? JSON.parse(readFileSync('img/images.json', 'utf8')) : {};
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const href = p => BASE + p;
const route = (lang, key, slug) => { const r = routes[lang][key]; return typeof r === 'function' ? r(slug) : r; };
const eur = (n, lang) => lang === 'lt' ? `${n} €` : `€${n}`;
const minPrice = c => c.base;
const exampleWeekend = c => 2 * (c.base + pricing.weekendSurcharge) + pricing.cleaning;

// ---------- Images ----------
function srcset(stem, fmt) { const e = imgs[stem]; return e ? e.variants.filter(v => v.format === fmt).map(v => `${BASE}${v.file} ${v.width}w`).join(', ') : ''; }
function dims(stem) { const o = imgs[stem]?.original; return o ? [o.width, o.height] : [1200, 800]; }
function fallback(stem) { const v = imgs[stem]?.variants.filter(x => x.format === 'webp'); return v?.length ? BASE + (v.find(x => x.width >= 800) || v.at(-1)).file : ''; }
function pic(stem, { alt, sizes = '100vw', eager = false, priority = false, cls = '' }) {
  const [w, h] = dims(stem);
  return `<picture${cls ? ` class="${cls}"` : ''}><source type="image/avif" srcset="${srcset(stem, 'avif')}" sizes="${sizes}"><source type="image/webp" srcset="${srcset(stem, 'webp')}" sizes="${sizes}"><img src="${fallback(stem)}" alt="${esc(alt)}" width="${w}" height="${h}" ${eager ? '' : 'loading="lazy" '}decoding="async"${priority ? ' fetchpriority="high"' : ''}></picture>`;
}
function heroPic(alt) {
  const [mw, mh] = dims('hero-ezeras-siaura'), [dw, dh] = dims('hero-ezeras-plati');
  return `<picture class="hero-photo__pic">
    <source media="(min-width: 768px)" type="image/avif" srcset="${srcset('hero-ezeras-plati', 'avif')}" sizes="100vw" width="${dw}" height="${dh}">
    <source media="(min-width: 768px)" type="image/webp" srcset="${srcset('hero-ezeras-plati', 'webp')}" sizes="100vw" width="${dw}" height="${dh}">
    <source type="image/avif" srcset="${srcset('hero-ezeras-siaura', 'avif')}" sizes="100vw">
    <source type="image/webp" srcset="${srcset('hero-ezeras-siaura', 'webp')}" sizes="100vw">
    <img src="${fallback('hero-ezeras-siaura')}" alt="${esc(alt)}" width="${mw}" height="${mh}" decoding="async" fetchpriority="high"></picture>`;
}
const shot = (c, i) => `${c.slug}-0${i + 1}-${shotNames[i]}`;

// ---------- Site plan SVG ----------
const ROOF = { rukas: '#2E3538', silas: '#8C8478', krantas: '#4A5254', liepa: '#8E5B45', toluma: '#262C2F' };
const ROT = { rukas: 0, silas: -12, krantas: 90, liepa: 0, toluma: 18 };
const M = 4.2; // plano vienetai metrui (iliustracija)
const pos = c => [c.label.x * 4, c.label.y * 5.6];

function cabinShape(c) {
  const [cx, cy] = pos(c); const [wm, lm] = c.size; const w = wm * M, l = lm * M;
  const tr = `translate(${cx} ${cy}) rotate(${ROT[c.slug]})`;
  let roof;
  if (c.slug === 'liepa') {
    const s = 4 * M;
    roof = `<rect x="${-s - 1}" y="${-l / 2}" width="${s}" height="${l}" fill="${ROOF.liepa}"/><rect x="1" y="${-l / 2}" width="${s}" height="${l}" fill="${ROOF.liepa}"/>
      <line x1="${-s / 2 - 1}" y1="${-l / 2}" x2="${-s / 2 - 1}" y2="${l / 2}" class="ridge"/><line x1="${s / 2 + 1}" y1="${-l / 2}" x2="${s / 2 + 1}" y2="${l / 2}" class="ridge"/>`;
  } else if (c.slug === 'silas') {
    roof = `<rect x="${-w / 2}" y="${-l / 2}" width="${w}" height="${l}" fill="${ROOF.silas}"/>` + [0.25, 0.5, 0.75].map(f => `<line x1="${-w / 2}" y1="${-l / 2 + l * f}" x2="${w / 2}" y2="${-l / 2 + l * f}" class="ridge ridge--thin"/>`).join('');
  } else {
    roof = `<rect x="${-w / 2}" y="${-l / 2}" width="${w}" height="${l}" fill="${ROOF[c.slug]}"/><line x1="0" y1="${-l / 2}" x2="0" y2="${l / 2}" class="ridge"/>`;
  }
  const bw = c.slug === 'liepa' ? 8 * M + 2 : w;
  const win = `<rect class="win" x="${-Math.min(bw, 14) / 2}" y="${-l / 2 - 3}" width="${Math.min(bw, 14)}" height="4" rx="1"/>`;
  const extra = c.slug === 'krantas' ? `<rect x="${-w / 2 - 22}" y="-3" width="22" height="6" class="jetty"/><ellipse cx="${-w / 2 - 14}" cy="10" rx="9" ry="3.5" class="boat"/>`
    : c.slug === 'toluma' ? `<rect x="${w / 2 + 14}" y="${l / 2 - 14}" width="13" height="13" fill="${ROOF.toluma}"/><line x1="${w / 2 + 20.5}" y1="${l / 2 - 14}" x2="${w / 2 + 20.5}" y2="${l / 2 - 1}" class="ridge"/>` : '';
  return `<g class="cabin" id="plan-${c.slug}" data-cabin="${c.slug}" transform="${tr}">
    <rect class="ring" x="${-bw / 2 - 7}" y="${-l / 2 - 9}" width="${bw + 14}" height="${l + 16}" rx="6"/>
    <rect class="shadow" x="${-bw / 2 + 4}" y="${-l / 2 + 5}" width="${bw}" height="${l}"/>${extra}${roof}${win}</g>`;
}

function planSVG(lang, highlight = null) {
  const s = t[lang].plan;
  const lake = 'M0 0H400V108C372 124 340 100 300 114C262 128 226 142 186 128C146 114 112 142 72 136C42 132 20 116 0 120Z';
  const reeds = Array.from({ length: 26 }, (_, i) => { const x = 18 + i * 4.2 + (i % 3) * 2; const y = 118 + (i % 5) * 4; return `<line x1="${x}" y1="${y}" x2="${x + (i % 2 ? 1.5 : -1.5)}" y2="${y + 9}"/>`; }).join('');
  return `<svg class="plan__svg" viewBox="0 0 400 560" ${highlight ? 'aria-hidden="true"' : `role="img" aria-label="${esc(s.intro)}"`} focusable="false" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <pattern id="pines${highlight ? '-m' : ''}" width="16" height="16" patternUnits="userSpaceOnUse"><circle cx="8" cy="8" r="4.5" class="tree"/></pattern>
    <pattern id="birch${highlight ? '-m' : ''}" width="20" height="18" patternUnits="userSpaceOnUse"><circle cx="5" cy="5" r="5" class="tree tree--soft"/><circle cx="15" cy="14" r="3.5" class="tree tree--soft"/></pattern>
    <pattern id="meadow${highlight ? '-m' : ''}" width="12" height="12" patternUnits="userSpaceOnUse"><path d="M2 9l2-4M7 11l2-4" class="grass"/></pattern>
  </defs>
  <rect width="400" height="560" class="land"/>
  <path d="M0 176C40 170 92 188 118 214C140 238 128 280 118 330C110 380 132 430 120 470C112 500 80 520 70 560H0Z" fill="url(#pines${highlight ? '-m' : ''})"/>
  <path d="M286 150C318 140 360 146 400 150V420C372 428 352 410 344 380C336 350 310 330 300 300C290 270 300 240 286 210C276 186 268 162 286 150Z" fill="url(#birch${highlight ? '-m' : ''})"/>
  <path d="M150 260C186 246 240 252 262 280C282 306 270 360 248 392C226 420 170 424 150 396C130 368 124 290 150 260Z" fill="url(#meadow${highlight ? '-m' : ''})"/>
  <path d="${lake}" class="lake"/>
  <path d="M0 60C80 72 140 44 220 60C290 74 340 52 400 62" class="contour"/><path d="M0 28C90 38 170 18 250 30C320 40 360 24 400 30" class="contour"/>
  <g class="reeds">${reeds}</g>
  <path d="M200 560V520" class="road"/><rect x="176" y="500" width="48" height="26" rx="2" class="parking"/>
  <path d="M200 500C198 450 190 420 188 380M190 430C140 420 96 360 72 330M194 400C230 380 290 330 312 290M188 380C170 300 150 230 146 160M160 250C120 220 80 170 62 140M175 280C200 220 230 170 238 140" class="path"/>
  <circle cx="232" cy="318" r="20" class="linden"/><circle cx="232" cy="318" r="9" class="linden linden--in"/>
  <g transform="translate(138 150)"><rect x="-8" y="-8" width="16" height="16" fill="#3E3A35"/><rect x="-3" y="-30" width="6" height="22" class="jetty"/><circle cx="16" cy="4" r="6" class="tub"/></g>
  ${cabins.map(cabinShape).join('')}
  <text x="200" y="545" class="plan__txt" text-anchor="middle">${esc(s.parking)}</text>
  <text x="164" y="158" class="plan__txt">${esc(s.shared)}</text>
  <g transform="translate(376 506)" class="compass"><path d="M0 -14L6 6L0 2L-6 6Z"/><text y="22" text-anchor="middle" class="plan__txt">${s.north}</text></g>
</svg>`.replace(highlight ? `id="plan-${highlight}"` : '\u0000', `id="mini-${highlight}" data-hl="1"`);
}

// ---------- Floor plan ----------
function floorSVG(c, lang) {
  const k = 26; const maxX = Math.max(...c.rooms.map(r => r[0] + r[2])), maxY = Math.max(...c.rooms.map(r => r[1] + r[3]));
  const names = t[lang].cabinPage.rooms;
  return `<svg class="floor" viewBox="-6 -6 ${maxX * k + 12} ${maxY * k + 12}" role="img" aria-label="${esc(t[lang].cabinPage.floor + ': ' + c.rooms.map(r => names[r[4]]).join(', '))}" xmlns="http://www.w3.org/2000/svg">
  ${c.rooms.map(([x, y, w, h, n]) => `<rect x="${x * k}" y="${y * k}" width="${w * k}" height="${h * k}" class="room"/><text x="${(x + w / 2) * k}" y="${(y + h / 2) * k + 4}" text-anchor="middle" class="room__txt">${esc(names[n])}</text>`).join('')}
  <rect x="0" y="0" width="${maxX * k}" height="${maxY * k}" class="walls"/></svg>`;
}

// ---------- Shared parts ----------
function clientData(lang) {
  const s = t[lang];
  return JSON.stringify({
    lang, locale: s.locale, base: BASE, pricing, availability,
    routes: { enquiry: href(route(lang, 'enquiry')), cabin: Object.fromEntries(cabins.map(c => [c.slug, href(route(lang, 'cabin', c.slug))])) },
    cabins: cabins.map(c => ({ slug: c.slug, name: c.name, cap: c.cap, base: c.base, pets: c.pets, ownSauna: c.ownSauna, kicker: c[lang].kicker })),
    s: { search: { ...s.search, nights: undefined, guests: undefined }, plan: { ...s.plan, result: undefined, unfitCap: undefined, persons: undefined }, price: s.price, card: { ...s.card, from: undefined, example: undefined }, enquiry: s.enquiry },
  }).replace(/</g, '\\u003c');
}

const navItems = lang => {
  const n = t[lang].nav; const home = href(route(lang, 'home'));
  return [[`${home}#nameliai`, n.cabins], [`${home}#teritorija`, n.plan], [href(route(lang, 'before')), n.before]];
};

function layout({ lang, title, desc, body, alt, current = '' }) {
  const s = t[lang];
  const other = s.other; const altHref = href(alt[other]);
  return `<!doctype html>
<html lang="${s.lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="alternate" hreflang="lt" href="${href(alt.lt)}"><link rel="alternate" hreflang="en" href="${href(alt.en)}"><link rel="alternate" hreflang="x-default" href="${href(alt.lt)}">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:type" content="website">
<link rel="preload" href="${BASE}fonts/spectral-latin-ext-300-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${BASE}fonts/instrument-sans-latin-ext-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${BASE}assets/main.css">
<link rel="icon" href="${BASE}assets/icon.svg" type="image/svg+xml">
<script type="application/json" id="site-data">${clientData(lang)}</script>
<script src="${BASE}assets/app.js" defer></script>
</head>
<body class="page-${current || 'other'}">
<a class="skip" href="#main">${s.skip}</a>
<p class="demo-note">${esc(s.demo)}</p>
<header class="site-header">
  <div class="wrap site-header__in">
    <a class="brand" href="${href(route(lang, 'home'))}">Atokiai</a>
    <button class="nav-toggle" type="button" aria-expanded="false" aria-controls="site-nav" data-testid="nav-toggle"><span class="nav-toggle__bar" aria-hidden="true"></span><span class="nav-toggle__txt">${s.nav.menu}</span></button>
    <nav id="site-nav" class="site-nav" aria-label="${lang === 'lt' ? 'Pagrindinė navigacija' : 'Main navigation'}" data-testid="nav-menu">
      <ul>${navItems(lang).map(([h, l]) => `<li><a href="${h}">${l}</a></li>`).join('')}
        <li><a class="lang" href="${altHref}" hreflang="${other}" lang="${other}" data-keep data-testid="lang-switch"><span aria-hidden="true">${s.otherLabel}</span><span class="sr">${s.otherName}</span></a></li>
        <li><a class="btn btn--small" href="${href(route(lang, 'enquiry'))}" data-keep${current === 'enquiry' ? ' aria-current="page"' : ''}>${s.nav.enquiry}</a></li>
      </ul>
    </nav>
  </div>
</header>
<main id="main" tabindex="-1">
${body}
</main>
<footer class="site-footer">
  <div class="wrap site-footer__in">
    <p class="brand brand--footer">Atokiai</p>
    <div><h2 class="footer-h">${s.footer.contact}</h2><p><a href="tel:${s.footer.phone.replace(/\s/g, '')}">${s.footer.phone}</a><br><a href="mailto:${s.footer.email}">${s.footer.email}</a><br>${s.footer.address}</p></div>
    <ul class="footer-nav">${navItems(lang).map(([h, l]) => `<li><a href="${h}">${l}</a></li>`).join('')}<li><a href="${href(route(lang, 'enquiry'))}">${s.nav.enquiry}</a></li></ul>
    <p class="footer-note">${s.footer.note}</p>
  </div>
</footer>
</body>
</html>`;
}

const searchFields = (lang, { idp = 's', pet = true, compact = false } = {}) => {
  const s = t[lang].search;
  return `<div class="field"><label for="${idp}-in">${s.in}</label><input id="${idp}-in" name="in" type="date" data-field="in"></div>
    <div class="field"><label for="${idp}-out">${s.out}</label><input id="${idp}-out" name="out" type="date" data-field="out"></div>
    <div class="field field--num"><label for="${idp}-ad">${s.adults}</label><select id="${idp}-ad" name="ad" data-field="ad">${[1, 2, 3, 4, 5, 6].map(n => `<option${n === 2 ? ' selected' : ''}>${n}</option>`).join('')}</select></div>
    <div class="field field--num"><label for="${idp}-ch">${s.children}</label><select id="${idp}-ch" name="ch" data-field="ch">${[0, 1, 2, 3, 4].map(n => `<option>${n}</option>`).join('')}</select></div>
    ${pet ? `<div class="field field--check"><input id="${idp}-pet" name="pet" type="checkbox" value="1" data-field="pet"><label for="${idp}-pet">${s.pet}</label></div>` : ''}
    <p class="field-error" data-testid="search-error" role="alert" hidden></p>${compact ? '' : ''}`;
};

const specRows = (c, lang) => {
  const s = t[lang]; const sp = s.specs; const L = c[lang];
  return [[sp.cap, s.plan.persons(c.cap)], [sp.area, `${c.area} m²`], [sp.bedrooms, c.bedrooms], [sp.beds, L.beds], [sp.toWater, `${c.toWater} m`], [sp.toNeighbour, `${c.toNeighbour} m`],
    [sp.terrace, s.dirs[c.terrace]], [sp.material, L.material], [sp.pets, c.pets ? s.yes : s.no], [sp.sauna, c.ownSauna ? s.own : s.shared]];
};

const priceTable = (c, lang) => {
  const p = t[lang].price; const w = pricing.weekendSurcharge, su = pricing.summerSurcharge;
  return `<table class="ptable"><caption>${t[lang].cabinPage.prices}</caption><thead><tr><td></td><th scope="col">${p.days[0]}</th><th scope="col">${p.days[1]}</th></tr></thead>
  <tbody><tr><th scope="row">${p.table[0]}</th><td>${eur(c.base, lang)}</td><td>${eur(c.base + w, lang)}</td></tr><tr><th scope="row">${p.table[1]}</th><td>${eur(c.base + su, lang)}</td><td>${eur(c.base + w + su, lang)}</td></tr></tbody></table>`;
};

const extrasChecks = (lang, c, idp) => {
  const p = t[lang].price; const out = [];
  out.push(`<div class="field field--check" data-extra="sauna"${c && c.ownSauna ? ' hidden' : ''}><input id="${idp}-sauna" type="checkbox" name="sauna" value="1" data-field="sauna"><label for="${idp}-sauna">${p.sauna} <span class="muted">+${eur(pricing.extras.sauna.price, lang)}</span></label></div>`);
  out.push(`<div class="field field--check"><input id="${idp}-tub" type="checkbox" name="tub" value="1" data-field="tub"><label for="${idp}-tub">${p.tub} <span class="muted">+${eur(pricing.extras.tub.price, lang)}</span></label></div>`);
  return out.join('');
};

// ---------- Pages ----------
function home(lang) {
  const s = t[lang];
  const body = `
<section class="hero" aria-labelledby="hero-h">
  <div class="wrap hero__text">
    <h1 id="hero-h">${s.hero.h1}</h1>
    <p class="hero__sub">${s.hero.sub}</p>
  </div>
  <div class="wrap hero__search">
    <form class="search" data-testid="search" data-search action="#teritorija" novalidate>
      ${searchFields(lang, { idp: 'hs' })}
      <button class="btn search__submit" type="submit" data-testid="primary-cta">${s.search.submit}</button>
    </form>
  </div>
  <figure class="hero-photo">${heroPic(s.hero.caption)}<figcaption class="wrap caption">${s.hero.caption}</figcaption></figure>
</section>

<section id="teritorija" class="plan-sec" aria-labelledby="plan-h">
  <div class="wrap plan-sec__grid">
    <div class="plan-sec__head">
      <h2 id="plan-h">${s.plan.h2}</h2>
      <p>${s.plan.intro}</p>
      <p class="plan-result" data-testid="plan-result" aria-live="polite">${s.plan.resultAll}</p>
      <p class="plan-none" data-testid="plan-none" hidden>${s.plan.noneHelp} <a href="${href(route(lang, 'enquiry'))}" data-keep>${s.nav.enquiry}</a></p>
    </div>
    <div class="plan" data-testid="plan" data-state="all">
      ${planSVG(lang)}
      ${cabins.map(c => `<button type="button" class="pin" data-cabin="${c.slug}" data-testid="pin-${c.slug}" style="--x:${c.label.x}%;--y:${c.label.y}%" aria-haspopup="dialog" aria-controls="cabin-card">
        <span class="pin__dot" aria-hidden="true"></span><span class="pin__name">${c.name}</span><span class="pin__meta">${s.plan.persons(c.cap)}</span><span class="pin__state" data-state-text></span></button>`).join('')}
      <p class="plan__note">${s.plan.note}</p>
    </div>
    <ul class="legend" aria-label="${lang === 'lt' ? 'Žymėjimas' : 'Legend'}"><li><span class="legend__sw legend__sw--free"></span>${s.plan.legendFree}</li><li><span class="legend__sw legend__sw--booked"></span>${s.plan.legendBooked}</li><li><span class="legend__sw legend__sw--unfit"></span>${s.plan.legendUnfit}</li></ul>
    <div id="cabin-card" class="card" role="dialog" aria-modal="false" aria-labelledby="card-name" data-testid="cabin-card" hidden>
      <button type="button" class="card__close" data-close aria-label="${s.card.close}">×</button>
      ${cabins.map(c => `<template data-card="${c.slug}">
        ${pic(shot(c, 0), { alt: c[lang].caption[0], sizes: '(min-width: 1024px) 30vw, 90vw', cls: 'card__pic' })}
        <p class="card__kicker">${c[lang].kicker}</p>
        <h3 id="card-name" class="card__name">${c.name}</h3>
        <p class="card__facts">${s.plan.persons(c.cap)}, ${c.area} m², ${s.specs.toNeighbour.toLowerCase()} ${c.toNeighbour} m</p>
        <p class="card__state" data-card-state></p>
        <div class="card__price" data-card-price><p><strong>${s.card.from(c.base)}</strong> ${s.card.perNight}</p><p class="muted">${s.card.example(eur(exampleWeekend(c), lang))}</p></div>
        <div class="card__actions"><a class="btn" data-card-cta href="${href(route(lang, 'enquiry'))}?cabin=${c.slug}">${s.card.cta}</a><a class="link" data-keep href="${href(route(lang, 'cabin', c.slug))}">${s.card.more}</a></div>
        <p class="muted small">${s.price.reassure}</p>
      </template>`).join('')}
      <div class="card__body" data-card-body></div>
      <div class="card__nav"><button type="button" class="card__arrow" data-step="-1" aria-label="${s.card.prev}">‹</button><button type="button" class="card__arrow" data-step="1" aria-label="${s.card.next}">›</button></div>
    </div>
  </div>
</section>

<section id="nameliai" class="cabins" aria-labelledby="cabins-h">
  <div class="wrap">
    <h2 id="cabins-h">${s.cabinsH}</h2>
    <p class="cabins__intro">${s.cabinsIntro}</p>
  </div>
  ${cabins.map((c, i) => `<article class="spread spread--${i % 2 ? 'r' : 'l'}${c.slug === 'toluma' ? ' spread--wide' : ''}" data-testid="spread-${c.slug}">
    <div class="wrap spread__grid">
      <a class="spread__media" href="${href(route(lang, 'cabin', c.slug))}" data-keep tabindex="-1" aria-hidden="true">${pic(shot(c, 0), { alt: '', sizes: '(min-width: 1024px) 58vw, 100vw' })}</a>
      <div class="spread__text">
        <p class="kicker">${c[lang].kicker}</p>
        <h3 class="spread__name"><a href="${href(route(lang, 'cabin', c.slug))}" data-keep>${c.name}</a></h3>
        <p>${c[lang].lead}</p>
        <p class="spread__price">${s.card.from(c.base)} <span class="muted">${s.card.perNight}</span></p>
      </div>
    </div>
  </article>`).join('')}
  <div class="wrap compare" data-testid="compare">
    <h3>${s.compare.h}</h3>
    <div class="table-scroll" tabindex="0" role="region" aria-label="${s.compare.caption}">
      <table class="ctable"><caption class="sr">${s.compare.caption}</caption>
        <thead><tr><th scope="col">${s.compare.name}</th><th scope="col">${s.specs.cap}</th><th scope="col">${s.specs.bedrooms}</th><th scope="col">${s.compare.privacy}</th><th scope="col">${s.compare.view}</th><th scope="col">${s.specs.pets}</th><th scope="col">${s.specs.sauna}</th><th scope="col">${s.compare.from}</th></tr></thead>
        <tbody>${cabins.map(c => `<tr><th scope="row"><a href="${href(route(lang, 'cabin', c.slug))}" data-keep>${c.name}</a></th><td>${c.cap}</td><td>${c.bedrooms}</td><td>${c.toNeighbour} m</td><td>${s.compare.views[c.slug]}</td><td>${c.pets ? s.yes : s.no}</td><td>${c.ownSauna ? s.own : s.shared}</td><td>${eur(c.base, lang)}</td></tr>`).join('')}</tbody>
      </table>
    </div>
  </div>
</section>

<section class="place" aria-labelledby="place-h">
  <div class="wrap place__grid">
    <div class="place__text"><h2 id="place-h">${s.place.h}</h2>${s.place.p.map(p => `<p>${p}</p>`).join('')}</div>
    <figure class="place__fig">${pic('bendri-pirtis', { alt: s.place.caption, sizes: '(min-width: 1024px) 50vw, 100vw' })}<figcaption class="caption">${s.place.caption}</figcaption></figure>
  </div>
</section>

<section class="extras" aria-labelledby="extras-h">
  <div class="wrap extras__grid">
    <figure class="extras__fig">${pic('bendri-kubilas', { alt: s.extras.items[1][0], sizes: '(min-width: 1024px) 34vw, 100vw' })}</figure>
    <div><h2 id="extras-h">${s.extras.h}</h2>
      <dl class="extras__list">${s.extras.items.map(([h, d, p]) => `<div class="extras__item"><dt>${h}</dt><dd>${d}</dd><dd class="extras__price">${p}</dd></div>`).join('')}</dl>
    </div>
  </div>
</section>

<section class="know" aria-labelledby="know-h">
  <div class="wrap know__grid">
    <h2 id="know-h">${s.know.h}</h2>
    <div><h3>${s.know.common}</h3><ul class="ticks">${s.know.commonItems.map(i => `<li>${i}</li>`).join('')}</ul></div>
    <div><h3>${s.know.honest}</h3><ul class="ticks">${s.know.honestItems.map(i => `<li>${i}</li>`).join('')}</ul><p><a class="link" href="${href(route(lang, 'before'))}#salygos">${s.know.more}</a></p></div>
  </div>
</section>

<div class="sticky-bar" data-testid="search-bar" hidden><p class="sticky-bar__sum" data-search-summary>${s.search.none}</p><a class="btn btn--small" href="#hero-h" data-testid="search-change">${s.search.change}</a></div>`;
  return layout({ lang, title: s.meta.home[0], desc: s.meta.home[1], body, current: 'home', alt: { lt: route('lt', 'home'), en: route('en', 'home') } });
}

function cabinPage(lang, c, i) {
  const s = t[lang]; const L = c[lang]; const cp = s.cabinPage;
  const others = cabins.filter(o => o.slug !== c.slug);
  const body = `
<article class="cabin" data-cabin-page="${c.slug}">
  <header class="wrap cabin__head">
    <p><a class="link link--back" href="${href(route(lang, 'home'))}#nameliai" data-keep>${cp.back}</a></p>
    <p class="kicker">${L.kicker}</p>
    <h1 class="cabin__name">${c.name}</h1>
    <p class="cabin__lead">${L.lead}</p>
  </header>
  <figure class="cabin__cover">${pic(shot(c, 0), { alt: L.caption[0], eager: true, priority: true })}<figcaption class="wrap caption">${L.caption[0]}</figcaption></figure>
  <div class="wrap cabin__grid">
    <div class="cabin__main">
      <p class="cabin__story">${L.story}</p>
      <h2>${cp.specsH}</h2>
      <dl class="specs" data-testid="specs">${specRows(c, lang).map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
      <h2>${cp.unique}</h2>
      <ul class="ticks">${L.unique.map(u => `<li>${u}</li>`).join('')}</ul>
      <div class="gallery">${[1, 2, 3, 4, 5].map(k => `<figure class="gallery__item gallery__item--${k}">${pic(shot(c, k), { alt: L.caption[k], sizes: '(min-width: 1024px) 40vw, 100vw' })}<figcaption class="caption">${L.caption[k]}</figcaption></figure>`).join('')}</div>
      <div class="drawings">
        <figure class="drawing"><figcaption><h2>${cp.floor}</h2><p class="muted small">${cp.floorNote}</p></figcaption>${floorSVG(c, lang)}</figure>
        <figure class="drawing"><figcaption><h2>${cp.onPlan}</h2><p class="muted small">${s.plan.note}</p></figcaption><div class="mini-plan">${planSVG(lang, c.slug)}</div></figure>
      </div>
      <h2>${cp.know}</h2>
      <ul class="ticks">${L.know.map(u => `<li>${u}</li>`).join('')}</ul>
      <p class="muted">${s.price.included}</p>
    </div>
    <aside class="pricebox" aria-labelledby="price-h" data-testid="pricebox" data-cabin="${c.slug}">
      <h2 id="price-h">${s.price.h}</h2>
      ${priceTable(c, lang)}
      <form class="pricebox__form" data-price-form novalidate>
        ${searchFields(lang, { idp: 'pb', pet: c.pets })}
        ${extrasChecks(lang, c, 'pb')}
        ${c.ownSauna ? `<p class="muted small">${s.price.ownSauna}</p>` : ''}
      </form>
      <div class="breakdown" data-testid="breakdown" aria-live="polite"><p class="muted">${s.price.pick}</p></div>
      <a class="btn btn--block" data-testid="cabin-cta" data-enquiry-link href="${href(route(lang, 'enquiry'))}?cabin=${c.slug}">${s.card.cta}</a>
      <p class="muted small">${s.price.reassure}</p>
    </aside>
  </div>
  <nav class="wrap others" aria-labelledby="others-h"><h2 id="others-h">${cp.otherH}</h2><ul>${others.map(o => `<li><a href="${href(route(lang, 'cabin', o.slug))}" data-keep><span class="others__name">${o.name}</span><span class="muted">${o[lang].kicker}</span></a></li>`).join('')}</ul></nav>
</article>
<div class="sticky-bar sticky-bar--cabin" data-testid="cabin-bar"><p class="sticky-bar__sum" data-bar-total>${s.card.from(c.base)} ${s.card.perNight}</p><a class="btn btn--small" data-enquiry-link href="${href(route(lang, 'enquiry'))}?cabin=${c.slug}">${s.card.cta}</a></div>`;
  const [title, desc] = s.meta.cabin(c);
  return layout({ lang, title, desc, body, current: 'cabin', alt: { lt: route('lt', 'cabin', c.slug), en: route('en', 'cabin', c.slug) } });
}

function beforePage(lang) {
  const s = t[lang]; const b = s.before;
  const body = `
<div class="wrap doc">
  <header class="doc__head"><h1>${b.h1}</h1><p class="lead">${b.lead}</p></header>
  <nav class="toc" aria-labelledby="toc-h"><h2 id="toc-h" class="toc__h">${b.toc}</h2><ul><li><a href="#kelias">${b.route.h}</a></li><li><a href="#salygos">${b.conditions.h}</a></li><li><a href="#duk">${b.faq.h}</a></li></ul></nav>
  <div class="doc__body">
    <section id="kelias" aria-labelledby="kelias-h"><h2 id="kelias-h">${b.route.h}</h2>
      <ol class="route" data-testid="route">${b.route.steps.map(([p, km]) => `<li><span class="route__place">${p}</span><span class="route__km">${km}</span></li>`).join('')}</ol>
      <p>${b.route.stepsKaunas}</p><p>${b.route.note}</p>
      <div class="map" data-testid="map"><button type="button" class="btn btn--ghost" data-load-map data-src="https://www.openstreetmap.org/export/embed.html?bbox=25.30%2C55.15%2C25.62%2C55.30&amp;layer=mapnik" data-title="${esc(b.route.mapTitle)}">${b.route.mapBtn}</button><p class="muted small">${b.route.mapNote}</p></div>
    </section>
    <section id="salygos" aria-labelledby="salygos-h" data-testid="conditions"><h2 id="salygos-h">${b.conditions.h}</h2>
      <dl class="conds">${b.conditions.items.map(([h, d]) => `<div><dt>${h}</dt><dd>${d}</dd></div>`).join('')}</dl>
    </section>
    <section id="duk" aria-labelledby="duk-h"><h2 id="duk-h">${b.faq.h}</h2>
      ${b.faq.items.map(([q, a]) => `<details class="faq"><summary>${q}</summary><p>${a}</p></details>`).join('')}
    </section>
  </div>
</div>`;
  return layout({ lang, title: s.meta.before[0], desc: s.meta.before[1], body, current: 'before', alt: { lt: route('lt', 'before'), en: route('en', 'before') } });
}

function enquiryPage(lang) {
  const s = t[lang]; const e = s.enquiry;
  const body = `
<div class="wrap enq">
  <header class="enq__head"><h1>${e.h1}</h1><p class="lead">${e.lead}</p></header>
  <form class="enq__form" data-testid="booking-form" data-enquiry novalidate>
    <p class="form-error" data-testid="form-error" role="alert" hidden>${e.errSummary}</p>
    <fieldset class="seg"><legend>${e.typeLabel}</legend>
      <div class="seg__opts"><input type="radio" id="ty-b" name="type" value="booking" checked data-field="type"><label for="ty-b">${e.typeBooking}</label>
      <input type="radio" id="ty-v" name="type" value="voucher" data-field="type"><label for="ty-v">${e.typeVoucher}</label></div>
    </fieldset>
    <div data-when="booking">
      <div class="field"><label for="eq-cabin">${e.cabin}</label><select id="eq-cabin" name="cabin" data-field="cabin">${cabins.map(c => `<option value="${c.slug}">${c.name} – ${s.plan.persons(c.cap)}</option>`).join('')}</select></div>
      <div class="enq__dates">${searchFields(lang, { idp: 'eq' })}</div>
      <p class="field-error" data-testid="avail-error" role="alert" hidden></p>
      <fieldset class="enq__extras"><legend>${e.extrasH}</legend>${extrasChecks(lang, null, 'eq')}</fieldset>
    </div>
    <div data-when="voucher" hidden>
      <div class="field"><label for="eq-amount">${e.amount}</label><input id="eq-amount" name="amount" type="number" min="50" step="10" inputmode="numeric" data-field="amount" aria-describedby="eq-amount-hint"><p id="eq-amount-hint" class="muted small">${e.voucherHint}</p><p class="field-error" data-err="amount" hidden></p></div>
    </div>
    <fieldset><legend>${e.contactH}</legend>
      <div class="field"><label for="eq-name">${e.name}</label><input id="eq-name" name="name" autocomplete="name" data-field="name"><p class="field-error" data-err="name" hidden></p></div>
      <div class="field"><label for="eq-email">${e.email}</label><input id="eq-email" name="email" type="email" autocomplete="email" data-field="email"><p class="field-error" data-err="email" hidden></p></div>
      <div class="field"><label for="eq-phone">${e.phone} <span class="muted">${e.optional}</span></label><input id="eq-phone" name="phone" type="tel" autocomplete="tel" aria-describedby="eq-phone-hint" data-field="phone"><p id="eq-phone-hint" class="muted small">${e.phoneHint}</p></div>
      <div class="field"><label for="eq-msg">${e.message} <span class="muted">${e.optional}</span></label><textarea id="eq-msg" name="message" rows="3"></textarea></div>
      <div class="field field--check"><input id="eq-consent" type="checkbox" name="consent" value="1" data-testid="consent"><label for="eq-consent">${e.consent}</label></div><p class="field-error" data-err="consent" hidden></p>
    </fieldset>
    <p class="demo-inline">${e.demo}</p>
    <button class="btn btn--block" type="submit" data-testid="submit" data-label-booking="${e.submit}" data-label-voucher="${e.submitVoucher}">${e.submit}</button>
  </form>
  <aside class="enq__summary" aria-labelledby="sum-h" data-testid="summary">
    <h2 id="sum-h">${e.summaryH}</h2>
    <div class="breakdown" data-testid="breakdown" aria-live="polite"><p class="muted">${s.price.pick}</p></div>
    <h3>${e.nextH}</h3><ol class="next">${e.next.map(n => `<li>${n}</li>`).join('')}</ol>
  </aside>
  <div class="enq__success" data-testid="form-success" tabindex="-1" hidden><p>${e.success}</p><p><a class="btn btn--ghost" href="${href(route(lang, 'enquiry'))}">${e.again}</a></p></div>
</div>`;
  return layout({ lang, title: s.meta.enquiry[0], desc: s.meta.enquiry[1], body, current: 'enquiry', alt: { lt: route('lt', 'enquiry'), en: route('en', 'enquiry') } });
}

function notFound() {
  const s = t.lt;
  return layout({ lang: 'lt', title: `${s.notFound[0]} – ATOKIAI`, desc: s.notFound[0], current: '404', alt: { lt: '', en: 'en/' },
    body: `<div class="wrap doc"><h1>${s.notFound[0]}</h1><p><a class="btn" href="${href('')}">${s.notFound[1]}</a></p></div>` });
}

// ---------- Write ----------
const write = (p, html) => { const f = join(OUT, p.endsWith('/') || p === '' ? `${p}index.html` : `${p}.html`); mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, html); };
rmSync(OUT, { recursive: true, force: true });
for (const lang of ['lt', 'en']) {
  write(route(lang, 'home'), home(lang));
  cabins.forEach((c, i) => write(route(lang, 'cabin', c.slug), cabinPage(lang, c, i)));
  write(route(lang, 'before'), beforePage(lang));
  write(route(lang, 'enquiry'), enquiryPage(lang));
}
writeFileSync(join(OUT, '404.html'), notFound());
cpSync('src/assets', join(OUT, 'assets'), { recursive: true });
mkdirSync(join(OUT, 'fonts'), { recursive: true });
for (const [pkg, files] of [['spectral', ['300', '400']], ['instrument-sans', ['400', '500', '600']]])
  for (const w of files) for (const sub of ['latin', 'latin-ext'])
    cpSync(`node_modules/@fontsource/${pkg}/files/${pkg}-${sub}-${w}-normal.woff2`, join(OUT, 'fonts', `${pkg}-${sub}-${w}-normal.woff2`));
mkdirSync(join(OUT, 'img'), { recursive: true });
for (const f of readdirSync('img')) if (/\.(avif|webp)$/.test(f)) cpSync(join('img', f), join(OUT, 'img', f));
console.log(`Built ${readdirSync(OUT, { recursive: true }).filter(f => String(f).endsWith('.html')).length} pages → ${OUT}/`);
