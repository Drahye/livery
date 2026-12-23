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

// For the custom CSS box of WordPress, Shopify and other site builders. Their chat has no `data-aic-theme`, so the
// choice about dark mode is written into the rules themselves. Kept short, because Shopify limits what the box holds.
export function toPasteCss({ font, radius, scheme }: Pick<Settings, 'font' | 'radius' | 'scheme'>,
  palettes: Palettes): string {
  const colors = (palette: Palette) => COLOR_TOKENS.map((token) => `--aic-${token}:${palette[token]}`).join(';');
  const frame = `--aic-font:${font};--aic-radius:${radius}px;`;
  const first = colors(palettes[scheme === 'dark' ? 'dark' : 'light']);
  const atNight = scheme === 'auto' ? `\n@media (prefers-color-scheme:dark){:root{${colors(palettes.dark)}}}` : '';
  return `/* AI chat colours, made with Livery */\n:root{${frame}${first}}${atNight}\n`;
}

// For an owner who has someone else look after the website.
export function toMessage(css: string, link: string): string {
  return `Hi,

Could you change the colours of the AI chat on our website? It runs on TensorPass AI Connect.

Please add this CSS to the whole site, after the chat's own styles:

${css}
This is how it should look:
${link}

Thank you!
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
