// Sudeda ChatGPT nuotraukas į img/src/ svetainės pavadinimais pagal src/data.mjs photoMap.
// Usage: node scripts/photos.mjs <aplankas su 01_rukas_01.jpg … 07_bendros_05.jpg>
// Per mažas (<1400 px) praleidžia; trūkstami kadrai svetainėje nerodomi. Po to: npm run img -- --force && npm run build
import sharp from 'sharp';
import { existsSync, readdirSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, parse } from 'node:path';
import { photoMap, shotNames } from '../src/data.mjs';

const MIN_WIDTH = 1400;
const dir = process.argv[2];
if (!dir || !existsSync(dir)) { console.error('Nurodykite aplanką su nuotraukomis.'); process.exit(1); }
const norm = n => n.toLowerCase().replace(/^\d+_/, ''); // 07_bendros_01 ir 06_bendros_01 – tas pats
const files = Object.fromEntries(readdirSync(dir).filter(f => /\.(jpe?g|png|webp)$/i.test(f)).map(f => [norm(parse(f).name), join(dir, f)]));

const jobs = [];
for (const [slug, list] of Object.entries(photoMap)) {
  if (slug === 'common') Object.entries(list).forEach(([to, from]) => jobs.push([from, to]));
  else list.forEach((from, i) => from && jobs.push([from, `${slug}-0${i + 1}-${shotNames[i]}`]));
}

const missing = [], small = [];
for (const [from] of jobs) {
  const src = files[norm(from)];
  if (!src) { missing.push(from); continue; }
  const { width } = await sharp(src).metadata();
  if (width < MIN_WIDTH) { small.push(`${from} (${width}px)`); delete files[norm(from)]; }
}
if (missing.length) console.error(`Trūksta: ${[...new Set(missing)].join(', ')}`);
if (small.length) { console.error(`Per mažos svetainei (reikia ≥${MIN_WIDTH} px pločio): ${[...new Set(small)].join(', ')}\nNiekas neperrašyta.`); process.exit(1); }

// Frames always shown in one fixed crop: store them in that ratio so phones don't download hidden pixels.
const CROP = { 'bendri-pirtis': 3 / 2 };
mkdirSync('img/src', { recursive: true });
let done = 0; const real = [];
for (const [from, to] of jobs) {
  const src = files[norm(from)]; if (!src) continue; real.push(to);
  await sharp(src).rotate().resize(CROP[to] ? { width: 2400, height: Math.round(2400 / CROP[to]), fit: 'cover', withoutEnlargement: true } : { width: 2400, withoutEnlargement: true }).jpeg({ quality: 88, mozjpeg: true }).toFile(`img/src/${to}.jpg`);
  done++;
}
writeFileSync('img/real.json', JSON.stringify(real, null, 1));
console.log(`${done}/${jobs.length} nuotraukų sudėta į img/src/ (trūkstami kadrai svetainėje nerodomi)`);
