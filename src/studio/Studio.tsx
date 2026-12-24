import { useMemo, useRef, useState } from 'react';
import type { Locale } from '@tensorpass/aiconnect-react/parts';
import { Stage } from '../preview/Stage.tsx';
import type { View } from '../preview/Stage.tsx';
import { auditPalette, notesFor } from '../theme/audit.ts';
import type { Check, Note, Screen } from '../theme/audit.ts';
import { derivePalette } from '../theme/derive.ts';
import { toCss } from '../theme/exportTheme.ts';
import { modesOf, release, toHash } from '../theme/settings.ts';
import { AddToSite } from './AddToSite.tsx';
import { Controls } from './Controls.tsx';
import type { Change } from './Controls.tsx';
import type { StepState } from './fields.tsx';
import { Guide } from './Guide.tsx';
import { guideFor } from './progress.ts';
import type { Act } from './progress.ts';
import { Readability } from './Readability.tsx';
import { read, startFrom } from './saved.ts';
import { textFor } from './sites.ts';
import { StageBar } from './StageBar.tsx';
import { useCopied } from './useCopied.ts';
import { useProgress } from './useProgress.ts';
import { useSettings } from './useSettings.ts';

// Controls of the second step. Changing one says that the owner has looked at the style.
const STYLE = new Set(['tint', 'radius', 'font', 'scheme']);

// A note that holds in light and in dark is said once.
const once = (notes: Note[]) => notes.filter((note, at) => notes.findIndex(({ id }) => id === note.id) === at);

export function Studio() {
  const [start] = useState(() => startFrom(window.location.hash, read()));
  const { settings, change, undo, canUndo } = useSettings(start.settings);
  const { progress, advance, back, kept } = useProgress(start, settings);
  const [screen, setScreen] = useState<Screen>('answering');
  const [view, setView] = useState<View>('computer');
  const [locale, setLocale] = useState<Locale>('en');
  const [shown, setShown] = useState<Check | null>(null);
  const [shared, share] = useCopied();
  const [copied, copy] = useCopied();
  const logoField = useRef<HTMLInputElement>(null);
  const styleStep = useRef<HTMLDivElement>(null);
  const siteField = useRef<HTMLSelectElement>(null);

  const palettes = useMemo(
    () => ({ light: derivePalette(settings, 'light'), dark: derivePalette(settings, 'dark') }), [settings]);
  const modes = modesOf(settings.scheme);
  const checks = modes.flatMap((mode) => auditPalette(palettes[mode], mode));
  const failing = checks.filter((check) => !check.passes);
  const notes = once(modes.flatMap((mode) => notesFor(palettes[mode], mode, settings.brand)));
  const design = toHash(settings);
  // Not read from the address, which only changes after this has rendered.
  const link = `${window.location.origin}${window.location.pathname}${design}`;
  const next = guideFor(progress, design, failing.length);

  const pickColour: Change = (control, update) => {
    advance({ colour: true });
    setShown(null);
    change(control, update);
  };
  const changeDesign: Change = (control, update) => {
    advance(STYLE.has(control) ? { style: true } : {});
    change(control, update);
  };

  const show = (check: Check | null) => {
    setShown(check);
    if (check) {
      setScreen(check.screen);
    }
  };

  const text = progress.site ? textFor(progress.site, settings, palettes, link) : '';
  const hasCopied = () => advance({ colour: true, style: true, copied: design, done: false });
  const copyDesign = async () => {
    if (await copy(text)) {
      hasCopied();
    } else {
      siteField.current?.scrollIntoView();
    }
  };

  const act = (id: Act) => {
    switch (id) {
      case 'logo':
        return logoField.current?.click();
      case 'fix':
        show(null);
        return changeDesign('fix all', release(failing));
      case 'keep':
        return advance({ style: true });
      case 'style':
        styleStep.current?.scrollIntoView();
        return styleStep.current?.querySelector<HTMLInputElement>('input:checked')?.focus({ preventScroll: true });
      case 'add':
        siteField.current?.scrollIntoView();
        return siteField.current?.focus({ preventScroll: true });
      case 'copy':
        return void copyDesign();
      case 'done':
        return advance({ done: true });
      case 'help': {
        const trouble = document.querySelector<HTMLDetailsElement>('#trouble');
        if (trouble) {
          trouble.open = true;
          trouble.scrollIntoView();
          trouble.querySelector('summary')?.focus({ preventScroll: true });
        }
      }
    }
  };

  const finished = progress.done && progress.copied === design;
  const stateOf = (step: 1 | 2 | 3, done: boolean): StepState => (done ? 'done' : next.step === step ? 'now' : 'later');

  return (
    <div className="studio">
      <header className="top">
        <h1>Livery</h1>
        <p>{kept ? 'Your design is saved in this browser' : 'Make the AI chat on your website look like yours'}</p>
        <button type="button" className="button" onClick={undo} disabled={!canUndo}>Undo</button>
        <button type="button" className="button" title="Copies a link that opens this design"
          onClick={() => void share(link)}>
          {{ idle: 'Share design', done: 'Link copied', failed: 'Use the address bar' }[shared]}
        </button>
      </header>
      <Guide next={next} back={back} onAct={act} />
      <Controls settings={settings} palettes={palettes} pickColour={pickColour} change={changeDesign}
        chosen={progress.colour} states={[stateOf(1, progress.colour), stateOf(2, progress.style)]}
        logoField={logoField} styleStep={styleStep} />
      <main>
        <StageBar screen={screen} view={view} locale={locale} onView={setView} onLocale={setLocale}
          onScreen={(to) => {
            setScreen(to);
            setShown(null);
          }} />
        <Stage css={toCss(settings, palettes)} view={view} modes={modes} screen={screen} locale={locale}
          shown={shown} />
      </main>
      <div className="result">
        <Readability settings={settings} checks={checks} notes={notes} chosen={progress.colour} shown={shown}
          onShow={show} change={changeDesign} />
        <AddToSite text={text} palettes={palettes} progress={progress} state={stateOf(3, finished)} copied={copied}
          siteField={siteField}
          onSite={(site) => advance({ site, copied: null, done: false })}
          onAddress={(address) => advance({ address })}
          onCopy={() => void copyDesign()} onCopyByHand={hasCopied} />
      </div>
    </div>
  );
}
