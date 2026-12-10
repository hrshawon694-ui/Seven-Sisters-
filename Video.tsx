import React from 'react';
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from 'remotion';
import { CAMERA, EVENTS, POP_TYPES } from './config.ts';
import { camAt, FPS, makeProjector, prog } from './engine/math.ts';
import { AUDIO_SECONDS } from './cues.ts';
import { MapLayer } from './components/map.tsx';
import { Overlay } from './components/overlay.tsx';
import { C } from './config.ts';
import './font.ts';

export const Video: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const P = makeProjector(camAt(CAMERA, t));
  // একটি ঘটনা সক্রিয় থাকে শুরু থেকে শেষ+০.৬ সেকেন্ড পর্যন্ত (বের হওয়ার অ্যানিমেশনের জন্য)
  const events = EVENTS.filter((e) => t >= e.t0 - 0.001 && t <= e.t0 + e.d + 0.6);
  const fade = 1 - prog(t, AUDIO_SECONDS - 0.4, 0.4);
  void POP_TYPES;
  return (
    <AbsoluteFill style={{ background: C.bg, overflow: 'hidden' }}>
      <Audio src={staticFile('voice.mp3')} />
      <MapLayer t={t} P={P} events={events} />
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 46%, rgba(0,0,0,0) 55%, rgba(0,0,0,.38) 100%)', pointerEvents: 'none' }} />
      <Overlay t={t} P={P} events={events} />
      <AbsoluteFill style={{ background: '#000', opacity: 1 - fade, pointerEvents: 'none' }} />
    </AbsoluteFill>
  );
};
