// The chat in light and dark, next to each other. The theme reaches both through the stylesheet the studio exports,
// placed after AI Connect's own, exactly as a site would load it.

import { useEffect, useRef, useState } from 'react';
import type { MouseEvent } from 'react';
import { AiConnect } from '@tensorpass/aiconnect';
import { AiChatInline, AiConnectProvider } from '@tensorpass/aiconnect-react';
import type { Locale } from '@tensorpass/aiconnect-react/parts';
import type { Check, Screen } from '../theme/audit.ts';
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

// Leads out of the preview: the store page of AI Wallet and the sign in windows.
const LEAVES = '.stage-chat a[href], .aic-connect-card button';

interface StageProps {
  css: string;
  modes: Mode[];
  screen: Screen;
  locale: Locale;
  // The check whose element is outlined.
  shown: Check | null;
}

export function Stage({ css, modes, screen, locale, shown }: StageProps) {
  const marker = shown && shown.screen === screen
    ? `.stage-${shown.mode} ${shown.selector} { outline: 2px dashed var(--marker) !important; outline-offset: 3px; }`
    : '';
  const stage = useRef<HTMLDivElement>(null);
  const [stopped, setStopped] = useState(false);

  useEffect(() => {
    if (shown) {
      stage.current?.querySelector(`.stage-${shown.mode} ${shown.selector}`)?.scrollIntoView({ block: 'nearest' });
    }
  }, [shown]);

  const keepInside = (event: MouseEvent<HTMLElement>) => {
    const leaves = (event.target as Element).closest(LEAVES) !== null;
    if (leaves) {
      event.preventDefault();
      event.stopPropagation();
    }
    setStopped(leaves);
  };

  return (
    <AiConnectProvider client={client} locale={locale}>
      <style>{css}</style>
      <style>{marker}</style>
      <div className="stage" ref={stage} data-count={modes.length} onClickCapture={keepInside}>
        {modes.map((mode) => (
          <section key={mode} className={`stage-half stage-${mode}`} aria-label={`${MODE_NAME[mode]} preview`}
            data-aic-theme={mode === 'dark' ? 'dark' : undefined}>
            {modes.length > 1 ? <h2 className="stage-name">{MODE_NAME[mode]}</h2> : null}
            <div className="stage-chat" lang={locale}>
              {screen === 'welcome'
                ? <Welcome locale={locale} mode={mode} />
                : <SampleChat key={`${screen} ${locale}`} screen={screen} locale={locale} />}
            </div>
          </section>
        ))}
      </div>
      <p className="stage-status" role="status">
        {stopped ? 'This is a preview, so that button is switched off. It will work on your website.' : null}
      </p>
    </AiConnectProvider>
  );
}
