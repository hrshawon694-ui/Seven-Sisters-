// সব সময়, ক্যামেরা কীফ্রেম, টেক্সট ও রং এখানে। কম্পোনেন্টে কোনো সংখ্যা হার্ডকোড নেই।
// সময়সূচি SRT (cues.ts) থেকে: w(কিউ নম্বর, কিউয়ের ভেতরে অংশ 0..1) = শব্দ বলার সময় (সেকেন্ড)
import { CUES, AUDIO_SECONDS } from './cues.ts';
import { LEAD, type Key } from './engine/math.ts';

export const DURATION_FRAMES = Math.ceil(AUDIO_SECONDS * 30);
export const C = {
  bg: '#0B1B2B', land: '#1F3A4D', landLine: '#2D5068', states: '#F2A93B', corridor: '#FF5A3C', bd: '#2E9E6B',
  river: '#3FA7E1', text: '#FFFFFF', num: '#FFD166', card: '#0B1B2B', neutral: '#9FB3C4',
  teal: '#19E3B1', blue: '#2F6BFF', violet: '#9B6BFF', pink: '#FF5DA2', sky: '#33C4FF', lime: '#A6E22E',
};
// প্রতিটি রাজ্য আলাদা রং (L2), পরে "সাতটি রাজ্য" বলার সময় একই জোটের রঙে (L3)
export const STATE_COLOR: Record<string, string> = {
  assam: C.teal, meghalaya: C.violet, tripura: C.states, mizoram: C.blue, manipur: C.pink, nagaland: C.lime, arunachal: C.sky,
};
export const STATE_NAME: Record<string, string> = {
  assam: 'আসাম', meghalaya: 'মেঘালয়', tripura: 'ত্রিপুরা', mizoram: 'মিজোরাম', manipur: 'মণিপুর', nagaland: 'নাগাল্যান্ড', arunachal: 'অরুণাচল প্রদেশ',
};
export const STATE_LABEL_POS: Record<string, [number, number]> = {
  assam: [92.7, 26.5], meghalaya: [91.3, 25.65], tripura: [91.75, 23.7], mizoram: [92.9, 23.2], manipur: [93.95, 24.75], nagaland: [94.45, 26.0], arunachal: [94.1, 28.05],
};
export const STATES7 = Object.keys(STATE_COLOR);

export const w = (n: number, f = 0) => CUES[n - 1][0] + f * (CUES[n - 1][1] - CUES[n - 1][0]);

export type Ev = { type: string; t0: number; d: number; [k: string]: any };
const E = (type: string, at: number, d: number, p: Record<string, any> = {}): Ev => ({ type, t0: at - LEAD, d, ...p });
const ev: Ev[] = [];
const add = (...e: Ev[]) => ev.push(...e);

// ---------- ক্যামেরা: [সময়, lng, lat, zoom, bearing, pitch] ----------
const K = (t: number, lng: number, lat: number, zoom: number, bearing = 0, pitch = 12): Key => ({ t, lng, lat, zoom, bearing, pitch });
export const CAMERA: Key[] = [
  K(0, 89.0, 22.6, 5.0, 0, 8), K(4.5, 90.6, 24.3, 5.7, -4, 10), K(8.8, 92.4, 25.4, 6.25, 0, 12),
  K(12.6, 92.8, 25.4, 6.45, 4, 12), K(20, 93.2, 25.6, 6.6, 6, 15), K(26, 92.4, 25.4, 6.3, 0, 12),
  K(28, 92.2, 25.5, 6.5, 0, 14), K(33.5, 92.2, 24.7, 6.7, -3, 15), K(38, 91.5, 26.4, 6.2, 0, 12), K(43.8, 90.5, 26.0, 6.5, 0, 12),
  K(46.4, 88.9, 26.5, 8.0, 8, 20), K(52, 88.8, 26.5, 8.5, 8, 22), K(54.4, 88.65, 26.6, 8.9, 6, 22), K(56.6, 88.5, 26.68, 9.4, 0, 25),
  K(59.4, 88.55, 26.62, 9.9, 0, 25), K(71.0, 88.6, 26.6, 10.2, 0, 25), K(74.3, 89.9, 26.4, 8.2, 0, 20), K(84.0, 90.0, 26.3, 7.9, 0, 20),
  K(86.4, 89.8, 26.3, 7.7, 0, 20), K(89.0, 91.6, 24.9, 7.3, 0, 22), K(100.0, 91.6, 24.9, 7.4, 0, 22), K(102.1, 90.4, 24.5, 6.9, 0, 18),
  K(106.4, 90.2, 24.8, 6.95, 0, 18), K(108.4, 89.0, 26.3, 8.4, 0, 22), K(110.4, 89.2, 26.3, 8.5, 0, 22),
  K(112.3, 91.75, 23.7, 8.3, 0, 25), K(114.5, 91.75, 23.75, 8.5, 0, 25), K(116.2, 91.28, 23.83, 12.0, 0, 30), K(117.7, 91.28, 23.83, 12.15, 0, 30),
  K(119.5, 91.7, 23.7, 8.0, 0, 20), K(121.8, 91.7, 23.7, 8.1, 0, 20), K(123.6, 90.0, 24.2, 6.7, 0, 15), K(131.6, 90.1, 24.3, 6.95, 0, 15),
  K(133.6, 91.24, 23.855, 11.2, 0, 28), K(141.4, 91.24, 23.855, 11.45, 0, 28), K(143.5, 92.6, 25.4, 6.4, 0, 12), K(145.0, 92.6, 25.4, 6.5, 0, 12),
  K(146.9, 91.3, 25.5, 8.8, 0, 25), K(148.0, 91.6, 25.38, 9.3, 0, 25), K(168.0, 91.68, 25.32, 9.7, 0, 25),
  K(168.9, 93.2, 26.9, 6.9, 0, 20), K(170.6, 94.25, 26.95, 9.0, 0, 22), K(177.4, 94.25, 26.95, 9.5, 0, 22),
  K(179.4, 94.3, 27.7, 7.6, 6, 28), K(188.0, 94.4, 28.0, 7.7, 10, 30), K(199.5, 94.4, 28.2, 7.9, 10, 32), K(201.2, 94.4, 28.2, 8.0, 10, 32),
  K(203.4, 90.4, 23.7, 6.9, 0, 15), K(214.4, 90.4, 23.9, 7.1, 0, 15), K(216.2, 90.7, 25.0, 6.6, 0, 15), K(227.8, 90.9, 25.2, 6.8, 0, 15),
  K(231.4, 92.3, 24.2, 6.9, 4, 18), K(250.0, 91.4, 23.6, 6.95, 0, 18), K(254.4, 88.8, 26.4, 7.3, 0, 20), K(258.0, 88.9, 26.4, 7.5, 0, 20),
  K(262.5, 91.0, 24.5, 5.7, 0, 10), K(AUDIO_SECONDS, 89.0, 22.8, 5.15, 0, 8),
];
// "সব রঙ ম্লান, শুধু করিডর উজ্জ্বল" (শেষ দৃশ্য)
export const DIM: [number, number][] = [[0, 0], [253.9, 0], [255.0, 0.7], [262.4, 0.7], [263.6, 0.1], [AUDIO_SECONDS, 0.1]];

// ---------- ১. হুক (০–৯) ----------
add(
  E('big', w(1, 0.55), 3.0, { lines: [{ t: 'প্রায় ৯৮% সীমান্ত', c: C.text }, { t: 'বিদেশের সঙ্গে', c: C.num }], mode: 'word', y: 330, size: 104 }),
  E('ring', w(2, 0), 6.6, { a: 98, b: 2, bAt: w(4, 0.55), aColor: C.text, bColor: C.corridor, center: '৯৮%', legend: [['বিদেশের সঙ্গে', C.text], ['মূল ভারতের সঙ্গে', C.corridor]], y: 760 }),
  E('pop', w(3, 0.7), 3.0, { text: 'মূল ভারতের সঙ্গে মাত্র ২%' }),
  E('q', w(5, 0.55), 1.9),
  E('pulse', w(6, 0), 2.6, { lng: 93.3, lat: 25.6, color: C.states }),
  E('pop', w(6, 0), 3.0, { text: 'সেভেন সিস্টার্স' }),
);

// ---------- ২. সাতটি রাজ্য ও প্রতিবেশী (৯–২৬.৭) ----------
const stateTimes: [string, number][] = [['assam', w(10, 0)], ['meghalaya', w(10, 0.35)], ['tripura', w(10, 0.72)], ['mizoram', w(11, 0)], ['manipur', w(11, 0.5)], ['nagaland', w(12, 0)], ['arunachal', w(12, 0.4)]];
add(E('lbl', w(8, 0.6), 2.2, { lng: 90.1, lat: 23.9, text: 'বাংলাদেশ', size: 64, color: C.text, ref: 6.45, anim: 'word' }));
stateTimes.forEach(([id, at]) => {
  add(E('hl', at, 26.5 - at, { id, color: STATE_COLOR[id], mode: 'L2', fill: 0.5 }));
  add(E('lbl', at + 0.1, 41.2 - at, { lng: STATE_LABEL_POS[id][0], lat: STATE_LABEL_POS[id][1], text: STATE_NAME[id], size: id === 'nagaland' || id === 'mizoram' ? 32 : 40, color: C.text, ref: 6.5, anim: 'fade' }));
});
// L3: জোটের একই রং (ব্যবহারকারীর নির্দেশ: সাত রাজ্য = অ্যাম্বার)
['manipur', 'nagaland', 'mizoram', 'tripura', 'meghalaya', 'assam', 'arunachal'].forEach((id, i) =>
  add(E('hl', w(13, 0.05) + i * 0.05, 41.2 - w(13, 0.05), { id, color: C.states, mode: 'L3', fill: 0.5 })));
add(E('pop', w(13, 0), 2.6, { text: '৭টি রাজ্য' }));
const nb: [string, string, number, string, number, number, number][] = [
  ['china', 'চীন', w(14, 0), C.blue, 93.2, 30.1, 64], ['bhutan', 'ভুটান', w(14, 0.45), C.violet, 90.4, 27.6, 40],
  ['myanmar', 'মিয়ানমার', w(15, 0), C.sky, 96.6, 23.6, 56], ['bangladesh', 'বাংলাদেশ', w(16, 0), C.bd, 90.1, 23.9, 56]];
nb.forEach(([id, name, at, col, lng, lat, sz]) => {
  add(E('hl', at, 26.6 - at, { id, color: col, mode: 'L2', fill: 0.32 }));
  add(E('lbl', at + 0.1, 26.6 - at, { lng, lat, text: name, size: sz, color: C.text, ref: 6.5, anim: 'fade' }));
});

// ---------- ৩. নামের ইতিহাস (২৬.৭–৪১) ----------
add(
  E('datetag', w(18, 0.35), 3.0, { text: 'জানুয়ারি ১৯৭২' }),
  E('card', w(20, 0.3), 3.0, { anchor: 'tr', lines: ['জ্যোতিপ্রসাদ শইকিয়া', 'সাংবাদিক'] , accent: C.num }),
  E('pop', w(22, 0.45), 2.8, { text: '৩টি নতুন রাজ্য' }),
  E('hl', w(22, 0.45), 3.0, { id: 'meghalaya', color: C.teal, mode: 'L3', fill: 0.6 }),
  E('hl', w(22, 0.45) + 0.05, 3.0 - 0.05, { id: 'tripura', color: C.teal, mode: 'L3', fill: 0.6 }),
  E('hl', w(22, 0.45) + 0.1, 3.0 - 0.1, { id: 'manipur', color: C.teal, mode: 'L3', fill: 0.6 }),
  E('hl', w(24, 0.5), 41.4 - w(24, 0.5), { id: 'sikkim', color: '#6F8FA8', mode: 'L2', fill: 0.5 }),
  E('lbl', w(24, 0.55), 3.0, { lng: 88.5, lat: 27.6, text: 'সিকিম', size: 34, color: C.text, ref: 6.2, anim: 'fade' }),
  E('pop', w(25, 0), 2.5, { text: 'সিকিম: ভাই' }),
);

// ---------- ৪. শিলিগুড়ি করিডর (৪১–৫৭.৫) ----------
add(
  E('q', w(28, 0.05), 1.9),
  E('pinch', w(30, 0.1), 3.4, { y: 26.52 }),
  E('hl', w(30, 0.55), 85.5 - w(30, 0.55), { id: 'corridor', color: C.corridor, mode: 'L1', fill: 0.55 }),
  E('crack', w(32, 0.5), 2.2, { y: 26.52 }),
  E('pop', w(33, 0.1), 3.0, { text: 'শিলিগুড়ি করিডর' }),
  E('lbl', w(34, 0.2), 2.8, { lng: 88.85, lat: 26.55, text: 'পশ্চিমবঙ্গ', size: 34, color: C.text, ref: 9.4, anim: 'fade' }),
  E('pin', w(35, 0), 71 - w(35, 0), { place: 'siliguri', label: 'শিলিগুড়ি', color: C.corridor, side: 'l' }),
);

// ---------- ৫. করিডরের মাপ (৫৭.৫–৮৫) ----------
add(
  E('hl', w(36, 0.1), 71 - w(36, 0.1), { id: 'nepal', color: C.sky, mode: 'L2', fill: 0.3 }),
  E('lbl', w(36, 0.15), 71 - w(36, 0.15), { lng: 87.9, lat: 26.62, text: 'নেপাল', size: 40, color: C.text, ref: 9.9, anim: 'fade' }),
  E('hl', w(36, 0.6), 71 - w(36, 0.6), { id: 'bhutan', color: C.violet, mode: 'L2', fill: 0.3 }),
  E('lbl', w(36, 0.65), 71 - w(36, 0.65), { lng: 88.95, lat: 26.99, text: 'ভুটান', size: 40, color: C.text, ref: 9.9, anim: 'fade' }),
  E('hl', w(37, 0), 71 - w(37, 0), { id: 'bangladesh', color: C.bd, mode: 'L2', fill: 0.3 }),
  E('lbl', w(37, 0.05), 71 - w(37, 0), { lng: 88.88, lat: 26.2, text: 'বাংলাদেশ', size: 40, color: C.text, ref: 9.9, anim: 'fade' }),
  E('scale', w(39, 0), 8.0, { line: 'neck' }),
  E('pop', w(39, 0.3), 3.0, { text: '২০–২২ কিমি' }),
  E('pop', w(40, 0.55), 3.0, { text: '= হাফ ম্যারাথন' }),
  E('pop', w(43, 0), 3.0, { text: 'চিকেনস নেক' }), // ভয়েসে "চিকেন স্নেক" শোনা যাচ্ছে; প্রচলিত নাম Chicken's Neck
  E('pop', w(44, 0), 3.0, { text: 'ভারতের ভেতর দিয়ে একমাত্র স্থলপথ' }),
);
const off = (pts: [number, number][], dy: number) => pts.map(([x, y]) => [x, y + dy] as [number, number]);
add(
  E('line', w(47, 0), 9.0, { pts: 'corridorRoad', dy: 0.05, style: 'rail', color: C.text, width: 6, draw: 2.4, icon: 'train' }),
  E('line', w(47, 0.45), 8.5, { pts: 'corridorRoad', dy: 0, style: 'solid', color: C.num, width: 6, draw: 2.4, icon: 'truck' }),
  E('line', w(47, 0.9), 8.0, { pts: 'corridorRoad', dy: -0.05, style: 'solid', color: C.river, width: 6, draw: 2.4, icon: 'coin' }),
  E('line', w(48, 0), 7.1, { pts: 'corridorRoad', rev: true, dy: 0.13, style: 'arrow', color: C.text, width: 12, draw: 1.6, icon: 'troops' }),
  E('datetag', w(49, 0), 2.5, { text: '২০২৬' }),
  E('card', w(50, 0), 3.0, { anchor: 'tr', lines: ['অমিত শাহ', 'স্বরাষ্ট্রমন্ত্রী'], accent: C.num }),
  E('pop', w(51, 0), 3.0, { text: 'আলাদা নিরাপত্তা বলয়' }),
  E('hl', w(51, 0), 3.6, { id: 'corridor', color: C.text, mode: 'belt', fill: 0 }),
);

// ---------- ৬. ১৯৪৭ (৮৫.৬–১১০) ----------
add(
  E('hl', w(55, 0.55), 98.6 - w(55, 0.55), { id: 'sylhet', color: C.teal, mode: 'L1', fill: 0.5 }),
  E('lbl', w(55, 0.6), 98.6 - w(55, 0.6), { lng: 91.65, lat: 24.7, text: 'সিলেট', size: 44, color: C.text, ref: 7.3, anim: 'fade' }),
  E('datetag', w(56, 0.55), 2.8, { text: 'জুলাই ১৯৪৭' }),
  E('pop', w(57, 0), 3.0, { text: 'সিলেট গণভোট' }),
  E('hl', w(59, 0.5), 4.2, { id: 'karimganj', color: C.states, mode: 'L2', fill: 0.7 }),
  E('pin', w(59, 0.5), 4.2, { place: 'karimganj', label: 'করিমগঞ্জ', color: C.states, side: 'r' }),
  E('pop', w(59, 0.55), 2.5, { text: 'করিমগঞ্জ: ভারতে' }),
  E('cal', w(60, 0.55), 3.2, { day: '১৭', month: 'আগস্ট', year: '১৯৪৭', prevMonth: 'জুলাই', prevDay: '৩১' }),
  E('card', w(61, 0), 3.0, { anchor: 'tr', lines: ['সিরিল র‍্যাডক্লিফ', 'ব্রিটিশ আইনজীবী'], accent: C.num }),
  E('line', w(62, 0.5), 108.5 - w(62, 0.5), { pts: 'radcliffe', style: 'solid', color: C.text, width: 5, draw: 2.6 }),
  E('hl', w(64, 0), 110.5 - w(64, 0), { id: 'bangladesh', color: C.bd, mode: 'L3', fill: 0.45 }),
  E('pop', w(64, 0), 3.0, { text: 'পূর্ব বাংলা' }),
  E('lbl', w(64, 0.7), 4.2, { lng: 91.0, lat: 26.5, text: 'আসাম', size: 44, color: C.text, ref: 6.9, anim: 'fade' }),
  E('lbl', w(65, 0), 4.2, { lng: 87.4, lat: 24.4, text: 'পশ্চিমবঙ্গ', size: 40, color: C.text, ref: 6.9, anim: 'fade' }),
  E('hl', w(66, 0.3), 3.8, { id: 'corridor', color: C.corridor, mode: 'L1', fill: 0.55 }),
);

// ---------- ৭. ত্রিপুরা (১১০.৫–১২২) ----------
add(
  E('hl', w(69, 0), 121.8 - w(69, 0), { id: 'tripura', color: C.teal, mode: 'L1', fill: 0.5 }),
  E('lbl', w(69, 0.05), 2.3, { lng: 91.75, lat: 23.7, text: 'ত্রিপুরা', size: 120, color: C.text, ref: 8.3, anim: 'char' }),
  E('pop', w(69, 0.45), 3.0, { text: 'তিন দিকে বাংলাদেশ' }),
  E('arrow', w(69, 0.5), 3.0, { from: [90.75, 23.75], to: [91.2, 23.75], color: C.bd }),
  E('arrow', w(69, 0.8), 2.7, { from: [91.7, 24.95], to: [91.7, 24.35], color: C.bd }),
  E('arrow', w(70, 0.0), 2.4, { from: [91.7, 22.25], to: [91.7, 22.9], color: C.bd }),
  E('pin', w(70, 0.7), 119 - w(70, 0.7), { place: 'agartala', label: 'আগরতলা', color: C.teal, side: 'r' }),
  E('inset', w(70, 0.9), 3.2, { place: 'agartala' }),
  E('line', w(71, 0), 3.3, { pts: 'agartalaBorder', style: 'solid', color: C.num, width: 6, draw: 1.4 }),
  E('pop', w(71, 0), 3.2, { text: 'আগরতলা থেকে সীমান্ত ২ কিমি' }),
  E('ring', w(73, 0.3), 3.2, { a: 84, b: 16, bAt: w(73, 0.3), aColor: C.bd, bColor: C.states, center: '৮৪%', legend: [['সীমান্ত বাংলাদেশের সঙ্গে', C.bd]], y: 560 }),
  E('q', w(75, 0), 1.9),
);

// ---------- ৮. ধাঁধা: আগরতলা থেকে কলকাতা (১২২–১৩২) ----------
add(
  E('pin', w(75, 0.35), 132.2 - w(75, 0.35), { place: 'agartala', label: 'আগরতলা', color: C.teal, side: 'r' }),
  E('pin', w(75, 0.75), 132.2 - w(75, 0.75), { place: 'kolkata', label: 'কলকাতা', color: C.teal, side: 'l' }),
  E('line', w(76, 0), 132.2 - w(76, 0), { pts: 'routeLong', style: 'solid', color: C.states, width: 8, draw: 3.4, icon: 'car' }),
  E('line', w(78, 0.45), 132.2 - w(78, 0.45), { pts: 'routeShort', style: 'solid', color: C.bd, width: 8, draw: 1.5, icon: 'car' }),
  E('compare', w(77, 0), 132.1 - w(77, 0), { rows: [{ at: w(77, 0), pre: 'প্রায়', to: 1600, suf: 'কিমি', color: C.states }, { at: w(79, 0), pre: 'প্রায়', to: 550, suf: 'কিমি', color: C.bd }], max: 1600 }),
  E('pop', w(80, 0.1), 3.0, { text: 'প্রায় তিন ভাগের এক ভাগ' }),
);

// ---------- ৯. আখাউড়া রেললাইন (১৩২–১৪২) ----------
add(
  E('pin', w(81, 0.7), 141 - w(81, 0.7), { place: 'agartala', label: 'আগরতলা', color: C.teal, side: 'r' }),
  E('pin', w(82, 0), 141 - w(82, 0), { place: 'akhaura', label: 'আখাউড়া', color: C.teal, side: 'l' }),
  E('line', w(83, 0), 141 - w(83, 0), { pts: 'agartalaAkhaura', style: 'rail', color: C.text, width: 8, draw: 1.6, icon: 'train' }),
  E('pop', w(83, 0.5), 2.6, { text: 'রেললাইন উদ্বোধন' }),
  E('cal', w(84, 0.55), 3.2, { day: '১', month: 'নভেম্বর', year: '২০২৩', prevMonth: 'অক্টোবর', prevDay: '৩১' }),
  E('pop', w(85, 0.3), 3.0, { text: 'সীমান্ত: বাধাও, সেতুও' }),
  E('barrier', w(86, 0), 2.8, { bridgeAt: w(86, 0.55) }),
);

// ---------- ১০. মেঘালয় ও মাওসিনরাম (১৪২.৭–১৬৮) ----------
add(
  E('q', w(88, 0.2), 1.9),
  E('hl', w(89, 0), 168 - w(89, 0), { id: 'meghalaya', color: C.teal, mode: 'L1', fill: 0.4 }),
  E('lbl', w(89, 0.05), 2.4, { lng: 91.3, lat: 25.75, text: 'মেঘালয়', size: 110, color: C.text, ref: 8.8, anim: 'char' }),
  E('pop', w(89, 0.55), 2.8, { text: 'মেঘের আলয়' }),
  E('pin', w(90, 0.2), 168 - w(90, 0.2), { place: 'mawsynram', label: 'মাওসিনরাম', color: C.river, side: 'l' }),
  E('pop', w(90, 0.7), 2.8, { text: 'গিনেস রেকর্ডসের হিসাবে' }),
  E('pop', w(92, 0), 2.8, { text: 'সবচেয়ে বৃষ্টি ভেজা জায়গা' }),
  E('counter', w(93, 0.5), 5.6, { pre: 'প্রায়', to: 11870, suf: 'মিমি প্রতি বছর', color: C.num, y: 520, count: 2.4 }),
  E('rain', w(96, 0), 4.2, { level: 11870, floors: 4 }),
  E('pop', w(96, 0.05), 3.0, { text: 'চারতলা বাড়ির সমান' }),
  E('pin', w(97, 0.55), 168 - w(97, 0.55), { place: 'cherrapunji', label: 'চেরাপুঞ্জি', color: C.river, side: 'r' }),
  E('pop', w(98, 0.2), 3.0, { text: 'চেরাপুঞ্জি: এখন দুই নম্বরে' }),
  E('badge', w(98, 0.5), 5.0, { place: 'cherrapunji', text: '২' }),
);

// ---------- ১১. মাজুলি (১৬৮–১৭৮) ----------
add(
  E('line', w(102, 0), 178.4 - w(102, 0), { pts: 'brahmaputra', style: 'solid', color: C.river, width: 8, draw: 3.0 }),
  E('lbl', w(102, 0.2), 9.5, { lng: 92.2, lat: 26.5, text: 'ব্রহ্মপুত্র', size: 38, color: C.river, ref: 6.9, anim: 'fade' }),
  E('majuli', w(103, 0.45), 178.4 - w(103, 0.45), { shrinkAt: w(106, 0), shrinkFor: 2.7 }),
  E('pin', w(103, 0.45), 178.4 - w(103, 0.45), { place: 'majuli', label: 'মাজুলি', color: C.teal, side: 'r' }),
  E('pop', w(104, 0.2), 3.0, { text: 'বৃহত্তম নদীদ্বীপ (গিনেস)' }),
  E('pop', w(106, 0), 3.0, { text: 'ভাঙনে ছোট হচ্ছে' }),
);

// ---------- ১২. অরুণাচল (১৭৮.৪–২০১) ----------
add(
  E('hl', w(109, 0.4), 201 - w(109, 0.4), { id: 'arunachal', color: C.states, mode: 'L1', fill: 0.4 }),
  E('lbl', w(109, 0.45), 2.6, { lng: 94.1, lat: 28.0, text: 'অরুণাচল প্রদেশ', size: 92, color: C.text, ref: 7.6, anim: 'word' }),
  E('datetag', w(111, 0.9), 3.0, { text: '১৯১৪' }),
  E('pop', w(114, 0), 3.0, { text: 'ম্যাকমোহন রেখা: ১৯১৪' }),
  E('line', w(114, 0), 201 - w(114, 0), { pts: 'mcmahon', style: 'dotted', color: C.text, width: 7, draw: 2.2 }),
  E('pop', w(115, 0), 3.0, { text: 'চীন ওই চুক্তিতে সই করেনি' }),
  E('card', w(116, 0.55), 3.4, { anchor: 'tl', lines: ['ভারত', 'অবিচ্ছেদ্য অংশ'], accent: C.neutral, minH: 150 }),
  E('card', w(118, 0.6), 3.4, { anchor: 'tr', lines: ['চীন', 'জাংনান (দক্ষিণ তিব্বত)'], accent: C.neutral, minH: 150 }),
  E('pop', w(121, 0.1), 2.6, { text: 'বিরোধ এখনও চলছে' }),
);

// ---------- ১৩. বাংলাদেশে ফেরা, মার্চ ২০২৫ (২০২.৫–২২৮) ----------
add(
  E('hl', w(123, 0.45), 214.5 - w(123, 0.45), { id: 'bangladesh', color: C.bd, mode: 'L1', fill: 0.4 }),
  E('lbl', w(123, 0.5), 2.5, { lng: 90.1, lat: 23.9, text: 'বাংলাদেশ', size: 110, color: C.text, ref: 6.9, anim: 'word' }),
  E('datetag', w(124, 0.4), 3.0, { text: 'মার্চ ২০২৫' }),
  E('card', w(126, 0.8), 3.2, { anchor: 'tr', lines: ['মোহাম্মদ ইউনুস', 'তখনকার প্রধান উপদেষ্টা'], accent: C.num }),
  E('card', w(128, 0.1), 3.0, { anchor: 'tl', lines: ['বক্তব্য', 'সেভেন সিস্টার্স: স্থলবেষ্টিত'], accent: C.bd }),
  E('card', w(130, 0.3), 3.2, { anchor: 'tr', lines: ['বক্তব্য', 'বাংলাদেশ: সাগরের একমাত্র অভিভাবক'], accent: C.bd }),
  E('card', w(132, 0), 6.9, { anchor: 'tl', lines: ['ভারতে কড়া প্রতিক্রিয়া', 'আসামের মুখ্যমন্ত্রী: আপত্তিকর', 'বিকল্প পথের দাবি'], reveal: [w(132, 0), w(133, 0.3), w(136, 0)], accent: C.neutral, minH: 200 }),
  E('card', w(137, 0), 5.0, { anchor: 'tr', lines: ['বাংলাদেশের একটি সংবাদমাধ্যম', 'ভূগোলের স্বীকৃত বাস্তবতা'], reveal: [w(137, 0), w(138, 0.5)], accent: C.neutral, minH: 200 }),
  E('hl', w(133, 0.3), 3.0, { id: 'assam', color: C.states, mode: 'L2', fill: 0.4 }),
  E('hl', w(135, 0.4), 3.2, { id: 'corridor', color: C.corridor, mode: 'L1', fill: 0.55 }),
);

// ---------- ১৪. কালাদান (২২৮.৫–২৫১) ----------
add(
  E('hl', w(142, 0), 236 - w(142, 0), { id: 'myanmar', color: C.sky, mode: 'L2', fill: 0.28 }),
  E('lbl', w(142, 0.05), 236 - w(142, 0), { lng: 95.9, lat: 23.6, text: 'মিয়ানমার', size: 56, color: C.text, ref: 6.9, anim: 'fade' }),
  E('line', w(143, 0.2), 238 - w(143, 0.2), { pts: 'indiaMyanmar', style: 'dash', color: C.text, width: 6, draw: 2.4 }),
  E('counter', w(143, 0.6), 4.6, { to: 1640, suf: 'কিমি', sub: 'মিয়ানমার সীমান্ত', color: C.num, y: 520, count: 2.0 }),
  E('pin', w(145, 0.5), 250 - w(145, 0.5), { place: 'aizawl', label: 'মিজোরাম', color: C.teal, side: 'l' }),
  E('line', w(145, 0.55), 250 - w(145, 0.55), { pts: 'kaladanLand', style: 'solid', color: C.teal, width: 8, draw: 1.7 }),
  E('pin', w(146, 0.3), 250 - w(146, 0.3), { place: 'sittwe', label: 'সিত্তে', color: C.teal, side: 'r' }),
  E('line', w(146, 0.5), 250 - w(146, 0.5), { pts: 'kaladanSea', style: 'dotted', color: C.teal, width: 8, draw: 2.4, icon: 'ship' }),
  E('pin', w(147, 0.6), 250 - w(147, 0.6), { place: 'kolkata', label: 'কলকাতা', color: C.teal, side: 'l' }),
  E('pop', w(148, 0.35), 3.0, { text: 'কালাদান প্রকল্প' }),
  E('datetag', w(149, 0.2), 3.0, { text: 'চুক্তি: ২০০৮' }),
  E('pop', w(151, 0), 3.0, { text: 'সংঘাতে কাজ পিছিয়েছে' }),
  E('datetag', w(152, 0.55), 3.0, { text: 'লক্ষ্য: ২০২৭' }),
);

// ---------- ১৫. সমাপ্তি (২৫১.৫–২৬৬) ----------
const endLbl: [string, number, number, number, number][] = [['চীন', w(159, 0.1), 93.0, 29.6, 64], ['নেপাল', w(159, 0.25), 85.0, 28.0, 52], ['ভুটান', w(159, 0.4), 90.3, 27.9, 44], ['মিয়ানমার', w(159, 0.55), 96.5, 24.0, 56], ['বাংলাদেশ', w(159, 0.7), 90.2, 23.7, 52]];
add(
  E('q', w(155, 0.5), 2.0),
  E('hl', w(157, 0), 263.4 - w(157, 0), { id: 'corridor', color: C.corridor, mode: 'L1', fill: 0.7 }),
  E('pop', w(157, 0.5), 3.0, { text: '২০–২২ কিমি' }),
  ...endLbl.map(([t, at, lng, lat, sz]) => E('lbl', at, 266 - at, { lng, lat, text: t, size: sz, color: C.text, ref: 5.7, anim: 'fade' })),
  E('ring', w(160, 0.1), 3.9, { a: 98, b: 2, bAt: w(161, 0.5), aColor: C.text, bColor: C.corridor, center: '৯৮%', legend: [['প্রতিবেশীর সঙ্গে', C.text]], y: 760 }),
  E('pop', w(160, 0.1), 3.0, { text: 'প্রায় ৯৮% সীমান্ত প্রতিবেশীর সঙ্গে' }),
  E('big', 263.6, AUDIO_SECONDS - 0.35 - 263.6, { lines: [{ t: 'সেভেন', c: C.num }, { t: 'সিস্টার্স', c: C.num }], mode: 'char', y: 560, size: 150, exact: true }),
  E('credit', 262.6, AUDIO_SECONDS - 262.6, {}),
);

// পপআপ-জাতীয় উপাদানের স্লট (একই সময়ে সর্বোচ্চ ২)
const slotsY = [1440, 1300];
const pops = ev.filter((e) => e.type === 'pop').sort((a, b) => a.t0 - b.t0);
pops.forEach((e) => {
  const busy = pops.filter((o) => o !== e && o.slot !== undefined && o.t0 < e.t0 + e.d && e.t0 < o.t0 + o.d).map((o) => o.slot);
  e.slot = busy.includes(0) ? 1 : 0;
  e.y = slotsY[e.slot];
});
export const EVENTS = ev;
export const POP_TYPES = ['pop', 'datetag', 'card', 'cal', 'big'];
export const HAS_GENERATED = false; // fetch-geo.mjs চালালে true হিসেবে লেখা হয় (credit লাইনের জন্য)
