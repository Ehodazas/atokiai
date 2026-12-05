// ATOKIAI statinio generatorius: src/data.mjs + src/i18n.mjs → dist/ (LT ir /en/).
// Usage: node scripts/build.mjs
import { readFileSync, writeFileSync, mkdirSync, rmSync, cpSync, existsSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { cabins, pricing, availability, shotNames } from '../src/data.mjs';
import { t, routes } from '../src/i18n.mjs';
import sharp from 'sharp';

const OUT = 'dist';
const VT_JS = readFileSync('src/assets/vt.js', 'utf8').split('\n').filter(l => !l.startsWith('//')).join('\n').trim();
const cfg = JSON.parse(readFileSync('qa.config.json', 'utf8'));
const BASE = cfg.basePath || '/';
const imgs = existsSync('img/images.json') ? JSON.parse(readFileSync('img/images.json', 'utf8')) : {};
// img/real.json (rašo scripts/photos.mjs): kurios nuotraukos tikros. Trūkstami kadrai nerodomi; be failo rodomi placeholderiai.
const REAL = existsSync('img/real.json') ? new Set(JSON.parse(readFileSync('img/real.json', 'utf8'))) : null;
const has = stem => !REAL || REAL.has(stem);
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const href = p => BASE + p;
const SITE = (cfg.seo && cfg.seo.siteUrl) || '';
const route = (lang, key, slug) => { const r = routes[lang][key]; return typeof r === 'function' ? r(slug) : r; };
const link = (lang, key, slug) => href(route(lang, key, slug));
const eur = (n, lang) => lang === 'lt' ? `${n} €` : `€${n}`;
const exampleWeekend = c => 2 * (c.base + pricing.weekendSurcharge) + pricing.cleaning;
const shot = (c, i) => `${c.slug}-0${i + 1}-${shotNames[i]}`;

// ---------- Images ----------
const srcset = (stem, fmt) => (imgs[stem]?.variants || []).filter(v => v.format === fmt).map(v => `${BASE}${v.file} ${v.width}w`).join(', ');
const dims = stem => { const o = imgs[stem]?.original; return o ? [o.width, o.height] : [1200, 800]; };
const full = stem => { const v = (imgs[stem]?.variants || []).filter(x => x.format === 'webp'); return v.length ? BASE + v.at(-1).file : ''; };
const fallback = stem => { const v = (imgs[stem]?.variants || []).filter(x => x.format === 'webp'); return v.length ? BASE + (v.find(x => x.width >= 800) || v.at(-1)).file : ''; };
function pic(stem, { alt, sizes = '100vw', eager = false, priority = false, cls = '' }) {
  const [w, h] = dims(stem);
  return `<picture${cls ? ` class="${cls}"` : ''}><source type="image/avif" srcset="${srcset(stem, 'avif')}" sizes="${sizes}"><source type="image/webp" srcset="${srcset(stem, 'webp')}" sizes="${sizes}"><img src="${fallback(stem)}" alt="${esc(alt)}" width="${w}" height="${h}" ${eager ? '' : 'loading="lazy" '}decoding="async"${priority ? ' fetchpriority="high"' : eager ? ' fetchpriority="low"' : ''}></picture>`;
}
const fig = (stem, alt, { sizes, cls = '', caption = true, eager, priority } = {}) => !has(stem) ? '' :
  `<figure class="${cls}">${pic(stem, { alt, sizes, eager, priority })}${caption ? `<figcaption class="caption">${alt}</figcaption>` : ''}</figure>`;
function heroPic(alt) {
  const [mw, mh] = dims('hero-ezeras-siaura'), [dw, dh] = dims('hero-ezeras-plati');
  return `<picture class="hero__pic">
    <source media="(min-width: 768px)" type="image/avif" srcset="${srcset('hero-ezeras-plati', 'avif')}" sizes="100vw" width="${dw}" height="${dh}">
    <source media="(min-width: 768px)" type="image/webp" srcset="${srcset('hero-ezeras-plati', 'webp')}" sizes="100vw" width="${dw}" height="${dh}">
    <source type="image/avif" srcset="${srcset('hero-ezeras-siaura', 'avif')}" sizes="100vw">
    <source type="image/webp" srcset="${srcset('hero-ezeras-siaura', 'webp')}" sizes="100vw">
    <img src="${fallback('hero-ezeras-siaura')}" alt="${esc(alt)}" width="${mw}" height="${mh}" decoding="async" fetchpriority="high"></picture>`;
}

// ---------- Site plan: architectural illustration (viewBox 400 × 560, north up) ----------
const rng = (seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let x = Math.imul(seed ^ seed >>> 15, 1 | seed); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; });
const inPoly = (x, y, p) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c; };
const segDist = (x, y, [ax, ay], [bx, by]) => { const dx = bx - ax, dy = by - ay; const k = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy))); return Math.hypot(x - ax - k * dx, y - ay - k * dy); };
const C = Object.fromEntries(cabins.map(c => [c.slug, [c.label.x * 4, c.label.y * 5.6]]));
const PATHS = [
  [[200, 512], [196, 452], [190, 400], [188, 368]],
  [[193, 430], [140, 412], [96, 346], [72, 322]],
  [[192, 410], [252, 372], [298, 304], [314, 262]],
  [[188, 372], [172, 300], [152, 226], [144, 170]],
  [[152, 226], [104, 190], [66, 162]],
  [[172, 300], [206, 236], [234, 156]],
];
const KEEP = [...Object.entries(C).map(([s, [x, y]]) => [x, y, s === 'toluma' ? 64 : s === 'liepa' ? 36 : 30]), [138, 150, 24], [236, 312, 30], [352, 270, 16], [200, 512, 30]];
const LAKE = 'M0 0H400V110C372 124 340 104 302 116C266 128 252 140 222 138C190 136 160 122 128 128C96 134 70 148 40 142C22 138 10 130 0 128Z';
const PINES = [[0, 168], [52, 168], [104, 186], [126, 234], [118, 300], [110, 360], [126, 420], [116, 482], [84, 522], [62, 560], [0, 560]];
const BIRCH = [[282, 150], [336, 140], [400, 146], [400, 440], [362, 432], [340, 396], [318, 352], [300, 300], [290, 248], [278, 196]];
const MEADOW = [[150, 262], [190, 246], [244, 256], [266, 290], [268, 352], [246, 396], [200, 418], [160, 400], [142, 350], [140, 300]];

function scatter(poly, n, rmin, rmax, seed) {
  const r = rng(seed); const out = []; let tries = 0;
  while (out.length < n && tries++ < n * 40) {
    const x = r() * 400, y = r() * 560, rad = rmin + r() * (rmax - rmin);
    if (!inPoly(x, y, poly)) continue;
    if (KEEP.some(([kx, ky, kr]) => Math.hypot(x - kx, y - ky) < kr + rad)) continue;
    if (PATHS.some(p => p.slice(1).some((b, i) => segDist(x, y, p[i], b) < rad + 3))) continue;
    if (out.some(([ox, oy, or]) => Math.hypot(x - ox, y - oy) < (or + rad) * 0.78)) continue;
    out.push([x, y, rad]);
  }
  return out;
}
const f1 = n => Math.round(n * 10) / 10;
const trees = (list, cls) => list.map(([x, y, r]) => `<circle cx="${f1(x + r * .35)}" cy="${f1(y + r * .45)}" r="${f1(r)}" class="tshadow"/>`).join('') + list.map(([x, y, r]) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" class="${cls}"/>`).join('');
const bands = (list, cls) => [200, 280, 360, 440, 600].map((lim, i, arr) => { const part = list.filter(([, y]) => y < lim && y >= (arr[i - 1] || 0)); return part.length ? `<g class="band" style="--b:${i}">${trees(part, cls)}</g>` : ''; }).join('');
const PINE_T = scatter(PINES, 150, 3.4, 6, 7), BIRCH_T = scatter(BIRCH, 70, 5, 9, 11);
const EDGE_T = scatter([[120, 440], [180, 470], [260, 450], [300, 420], [250, 410], [180, 430]], 12, 4, 7, 5)
  .concat(scatter([[200, 160], [270, 168], [282, 210], [240, 220]], 6, 4, 7, 3));
const reeds = (() => { const r = rng(21); let s = ''; for (let i = 0; i < 34; i++) { const x = 8 + r() * 112, y = 130 + r() * 20 + (x < 40 ? -4 : 0); if (Math.hypot(x - C.rukas[0], y - C.rukas[1]) < 18) continue; s += `<path d="M${f1(x)} ${f1(y)}l-2 -7M${f1(x)} ${f1(y)}l0 -8M${f1(x)} ${f1(y)}l2 -7"/>`; } return s; })();
const grass = (() => { const r = rng(4); let s = ''; for (let i = 0; i < 90; i++) { const x = 140 + r() * 130, y = 246 + r() * 172; if (!inPoly(x, y, MEADOW) || KEEP.some(([kx, ky, kr]) => Math.hypot(x - kx, y - ky) < kr)) continue; s += `M${f1(x)} ${f1(y)}l1.5 -3`; } return s; })();
const poly = p => p.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join('') + 'Z';
const line = p => p.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join('');

const M = 4.2;
const ROOF = { rukas: '#2F3639', silas: '#8A5A3C', krantas: '#9A7550', liepa: '#2E3431', toluma: '#34413A' };
const ROT = { rukas: 0, silas: -12, krantas: 0, liepa: 0, toluma: 8 };
function cabinShape(c, i = 0, sfx = '') {
  const [cx, cy] = C[c.slug]; const w = c.size[0] * M, l = c.size[1] * M;
  const ridge = (x1, y1, x2, y2) => `<line x1="${f1(x1)}" y1="${f1(y1)}" x2="${f1(x2)}" y2="${f1(y2)}" class="ridge"/>`;
  const box = (x, y, bw, bh, fill) => `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(bw)}" height="${f1(bh)}" fill="${fill}"/>`;
  let body = '', under = '', win = '', ringBox = [-w / 2, -l / 2, w, l];
  if (c.slug === 'rukas') { // long low gable, terrace along the long side (local -x = south after rotation)
    under = box(-w / 2 - 7, -l / 2 + 2, 7, l - 4, 'var(--deck)');
    body = box(-w / 2, -l / 2, w, l, ROOF.rukas) + ridge(0, -l / 2, 0, l / 2) + box(-3, l / 2 - 14, 6, 5, '#C9D3D4');
    win = `<rect class="win" x="${-w / 2 - 1.5}" y="${-l / 2 + 5}" width="3" height="${l - 10}"/>`;
  } else if (c.slug === 'silas') { // timber gable, roof continues over an open terrace (west half)
    body = box(-w / 2 - 10, -l / 2, w + 10, l, ROOF.silas) + ridge(-5, -l / 2, -5, l / 2) + box(-w / 2 - 10, -l / 2, 10, l, 'rgba(245,244,240,.18)');
    ringBox = [-w / 2 - 10, -l / 2, w + 10, l];
    win = `<rect class="win" x="${-w / 2 - 11.5}" y="${-l / 2 + 4}" width="3" height="${l - 8}"/>`;
  } else if (c.slug === 'krantas') { // timber gable, glass gable end + deck to the lake (north), outdoor bath on the shore
    under = box(-w / 2 - 4, -l / 2 - 9, w + 8, 9, 'var(--deck)') + `<ellipse cx="${w / 2 + 12}" cy="${-l / 2 - 10}" rx="6" ry="3.5" class="tub"/>`;
    body = box(-w / 2, -l / 2, w, l, ROOF.krantas) + ridge(0, -l / 2, 0, l / 2);
    win = `<rect class="win" x="${-w / 2 + 2}" y="${-l / 2 - 1.5}" width="${w - 4}" height="3"/>`;
  } else if (c.slug === 'liepa') { // small dark gable in the birches, glass doors to the south
    body = box(-w / 2, -l / 2, w, l, ROOF.liepa) + ridge(0, -l / 2, 0, l / 2);
    under = box(-w / 2 + 2, l / 2, w - 4, 5, 'var(--deck)');
    win = `<rect class="win" x="${-w / 2 + 4}" y="${l / 2 - 1.5}" width="${w - 8}" height="3"/>`;
  } else if (c.slug === 'toluma') { // long flat-roofed green cabin in the meadow, fire pit and hammock to the west
    body = box(-w / 2, -l / 2, w, l, ROOF.toluma) + box(-w / 2 + 2, -l / 2 + 2, w - 4, l - 4, 'rgba(245,244,240,.06)');
    under = `<circle cx="${-w / 2 - 22}" cy="-6" r="5" class="firepit"/><path d="M${-w / 2 - 30} ${l / 4}q8 5 16 0" class="hammock"/>`;
    win = `<rect class="win" x="${-w / 2 - 1.5}" y="${-l / 2 + 6}" width="3" height="${l - 12}"/>`;
  }
  const [rx, ry, rw, rh] = ringBox;
  return `<g class="cabin" id="plan-${c.slug}" data-cabin="${c.slug}" style="--i:${i}" transform="translate(${cx} ${cy}) rotate(${ROT[c.slug]})">
    <circle class="glow" r="${f1(Math.max(rw, rh) * .95)}" fill="url(#glow${sfx})"/>
    <g class="cabin__in"><rect class="ring" x="${f1(rx - 8)}" y="${f1(ry - 10)}" width="${f1(rw + 16)}" height="${f1(rh + 20)}" rx="3"/><rect class="bshadow" x="${f1(rx + 3)}" y="${f1(ry + 4)}" width="${f1(rw)}" height="${f1(rh)}"/>${under}${body}${win}</g></g>`;
}

function planSVG(lang, mini = null) {
  const s = t[lang].plan; const sfx = mini ? '-m' : '';
  const svg = `<svg class="plan__svg" viewBox="0 0 400 560" ${mini ? 'aria-hidden="true"' : `role="img" aria-label="${esc(s.intro)}"`} focusable="false" xmlns="http://www.w3.org/2000/svg">
  <defs><clipPath id="clip${sfx}"><rect width="400" height="560"/></clipPath><radialGradient id="glow${sfx}"><stop offset="0" stop-color="#F6D58C" stop-opacity=".95"/><stop offset=".45" stop-color="#F0C776" stop-opacity=".45"/><stop offset="1" stop-color="#F0C776" stop-opacity="0"/></radialGradient></defs>
  <g clip-path="url(#clip${sfx})">
  <rect width="400" height="560" class="land"/>
  <path d="${poly(MEADOW)}" class="meadow"/><path d="${grass}" class="grass"/>
  <g class="hill"><ellipse pathLength="1" class="d" style="--d:.75s" cx="322" cy="236" rx="58" ry="74" transform="rotate(18 322 236)"/><ellipse pathLength="1" class="d" style="--d:.9s" cx="322" cy="236" rx="76" ry="94" transform="rotate(18 322 236)"/><ellipse pathLength="1" class="d" style="--d:1.05s" cx="320" cy="238" rx="96" ry="116" transform="rotate(18 320 238)"/></g>
  <path d="M195 560L195 526M205 560L205 526" class="road-edge"/><rect x="195" y="520" width="10" height="40" class="road"/>
  <g class="parking"><rect x="172" y="498" width="56" height="28" rx="2"/><path d="M186 498v10M200 498v10M214 498v10"/></g>
  ${PATHS.map((p, i) => `<path d="${line(p)}" pathLength="1" class="path d" style="--d:${(0.55 + i * 0.09).toFixed(2)}s"/>`).join('')}
  <path d="${LAKE}" class="lake"/>
  <path d="${LAKE}" pathLength="1" class="bank d" style="--d:0s;--len:1.4s" transform="translate(0 -4)"/>
  <path d="M0 84C70 96 140 74 220 86C290 96 344 80 400 86" pathLength="1" class="depth d" style="--d:.25s"/><path d="M0 52C90 62 170 42 250 52C320 60 362 46 400 50" pathLength="1" class="depth d" style="--d:.4s"/><path d="M0 22C100 30 180 14 260 22C330 28 370 18 400 20" pathLength="1" class="depth d" style="--d:.55s"/>
  <g class="reeds">${reeds}</g>
  <g class="pines">${bands(PINE_T, 'pine')}</g>
  <g class="birches">${bands(BIRCH_T.concat(EDGE_T), 'birch')}</g>
  <g class="band" style="--b:2"><circle cx="242" cy="318" r="27" class="tshadow"/><circle cx="236" cy="312" r="26" class="linden"/><circle cx="236" cy="312" r="16" class="linden-in"/><circle cx="236" cy="312" r="7" class="linden-in"/></g>
  <g transform="translate(138 152)"><rect x="-3" y="-38" width="6" height="26" class="deck"/><rect x="-6" y="-10" width="12" height="18" rx="6" class="sauna"/><path d="M-6 -4H6M-6 2H6" class="ridge"/><circle cx="15" cy="2" r="6" class="tub"/></g>
  ${cabins.map((c, i) => cabinShape(c, i, sfx)).join('')}
  <text x="200" y="546" class="plan__txt" text-anchor="middle">${esc(s.parking)}</text>
  <text x="146" y="176" class="plan__txt" text-anchor="middle">${esc(s.shared).split(/ (?=ir |and )/).map((p, i) => `<tspan x="146" dy="${i ? 13 : 0}">${p}</tspan>`).join('')}</text>
  <g transform="translate(374 512)" class="compass"><circle r="11" class="compass__ring"/><path d="M0 -9L4 4L0 1L-4 4Z"/><text y="24" text-anchor="middle" class="plan__txt">${s.north}</text></g>
  </g></svg>`;
  return mini ? svg.replace(`id="plan-${mini}"`, `id="mini-${mini}" data-hl="1"`).replace(/id="plan-/g, 'id="mp-') : svg;
}

// ---------- Floor plan ----------
function floorSVG(c, lang) {
  const k = 22; const maxX = Math.max(...c.rooms.map(r => r[0] + r[2])), maxY = Math.max(...c.rooms.map(r => r[1] + r[3]));
  const names = t[lang].cabinPage.rooms;
  return `<svg class="floor" viewBox="-8 -8 ${maxX * k + 16} ${maxY * k + 16}" role="img" aria-label="${esc(t[lang].cabinPage.floor + ': ' + c.rooms.map(r => names[r[4]]).join(', '))}" xmlns="http://www.w3.org/2000/svg">
  ${c.rooms.map(([x, y, w, h, n]) => `<rect x="${x * k}" y="${y * k}" width="${w * k}" height="${h * k}" class="room"/><text x="${(x + w / 2) * k}" y="${(y + h / 2) * k + 3}" text-anchor="middle" class="room__txt">${esc(names[n])}</text>`).join('')}
  <rect x="0" y="0" width="${maxX * k}" height="${maxY * k}" class="walls"/></svg>`;
}

// ---------- Shared parts ----------
function clientData(lang) {
  const s = t[lang];
  return JSON.stringify({
    lang, locale: s.locale, base: BASE, pricing, availability,
    routes: { enquiry: link(lang, 'enquiry') },
    cabins: cabins.map(c => ({ slug: c.slug, name: c.name, cap: c.cap, base: c.base, pets: c.pets, ownSauna: c.ownSauna })),
    s: { search: s.search, plan: s.plan, price: s.price, card: s.card, enquiry: s.enquiry, cal: s.cal },
  }, (k, v) => typeof v === 'function' ? undefined : v).replace(/</g, '\\u003c');
}
const navItems = lang => { const n = t[lang].nav; return [[link(lang, 'cabins'), n.cabins, 'cabins'], [link(lang, 'stay'), n.stay, 'stay'], [link(lang, 'before'), n.before, 'before']]; };

function layout({ lang, title, desc, body, alt, current = '' }) {
  const s = t[lang]; const other = s.other;
  return `<!doctype html>
<html lang="${s.lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="alternate" hreflang="lt" href="${SITE}${href(alt.lt)}"><link rel="alternate" hreflang="en" href="${SITE}${href(alt.en)}"><link rel="alternate" hreflang="x-default" href="${SITE}${href(alt.lt)}">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:type" content="website">
<link rel="preload" href="${BASE}fonts/spectral-latin-ext-300-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${BASE}fonts/spectral-latin-300-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${BASE}fonts/instrument-sans-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
${current === 'home' ? `<script>try{if(matchMedia('(prefers-reduced-motion: no-preference)').matches&&!sessionStorage.getItem('atk-intro')){document.documentElement.classList.add('intro');sessionStorage.setItem('atk-intro','1')}}catch(e){}</script>
` : ''}<script>${VT_JS}</script>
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
    <a class="brand" href="${link(lang, 'home')}">Atokiai</a>
    <button class="nav-toggle" type="button" aria-expanded="false" aria-controls="site-nav" data-testid="nav-toggle"><span class="nav-toggle__bar" aria-hidden="true"></span><span class="nav-toggle__txt">${s.nav.menu}</span></button>
    <nav id="site-nav" class="site-nav" aria-label="${lang === 'lt' ? 'Pagrindinė navigacija' : 'Main navigation'}" data-testid="nav-menu">
      <ul>${navItems(lang).map(([h, l, k]) => `<li><a href="${h}" data-keep${k === current ? ' aria-current="page"' : ''}>${l}</a></li>`).join('')}
        <li><a class="lang" href="${href(alt[other])}" hreflang="${other}" lang="${other}" data-keep data-testid="lang-switch"><span aria-hidden="true">${s.otherLabel}</span><span class="sr">${s.otherName}</span></a></li>
        <li><a class="btn btn--small" href="${link(lang, 'enquiry')}" data-keep${current === 'enquiry' ? ' aria-current="page"' : ''}>${s.nav.enquiry}</a></li>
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
    <ul class="footer-nav">${navItems(lang).map(([h, l]) => `<li><a href="${h}">${l}</a></li>`).join('')}<li><a href="${link(lang, 'enquiry')}">${s.nav.enquiry}</a></li></ul>
    <p class="footer-note">${s.footer.note}</p>
  </div>
</footer>
</body>
</html>`;
}

const searchFields = (lang, { idp = 's', pet = true } = {}) => {
  const s = t[lang].search;
  return `<div class="field"><label for="${idp}-in">${s.in}</label><input id="${idp}-in" name="in" type="date" data-field="in"></div>
    <div class="field"><label for="${idp}-out">${s.out}</label><input id="${idp}-out" name="out" type="date" data-field="out"></div>
    <div class="field field--num"><label for="${idp}-ad">${s.adults}</label><select id="${idp}-ad" name="ad" data-field="ad">${[1, 2, 3, 4, 5, 6].map(n => `<option${n === 2 ? ' selected' : ''}>${n}</option>`).join('')}</select></div>
    <div class="field field--num"><label for="${idp}-ch">${s.children}</label><select id="${idp}-ch" name="ch" data-field="ch">${[0, 1, 2, 3, 4].map(n => `<option>${n}</option>`).join('')}</select></div>
    ${pet ? `<div class="field field--check"><input id="${idp}-pet" name="pet" type="checkbox" value="1" data-field="pet"><label for="${idp}-pet">${s.pet}</label></div>` : ''}
    <p class="field-error" data-testid="search-error" role="alert" hidden></p>`;
};
const facts = (c, lang) => { const s = t[lang], sp = s.specs, L = c[lang];
  return [[sp.cap, s.plan.persons(c.cap)], [sp.area, `${c.area} m²`], [sp.beds, L.beds], [sp.toWater, `${c.toWater} m`], [sp.toNeighbour, `${c.toNeighbour} m`], [sp.terrace, s.dirs[c.terrace]]]; };
const priceTable = (c, lang) => {
  const p = t[lang].price; const w = pricing.weekendSurcharge, su = pricing.summerSurcharge;
  return `<table class="ptable"><caption>${t[lang].cabinPage.prices}</caption><thead><tr><td></td><th scope="col">${p.days[0]}</th><th scope="col">${p.days[1]}</th></tr></thead>
  <tbody><tr><th scope="row">${p.table[0]}</th><td>${eur(c.base, lang)}</td><td>${eur(c.base + w, lang)}</td></tr><tr><th scope="row">${p.table[1]}</th><td>${eur(c.base + su, lang)}</td><td>${eur(c.base + w + su, lang)}</td></tr></tbody></table>`;
};
const extrasChecks = (lang, c, idp) => { const p = t[lang].price;
  return `<div class="field field--check" data-extra="sauna"${c && c.ownSauna ? ' hidden' : ''}><input id="${idp}-sauna" type="checkbox" name="sauna" value="1" data-field="sauna"><label for="${idp}-sauna">${p.sauna} <span class="muted">+${eur(pricing.extras.sauna.price, lang)}</span></label></div>
  <div class="field field--check"><input id="${idp}-tub" type="checkbox" name="tub" value="1" data-field="tub"><label for="${idp}-tub">${p.tub} <span class="muted">+${eur(pricing.extras.tub.price, lang)}</span></label></div>`; };
const knowBlock = lang => { const s = t[lang];
  return `<section class="know" aria-labelledby="know-h"><div class="wrap know__grid">
    <h2 id="know-h">${s.know.h}</h2>
    <div><h3>${s.know.common}</h3><ul class="ticks">${s.know.commonItems.map(i => `<li>${i}</li>`).join('')}</ul></div>
    <div><h3>${s.know.honest}</h3><ul class="ticks">${s.know.honestItems.map(i => `<li>${i}</li>`).join('')}</ul><p><a class="link" href="${link(lang, 'before')}#salygos">${s.know.more}</a></p></div>
  </div></section>`; };

// ---------- Home ----------
// B. Mist: fractal-noise fog pre-rendered at build time (scripts/build.mjs → assets/mist-*.webp); the browser only translates/fades it.
const mist = id => `<div class="mist__l mist__l--${id}"></div>`;
function home(lang) {
  const s = t[lang];
  const body = `
<section class="hero" aria-labelledby="hero-h">
  <div class="wrap hero__grid">
    <h1 id="hero-h">${s.hero.h1.split(' ').map((w, i) => `<span class="w" style="--w:${i}"><span>${w}</span></span>`).join(' ')}</h1>
    <div class="hero__aside">
      <p class="hero__sub">${s.hero.sub}</p>
      <a class="btn" href="#paieska" data-testid="primary-cta">${s.hero.cta}</a>
    </div>
  </div>
  <figure class="hero__fig"><div class="hero__media">${heroPic(s.hero.caption)}<div class="mist" aria-hidden="true">${mist('a')}${mist('b')}</div></div><figcaption class="wrap caption">${s.hero.caption}</figcaption></figure>
</section>

<section id="teritorija" class="plan-sec" aria-labelledby="plan-h">
  <div class="wrap plan-sec__grid">
    <div class="plan-sec__head">
      <h2 id="plan-h">${s.plan.h2}</h2>
      <p>${s.plan.intro}</p>
      <form id="paieska" class="search" data-testid="search" data-search novalidate>
        ${searchFields(lang, { idp: 'hs' })}
        <button class="btn search__submit" type="submit" data-testid="search-submit">${s.search.submit}</button>
      </form>
      <p class="plan-result" data-testid="plan-result" aria-live="polite">${s.plan.resultAll}</p>
      <p class="plan-none" data-testid="plan-none" hidden>${s.plan.noneHelp} <a href="${link(lang, 'enquiry')}" data-keep>${s.nav.enquiry}</a></p>
      <ul class="legend" aria-label="${lang === 'lt' ? 'Žymėjimas' : 'Legend'}"><li><span class="legend__sw legend__sw--free"></span>${s.plan.legendFree}</li><li><span class="legend__sw legend__sw--booked"></span>${s.plan.legendBooked}</li><li><span class="legend__sw legend__sw--unfit"></span>${s.plan.legendUnfit}</li></ul>
    </div>
    <div class="plan" data-testid="plan" data-state="all">
      ${planSVG(lang)}
      ${cabins.map(c => `<button type="button" class="pin" data-cabin="${c.slug}" data-testid="pin-${c.slug}" style="--x:${c.label.x}%;--y:${c.label.y}%;--i:${cabins.indexOf(c)}" aria-haspopup="dialog" aria-controls="cabin-card">
        <span class="pin__dot" aria-hidden="true"></span><span class="pin__name">${c.name}</span><span class="pin__meta">${s.plan.persons(c.cap)}</span><span class="pin__state" data-state-text></span></button>`).join('')}
      <p class="plan__note">${s.plan.note}</p>
    </div>
    <div id="cabin-card" class="card" role="dialog" aria-modal="false" aria-labelledby="card-name" data-testid="cabin-card" hidden>
      <button type="button" class="card__close" data-close aria-label="${s.card.close}">×</button>
      ${cabins.map(c => `<template data-card="${c.slug}">
        ${pic(shot(c, 0), { alt: c[lang].caption[0], sizes: '(min-width: 1024px) 30vw, 90vw', cls: 'card__pic' })}
        <p class="card__kicker">${c[lang].kicker}</p>
        <h3 id="card-name" class="card__name">${c.name}</h3>
        <p class="card__facts">${s.plan.persons(c.cap)}, ${c.area} m², ${s.specs.toNeighbour.toLowerCase()} ${c.toNeighbour} m</p>
        <p class="card__state" data-card-state></p>
        <div class="card__price" data-card-price><p><strong>${s.card.from(c.base)}</strong> ${s.card.perNight}</p><p class="muted small">${s.card.example(eur(exampleWeekend(c), lang))}</p></div>
        <div class="card__actions"><a class="btn" data-card-cta href="${link(lang, 'enquiry')}?cabin=${c.slug}">${s.card.cta}</a><a class="link" data-keep href="${link(lang, 'cabin', c.slug)}">${s.card.more}</a></div>
        <p class="muted small">${s.price.reassure}</p>
      </template>`).join('')}
      <div class="card__body" data-card-body></div>
      <div class="card__nav"><button type="button" class="card__arrow" data-step="-1" aria-label="${s.card.prev}">‹</button><button type="button" class="card__arrow" data-step="1" aria-label="${s.card.next}">›</button></div>
    </div>
  </div>
</section>

<section class="index" aria-labelledby="index-h">
  <div class="wrap index__grid">
    <div class="index__head"><h2 id="index-h">${s.cabinsH}</h2><p>${s.cabinsIntro}</p><p><a class="link" href="${link(lang, 'cabins')}" data-keep>${s.cabinsAll}</a></p></div>
    <ol class="index__list" data-testid="cabin-index">${cabins.map(c => `<li><a href="${link(lang, 'cabin', c.slug)}" data-keep>
      <span class="index__name" data-vt-t="${c.slug}">${c.name}</span><span class="index__kicker">${c[lang].kicker}</span><span class="index__price">${s.card.from(c.base)}</span></a></li>`).join('')}</ol>
  </div>
</section>

<section class="teaser" aria-labelledby="teaser-h">
  <div class="wrap teaser__grid">
    ${fig('bendri-kubilas', s.extras.items[1][0], { sizes: '(min-width: 900px) 40vw, 100vw', cls: 'teaser__fig', caption: false })}
    <div class="teaser__text"><h2 id="teaser-h">${s.extras.h}</h2><p>${s.stay.lead}</p>
      <ul class="teaser__list">${s.extras.items.map(([h, , p]) => `<li><span>${h}</span><span class="muted">${p}</span></li>`).join('')}</ul>
      <p><a class="link" href="${link(lang, 'stay')}" data-keep>${s.stay.more}</a></p></div>
  </div>
</section>
${knowBlock(lang)}
<div class="sticky-bar" data-testid="search-bar" hidden><p class="sticky-bar__sum" data-search-summary>${s.search.none}</p><a class="btn btn--small" href="#paieska" data-testid="search-change">${s.search.change}</a></div>`;
  return layout({ lang, title: s.meta.home[0], desc: s.meta.home[1], body, current: 'home', alt: { lt: route('lt', 'home'), en: route('en', 'home') } });
}

// ---------- Cabin catalogue: one composition per cabin ----------
function catalogue(lang) {
  const s = t[lang];
  const meta = c => `<p class="cat__meta">${s.plan.persons(c.cap)}, ${c.area} m², ${s.card.from(c.base)} ${s.card.perNight}</p>`;
  const text = (c, h = 'h2') => `<div class="cat__text"><p class="kicker">${c[lang].kicker}</p><${h} class="cat__name" data-vt-t="${c.slug}"><a href="${link(lang, 'cabin', c.slug)}" data-keep>${c.name}</a></${h}><p>${c[lang].lead}</p>${meta(c)}</div>`;
  const P = (c, i, sizes, lcp = false) => !has(shot(c, i)) ? '' : pic(shot(c, i), { alt: c[lang].caption[i], sizes, eager: lcp || i === 0, priority: lcp });
  const [r, si, k, l, to] = cabins;
  const body = `
<div class="wrap cat__head"><h1>${s.nav.cabins}</h1><p class="lead">${s.cabinsIntro}</p></div>
<article class="cat cat--rukas" data-testid="cat-rukas"><div class="wrap cat__grid">${text(r)}<div class="cat__a">${P(r, 0, '(min-width: 900px) 42vw, 100vw', true)}</div></div></article>
<article class="cat cat--silas" data-testid="cat-silas"><div class="wrap cat__grid"><div class="cat__a">${P(si, 0, '(min-width: 900px) 40vw, 100vw')}</div>${text(si)}<div class="cat__b">${P(si, 4, '(min-width: 900px) 24vw, 60vw')}</div></div></article>
<article class="cat cat--krantas" data-testid="cat-krantas"><div class="cat__a cat__a--bleed">${P(k, 0, '100vw')}</div><div class="wrap cat__grid">${text(k)}</div></article>
<article class="cat cat--liepa" data-testid="cat-liepa"><div class="wrap cat__grid"><div class="cat__a">${P(l, 0, '(min-width: 900px) 50vw, 100vw')}</div><div class="cat__b">${P(l, 1, '(min-width: 900px) 30vw, 70vw')}</div>${text(l)}</div></article>
<article class="cat cat--toluma" data-testid="cat-toluma"><div class="wrap cat__grid">${text(to)}<div class="cat__a">${P(to, 0, '(min-width: 900px) 75vw, 100vw')}</div></div></article>
<div class="wrap cat__foot"><a class="btn btn--ghost" href="${link(lang, 'home')}#teritorija" data-keep>${s.nav.plan}</a></div>`;
  const shared = cabins.reduce((h, c) => h.replace(new RegExp(`(data-testid="cat-${c.slug}"[\\s\\S]*?<div class="cat__a[^"]*")`), `$1 data-vt-ph="${c.slug}"`), body);
  return layout({ lang, title: s.cabinsMeta[0], desc: s.cabinsMeta[1], body: shared, current: 'cabins', alt: { lt: route('lt', 'cabins'), en: route('en', 'cabins') } });
}

// ---------- Stay ----------
function stayPage(lang) {
  const s = t[lang]; const st = s.stay; const [sa, tu, bo] = s.extras.items;
  const item = ([h, d, p]) => `<h2>${h}</h2><p>${d}</p><p class="stay__price">${p}</p>`;
  const body = `
<div class="wrap stay__head"><h1>${st.h1}</h1><p class="lead">${st.lead}</p></div>
<section class="stay stay--sauna" aria-labelledby="st-sauna"><div class="wrap stay__grid">${fig('bendri-pirtis', s.place.caption, { sizes: '(min-width: 900px) 58vw, 100vw', cls: 'stay__fig', eager: true, priority: true })}<div class="stay__text"><h2 id="st-sauna">${st.saunaTubH}</h2>${[sa, tu].map(([h, d, p]) => `<h3>${h}</h3><p>${d}</p><p class="stay__price">${p}</p>`).join('')}</div></div></section>
<section class="stay stay--boat" aria-label="${bo[0]}"><div class="wrap stay__grid">${fig('bendri-valtis', st.boatCap, { sizes: '(min-width: 900px) 66vw, 100vw', cls: 'stay__fig' })}<div class="stay__text">${item(bo)}</div></div></section>
<section class="seasons" aria-labelledby="seasons-h"><div class="wrap"><h2 id="seasons-h">${st.seasonsH}</h2>
  <dl class="seasons__list">${st.seasons.map(([h, d]) => `<div><dt>${h}</dt><dd>${d}</dd></div>`).join('')}</dl>
  <div class="place">${fig('bendri-saulelydis', st.sunsetCap, { sizes: '(min-width: 900px) 58vw, 100vw', cls: 'place__fig' })}<div class="place-text">${s.place.p.map(p => `<p>${p}</p>`).join('')}</div>${fig('bendri-takas', st.pathCap, { sizes: '(min-width: 900px) 28vw, 70vw', cls: 'place__path' })}</div></div></section>
${knowBlock(lang)}`;
  return layout({ lang, title: st.meta[0], desc: st.meta[1], body, current: 'stay', alt: { lt: route('lt', 'stay'), en: route('en', 'stay') } });
}

// ---------- Cabin article ----------
function cabinPage(lang, c) {
  const s = t[lang]; const L = c[lang]; const cp = s.cabinPage;
  const zoom = i => { const st = shot(c, i); const [w, h] = dims(st); return `<button type="button" class="zoom" data-zoom="${i}" data-full="${full(st)}" data-w="${w}" data-h="${h}" data-caption="${esc(L.caption[i])}" aria-label="${cp.zoom}: ${esc(L.caption[i])}"><span aria-hidden="true">+</span></button>`; };
  const F = (i, cls, sizes) => !has(shot(c, i)) ? '' : `<figure class="art__fig ${cls} gal">${pic(shot(c, i), { alt: L.caption[i], sizes })}${zoom(i)}<figcaption class="caption">${L.caption[i]}</figcaption></figure>`;
  const body = `
<article class="cabin" data-cabin-page="${c.slug}">
  <header class="wrap cabin__head">
    <p class="cabin__back"><a class="link link--back" href="${link(lang, 'cabins')}" data-keep>${s.cabinsAll}</a></p>
    <p class="kicker">${L.kicker}</p>
    <h1 class="cabin__name" style="view-transition-name:t-${c.slug};view-transition-class:tt">${c.name}</h1>
    <p class="cabin__lead">${L.lead}</p>
  </header>
  <figure class="cabin__cover gal">${pic(shot(c, 0), { alt: L.caption[0], eager: true, priority: true }).replace('<picture', `<picture style="view-transition-name:ph-${c.slug};view-transition-class:ph"`)}${zoom(0)}<figcaption class="caption">${L.caption[0]}</figcaption></figure>
  <div class="wrap cabin__grid">
    <div class="cabin__main">
      <p class="cabin__story">${L.story}</p>
      <dl class="facts" data-testid="specs" aria-label="${s.facts}">${facts(c, lang).map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
      <div class="art art--pair">${F(1, 'art__fig--wide', '(min-width: 1024px) 38vw, 100vw')}${F(5, 'art__fig--tall', '(min-width: 1024px) 22vw, 60vw')}</div>
      <h2>${cp.unique}</h2>
      <ul class="ticks">${L.unique.map(u => `<li>${u}</li>`).join('')}</ul>
      ${F(2, 'art__fig--full', '(min-width: 1024px) 60vw, 100vw')}
      <div class="drawings">
        <figure class="drawing"><figcaption><h2>${cp.floor}</h2><p class="muted small">${cp.floorNote}</p></figcaption>${floorSVG(c, lang)}</figure>
        <figure class="drawing"><figcaption><h2>${cp.onPlan}</h2><p class="muted small">${s.plan.note}</p></figcaption><div class="mini-plan">${planSVG(lang, c.slug)}</div></figure>
      </div>
      <div class="art art--offset">${F(3, '', '(min-width: 1024px) 28vw, 70vw')}${F(4, '', '(min-width: 1024px) 24vw, 60vw')}</div>
      <h2>${cp.know}</h2>
      <ul class="ticks">${L.know.map(u => `<li>${u}</li>`).join('')}</ul>
      <p class="muted">${s.price.included}</p>
    </div>
    <aside class="pricebox" aria-labelledby="price-h" data-testid="pricebox" data-cabin="${c.slug}">
      <h2 id="price-h">${s.price.h}</h2>
      ${priceTable(c, lang)}
      <div class="cal" data-cal data-testid="calendar"><p class="cal__h">${s.cal.h}</p></div>
      <form class="pricebox__form" data-price-form novalidate>
        ${searchFields(lang, { idp: 'pb', pet: c.pets })}
        ${extrasChecks(lang, c, 'pb')}
        ${c.ownSauna ? `<p class="muted small">${s.price.ownSauna}</p>` : ''}
      </form>
      <div class="breakdown" data-testid="breakdown" aria-live="polite"><p class="muted">${s.price.pick}</p></div>
      <a class="btn btn--block" data-testid="cabin-cta" data-enquiry-link href="${link(lang, 'enquiry')}?cabin=${c.slug}">${s.card.cta}</a>
      <p class="muted small">${s.price.reassure}</p>
    </aside>
  </div>
  <nav class="wrap others" aria-labelledby="others-h"><h2 id="others-h">${cp.otherH}</h2><ul>${cabins.filter(o => o !== c).map(o => `<li><a href="${link(lang, 'cabin', o.slug)}" data-keep><span class="others__name">${o.name}</span><span class="muted">${o[lang].kicker}</span></a></li>`).join('')}</ul></nav>
</article>
<dialog class="lb" data-testid="lightbox" aria-label="${cp.lbLabel}"><figure class="lb__fig"><img class="lb__img" alt="" width="1600" height="1067"><figcaption class="lb__cap"></figcaption></figure><p class="lb__count" aria-live="polite"></p>
  <button type="button" class="lb__btn lb__close" data-lb="close" aria-label="${cp.lbClose}">×</button><button type="button" class="lb__btn lb__prev" data-lb="-1" aria-label="${cp.lbPrev}">‹</button><button type="button" class="lb__btn lb__next" data-lb="1" aria-label="${cp.lbNext}">›</button></dialog>
<div class="sticky-bar sticky-bar--cabin" data-testid="cabin-bar"><p class="sticky-bar__sum" data-bar-total>${s.card.from(c.base)} ${s.card.perNight}</p><a class="btn btn--small" data-enquiry-link href="${link(lang, 'enquiry')}?cabin=${c.slug}">${s.card.cta}</a></div>`;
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
  <div class="enq__success" data-testid="form-success" tabindex="-1" hidden><p>${e.success}</p><p><a class="btn btn--ghost" href="${link(lang, 'enquiry')}">${e.again}</a></p></div>
</div>`;
  return layout({ lang, title: s.meta.enquiry[0], desc: s.meta.enquiry[1], body, current: 'enquiry', alt: { lt: route('lt', 'enquiry'), en: route('en', 'enquiry') } });
}

function notFound() {
  const s = t.lt;
  return layout({ lang: 'lt', title: `${s.notFound[0]} – ATOKIAI`, desc: s.notFound[0], current: '404', alt: { lt: '', en: 'en/' },
    body: `<div class="wrap doc"><h1>${s.notFound[0]}</h1><p><a class="btn" href="${href('')}">${s.notFound[1]}</a></p></div>` });
}

// ---------- Write ----------
const write = (p, html) => { const f = join(OUT, p === '' || p.endsWith('/') ? `${p}index.html` : `${p}.html`); mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, html); };
rmSync(OUT, { recursive: true, force: true });
for (const lang of ['lt', 'en']) {
  write(route(lang, 'home'), home(lang));
  write(route(lang, 'cabins'), catalogue(lang));
  write(route(lang, 'stay'), stayPage(lang));
  cabins.forEach(c => write(route(lang, 'cabin', c.slug), cabinPage(lang, c)));
  write(route(lang, 'before'), beforePage(lang));
  write(route(lang, 'enquiry'), enquiryPage(lang));
}
writeFileSync(join(OUT, '404.html'), notFound());
cpSync('src/assets', join(OUT, 'assets'), { recursive: true });
const fog = (fx, fy, seed) => `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="240"><filter id="f" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency="${fx} ${fy}" numOctaves="4" seed="${seed}"/><feColorMatrix values="0 0 0 0 0.96  0 0 0 0 0.955  0 0 0 0 0.945  0 0 0 2.4 -0.95"/><feGaussianBlur stdDeviation="3.5"/></filter><linearGradient id="h"><stop offset="0" stop-color="#000"/><stop offset=".12" stop-color="#fff"/><stop offset=".88" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient><linearGradient id="v" x2="0" y2="1"><stop offset=".05" stop-color="#000"/><stop offset=".4" stop-color="#fff"/><stop offset=".8" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient><mask id="mh"><rect width="640" height="240" fill="url(#h)"/></mask><mask id="mv"><rect width="640" height="240" fill="url(#v)"/></mask><g mask="url(#mv)"><g mask="url(#mh)"><rect width="640" height="240" filter="url(#f)"/></g></g></svg>`; // edge fades baked in: no CSS mask-image at runtime
for (const [n, fx, fy, seed] of [['a', 0.0056, 0.02, 3], ['b', 0.0085, 0.032, 11]])
  await sharp(Buffer.from(fog(fx, fy, seed))).resize(480, 180).webp({ quality: 82, alphaQuality: 90 }).toFile(join(OUT, 'assets', `mist-${n}.webp`));
mkdirSync(join(OUT, 'fonts'), { recursive: true });
for (const [pkg, ws] of [['spectral', ['300', '400']], ['instrument-sans', ['400', '500', '600']]])
  for (const w of ws) for (const sub of ['latin', 'latin-ext'])
    cpSync(`node_modules/@fontsource/${pkg}/files/${pkg}-${sub}-${w}-normal.woff2`, join(OUT, 'fonts', `${pkg}-${sub}-${w}-normal.woff2`));
mkdirSync(join(OUT, 'img'), { recursive: true });
for (const f of readdirSync('img')) if (/\.(avif|webp)$/.test(f)) cpSync(join('img', f), join(OUT, 'img', f));
console.log(`Built ${readdirSync(OUT, { recursive: true }).filter(f => String(f).endsWith('.html')).length} pages → ${OUT}/`);
