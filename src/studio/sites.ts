// Where the design can go, and what to copy for each place.

import { toCss, toMessage, toPasteCss } from '../theme/exportTheme.ts';
import type { Palettes } from '../theme/exportTheme.ts';
import type { Settings } from '../theme/settings.ts';

export const SITES = [
  { id: 'wordpress', label: 'WordPress' },
  { id: 'shopify', label: 'Shopify' },
  { id: 'builder', label: 'Wix, Squarespace or another builder' },
  { id: 'helper', label: 'Someone looks after it for me' },
  { id: 'code', label: 'I write the code' },
] as const;

export type Site = typeof SITES[number]['id'];
export type PasteSite = Exclude<Site, 'helper' | 'code'>;

// TensorPass's own instructions for adding the chat.
export const GUIDES: Record<PasteSite, string> = {
  wordpress: 'https://tensorpass.app/docs/quickstart/wordpress',
  shopify: 'https://tensorpass.app/docs/quickstart/shopify',
  builder: 'https://github.com/tensorpass/aiconnect#readme',
};

export function textFor(site: Site, settings: Settings, palettes: Palettes, link: string): string {
  const paste = toPasteCss(settings, palettes);
  switch (site) {
    case 'builder':
      return `<style>\n${paste}</style>\n`;
    case 'helper':
      return toMessage(paste, link);
    case 'code':
      return toCss(settings, palettes);
    default:
      return paste;
  }
}

// The address as people type it, "myshop.com" or a page they copied. Null until it could be a website.
export function siteFrom(address: string): URL | null {
  const text = address.trim();
  const url = URL.parse(/^https?:\/\//i.test(text) ? text : `https://${text}`);
  return url && /^[^.\s]+(\.[^.\s]+)+$/.test(url.hostname) && !url.username ? url : null;
}

// WordPress opens its sign in page first when it has to, then carries on to Appearance.
export const appearancePage = (site: URL) => `${site.origin}/wp-admin/themes.php`;
