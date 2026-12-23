import { useMemo, useState } from 'react';
import type { Locale } from '@tensorpass/aiconnect-react/parts';
import { Stage } from '../preview/Stage.tsx';
import { LOCALES } from '../preview/samples.ts';
import { auditPalette, notesFor } from '../theme/audit.ts';
import type { Check, Screen } from '../theme/audit.ts';
import { derivePalette } from '../theme/derive.ts';
import { toCss } from '../theme/exportTheme.ts';
import { MODES } from '../theme/tokens.ts';
import { Controls } from './Controls.tsx';
import { Choice } from './fields.tsx';
import { Inspector } from './Inspector.tsx';
import { useCopied } from './useCopied.ts';
import { useSettings } from './useSettings.ts';

const SCREENS: { id: Screen; label: string }[] = [
  { id: 'welcome', label: 'First visit' },
  { id: 'answering', label: 'Answering' },
  { id: 'approval', label: 'Approval' },
  { id: 'problem', label: 'Problem' },
];

export function Studio() {
  const { settings, change, undo, canUndo } = useSettings();
  const [screen, setScreen] = useState<Screen>('answering');
  const [locale, setLocale] = useState<Locale>('en');
  const [shown, setShown] = useState<Check | null>(null);
  const [copied, copy] = useCopied();

  const palettes = useMemo(
    () => ({ light: derivePalette(settings, 'light'), dark: derivePalette(settings, 'dark') }), [settings]);
  const checks = MODES.flatMap((mode) => auditPalette(palettes[mode], mode));
  const notes = MODES.flatMap((mode) => notesFor(palettes[mode], mode, settings.brand));

  const show = (check: Check | null) => {
    setShown(check);
    if (check) {
      setScreen(check.screen);
    }
  };

  return (
    <div className="studio">
      <header className="top">
        <h1>Livery</h1>
        <p>Fit AI Connect&rsquo;s chat to your brand</p>
        <button type="button" className="button" onClick={undo} disabled={!canUndo}>Undo</button>
        <button type="button" className="button" onClick={() => void copy(window.location.href)}>
          {{ idle: 'Copy link', done: 'Link copied', failed: 'Copy it from the address bar' }[copied]}
        </button>
      </header>
      <Controls settings={settings} change={change} />
      <main>
        <div className="stage-bar">
          <Choice legend="Moment" options={SCREENS} value={screen} onChange={(next) => {
            setScreen(next);
            setShown(null);
          }} />
          <Choice legend="Language" options={LOCALES} value={locale} onChange={setLocale} />
        </div>
        <Stage css={toCss(settings, palettes)} screen={screen} locale={locale} shown={shown} />
      </main>
      <Inspector settings={settings} palettes={palettes} checks={checks} notes={notes} shown={shown} onShow={show}
        change={change} />
    </div>
  );
}
