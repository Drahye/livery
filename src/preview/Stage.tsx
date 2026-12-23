// The chat in light and dark, next to each other. The theme reaches both through the stylesheet the studio exports,
// placed after AI Connect's own, exactly as a site would load it.

import { AiConnect } from '@tensorpass/aiconnect';
import { AiChatInline, AiConnectProvider } from '@tensorpass/aiconnect-react';
import type { Locale } from '@tensorpass/aiconnect-react/parts';
import type { Check, Screen } from '../theme/audit.ts';
import { MODES } from '../theme/tokens.ts';
import type { Mode } from '../theme/tokens.ts';
import { SampleChat } from './SampleChat.tsx';
import { SAMPLES } from './samples.ts';

const client = new AiConnect();

const MODE_NAME: Record<Mode, string> = { light: 'Light', dark: 'Dark' };

function Welcome({ locale, mode }: { locale: Locale; mode: Mode }) {
  const { title, intro, suggestions } = SAMPLES[locale];
  // AI Connect tells the chats of a page apart by their instructions, so each mode has its own.
  return (
    <AiChatInline system={`You help people choose a book. This is the ${mode} preview.`} title={title} intro={intro}
      suggestions={suggestions} />
  );
}

interface StageProps {
  css: string;
  screen: Screen;
  locale: Locale;
  // The check whose element is outlined.
  shown: Check | null;
}

export function Stage({ css, screen, locale, shown }: StageProps) {
  const marker = shown && shown.screen === screen
    ? `.stage-${shown.mode} ${shown.selector} { outline: 2px dashed var(--marker) !important; outline-offset: 3px; }`
    : '';
  return (
    <AiConnectProvider client={client} locale={locale}>
      <style>{css}</style>
      <style>{marker}</style>
      <div className="stage">
        {MODES.map((mode) => (
          <section key={mode} className={`stage-half stage-${mode}`} aria-label={`${MODE_NAME[mode]} preview`}
            data-aic-theme={mode === 'dark' ? 'dark' : undefined}>
            <h2 className="stage-name">{MODE_NAME[mode]}</h2>
            <div className="stage-chat" lang={locale}>
              {screen === 'welcome'
                ? <Welcome locale={locale} mode={mode} />
                : <SampleChat key={`${screen} ${locale}`} screen={screen} locale={locale} />}
            </div>
          </section>
        ))}
      </div>
    </AiConnectProvider>
  );
}
