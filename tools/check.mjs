// Checks products.js for the mistakes that are easy to make by hand. Run: node tools/check.mjs
import { existsSync, readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const root = new URL('../', import.meta.url);
const read = file => readFileSync(new URL(file, root), 'utf8');
const { PRODUCTS, SHELVES, FITS, CARE, SHOP } = runInNewContext(
  `${read('settings.js')}\n${read('products.js')}\n;({ PRODUCTS, SHELVES, FITS, CARE, SHOP })`
);

const problems = [];
const wrong = (p, what) => problems.push(`${p.id}: ${what}`);
const seen = new Set();
const shelves = new Set(SHELVES.map(s => s.id));

for (const p of PRODUCTS) {
  if (seen.has(p.id)) wrong(p, 'this id is used twice');
  seen.add(p.id);

  const prices = p.kinds ? p.kinds.of.map(k => k[1]) : [p.mrp];
  if (!prices.every(n => Number.isInteger(n) && n > 0)) wrong(p, 'a price is missing or is not a whole number');
  if (!p.name || !p.about || !p.code) wrong(p, 'needs a name, a code and a line about it');
  if (!existsSync(new URL(`img/${p.photo || p.id}.webp`, root))) wrong(p, `no photo at img/${p.photo || p.id}.webp`);
  if (p.care && !CARE[p.care]) wrong(p, `no note called "${p.care}" in CARE`);
  if (p.fit && !FITS[p.fit]) wrong(p, `no row called "${p.fit}" in FITS`);
  for (const size of p.sizes || []) if (FITS[p.fit] && !FITS[p.fit][size]) wrong(p, `size ${size} is missing from FITS.${p.fit}`);
  for (const shelf of p.in.split(' ')) if (!shelves.has(shelf)) wrong(p, `no shelf called "${shelf}"`);
}
for (const s of SHELVES) if (!existsSync(new URL(`img/t-${s.id}.webp`, root))) problems.push(`shelf ${s.id}: no picture at img/t-${s.id}.webp`);
for (const key of ['phone', 'whatsapp']) if (SHOP[key] && !/^[6-9]\d{9}$/.test(SHOP[key])) problems.push(`settings.js: ${key} should be 10 digits`);

if (problems.length) {
  console.error(problems.join('\n'));
  process.exit(1);
}
console.log(`${PRODUCTS.length} products on ${SHELVES.length} shelves. No problems found.`);
