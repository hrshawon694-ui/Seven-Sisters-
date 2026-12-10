import React from 'react';
import { Composition } from 'remotion';
import { Video } from './Video.tsx';
import { DURATION_FRAMES } from './config.ts';

export const Root: React.FC = () => (
  <Composition id="SevenSisters" component={Video} durationInFrames={DURATION_FRAMES} fps={30} width={1080} height={1920} />
);
