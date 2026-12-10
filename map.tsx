import React from 'react';
import { C, type Ev, DIM } from '../config.ts';
import { AREAS, LINES, PLACES, rings, mainRing } from '../engine/geo.ts';
import { OX, OY, type Projector, type Pt, clamp, easeInOutCubic, easeOutCubic, lerp, prog, ringPath, sliceLine, centroid } from '../engine/math.ts';
import { BigText, Icon, sp, textBorder } from './ui.tsx';

const COUNTRIES = ['china', 'nepal', 'bhutan', 'bangladesh', 'myanmar'];
const STATES = ['sikkim', 'westbengal', 'assam', 'meghalaya', 'tripura', 'mizoram', 'manipur', 'nagaland', 'arunachal'];
const MAJULI_C: Pt = [94.2, 26.96];

export const dimAt = (t: number) => {
  for (let i = 1; i < DIM.length; i++) if (t <= DIM[i][0]) return lerp(DIM[i - 1][1], DIM[i][1], prog(t, DIM[i - 1][0], DIM[i][0] - DIM[i - 1][0]));
  return DIM[DIM.length - 1][1];
};
const outA = (e: Ev, t: number, d = 0.4) => 1 - prog(t, e.t0 + e.d, d);

const HL: React.FC<{ e: Ev; t: number; P: Projector; dim: number }> = ({ e, t, P, dim }) => {
  const rs = rings(e.id);
  if (!rs || !rs.length) return null;
  const p = t - e.t0;
  const d = rs.map((r) => ringPath(P, r)).join('');
  let draw = 1, fillA = 0, flash = 0, sw = 5, dash: string | undefined;
  if (e.mode === 'L1') { draw = easeInOutCubic(prog(p, 0, 0.95)); fillA = prog(p, 0.65, 0.5); }
  else if (e.mode === 'L2') { flash = p < 0.1 ? 1 : 0; fillA = p < 0.1 ? 0 : 1; sw = 4; }
  else if (e.mode === 'L3') { fillA = easeOutCubic(prog(p, 0, 0.5)); sw = 2.5; }
  else if (e.mode === 'belt') { fillA = 0; dash = '18 12'; sw = 6; draw = prog(p, 0, 0.4); }
  const a = outA(e, t) * (e.id === 'corridor' && e.mode !== 'belt' ? 1 : 1 - dim);
  if (a <= 0 || p < 0) return null;
  const cx = e.mode === 'L2' && p < 0.35 ? centroid(mainRing(e.id)) : null;
  const cp = cx ? P.flat(cx[0], cx[1]) : null;
  return (
    <g opacity={a}>
      {fillA > 0 && <path d={d} fill={e.color} fillOpacity={(e.fill ?? 0.45) * fillA} />}
      {flash > 0 && <path d={d} fill="#fff" fillOpacity={0.9} />}
      <path d={d} fill="none" stroke={e.color} strokeWidth={sw + 8} strokeOpacity={0.35} filter="url(#glow)" pathLength={1} strokeDasharray={dash ?? '1 1'} strokeDashoffset={dash ? -t * 40 : 1 - draw} />
      <path d={d} fill="none" stroke={e.color} strokeWidth={sw} strokeLinejoin="round" pathLength={1} strokeDasharray={dash ?? '1 1'} strokeDashoffset={dash ? -t * 40 : 1 - draw} />
      {cp && <g stroke="#fff" strokeWidth={3} opacity={1 - p / 0.35}><path d={`M${cp[0] - 22} ${cp[1]}h44M${cp[0]} ${cp[1] - 22}v44`} /></g>}
    </g>
  );
};

const arrowShape = (a: Pt, b: Pt, f: number, color: string, width: number) => {
  const x = lerp(a[0], b[0], f), y = lerp(a[1], b[1], f);
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]), h = width * 2.6;
  const p1: Pt = [x - h * Math.cos(ang - 0.5), y - h * Math.sin(ang - 0.5)], p2: Pt = [x - h * Math.cos(ang + 0.5), y - h * Math.sin(ang + 0.5)];
  return (
    <g>
      <line x1={a[0]} y1={a[1]} x2={x - h * 0.6 * Math.cos(ang)} y2={y - h * 0.6 * Math.sin(ang)} stroke={C.bg} strokeWidth={width + 6} strokeLinecap="round" opacity={0.6} />
      <line x1={a[0]} y1={a[1]} x2={x - h * 0.6 * Math.cos(ang)} y2={y - h * 0.6 * Math.sin(ang)} stroke={color} strokeWidth={width} strokeLinecap="round" />
      <polygon points={`${x},${y} ${p1[0]},${p1[1]} ${p2[0]},${p2[1]}`} fill={color} stroke={C.bg} strokeWidth={3} strokeLinejoin="round" />
    </g>
  );
};

const LineEv: React.FC<{ e: Ev; t: number; P: Projector }> = ({ e, t, P }) => {
  const rawPts = typeof e.pts === 'string' ? LINES[e.pts] : e.pts;
  if (!rawPts || !rawPts.length) return null;
  let src: Pt[] = rawPts.map(([x, y]: Pt) => [x, y + (e.dy ?? 0)] as Pt);
  if (e.rev) src = [...src].reverse();
  const pr = src.map(([x, y]) => P.flat(x, y));
  const f = easeInOutCubic(prog(t - e.t0, 0, e.draw));
  const s = sliceLine(pr, f);
  if (!s.pts || !s.pts.length) return null;
  const d = s.pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join('');
  const w = e.width, col = e.color, a = outA(e, t);
  const under = col === '#FFFFFF' ? C.bg : '#FFFFFF';
  let body: React.ReactNode;
  if (e.style === 'dotted') body = (<><path d={d} fill="none" stroke={under} strokeWidth={w + 6} strokeLinecap="round" strokeDasharray={`0.1 ${w * 2.6}`} opacity={0.9} /><path d={d} fill="none" stroke={col} strokeWidth={w} strokeLinecap="round" strokeDasharray={`0.1 ${w * 2.6}`} strokeDashoffset={-t * 18} /></>);
  else if (e.style === 'dash') body = (<><path d={d} fill="none" stroke={C.bg} strokeWidth={w + 5} strokeOpacity={0.6} /><path d={d} fill="none" stroke={col} strokeWidth={w} strokeDasharray="20 14" strokeDashoffset={-t * 30} /></>);
  else if (e.style === 'rail') body = (<><path d={d} fill="none" stroke={C.bg} strokeWidth={w + 6} strokeLinecap="round" opacity={0.7} /><path d={d} fill="none" stroke={col} strokeWidth={w} strokeLinecap="round" /><path d={d} fill="none" stroke={C.bg} strokeWidth={w * 0.55} strokeDasharray="3 13" /></>);
  else if (e.style === 'arrow') body = arrowShape(pr[0], pr[pr.length - 1], f, col, w);
  else body = (<><path d={d} fill="none" stroke={C.bg} strokeWidth={w + 6} strokeLinecap="round" strokeLinejoin="round" opacity={0.55} /><path d={d} fill="none" stroke={col} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" filter="url(#glow)" strokeOpacity={0.5} /><path d={d} fill="none" stroke={col} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" /></>);
  return (
    <g opacity={a}>
      {body}
      {e.icon && f > 0 && <g transform={`translate(${s.head[0]} ${s.head[1] - 22})`}><Icon name={e.icon} t={t} /></g>}
    </g>
  );
};

const PinEv: React.FC<{ e: Ev; t: number; P: Projector }> = ({ e, t, P }) => {
  const coords = e.place ? PLACES[e.place] : [e.lng, e.lat];
  if (!coords || coords[0] === undefined || coords[1] === undefined) return null;
  const [lng, lat] = coords;
  const [x, y] = P.flat(lng, lat);
  const p = sp(t, e.t0, 10, 140), a = outA(e, t), ph = ((t - e.t0) % 1.2) / 1.2;
  return (
    <g opacity={a}>
      {[0, 0.5].map((o) => { const q = (ph + o) % 1; return <circle key={o} cx={x} cy={y} r={8 + q * 70} fill="none" stroke={e.color} strokeWidth={4} opacity={(1 - q) * 0.85} />; })}
      <ellipse cx={x} cy={y} rx={14} ry={6} fill="#000" opacity={0.35} />
      <g transform={`translate(${x} ${y - (1 - p) * 90}) scale(${1 + (1 - clamp(p)) * 0.3})`}>
        <path d="M0 0C-16 -22 -20 -30 -20 -40a20 20 0 0 1 40 0C20 -30 16 -22 0 0z" fill={e.color} stroke={C.bg} strokeWidth={3} />
        <circle cy={-40} r={7} fill="#fff" />
      </g>
    </g>
  );
};

export const MapLayer: React.FC<{ t: number; P: Projector; events: Ev[] }> = ({ t, P, events }) => {
  const dim = dimAt(t);
  const zoom = P.cam.zoom;
  const act = (ty: string) => events.filter((e) => e.type === ty);
  const mk = (id: string, fill: string) => (rings(id) || []).map((r, i) => <path key={id + i} d={ringPath(P, r)} fill={fill} stroke={C.landLine} strokeWidth={1.6} strokeLinejoin="round" />);
  const nk = P.cam.pitch;
  return (
    <div style={{ position: 'absolute', left: -660, top: -840, width: 2400, height: 3600, transformOrigin: `${OX + 660}px ${OY + 840}px`, transform: `perspective(${P.D}px) rotateX(${nk}deg)` }}>
      <svg width={2400} height={3600} viewBox="-660 -840 2400 3600" style={{ position: 'absolute', inset: 0 }}>
        <defs>
          <filter id="glow" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="7" /></filter>
        </defs>
        <rect x={-660} y={-840} width={2400} height={3600} fill={C.bg} />
        {mk('base', C.land)}
        {COUNTRIES.map((id) => mk(id, C.land))}
        {STATES.map((id) => mk(id, C.land))}
        {act('hl').map((e, i) => <HL key={i} e={e} t={t} P={P} dim={dim} />)}
        {act('majuli').map((e, i) => <MajuliEv key={i} e={e} t={t} P={P} />)}
        {act('line').map((e, i) => <LineEv key={i} e={e} t={t} P={P} />)}
        {act('arrow').map((e, i) => { const a = P.flat(e.from[0], e.from[1]), b = P.flat(e.to[0], e.to[1]); const f = easeOutCubic(prog(t - e.t0, 0, 0.9)); return <g key={i} opacity={outA(e, t)}>{arrowShape(a, b, f, e.color, 10)}</g>; })}
        {act('pinch').map((e, i) => <Pinch key={i} e={e} t={t} P={P} />)}
        {act('crack').map((e, i) => <Crack key={i} e={e} t={t} P={P} />)}
        {act('scale').map((e, i) => <ScaleEv key={i} e={e} t={t} P={P} />)}
        {act('barrier').map((e, i) => <Barrier key={i} e={e} t={t} P={P} />)}
        {act('pulse').map((e, i) => { const [x, y] = P.flat(e.lng, e.lat); const ph = ((t - e.t0) % 1.2) / 1.2; return <g key={i} opacity={outA(e, t)}>{[0, 0.5].map((o) => { const q = (ph + o) % 1; return <circle key={o} cx={x} cy={y} r={10 + q * 150} fill="none" stroke={e.color} strokeWidth={5} opacity={(1 - q) * 0.8} />; })}<circle cx={x} cy={y} r={9} fill="#fff" /></g>; })}
        {act('pin').map((e, i) => <PinEv key={i} e={e} t={t} P={P} />)}
        {act('lbl').map((e, i) => {
          const [x, y] = P.flat(e.lng, e.lat);
          const fs = e.size * clamp(Math.pow(2, zoom - e.ref), 0.6, 1.9);
          const p = t - e.t0, a = outA(e, t, 0.3);
          const W = 1000;
          return (
            <foreignObject key={i} x={x - W / 2} y={y - fs} width={W} height={fs * 2} style={{ overflow: 'visible' }}>
              <div style={{ width: W, height: fs * 2, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: e.anim === 'fade' ? clamp(p / 0.35) * a : 1 }}>
                {e.anim === 'fade'
                  ? <div style={{ fontSize: fs, color: e.color, ...textBorder(Math.max(4, fs * 0.12)), whiteSpace: 'nowrap' }}>{e.text}</div>
                  : <BigText text={e.text} mode={e.anim} t={t} t0={e.t0} d={e.d} size={fs} color={e.color} stroke={Math.max(6, fs * 0.07)} />}
              </div>
            </foreignObject>
          );
        })}
      </svg>
    </div>
  );
};

const MajuliEv: React.FC<{ e: Ev; t: number; P: Projector }> = ({ e, t, P }) => {
  const majRings = rings('majuli');
    if (!majRings || !majRings.length) return null;
  const ring = majRings[0];
  const s = 1 - 0.24 * easeInOutCubic(prog(t, e.shrinkAt, e.shrinkFor));
  const shr = ring.map(([x, y]) => [lerp(MAJULI_C[0], x, s), lerp(MAJULI_C[1], y, s)] as Pt);
  const fa = prog(t - e.t0, 0, 0.6) * outA(e, t);
  return (
    <g opacity={fa}>
      <path d={ringPath(P, ring)} fill="none" stroke="#fff" strokeOpacity={0.55} strokeWidth={3} strokeDasharray="10 10" />
      <path d={ringPath(P, shr)} fill={C.teal} fillOpacity={0.6} stroke={C.teal} strokeWidth={5} />
    </g>
  );
};

const Pinch: React.FC<{ e: Ev; t: number; P: Projector }> = ({ e, t, P }) => {
  const p = t - e.t0, f = easeInOutCubic(prog(p, 0, 1.3)), a = outA(e, t, 0.3);
  const y = e.y;
  const W0 = P.flat(87.45, y), W1 = P.flat(88.03, y), E0 = P.flat(89.75, y), E1 = P.flat(88.5, y);
  const sh = Math.sin(t * 40) * (p > 1.5 ? 3 : 0);
  return <g opacity={a} transform={`translate(${sh} 0)`}>{arrowShape(W0, W1, f, C.text, 14)}{arrowShape(E0, E1, f, C.text, 14)}</g>;
};

const Crack: React.FC<{ e: Ev; t: number; P: Projector }> = ({ e, t, P }) => {
  const f = prog(t - e.t0, 0, 0.6);
  const pts: Pt[] = Array.from({ length: 9 }, (_, i) => P.flat(88.12 + (0.25 * i) / 8, e.y + (i % 2 ? 0.035 : -0.035)));
  const s = sliceLine(pts, f);
  const d = s.pts.map((p, i) => `${i ? 'L' : 'M'}${p[0]} ${p[1]}`).join('');
  const flick = 0.6 + 0.4 * Math.sin(t * 50);
  return <g opacity={outA(e, t, 0.3) * flick}><path d={d} stroke={C.corridor} strokeWidth={16} fill="none" filter="url(#glow)" /><path d={d} stroke="#fff" strokeWidth={5} fill="none" strokeLinejoin="miter" /></g>;
};

const ScaleEv: React.FC<{ e: Ev; t: number; P: Projector }> = ({ e, t, P }) => {
  const linePts = LINES[e.line];
  if (!linePts || linePts.length < 2) return null;
  const [a, b] = linePts.map(([x, y]) => P.flat(x, y)) as [Pt, Pt];
  const f = easeInOutCubic(prog(t - e.t0, 0, 1.2));
  const x = lerp(a[0], b[0], f);
  return (
    <g opacity={outA(e, t)}>
      <line x1={a[0]} y1={a[1]} x2={x} y2={b[1]} stroke={C.bg} strokeWidth={11} strokeLinecap="round" opacity={0.6} />
      <line x1={a[0]} y1={a[1]} x2={x} y2={b[1]} stroke={C.num} strokeWidth={6} strokeLinecap="round" />
      {[a[0], x].map((px, i) => <line key={i} x1={px} y1={a[1] - 26} x2={px} y2={a[1] + 26} stroke={C.num} strokeWidth={6} strokeLinecap="round" />)}
    </g>
  );
};

const Barrier: React.FC<{ e: Ev; t: number; P: Projector }> = ({ e, t, P }) => {
  const p = t - e.t0;
  const a = P.flat(91.2518, 23.815), b = P.flat(91.2518, 23.88);
  const f = prog(p, 0, 0.5), g = prog(t, e.bridgeAt, 0.5);
  const s1 = P.flat(91.2638, 23.8405), s2 = P.flat(91.2398, 23.8555);
  const mx = (s1[0] + s2[0]) / 2, my = (s1[1] + s2[1]) / 2 - 56;
  return (
    <g opacity={outA(e, t, 0.3)}>
      <line x1={a[0]} y1={a[1]} x2={lerp(a[0], b[0], f)} y2={lerp(a[1], b[1], f)} stroke={C.corridor} strokeWidth={8} strokeDasharray="14 10" />
      {g > 0 && <path d={`M${s1[0]} ${s1[1]}Q${mx} ${my} ${s2[0]} ${s2[1]}`} fill="none" stroke={C.num} strokeWidth={10} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - g} />}
    </g>
  );
};

  
