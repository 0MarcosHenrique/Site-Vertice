import type { Direction, Garden } from './three/residence-art-presets';
import type { ChoreographyOptions } from './three/residence-choreography';
import type { CinematicOptions } from './three/residence-cinematic';
import type { Quality, QualityChoice } from './three/residence-quality';

// Curadoria provisória da abertura. Os presets do laboratório permanecem intactos.
export const heroConfig: {
  direction: Direction;
  garden: Garden;
  light: Partial<CinematicOptions>;
  camera: ChoreographyOptions;
  framing: Record<'portrait' | 'landscape', { zoom: number; shift: number }>;
  portraitLens: number;
  portraitLift: number;
  duration: number;
  quality: QualityChoice | 'auto';
} = {
  direction: 'noir',
  garden: 'low',
  light: {},
  camera: { preset: 'monumental', orientation: 'right', intensity: 1, control: 'cinematic' },
  framing: {
    portrait: { zoom: 1.09, shift: -.035 },
    landscape: { zoom: 1.03, shift: .045 },
  },
  portraitLens: 2.25,
  portraitLift: 10,
  duration: 13 / 1.5, // Hero a 1,5×; o relógio lógico e o visualizador mantêm seus 13 s.
  quality: 'auto',
};

export function selectQuality(threads: number, memory: number, pixels: number, mobile: boolean): Quality {
  if (threads <= 2 || memory <= 2) return 'lite';
  if (threads <= 4 || memory <= 4 || (mobile && pixels > 2_000_000)) return 'balanced';
  if (mobile || threads < 8 || pixels > 4_000_000) return 'high';
  return 'ultra';
}
