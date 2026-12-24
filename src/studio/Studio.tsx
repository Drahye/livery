import { useMemo, useState } from 'react';
import type { Locale } from '@tensorpass/aiconnect-react/parts';
import { Stage } from '../preview/Stage.tsx';
import type { View } from '../preview/Stage.tsx';
import { LOCALES } from '../preview/samples.ts';
import { auditPalette, notesFor } from '../theme/audit.ts';
import type { Check, Note, Screen } from '../theme/audit.ts';
import { derivePalette } from '../theme/derive.ts';
import { toCss } from '../theme/exportTheme.ts';
import { modesOf } from '../theme/settings.ts';
import { AddToSite } from './AddToSite.tsx';
import { Controls } from './Controls.tsx';
import { Choice } from './fields.tsx';
import { Readability } from './Readability.tsx';
import { useCopied } from './useCopied.ts';
import { useSettings } from './useSettings.ts';

const SCREENS: { id: Screen; label: string }[] = [
  { id: 'welcome', label: 'Welcome' },
  { id: 'answering', label: 'Answering' },
  { id: 'approval', label: 'Ordering' },
  { id: 'problem', label: 'Error' },
];

const VIEWS: { id: View; label: string }[] = [
  { id: 'computer', label: 'Computer' },
  { id: 'phone', label: 'Phone' },
];

// A note that holds in light and in dark is said once.
const once = (notes: Note[]) => notes.filter((note, at) => notes.findIndex(({ id }) => id === note.id) === at);

export function Studio() {
  const { settings, change, undo, canUndo } = useSettings();
  const [screen, setScreen] = useState<Screen>('answering');
  const [view, setView] = useState<View>('computer');
  const [locale, setLocale] = useState<Locale>('en');
  const [shown, setShown] = useState<Check | null>(null);
  const [copied, copy] = useCopied();

  const palettes = useMemo(
    () => ({ light: derivePalette(settings, 'light'), dark: derivePalette(settings, 'dark') }), [settings]);
  const modes = modesOf(settings.scheme);
  const checks = modes.flatMap((mode) => auditPalette(palettes[mode], mode));
  const notes = once(modes.flatMap((mode) => notesFor(palettes[mode], mode, settings.brand)));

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
        <p>Make the AI chat on your website look like yours</p>
        <button type="button" className="button" onClick={undo} disabled={!canUndo}>Undo</button>
        <button type="button" className="button" onClick={() => void copy(window.location.href)}>
          {{ idle: 'Copy link', done: 'Copied', failed: 'Use the address bar' }[copied]}
        </button>
        <a className="button button-main to-add" href="#add" onClick={(event) => {
          // The address holds the design, so this link must not replace it.
          event.preventDefault();
          document.getElementById('add')?.focus();
          document.getElementById('add')?.scrollIntoView();
        }}>Add to site</a>
      </header>
      <Controls settings={settings} palettes={palettes} change={change} />
      <main>
        <div className="stage-bar">
          <Choice legend="Show the chat" options={SCREENS} value={screen} onChange={(next) => {
            setScreen(next);
            setShown(null);
          }} />
          <Choice legend="Show it on" options={VIEWS} value={view} onChange={setView} />
          <select aria-label="Preview language" value={locale}
            onChange={(event) => setLocale(event.target.value as Locale)}>
            {LOCALES.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
          </select>
        </div>
        <Stage css={toCss(settings, palettes)} view={view} modes={modes} screen={screen} locale={locale}
          shown={shown} />
      </main>
      <div className="result">
        <Readability settings={settings} checks={checks} notes={notes} shown={shown} onShow={show} change={change} />
        <AddToSite settings={settings} palettes={palettes} />
      </div>
    </div>
  );
}
