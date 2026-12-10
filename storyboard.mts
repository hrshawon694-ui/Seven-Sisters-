import fs from 'node:fs';
import { EVENTS } from '../src/config.ts';
const sfx: Record<string, string> = { pop: 'নরম পপ', datetag: 'টাইপ-প্রিন্ট', card: 'স্লাইড/হুশ', cal: 'পাতা উল্টানো', counter: 'টিক-টিক', ring: 'টিক-টিক', hl: 'ছোট ক্লিক/ডিং', line: 'সোয়াইপ', pin: 'পিন-ডিং', pinch: 'টেনশন রাইজার', crack: 'ক্র্যাক/স্ট্রেচ', q: 'নরম ডিং', big: 'হিট/স্টিং', arrow: 'হুশ', barrier: 'ডিং', rain: 'হালকা বৃষ্টি (অডিও)' };
const rows = EVENTS.filter((e) => sfx[e.type]).sort((a, b) => a.t0 - b.t0).map((e) => {
  const what = e.text ?? e.id ?? e.lines?.map((l: any) => l.t ?? l).join(' / ') ?? e.place ?? e.pts ?? (e.type === 'cal' ? `${e.day} ${e.month} ${e.year}` : '') ?? '';
  const f = Math.round(e.t0 * 30);
  return `| ${e.t0.toFixed(2)}s | ${f} | ${e.type}${e.mode ? ' ' + e.mode : ''} | ${typeof what === 'string' ? what : ''} | ${sfx[e.type]} |`;
});
fs.writeFileSync('STORYBOARD.md', '# স্টোরিবোর্ড (SRT-সিঙ্ক, শব্দের ০.২s আগে) ও সাউন্ড-ইফেক্ট বসানোর জায়গা\n\n| সময় | ফ্রেম | উপাদান | বিষয় | সাউন্ড |\n|---|---|---|---|---|\n' + rows.join('\n') + '\n');
console.log(rows.length, 'সারি');
