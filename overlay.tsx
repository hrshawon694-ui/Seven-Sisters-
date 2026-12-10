import React from 'react';
import { C, type Ev, HAS_GENERATED } from '../config.ts';
import { AREAS, PLACES } from '../engine/geo.ts';
import { H, W, type Projector, clamp, easeOutCubic, easeOutExpo, fmtBn, graphemes, makeProjector, prog, ringPath, toBn } from '../engine/math.ts';
import { FONT } from '../font.ts';
import { BigText, keyText, life, sp, textBorder } from './ui.tsx';

const base: React.CSSProperties = { position: 'absolute', fontFamily: FONT, fontWeight: 700 };
const panel: React.CSSProperties = { background: 'rgba(11,27,43,0.9)', border: '3px solid rgba(255,255,255,0.16)', boxShadow: '0 10px 30px rgba(0,0,0,.45)' };

const Pop: React.FC<{ e: Ev; t: number }> = ({ e, t }) => {
  const { inP, alpha } = life(e, t);
  return (
    <div style={{ ...base, left: 0, width: W, top: e.y - 50, display: 'flex', justifyContent: 'center', opacity: alpha, transform: `scale(${0.8 + 0.2 * inP})` }}>
      <div style={{ ...panel, borderRadius: 44, padding: '14px 38px', fontSize: 52, maxWidth: 960, textAlign: 'center', lineHeight: 1.25 }}>{keyText(e.text)}</div>
    </div>
  );
};

const DateTag: React.FC<{ e: Ev; t: number }> = ({ e, t }) => {
  const { alpha } = life(e, t);
  const g = graphemes(e.text), n = Math.min(g.length, Math.floor(Math.max(0, t - e.t0) / 0.05));
  return <div style={{ ...base, left: 60, top: 250, ...panel, borderLeft: `10px solid ${C.num}`, borderRadius: 16, padding: '10px 30px', fontSize: 56, color: C.num, opacity: alpha }}>{g.slice(0, n).join('') || '\u00A0'}</div>;
};

const Card: React.FC<{ e: Ev; t: number }> = ({ e, t }) => {
  const { inP, alpha } = life(e, t);
  const left = e.anchor === 'tl';
  return (
    <div style={{ ...base, top: 250, [left ? 'left' : 'right']: 60, width: 470, minHeight: e.minH ?? 0, ...panel, borderLeft: `10px solid ${e.accent}`, borderRadius: 18, padding: '16px 24px', opacity: alpha, transformOrigin: left ? 'top left' : 'top right', transform: `scale(${0.8 + 0.2 * inP})` }}>
      {e.lines.map((l: string, i: number) => {
        const vis = e.reveal ? sp(t, e.reveal[i] - 0.2) : 1;
        return <div key={i} style={{ fontSize: i === 0 ? 40 : 34, color: i === 0 ? C.text : '#C9D6E2', lineHeight: 1.3, opacity: clamp(vis * 1.5), transform: `translateY(${(1 - vis) * 14}px)` }}>{l}</div>;
      })}
    </div>
  );
};

const Cal: React.FC<{ e: Ev; t: number }> = ({ e, t }) => {
  const p = t - e.t0;
  const slide = sp(t, e.t0), out = prog(t, e.t0 + e.d, 0.28);
  const flip = easeOutCubic(prog(p, 0.35, 0.5)) * -180;
  const circ = prog(p, 0.85, 0.6);
  const page = (m: string, y: string, d: string) => (
    <div style={{ position: 'absolute', inset: 0, borderRadius: 22, overflow: 'hidden', background: '#F6EFD9', backfaceVisibility: 'hidden' }}>
      <div style={{ background: '#12304F', color: '#fff', fontSize: 44, textAlign: 'center', padding: '12px 0' }}>{m} {y}</div>
      <div style={{ color: '#1B1B1B', fontSize: 210, textAlign: 'center', lineHeight: 1.1, marginTop: 20 }}>{d}</div>
    </div>
  );
  return (
    <div style={{ ...base, left: 60, top: 250, width: 420, height: 390, perspective: 1300, opacity: (1 - out) * clamp(slide * 1.5), transform: `translateY(${(1 - slide) * -280 + out * 80}px)` }}>
      {page(e.month, e.year, e.day)}
      <div style={{ position: 'absolute', inset: 0, transformOrigin: 'top center', transform: `rotateX(${flip}deg)`, display: flip <= -178 ? 'none' : 'block', backfaceVisibility: 'hidden' }}>{page(e.prevMonth, e.year, e.prevDay)}</div>
      <svg width={420} height={390} style={{ position: 'absolute', inset: 0 }}>
        <path d="M70 255C60 190 150 165 245 170C345 178 372 235 330 280C285 325 150 322 92 292C58 272 62 225 118 205" fill="none" stroke={C.num} strokeWidth={8} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - circ} transform={`translate(${Math.sin(t * 30) * 0.8} 0)`} />
      </svg>
    </div>
  );
};

const Counter: React.FC<{ e: Ev; t: number }> = ({ e, t }) => {
  const { inP, alpha } = life(e, t);
  const v = e.to * easeOutExpo(prog(t - e.t0, 0, e.count));
  const pulse = 1 + 0.06 * Math.sin(clamp((t - e.t0 - e.count) / 0.4) * Math.PI);
  return (
    <div style={{ ...base, left: 0, width: W, top: e.y - 150, textAlign: 'center', opacity: alpha, transform: `scale(${(0.85 + 0.15 * inP) * pulse})` }}>
      {e.pre && <div style={{ fontSize: 48, color: C.num, ...textBorder(6) }}>{e.pre}</div>}
      <div style={{ fontSize: 170, lineHeight: 1.05, color: C.num, ...textBorder(8), filter: `drop-shadow(0 0 22px ${C.num}88)` }}>{fmtBn(v)}</div>
      <div style={{ fontSize: 46, color: C.text, ...textBorder(6) }}>{e.suf}</div>
      {e.sub && <div style={{ fontSize: 40, color: C.text, opacity: 0.85, ...textBorder(5) }}>{e.sub}</div>}
    </div>
  );
};

const Ring: React.FC<{ e: Ev; t: number }> = ({ e, t }) => {
  const { alpha } = life(e, t);
  const R = 150, Ccirc = 2 * Math.PI * R;
  const a = e.a * easeOutCubic(prog(t - e.t0, 0, 1.6));
  const b = e.b * easeOutCubic(prog(t, e.bAt - 0.2, 0.5));
  const shown = Math.round(a);
  return (
    <div style={{ ...base, left: 0, width: W, top: e.y - 200, opacity: alpha }}>
      <svg width={W} height={400}>
        <g transform="translate(540 200) rotate(-90)">
          <circle r={R} fill="none" stroke="rgba(255,255,255,.12)" strokeWidth={46} />
          <circle r={R} fill="none" stroke={e.aColor} strokeWidth={46} strokeDasharray={`${(a / 100) * Ccirc} ${Ccirc}`} />
          <circle r={R} fill="none" stroke={e.bColor} strokeWidth={46} strokeDasharray={`${(b / 100) * Ccirc} ${Ccirc}`} transform={`rotate(${(e.a / 100) * 360})`} />
        </g>
      </svg>
      <div style={{ position: 'absolute', left: 0, width: W, top: 105, textAlign: 'center', fontSize: 118, color: C.num, ...textBorder(7) }}>{toBn(shown)}%</div>
      <div style={{ display: 'flex', justifyContent: 'center', gap: 18, marginTop: 6, flexWrap: 'wrap' }}>
        {e.legend.map(([txt, col]: [string, string], i: number) => <div key={i} style={{ ...panel, borderRadius: 30, padding: '6px 22px', fontSize: 34, display: 'flex', alignItems: 'center', gap: 12 }}><span style={{ width: 20, height: 20, borderRadius: 10, background: col }} />{txt}</div>)}
      </div>
    </div>
  );
};

const Compare: React.FC<{ e: Ev; t: number }> = ({ e, t }) => {
  const { alpha } = life(e, t);
  return (
    <div style={{ ...base, left: 90, top: 250, width: 900, opacity: alpha }}>
      {e.rows.map((r: any, i: number) => {
        const p = t - r.at, v = r.to * easeOutExpo(prog(p, 0, 1.4)), vis = sp(t, r.at - LEADX);
        return (
          <div key={i} style={{ marginBottom: 26, opacity: clamp(vis * 1.5), transform: `translateX(${(1 - vis) * -60}px)` }}>
            <div style={{ fontSize: 62, ...textBorder(6) }}><span style={{ color: C.num }}>{r.pre} {fmtBn(v)}</span> <span style={{ color: C.text, fontSize: 46 }}>{r.suf}</span></div>
            <div style={{ height: 26, borderRadius: 13, background: r.color, width: 900 * (r.to / e.max) * easeOutCubic(prog(p, 0, 1.2)), boxShadow: `0 0 18px ${r.color}99` }} />
          </div>
        );
      })}
    </div>
  );
};
const LEADX = 0.2;

const Rain: React.FC<{ e: Ev; t: number }> = ({ e, t }) => {
  const { alpha } = life(e, t);
  const p = t - e.t0, hgt = 440 * easeOutCubic(prog(p, 0, 1.4)), by = 1200, fl = e.floors, bh = 440 / fl, bf = prog(p, 0.9, 0.6);
  return (
    <svg width={W} height={H} style={{ position: 'absolute', left: 0, top: 0, opacity: alpha }}>
      <rect x={770} y={by - hgt} width={90} height={hgt} rx={8} fill={C.river} />
      <rect x={770} y={by - hgt} width={90} height={14} rx={7} fill="#fff" opacity={0.7} />
      <g opacity={bf} stroke="#fff" strokeWidth={4} fill="none">
        <rect x={910} y={by - 440} width={110} height={440} />
        {Array.from({ length: fl }, (_, i) => <g key={i}><line x1={910} x2={1020} y1={by - bh * (i + 1)} y2={by - bh * (i + 1)} /><rect x={930} y={by - bh * (i + 1) + 30} width={22} height={34} /><rect x={972} y={by - bh * (i + 1) + 30} width={22} height={34} /></g>)}
        <line x1={770} y1={by - 440} x2={1020} y2={by - 440} strokeDasharray="10 10" stroke={C.num} />
      </g>
    </svg>
  );
};

const Questions: React.FC<{ e: Ev; t: number }> = ({ e, t }) => {
  const offs = [[-300, -60], [270, -170], [-190, 170], [320, 110], [30, -240]];
  return <>{offs.map(([dx, dy], i) => {
    const t0 = e.t0 + i * 0.28, p = prog(t, t0, 1.5), s = sp(t, t0, 10, 140);
    if (t < t0) return null;
    return <div key={i} style={{ ...base, left: 540 + dx - 50, top: 820 + dy - 80 - p * 70, width: 100, textAlign: 'center', fontSize: 130, color: C.num, ...textBorder(8), opacity: (1 - p) * clamp(s * 2), transform: `scale(${s}) rotate(${(i % 2 ? 1 : -1) * 10}deg)` }}>?</div>;
  })}</>;
};

const PinLabel: React.FC<{ e: Ev; t: number; P: Projector }> = ({ e, t, P }) => {
  const [lng, lat] = PLACES[e.place];
  const [x, y] = P.screen(lng, lat);
  const { inP, alpha } = life(e, t);
  let side = e.side === 'l' ? -1 : 1;
  if (x > 760) side = -1; if (x < 320) side = 1;
  const px = Math.min(900, Math.max(180, x + side * 170)), py = y - 120;
  return (
    <>
      <svg width={W} height={H} style={{ position: 'absolute', left: 0, top: 0, opacity: alpha }}><line x1={x} y1={y - 30} x2={px} y2={py + 24} stroke="#fff" strokeWidth={3} strokeDasharray="1 1" pathLength={1} strokeDashoffset={1 - prog(t - e.t0, 0, 0.3)} /></svg>
      <div style={{ ...base, left: px - 160, width: 320, top: py - 24, display: 'flex', justifyContent: 'center', opacity: alpha, transform: `scale(${0.8 + 0.2 * inP})` }}>
        <div style={{ ...panel, borderRadius: 30, padding: '6px 26px', fontSize: 38, border: `3px solid ${e.color}`, whiteSpace: 'nowrap' }}>{e.label}</div>
      </div>
    </>
  );
};

const Badge: React.FC<{ e: Ev; t: number; P: Projector }> = ({ e, t, P }) => {
  const [x, y] = P.screen(...(PLACES[e.place] as [number, number]));
  const { inP, alpha } = life(e, t);
  return <div style={{ ...base, left: x + 26, top: y - 100, width: 70, height: 70, borderRadius: 35, background: C.num, color: C.bg, fontSize: 44, textAlign: 'center', lineHeight: '70px', opacity: alpha, transform: `scale(${inP})`, boxShadow: '0 0 20px #FFD16699' }}>{e.text}</div>;
};

const Inset: React.FC<{ e: Ev; t: number }> = ({ e, t }) => {
  const { alpha } = life(e, t);
  const Q = makeProjector({ lng: 91.5, lat: 24.5, zoom: 5.9, bearing: 0, pitch: 0 });
  const tr = (r: [number, number][]) => ringPath({ ...Q, flat: (a: number, b: number) => { const [x, y] = Q.flat(a, b); return [x - 540 + 110, y - 880 + 110]; } } as Projector, r);
  const [x, y] = Q.flat(...(PLACES[e.place] as [number, number]));
  const ph = ((t - e.t0) % 1.2) / 1.2;
  return (
    <div style={{ position: 'absolute', left: 800, top: 250, width: 220, height: 220, borderRadius: 24, overflow: 'hidden', border: '4px solid #fff', background: C.bg, opacity: alpha }}>
      <svg width={220} height={220}>
        {['bangladesh', 'assam', 'meghalaya', 'mizoram', 'manipur', 'myanmar', 'bhutan', 'westbengal'].map((id) => AREAS[id].map((r, i) => <path key={id + i} d={tr(r)} fill={id === 'tripura' ? C.teal : C.land} stroke={C.landLine} />))}
        {AREAS.tripura.map((r, i) => <path key={i} d={tr(r)} fill={C.teal} />)}
        <circle cx={x - 540 + 110} cy={y - 880 + 110} r={6 + ph * 30} fill="none" stroke={C.num} strokeWidth={3} opacity={1 - ph} />
        <circle cx={x - 540 + 110} cy={y - 880 + 110} r={5} fill={C.num} />
      </svg>
    </div>
  );
};

export const Overlay: React.FC<{ t: number; P: Projector; events: Ev[] }> = ({ t, P, events }) => {
  const of = (ty: string) => events.filter((e) => e.type === ty);
  return (
    <>
      {of('ring').map((e, i) => <Ring key={i} e={e} t={t} />)}
      {of('compare').map((e, i) => <Compare key={i} e={e} t={t} />)}
      {of('rain').map((e, i) => <Rain key={i} e={e} t={t} />)}
      {of('counter').map((e, i) => <Counter key={i} e={e} t={t} />)}
      {of('inset').map((e, i) => <Inset key={i} e={e} t={t} />)}
      {of('pin').filter((e) => e.label).map((e, i) => <PinLabel key={i} e={e} t={t} P={P} />)}
      {of('badge').map((e, i) => <Badge key={i} e={e} t={t} P={P} />)}
      {of('q').map((e, i) => <Questions key={i} e={e} t={t} />)}
      {of('pop').map((e, i) => <Pop key={i} e={e} t={t} />)}
      {of('datetag').map((e, i) => <DateTag key={i} e={e} t={t} />)}
      {of('card').map((e, i) => <Card key={i} e={e} t={t} />)}
      {of('cal').map((e, i) => <Cal key={i} e={e} t={t} />)}
      {of('big').map((e, i) => (
        <div key={i} style={{ position: 'absolute', left: 0, width: W, top: e.y - e.size, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          {e.lines.map((l: any, k: number) => <BigText key={k} text={l.t} mode={e.mode} t={t} t0={e.t0 + k * 0.35} d={e.d - k * 0.35} size={e.size} color={l.c} />)}
        </div>
      ))}
      {of('credit').map((e, i) => <div key={i} style={{ position: 'absolute', left: 50, top: 1500, fontFamily: 'Inter, Arial, sans-serif', fontSize: 19, color: 'rgba(255,255,255,.7)', opacity: clamp(prog(t, e.t0, 0.4)) }}>{HAS_GENERATED ? 'Borders: Natural Earth' : 'Map: schematic (approximate borders)'} · Voice: ElevenLabs</div>)}
    </>
  );
};
