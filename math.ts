export const W = 1080;
export const H = 1920;
export const FPS = 30;
export const OX = 540; // মানচিত্রের কেন্দ্র (স্ক্রিনে)
export const OY = 880;
export const LEAD = 0.2; // শব্দের ০.২ সেকেন্ড আগে

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const prog = (t: number, s: number, d: number) => clamp((t - s) / d);
export const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
export const easeInCubic = (t: number) => t * t * t;
export const easeOutBack = (t: number) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
export const easeOutExpo = (t: number) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));

export type Pt = [number, number];
export type Cam = { lng: number; lat: number; zoom: number; bearing: number; pitch: number };

const mercX = (lng: number) => (lng + 180) / 360;
const mercY = (lat: number) => { const s = Math.sin((lat * Math.PI) / 180); return 0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI); };

export type Projector = {
  flat: (lng: number, lat: number) => Pt; // টিল্টের আগের স্থানাঙ্ক (SVG স্তরের ভেতরে)
  screen: (lng: number, lat: number) => Pt; // টিল্টসহ আসল স্ক্রিন-পিক্সেল (HTML ওভারলের জন্য)
  pxPerDeg: number;
  cam: Cam;
  D: number;
};

// প্রতি ফ্রেমে lat/lng → পিক্সেল। সব ওভারলে এটিই ব্যবহার করে, তাই ম্যাপ নড়লে সব সঙ্গে সরে।
export function makeProjector(cam: Cam): Projector {
  const S = 256 * Math.pow(2, cam.zoom);
  const cx = mercX(cam.lng) * S, cy = mercY(cam.lat) * S;
  const b = (cam.bearing * Math.PI) / 180, cb = Math.cos(b), sb = Math.sin(b);
  const th = (cam.pitch * Math.PI) / 180, ct = Math.cos(th), st = Math.sin(th);
  const D = 1700;
  const flat = (lng: number, lat: number): Pt => {
    const dx = mercX(lng) * S - cx, dy = mercY(lat) * S - cy;
    return [OX + dx * cb + dy * sb, OY - dx * sb + dy * cb];
  };
  const screen = (lng: number, lat: number): Pt => {
    const [x, y] = flat(lng, lat);
    const dx = x - OX, dy = y - OY;
    const z = dy * st, s = D / (D - z);
    return [OX + dx * s, OY + dy * ct * s];
  };
  return { flat, screen, pxPerDeg: S / 360, cam, D };
}

export type Key = { t: number; lng: number; lat: number; zoom: number; bearing?: number; pitch?: number };

// কীফ্রেমের মাঝে easeInOutCubic; দূরের উড়ালে আগে জুম-আউট, পরে জুম-ইন (dip)
export function camAt(keys: Key[], t: number): Cam {
  let i = 0;
  while (i < keys.length - 2 && t > keys[i + 1].t) i++;
  const a = keys[i], b = keys[Math.min(i + 1, keys.length - 1)];
  const p = a === b ? 1 : prog(t, a.t, b.t - a.t);
  const e = easeInOutCubic(p);
  const dist = Math.hypot(b.lng - a.lng, b.lat - a.lat);
  const dip = b.t - a.t >= 1.2 && dist > 2 ? Math.min(0.9, dist * 0.12) : 0;
  const ab = a.bearing ?? 0, bb = b.bearing ?? 0, ap = a.pitch ?? 10, bp = b.pitch ?? 10;
  return {
    lng: lerp(a.lng, b.lng, e),
    lat: lerp(a.lat, b.lat, e),
    zoom: lerp(a.zoom, b.zoom, e) - dip * Math.sin(Math.PI * e) + 0.03 * Math.sin(t * 0.55), // কখনও স্থির নয়
    bearing: lerp(ab, bb, e),
    pitch: lerp(ap, bp, e),
  };
}

export const ringPath = (P: Projector, ring: Pt[], close = true) =>
  ring.map((p, i) => { const [x, y] = P.flat(p[0], p[1]); return `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`; }).join('') + (close ? 'Z' : '');

export const centroid = (ring: Pt[]): Pt => {
  let a = 0, cx = 0, cy = 0;
  for (let i = 0; i < ring.length; i++) {
    const [x0, y0] = ring[i], [x1, y1] = ring[(i + 1) % ring.length];
    const f = x0 * y1 - x1 * y0; a += f; cx += (x0 + x1) * f; cy += (y0 + y1) * f;
  }
  a *= 0.5;
  return Math.abs(a) < 1e-9 ? ring[0] : [cx / (6 * a), cy / (6 * a)];
};

// পলিলাইনের শুরু থেকে f অংশ পর্যন্ত বিন্দু + মাথার অবস্থান ও দিক
export function sliceLine(pts: Pt[], f: number) {
  const L: number[] = [0];
  for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const total = L[L.length - 1] || 1, target = clamp(f) * total;
  const out: Pt[] = [pts[0]];
  let head: Pt = pts[0], ang = 0;
  for (let i = 1; i < pts.length; i++) {
    const seg = L[i] - L[i - 1] || 1;
    ang = Math.atan2(pts[i][1] - pts[i - 1][1], pts[i][0] - pts[i - 1][0]);
    if (target >= L[i]) { out.push(pts[i]); head = pts[i]; }
    else { const k = (target - L[i - 1]) / seg; head = [lerp(pts[i - 1][0], pts[i][0], k), lerp(pts[i - 1][1], pts[i][1], k)]; out.push(head); break; }
  }
  return { pts: out, head, ang, total };
}

const BN = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
export const toBn = (s: string | number) => String(s).replace(/[0-9]/g, (d) => BN[+d]);
export const fmtBn = (n: number) => toBn(Math.round(n).toLocaleString('en-US'));

export const graphemes = (s: string): string[] => {
  const Seg = (Intl as any).Segmenter;
  return Seg ? Array.from(new Seg('bn', { granularity: 'grapheme' }).segment(s), (x: any) => x.segment) : Array.from(s);
};
