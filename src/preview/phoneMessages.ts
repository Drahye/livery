// What the studio and a phone page say to each other.

import type { Locale } from '@tensorpass/aiconnect-react/parts';
import type { Check, Screen } from '../theme/audit.ts';
import type { Mode } from '../theme/tokens.ts';

export type Device = 'iphone' | 'android';

// Where a check points. The check itself holds functions, which cannot be sent to another page.
export type Spot = Pick<Check, 'screen' | 'selector'>;

export interface Scene {
  css: string;
  mode: Mode;
  screen: Screen;
  locale: Locale;
  shown: Spot | null;
}

export type FromPhone = { kind: 'ready' } | { kind: 'click'; leaves: boolean };

export const deviceFrom = (search: string): Device => (
  new URLSearchParams(search).get('device') === 'android' ? 'android' : 'iphone');
