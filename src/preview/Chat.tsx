// One chat at one moment, the same on a computer and on a phone.

import { AiChatInline } from '@tensorpass/aiconnect-react';
import type { Locale } from '@tensorpass/aiconnect-react/parts';
import type { Screen } from '../theme/audit.ts';
import type { Spot } from './phoneMessages.ts';
import { SampleChat } from './SampleChat.tsx';
import { SAMPLES } from './samples.ts';

interface ChatProps {
  // AI Connect tells the chats of a page apart by their instructions, so each preview names itself.
  name: string;
  screen: Screen;
  locale: Locale;
}

export function Chat({ name, screen, locale }: ChatProps) {
  if (screen !== 'welcome') {
    return <SampleChat key={`${screen} ${locale}`} screen={screen} locale={locale} />;
  }
  const { title, intro, suggestions } = SAMPLES[locale];
  return (
    <AiChatInline system={`You help people choose a book. This is the ${name} preview.`} title={title} intro={intro}
      suggestions={suggestions} />
  );
}

// Leads out of the preview: stores, apps and sign in windows.
export const LEAVES = '.aic-inline a[href], .aic-connect-card button, .aic-note-actions button';

// Outlines the element a check is about.
export function markerFor(shown: Spot | null, screen: Screen, scope = ''): string {
  return shown?.screen === screen
    ? `${scope} ${shown.selector} { outline: 2px dashed #d6007a !important; outline-offset: 3px; }` : '';
}
