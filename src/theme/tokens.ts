// The colour tokens AI Connect reads, and the values @tensorpass/aiconnect-design 0.1.26 ships for them.
// A test compares these with the installed package, so an upgrade that changes one fails here first.

export const COLOR_TOKENS = [
  'surface', 'ground', 'border', 'field-edge', 'ink', 'muted', 'accent', 'accent-ink',
  'cyan', 'cyan-soft', 'cyan-faint', 'halo', 'focus', 'danger', 'chip', 'chip-ink', 'stripe',
] as const;

export type ColorToken = typeof COLOR_TOKENS[number];
export type Palette = Record<ColorToken, string>;
export type Mode = 'light' | 'dark';
export const MODES: Mode[] = ['light', 'dark'];

export const TOKEN_USE: Record<ColorToken, string> = {
  surface: 'Chat background',
  ground: 'Round buttons, full page background',
  border: 'Hairlines and card outlines',
  'field-edge': 'Outline of the question box',
  ink: 'Text',
  muted: 'Secondary text, placeholder',
  accent: 'Send and primary buttons',
  'accent-ink': 'Text and icons on the accent',
  cyan: 'Typing caret, tool light, approval edge',
  'cyan-soft': 'Resting rings and arcs',
  'cyan-faint': 'Glow around a focused field',
  halo: 'Disc behind the tool light',
  focus: 'Keyboard focus ring',
  danger: 'Errors and blocked actions',
  chip: 'Disc behind provider logos',
  'chip-ink': 'Logo colour on the disc',
  stripe: 'Stripe on the key card',
};

export const SHIPPED: Record<Mode, Palette> = {
  light: {
    surface: '#ffffff', ground: '#f6f7f9', border: '#e6e8ec', 'field-edge': '#7c818b', ink: '#0b0d12',
    muted: '#5e636d', accent: '#0b0d12', 'accent-ink': '#ffffff', cyan: '#0ab9f7', 'cyan-soft': '#7fddfb',
    'cyan-faint': '#cff4fc', halo: '#e3f8fd', focus: '#046b92', danger: '#c4321f', chip: '#ffffff',
    'chip-ink': '#0b0d12', stripe: '#15161a',
  },
  dark: {
    surface: '#17181d', ground: '#0e0f13', border: '#2a2c33', 'field-edge': '#747986', ink: '#f3f4f6',
    muted: '#9aa0aa', accent: '#f3f4f6', 'accent-ink': '#0e0f13', cyan: '#0ab9f7', 'cyan-soft': '#7fddfb',
    'cyan-faint': '#0f3a49', halo: '#0c2a35', focus: '#0ab9f7', danger: '#ff8a7a', chip: '#ffffff',
    'chip-ink': '#0b0d12', stripe: '#050506',
  },
};
