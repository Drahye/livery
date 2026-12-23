import { channels, linearChannels, oklchToHex, toHex } from './oklch.ts';
import type { Oklch } from './oklch.ts';

export function luminance(hex: string): number {
  const [r, g, b] = linearChannels(hex);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(a: string, b: string): number {
  const [x, y] = [luminance(a), luminance(b)];
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

// The same result as CSS `color-mix(in srgb, top share, base)`, which the chat uses for its own tints.
export function mix(top: string, share: number, base: string): string {
  const [a, b] = [channels(top), channels(base)];
  return toHex([
    a[0] * share + b[0] * (1 - share),
    a[1] * share + b[1] * (1 - share),
    a[2] * share + b[2] * (1 - share),
  ]);
}

// Black and white have equal contrast against a colour of this luminance.
export const isLight = (hex: string) => luminance(hex) > 0.179;

const STEP = 0.004;

// Moves a colour's lightness away from its background, no further than it has to, until `passes` is true.
// Returns the last colour tried when nothing passes, so the audit can report it.
export function shiftUntil(start: Oklch, direction: 'darker' | 'lighter', passes: (hex: string) => boolean): string {
  const sign = direction === 'darker' ? -1 : 1;
  let { l } = start;
  let hex = oklchToHex(start);
  while (!passes(hex) && l > 0 && l < 1) {
    l = Math.min(1, Math.max(0, l + sign * STEP));
    hex = oklchToHex({ ...start, l });
  }
  return hex;
}
