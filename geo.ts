import { AREAS as FB, LINES, PLACES, type Ring } from '../geo/fallback.ts';
import generated from '../geo/generated.json';

// geo.generated.json (npm run data) থাকলে একই নামের এলাকা বদলে যায়
const gen = generated as { areas?: Record<string, Ring[]> };
export const AREAS: Record<string, Ring[]> = { ...FB, ...(gen.areas ?? {}) };
export { LINES, PLACES };
export const rings = (id: string): Ring[] => AREAS[id] ?? [];
export const mainRing = (id: string): Ring => (rings(id).slice().sort((a, b) => b.length - a.length)[0] ?? []);
