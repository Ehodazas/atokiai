// Laikini neutralūs placeholderiai su FOTO-UZDUOTIS.md pavadinimais ir proporcijomis.
// Niekada neperrašo esamų failų: tikros nuotraukos img/src/ lieka nepaliestos.
import sharp from 'sharp';
import { existsSync, mkdirSync } from 'node:fs';
import { cabins, shotNames, shotRatios } from '../src/data.mjs';

const dir = 'img/src';
mkdirSync(dir, { recursive: true });
const size = { '3:2': [1800, 1200], '4:5': [1200, 1500], '21:9': [2520, 1080] };
const tones = ['#DCE1DE', '#D3D9D4', '#C9D1CC', '#E1E3DD', '#CED6D3'];

const jobs = [
  ['hero-ezeras-plati', '21:9', '#D8DEDC'], ['hero-ezeras-siaura', '4:5', '#D8DEDC'],
  ['bendri-pirtis', '3:2', '#D6DBD7'], ['bendri-kubilas', '4:5', '#D6DBD7'], ['bendri-valtis', '3:2', '#D6DBD7'], ['bendri-takas', '4:5', '#D6DBD7'], ['bendri-saulelydis', '3:2', '#D6DBD7'],
];
cabins.forEach((c, ci) => shotNames.forEach((s, i) => jobs.push([`${c.slug}-0${i + 1}-${s}`, shotRatios[i], tones[ci]])));

let made = 0;
for (const [name, ratio, tone] of jobs) {
  const file = `${dir}/${name}.jpg`;
  if (existsSync(file)) continue;
  const [w, h] = size[ratio];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">
    <rect width="100%" height="100%" fill="${tone}"/>
    <line x1="0" y1="${h * 0.62}" x2="${w}" y2="${h * 0.62}" stroke="#9BAA9F" stroke-width="3"/>
    <text x="50%" y="50%" text-anchor="middle" font-family="Arial" font-size="${Math.round(w / 34)}" fill="#5E6B63">${name}.jpg · ${ratio}</text>
  </svg>`;
  await sharp(Buffer.from(svg)).jpeg({ quality: 70 }).toFile(file);
  made++;
}
console.log(`${made} placeholders created, ${jobs.length - made} existing kept`);
