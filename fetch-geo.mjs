// ঐচ্ছিক: Natural Earth (পাবলিক ডোমেইন) থেকে নিখুঁত দেশ/রাজ্যের সীমানা নামায়।  চালানো: npm run data
// নোট: কাস্টম এলাকা (corridor, sylhet, karimganj, majuli) ও লাইন (mcmahon, radcliffe...) src/geo/fallback.ts থেকেই থাকে।
import fs from 'node:fs';
const BASE = 'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/';
const get = async (f) => (await fetch(BASE + f)).json();
const dp = (pts, eps) => { // Douglas–Peucker
  if (pts.length < 3) return pts;
  const [a, b] = [pts[0], pts[pts.length - 1]]; let m = 0, k = 0;
  for (let i = 1; i < pts.length - 1; i++) { const d = Math.abs((b[0] - a[0]) * (a[1] - pts[i][1]) - (a[0] - pts[i][0]) * (b[1] - a[1])) / (Math.hypot(b[0] - a[0], b[1] - a[1]) || 1); if (d > m) { m = d; k = i; } }
  return m > eps ? [...dp(pts.slice(0, k + 1), eps).slice(0, -1), ...dp(pts.slice(k), eps)] : [a, b];
};
const rings = (g) => (g.type === 'Polygon' ? [g.coordinates[0]] : g.coordinates.map((p) => p[0])).map((r) => dp(r.map(([x, y]) => [+x.toFixed(3), +y.toFixed(3)]), 0.004)).filter((r) => r.length > 3);
const countries = { china: 'China', nepal: 'Nepal', bhutan: 'Bhutan', bangladesh: 'Bangladesh', myanmar: 'Myanmar' };
const states = { assam: 'Assam', meghalaya: 'Meghalaya', tripura: 'Tripura', mizoram: 'Mizoram', manipur: 'Manipur', nagaland: 'Nagaland', arunachal: 'Arunachal Pradesh', sikkim: 'Sikkim', westbengal: 'West Bengal' };
const out = { areas: {} };
const c = await get('ne_10m_admin_0_countries.geojson');
for (const [id, name] of Object.entries(countries)) { const f = c.features.find((x) => x.properties.NAME === name || x.properties.ADMIN === name); if (f) out.areas[id] = rings(f.geometry); else console.warn('পাওয়া যায়নি:', name); }
const s = await get('ne_10m_admin_1_states_provinces.geojson');
for (const [id, name] of Object.entries(states)) { const f = s.features.find((x) => x.properties.admin === 'India' && x.properties.name === name); if (f) out.areas[id] = rings(f.geometry); else console.warn('পাওয়া যায়নি:', name); }
fs.writeFileSync('src/geo/generated.json', JSON.stringify(out));
let cfg = fs.readFileSync('src/config.ts', 'utf8').replace('HAS_GENERATED = false', 'HAS_GENERATED = true');
fs.writeFileSync('src/config.ts', cfg);
console.log('সম্পন্ন:', Object.keys(out.areas).join(', '), '— এখন Studio-তে ৪৪–১১২ সেকেন্ড (করিডর, সিলেট) ও ১৮০–২০১ সেকেন্ড (অরুণাচল) দেখে নিন।');
