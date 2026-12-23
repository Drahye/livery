import { COLOR_TOKENS, MODES, SHIPPED } from './tokens.ts';
import type { ColorToken, Mode, Palette } from './tokens.ts';

export type Overrides = Record<Mode, Partial<Palette>>;

// When the chat is dark: never, when the visitor's device is, or always.
export type Scheme = 'light' | 'auto' | 'dark';
const SCHEMES: Scheme[] = ['light', 'auto', 'dark'];

export interface Settings {
  brand: string;
  // The colour that means "working on it". Null follows the brand.
  signal: string | null;
  // How much of the brand's hue the greys carry, 0 to 100.
  tint: number;
  radius: number;
  font: string;
  scheme: Scheme;
  // Tokens set by hand. They win over the worked out value.
  overrides: Overrides;
}

export const RADIUS_MAX = 32;

// The modes a visitor can meet. The studio shows and checks these, and no others.
export const modesOf = (scheme: Scheme): Mode[] => (scheme === 'auto' ? MODES : [scheme]);

export const FONTS = [
  { name: 'Same as my website', stack: 'inherit' },
  { name: 'Modern', stack: 'system-ui, sans-serif' },
  { name: 'Rounded', stack: 'ui-rounded, \'SF Pro Rounded\', Nunito, system-ui, sans-serif' },
  { name: 'Classic', stack: 'ui-serif, Georgia, \'Times New Roman\', serif' },
  { name: 'Typewriter', stack: 'ui-monospace, Menlo, Consolas, monospace' },
];

// Stands in for the brand while the chat works, when the brand itself reads as an error.
export const ACTIVITY_GREY = '#555555';

const base: Omit<Settings, 'brand'> = {
  signal: null, tint: 40, radius: 16, font: 'inherit', scheme: 'light', overrides: { light: {}, dark: {} },
};

export const START: Settings = { ...base, brand: '#0f6b4f' };

export const AI_CONNECT: Settings = {
  brand: '#0b0d12', signal: '#0ab9f7', tint: 40, radius: 24, font: 'inherit', scheme: 'light',
  overrides: { light: { ...SHIPPED.light }, dark: { ...SHIPPED.dark } },
};

// Each one breaks a careless theme in its own way: white text disappears on yellow, navy vanishes in dark mode, red
// looks like an error, mint barely shows on white. The last is what AI Connect ships.
export const EXAMPLES: { name: string; settings: Settings }[] = [
  { name: 'Bottle green', settings: START },
  { name: 'Taxi yellow', settings: { ...base, brand: '#ffc800' } },
  { name: 'Night navy', settings: { ...base, brand: '#14213d' } },
  { name: 'Signal red', settings: { ...base, brand: '#d62828' } },
  { name: 'Pale mint', settings: { ...base, brand: '#b8f2d8' } },
  { name: 'AI Connect\'s own look', settings: AI_CONNECT },
];

const HEX = /^#[0-9a-f]{6}$/;

// Accepts what people paste: "#FC0", "fc0", " #FFCC00 ".
export function parseHex(text: string): string | null {
  const value = text.trim().toLowerCase().replace(/^#?/, '#');
  const full = /^#[0-9a-f]{3}$/.test(value) ? `#${[...value.slice(1)].map((c) => c + c).join('')}` : value;
  return HEX.test(full) ? full : null;
}

// A font can arrive in a shared link and ends up in a stylesheet, so only the characters of a font list
// and var(--name) get through, with quotes closed.
export function parseFont(text: string): string | null {
  const value = text.trim();
  const allowed = /^(?:[\p{L}\p{N} "',.-]|var\(--[\w-]+\))+$/u.test(value);
  const closed = value.replaceAll(/"[^"]*"|'[^']*'/g, '').search(/["']/) === -1;
  return allowed && closed && value.length <= 200 ? value : null;
}

// Leaves out tokens that only repeat the shipped value. Without this, picking a brand colour after opening
// the AI Connect example would change nothing.
export function withoutShipped(overrides: Overrides): Overrides {
  const own = (mode: Mode) => Object.fromEntries(
    Object.entries(overrides[mode]).filter(([token, value]) => value !== SHIPPED[mode][token as ColorToken]),
  ) as Partial<Palette>;
  return { light: own('light'), dark: own('dark') };
}

// Hands tokens back to the studio, which works them out again.
export function release(tokens: { token: ColorToken; mode: Mode }[]) {
  return (settings: Settings): Settings => {
    const overrides = { light: { ...settings.overrides.light }, dark: { ...settings.overrides.dark } };
    for (const { token, mode } of tokens) {
      delete overrides[mode][token];
    }
    return { ...settings, overrides };
  };
}

export function toHash(settings: Settings): string {
  const params = new URLSearchParams({
    brand: settings.brand.slice(1),
    tint: String(settings.tint),
    radius: String(settings.radius),
    font: settings.font,
    dark: settings.scheme,
  });
  if (settings.signal) {
    params.set('signal', settings.signal.slice(1));
  }
  for (const mode of MODES) {
    for (const token of COLOR_TOKENS) {
      const value = settings.overrides[mode][token];
      if (value) {
        params.set(`${mode}.${token}`, value.slice(1));
      }
    }
  }
  return `#${params}`;
}

function numberFrom(text: string | null, max: number, fallback: number): number {
  const value = Number(text);
  return !text || !Number.isFinite(value) ? fallback : Math.round(Math.min(max, Math.max(0, value)));
}

// Reads a link. Anything it does not recognise falls back, so an edited or cut link still opens.
export function fromHash(hash: string): Settings | null {
  const params = new URLSearchParams(hash.replace(/^#/, ''));
  const brand = parseHex(params.get('brand') ?? '');
  if (!brand) {
    return null;
  }
  const overrides: Overrides = { light: {}, dark: {} };
  for (const mode of MODES) {
    for (const token of COLOR_TOKENS) {
      const value = parseHex(params.get(`${mode}.${token}`) ?? '');
      if (value) {
        overrides[mode][token] = value;
      }
    }
  }
  return {
    brand,
    signal: parseHex(params.get('signal') ?? ''),
    tint: numberFrom(params.get('tint'), 100, START.tint),
    radius: numberFrom(params.get('radius'), RADIUS_MAX, START.radius),
    font: parseFont(params.get('font') ?? '') ?? START.font,
    scheme: SCHEMES.find((scheme) => scheme === params.get('dark')) ?? START.scheme,
    overrides,
  };
}
