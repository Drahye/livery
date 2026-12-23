import { COLOR_TOKENS, MODES, SHIPPED } from './tokens.ts';
import type { ColorToken, Mode, Palette } from './tokens.ts';

export type Overrides = Record<Mode, Partial<Palette>>;

export interface Settings {
  brand: string;
  // The colour that means "working on it". Null follows the brand.
  signal: string | null;
  // How much of the brand's hue the greys carry, 0 to 100.
  tint: number;
  radius: number;
  font: string;
  // Tokens set by hand. They win over the worked out value.
  overrides: Overrides;
}

export const RADIUS_MAX = 32;

export const FONTS = [
  { name: 'Your site\'s font', stack: 'inherit' },
  { name: 'System sans', stack: 'system-ui, sans-serif' },
  { name: 'Rounded', stack: 'ui-rounded, \'SF Pro Rounded\', Nunito, system-ui, sans-serif' },
  { name: 'Serif', stack: 'ui-serif, Georgia, \'Times New Roman\', serif' },
  { name: 'Mono', stack: 'ui-monospace, Menlo, Consolas, monospace' },
];

const base: Omit<Settings, 'brand'> = {
  signal: null, tint: 40, radius: 20, font: 'system-ui, sans-serif', overrides: { light: {}, dark: {} },
};

export const START: Settings = { ...base, brand: '#0f6b4f' };

export const AI_CONNECT: Settings = {
  brand: '#0b0d12', signal: '#0ab9f7', tint: 40, radius: 24, font: 'inherit',
  overrides: { light: { ...SHIPPED.light }, dark: { ...SHIPPED.dark } },
};

// Each starting point is a colour that breaks a careless theme in its own way.
export const EXAMPLES: { name: string; reason: string; settings: Settings }[] = [
  { name: 'Bottle green', reason: 'A colour that behaves', settings: START },
  { name: 'Taxi yellow', reason: 'White text disappears on it', settings: { ...base, brand: '#ffc800', radius: 8 } },
  { name: 'Night navy', reason: 'Vanishes in dark mode', settings: { ...base, brand: '#14213d', radius: 12 } },
  { name: 'Signal red', reason: 'Looks like an error', settings: { ...base, brand: '#d62828', radius: 16 } },
  { name: 'Pale mint', reason: 'Barely visible on white', settings: { ...base, brand: '#b8f2d8', radius: 28 } },
  { name: 'AI Connect', reason: 'The values it ships with', settings: AI_CONNECT },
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

export function toHash(settings: Settings): string {
  const params = new URLSearchParams({
    brand: settings.brand.slice(1),
    tint: String(settings.tint),
    radius: String(settings.radius),
    font: settings.font,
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
    overrides,
  };
}
