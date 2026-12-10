import React from 'react';
import { spring } from 'remotion';
import { C, type Ev } from '../config.ts';
import { FONT } from '../font.ts';
import { FPS, clamp, graphemes, prog } from '../engine/math.ts';

// spring (পপ-ইন, কার্ড, টেক্সট) — t সেকেন্ডে
export const sp = (t: number, t0: number, damping = 14, stiffness = 120) =>
  t < t0 ? 0 : spring({ frame: (t - t0) * FPS, fps: FPS, config: { damping, stiffness } });
// ঢোকা ও বের হওয়ার সাধারণ জীবনচক্র (ঢোকা ০.৩৫s spring, বের হওয়া ০.২৫s)
export const life = (e: Ev, t: number, outD = 0.25) => {
  const inP = sp(t, e.t0), out = prog(t, e.t0 + e.d, outD);
  return { inP, out, alpha: clamp(inP * 1.4) * (1 - out) };
};

export const keyText = (s: string, base = C.text) =>
  s.split(/([০-৯][০-৯,–.%]*)/).map((p, i) => (/^[০-৯]/.test(p) ? <span key={i} style={{ color: C.num }}>{p}</span> : <span key={i} style={{ color: base }}>{p}</span>));

export const textBorder = (px: number): React.CSSProperties => ({
  fontFamily: FONT, fontWeight: 700, paintOrder: 'stroke fill', WebkitTextStroke: `${px}px ${C.bg}`,
  textShadow: '0 6px 18px rgba(0,0,0,.55)',
});

// অক্ষর (grapheme) বা শব্দ ধরে অ্যানিমেটেড বড় টেক্সট। হঠাৎ উদয় নয়, হঠাৎ উধাও নয়।
const DIRS: [number, number, number][] = [[0, -70, -6], [0, 70, 6], [-70, 0, -4], [70, 0, 4], [-40, -50, 8], [40, 50, -8]];
export const BigText: React.FC<{ text: string; mode: 'char' | 'word'; t: number; t0: number; d: number; size: number; color: string; stroke?: number }> = ({ text, mode, t, t0, d, size, color, stroke = 8 }) => {
  const units = mode === 'char' ? graphemes(text) : text.split(' ');
  const stg = mode === 'char' ? 0.045 : 0.1;
  const out = prog(t, t0 + d - 0.28, 0.28);
  return (
    <div style={{ display: 'flex', justifyContent: 'center', flexWrap: 'wrap', whiteSpace: 'pre', fontSize: size, lineHeight: 1.15, ...textBorder(stroke), color, opacity: 1 - out, transform: `translateY(${out * 24}px)`, filter: `drop-shadow(0 0 ${size * 0.12}px ${color}66)` }}>
      {units.map((u, i) => {
        const p = sp(t, t0 + i * stg, 14, 120);
        const [dx, dy, rot] = DIRS[i % DIRS.length];
        const content = mode === 'char' ? u : u + (i < units.length - 1 ? ' ' : '');
        if (mode === 'word') {
          return (
            <span key={i} style={{ display: 'inline-block', overflow: 'hidden', padding: '0 0.04em' }}>
              <span style={{ display: 'inline-block', transform: `translateY(${(1 - p) * 110}%)`, opacity: clamp(p * 2) }}>{content}</span>
            </span>
          );
        }
        return (
          <span key={i} style={{ display: 'inline-block', transform: `translate(${(1 - p) * dx}px, ${(1 - p) * dy}px) rotate(${(1 - p) * rot}deg) scale(${0.6 + 0.4 * p})`, opacity: clamp(p * 1.6), filter: `blur(${(1 - clamp(p)) * 8}px)` }}>{content}</span>
        );
      })}
    </div>
  );
};

// ---- নিজে আঁকা সরল আইকন (ফ্ল্যাট, পুরু আউটলাইন, ২–৩ রং) ----
export const Icon: React.FC<{ name: string; t: number }> = ({ name, t }) => {
  const bob = Math.sin(t * 6) * 2.5;
  const o = { stroke: C.bg, strokeWidth: 3, strokeLinejoin: 'round' as const };
  const inner = (() => {
    switch (name) {
      case 'train': return <g><rect x={-26} y={-16} width={52} height={28} rx={7} fill={C.text} {...o} /><rect x={-18} y={-10} width={14} height={11} fill={C.river} /><rect x={4} y={-10} width={14} height={11} fill={C.river} /><circle cx={-14} cy={15} r={5} fill={C.num} {...o} /><circle cx={14} cy={15} r={5} fill={C.num} {...o} /></g>;
      case 'truck': return <g><rect x={-28} y={-16} width={34} height={26} rx={4} fill={C.num} {...o} /><path d="M6 -8h14l8 10v8H6z" fill={C.text} {...o} /><circle cx={-16} cy={13} r={6} fill={C.bg} stroke={C.text} strokeWidth={3} /><circle cx={16} cy={13} r={6} fill={C.bg} stroke={C.text} strokeWidth={3} /></g>;
      case 'car': return <g><path d="M-28 6v-10l10-12h28l10 12v10z" fill={C.text} {...o} /><circle cx={-14} cy={8} r={6} fill={C.bg} stroke={C.text} strokeWidth={3} /><circle cx={14} cy={8} r={6} fill={C.bg} stroke={C.text} strokeWidth={3} /></g>;
      case 'coin': return <g><circle r={20} fill={C.num} {...o} /><circle r={12} fill="none" stroke={C.bg} strokeWidth={3} /><path d="M-4 -6h8M-4 6h8M0 -8v16" stroke={C.bg} strokeWidth={2.5} /></g>;
      case 'ship': return <g><path d="M-30 4h60l-10 16h-40z" fill={C.text} {...o} /><rect x={-12} y={-12} width={24} height={16} fill={C.num} {...o} /><rect x={-4} y={-24} width={8} height={12} fill={C.corridor} {...o} /></g>;
      case 'troops': return <g>{[-24, 0, 24].map((x) => <g key={x}><circle cx={x} cy={-10} r={8} fill={C.text} {...o} /><path d={`M${x - 10} 16 q10 -22 20 0z`} fill={C.text} {...o} /></g>)}</g>;
      default: return null;
    }
  })();
  return <g transform={`translate(0 ${bob}) scale(1.25)`}>{inner}</g>;
};
