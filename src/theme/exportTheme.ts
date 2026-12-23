import type { Settings } from './settings.ts';
import { COLOR_TOKENS } from './tokens.ts';
import type { Mode, Palette } from './tokens.ts';

export type Palettes = Record<Mode, Palette>;

const colorLines = (palette: Palette, indent: string) => COLOR_TOKENS
  .map((token) => `${indent}--aic-${token}: ${palette[token]};`).join('\n');

// Both modes are always written in full. AI Connect's dark rules weigh the same as `:root`, so a stylesheet that
// only sets `:root` also repaints dark mode with its light colours.
export function toCss({ font, radius }: Pick<Settings, 'font' | 'radius'>, palettes: Palettes): string {
  return `/* Load this after @tensorpass/aiconnect-react/styles.css */
:root {
  --aic-font: ${font};
  --aic-radius: ${radius}px;
${colorLines(palettes.light, '  ')}
}

[data-aic-theme='dark'] {
${colorLines(palettes.dark, '  ')}
}

@media (prefers-color-scheme: dark) {
  [data-aic-theme='auto'] {
${colorLines(palettes.dark, '    ')}
  }
}
`;
}

// Design Tokens Community Group format, for Figma plugins and token pipelines.
export function toTokensJson(palettes: Palettes): string {
  const group = (palette: Palette) => ({
    $type: 'color',
    ...Object.fromEntries(COLOR_TOKENS.map((token) => [token, { $value: palette[token] }])),
  });
  return `${JSON.stringify({ aic: { light: group(palettes.light), dark: group(palettes.dark) } }, null, 2)}\n`;
}
