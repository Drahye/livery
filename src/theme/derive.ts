// Works out the colour tokens of one mode from the brand. Backgrounds come first, then everything drawn on
// them, each moved only as far as its contrast needs. A token set by hand replaces the worked out value before
// the next one reads it, so the rest still adapts to it.

import { contrast, isLight, mix, shiftUntil } from '../color/contrast.ts';
import { hexToOklch, oklchToHex } from '../color/oklch.ts';
import type { Settings } from './settings.ts';
import type { ColorToken, Mode, Palette } from './tokens.ts';

// A little over the WCAG minimums of 4.5 and 3, so rounding never lands a pair just under.
const TEXT = 4.6;
const SHAPE = 3.1;
const ERROR_HUE = 28;

// The chat's own fill for the visitor's question and the model's name: `color-mix(ink 7%, surface)`.
export const questionFill = (palette: Pick<Palette, 'ink' | 'surface'>) => mix(palette.ink, 0.07, palette.surface);
// The chat's background for an error message.
export const errorFill = (palette: Pick<Palette, 'danger' | 'surface'>) => mix(palette.danger, 0.09, palette.surface);

// One of black and white always reaches 4.58 on any colour, so there is always an answer.
function readableOn(fill: string, ink: string): string {
  const [preferred, last] = isLight(fill) ? [ink, '#000000'] : ['#ffffff', '#ffffff'];
  return contrast(preferred, fill) >= TEXT ? preferred : last;
}

export function derivePalette(settings: Settings, mode: Mode): Palette {
  const set = settings.overrides[mode];
  const pick = (token: ColorToken, value: () => string) => set[token] ?? value();
  const dark = mode === 'dark';
  const brand = hexToOklch(settings.brand);
  const signal = hexToOklch(settings.signal ?? settings.brand);
  // A grey brand has no hue worth spreading, so its share fades out with its chroma.
  const greyChroma = (settings.tint / 100) * 0.03 * Math.min(1, brand.c / 0.08);
  const grey = (l: number, share = 1) => oklchToHex({ l, c: greyChroma * share, h: brand.h });

  const surface = pick('surface', () => (dark ? grey(0.21) : '#ffffff'));
  const ground = pick('ground', () => (dark ? grey(0.17) : grey(0.975, 0.4)));
  const border = pick('border', () => (dark ? grey(0.3) : grey(0.925, 0.6)));
  const away = isLight(surface) ? 'darker' : 'lighter';
  const clears = (minimum: number, ...backgrounds: string[]) => (hex: string) => (
    backgrounds.every((background) => contrast(hex, background) >= minimum));

  const ink = pick('ink', () => shiftUntil(
    { l: away === 'darker' ? 0.17 : 0.965, c: greyChroma * 0.6, h: brand.h }, away, clears(7, surface)));
  const fill = questionFill({ ink, surface });
  const muted = pick('muted', () => shiftUntil(
    { l: dark ? 0.7 : 0.5, c: greyChroma, h: brand.h }, away, clears(TEXT, surface, ground, fill)));
  const fieldEdge = pick('field-edge', () => shiftUntil(
    { l: dark ? 0.5 : 0.68, c: greyChroma, h: brand.h }, away, clears(SHAPE, surface, ground)));

  // Light mode keeps the brand exactly as given. Dark mode lifts it only when the button would sink into the card.
  const accent = pick('accent', () => (dark
    ? shiftUntil(brand, 'lighter', clears(SHAPE, surface)) : settings.brand));
  const accentInk = pick('accent-ink', () => readableOn(accent, dark ? ground : ink));

  const halo = pick('halo', () => oklchToHex({
    l: dark ? 0.27 : 0.955, c: Math.min(signal.c, dark ? 0.045 : 0.03), h: signal.h,
  }));
  const live = pick('cyan', () => shiftUntil(
    { ...signal, l: dark ? Math.max(signal.l, 0.6) : signal.l }, away, clears(SHAPE, surface, halo)));
  const focus = pick('focus', () => shiftUntil(
    { l: dark ? 0.72 : 0.5, c: Math.min(signal.c, 0.14), h: signal.h }, away, clears(TEXT, surface, ground, halo)));
  const danger = pick('danger', () => shiftUntil(
    { l: dark ? 0.75 : 0.55, c: 0.18, h: ERROR_HUE }, away,
    (hex) => clears(TEXT, surface, errorFill({ danger: hex, surface }))(hex)));

  return {
    surface,
    ground,
    border,
    'field-edge': fieldEdge,
    ink,
    muted,
    accent,
    'accent-ink': accentInk,
    cyan: live,
    'cyan-soft': pick('cyan-soft', () => oklchToHex({
      l: dark ? 0.62 : 0.84, c: Math.min(signal.c, 0.1), h: signal.h,
    })),
    'cyan-faint': pick('cyan-faint', () => oklchToHex({
      l: dark ? 0.34 : 0.92, c: Math.min(signal.c, 0.055), h: signal.h,
    })),
    halo,
    focus,
    danger,
    // Provider logos are drawn for a white disc, in both modes.
    chip: pick('chip', () => '#ffffff'),
    'chip-ink': pick('chip-ink', () => '#0b0d12'),
    stripe: pick('stripe', () => grey(dark ? 0.1 : 0.2)),
  };
}
