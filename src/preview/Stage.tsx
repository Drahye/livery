// The chat as visitors meet it, on a computer or on phones. The theme reaches it through the stylesheet the studio
// exports, placed after AI Connect's own, exactly as a site would load it.

import { useCallback, useEffect, useRef, useState } from 'react';
import type { MouseEvent } from 'react';
import { AiConnect } from '@tensorpass/aiconnect';
import { AiConnectProvider } from '@tensorpass/aiconnect-react';
import type { Locale } from '@tensorpass/aiconnect-react/parts';
import type { Check, Screen } from '../theme/audit.ts';
import type { Mode } from '../theme/tokens.ts';
import { Chat, LEAVES, markerFor } from './Chat.tsx';
import { PhoneFrame } from './PhoneFrame.tsx';
import type { Device } from './phoneMessages.ts';

const client = new AiConnect();

const MODE_NAME: Record<Mode, string> = { light: 'Light', dark: 'Dark' };
const DEVICE_NAME: Record<Device, string> = { iphone: 'iPhone', android: 'Android' };

export type View = 'computer' | 'phone';

interface Pane {
  mode: Mode;
  device: Device | null;
  name: string;
}

// Two panes at most. A chat with one look shows it on both phones; one with two shows a look on each.
function panesOf(view: View, modes: Mode[]): Pane[] {
  if (view === 'computer') {
    return modes.map((mode) => ({ mode, device: null, name: MODE_NAME[mode] }));
  }
  return (['iphone', 'android'] as const).map((device, index) => {
    const mode = modes[index] ?? modes[0]!;
    const name = modes.length > 1 ? `${DEVICE_NAME[device]}, ${mode}` : DEVICE_NAME[device];
    return { mode, device, name };
  });
}

interface StageProps {
  css: string;
  view: View;
  modes: Mode[];
  screen: Screen;
  locale: Locale;
  // The check whose element is outlined.
  shown: Check | null;
}

export function Stage({ css, view, modes, screen, locale, shown }: StageProps) {
  const stage = useRef<HTMLDivElement>(null);
  const [stopped, setStopped] = useState(false);
  const panes = panesOf(view, modes);

  useEffect(() => {
    if (shown) {
      const pane = stage.current?.querySelector(`.stage-${shown.mode}`);
      (pane?.querySelector(shown.selector) ?? pane)?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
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
  const onPhoneClick = useCallback((leaves: boolean) => setStopped(leaves), []);

  return (
    <AiConnectProvider client={client} locale={locale}>
      <style>{css}</style>
      <style>{shown ? markerFor(shown, screen, `.stage-${shown.mode}`) : ''}</style>
      <div className="stage" ref={stage} data-count={panes.length} onClickCapture={keepInside}>
        {panes.map(({ mode, device, name }) => (
          <section key={device ?? mode} className={`stage-half stage-${mode}`} aria-label={`${name} preview`}
            data-aic-theme={mode === 'dark' ? 'dark' : undefined}>
            {panes.length > 1 ? <h2 className="stage-name">{name}</h2> : null}
            {device ? (
              <PhoneFrame device={device} name={name} onClick={onPhoneClick}
                scene={{ css, mode, screen, locale, shown: shown?.mode === mode ? shown : null }} />
            ) : (
              <div className="stage-chat" lang={locale}><Chat name={mode} screen={screen} locale={locale} /></div>
            )}
          </section>
        ))}
      </div>
      <p className="stage-status" role="status">
        {stopped ? 'This is a preview, so that button is switched off. It will work on your website.' : null}
        {!stopped && view === 'computer' ? 'An example shop. Your chat keeps its own words.' : null}
        {!stopped && view === 'phone' ? 'On phones, a pop-up chat fills the screen, so its corners are square.' : null}
      </p>
    </AiConnectProvider>
  );
}
