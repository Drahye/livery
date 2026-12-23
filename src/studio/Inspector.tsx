import { useState } from 'react';
import type { Check, Note } from '../theme/audit.ts';
import { toCss, toTokensJson } from '../theme/exportTheme.ts';
import type { Palettes } from '../theme/exportTheme.ts';
import type { Settings } from '../theme/settings.ts';
import { COLOR_TOKENS, TOKEN_USE } from '../theme/tokens.ts';
import type { ColorToken, Mode } from '../theme/tokens.ts';
import type { Change } from './Controls.tsx';
import { Choice, ColorField } from './fields.tsx';
import { useCopied } from './useCopied.ts';

const MODE_OPTIONS: { id: Mode; label: string }[] = [{ id: 'light', label: 'Light' }, { id: 'dark', label: 'Dark' }];

// Two decimals, except that a ratio just short of its minimum is cut and not rounded: 4.496 reads 4.49.
function shownRatio({ ratio, minimum, passes }: Check): string {
  const cut = !passes && Number(ratio.toFixed(2)) >= minimum;
  return (cut ? Math.floor(ratio * 100) / 100 : ratio).toFixed(2);
}

function release(token: ColorToken, mode: Mode) {
  return (settings: Settings): Settings => {
    const { [token]: _released, ...rest } = settings.overrides[mode];
    return { ...settings, overrides: { ...settings.overrides, [mode]: rest } };
  };
}

interface ChecksProps {
  checks: Check[];
  notes: Note[];
  shown: Check | null;
  onShow: (check: Check | null) => void;
  change: Change;
}

function Checks({ checks, notes, shown, onShow, change }: ChecksProps) {
  const isShown = (check: Check) => shown?.id === check.id && shown.mode === check.mode;
  const inOrder = [...checks.filter((check) => !check.passes), ...checks.filter((check) => check.passes)];
  return (
    <>
      {notes.length > 0 ? (
        <ul className="notes">
          {notes.map((note) => (
            <li key={`${note.mode} ${note.id}`}><b>{note.mode === 'light' ? 'Light' : 'Dark'}.</b> {note.text}</li>
          ))}
        </ul>
      ) : null}
      <ul className="checks">
        {inOrder.map((check) => (
          <li key={`${check.mode} ${check.id}`} data-fails={!check.passes || undefined}>
            <button type="button" className="check-row" aria-pressed={isShown(check)}
              onClick={() => onShow(isShown(check) ? null : check)}>
              <i style={{ background: check.back, color: check.front }} aria-hidden="true">
                {check.minimum === 4.5 ? 'Aa' : <b />}
              </i>
              <span>{check.label}<small>{check.mode === 'light' ? 'Light' : 'Dark'}</small></span>
              <span className="ratio">
                {shownRatio(check)}
                <small>{check.passes ? 'passes' : 'needs'} {check.minimum}</small>
              </span>
            </button>
            {check.passes ? null : (
              <button type="button" className="button" aria-label={`Fix: ${check.label}, ${check.mode}`}
                onClick={() => change('fix', release(check.token, check.mode))}>Fix</button>
            )}
          </li>
        ))}
      </ul>
    </>
  );
}

function Tokens({ settings, palettes, change }: { settings: Settings; palettes: Palettes; change: Change }) {
  const [mode, setMode] = useState<Mode>('light');
  const byHand = settings.overrides[mode];
  return (
    <>
      <div className="panel-bar">
        <Choice legend="Mode" options={MODE_OPTIONS} value={mode} onChange={setMode} />
        {Object.keys(byHand).length > 0 ? (
          <button type="button" className="button" onClick={() => change('reset', (last) => (
            { ...last, overrides: { ...last.overrides, [mode]: {} } }))}>Reset {mode}</button>
        ) : null}
      </div>
      <ul className="tokens">
        {COLOR_TOKENS.map((token) => (
          <li key={token}>
            <span><code>--aic-{token}</code><small>{TOKEN_USE[token]}</small></span>
            <ColorField hideLabel label={`${token}, ${mode}`} value={palettes[mode][token]}
              onChange={(hex) => change(`${mode} ${token}`, (last) => (
                { ...last, overrides: { ...last.overrides, [mode]: { ...last.overrides[mode], [token]: hex } } }))} />
            {byHand[token] ? (
              <button type="button" className="button" aria-label={`Reset ${token}, ${mode}`}
                onClick={() => change('reset one', release(token, mode))}>Reset</button>
            ) : null}
          </li>
        ))}
      </ul>
    </>
  );
}

type Format = 'css' | 'json';

function Code({ settings, palettes }: { settings: Settings; palettes: Palettes }) {
  const [format, setFormat] = useState<Format>('css');
  const [copied, copy] = useCopied();
  const text = format === 'css' ? toCss(settings, palettes) : toTokensJson(palettes);
  return (
    <>
      <div className="panel-bar">
        <Choice legend="Format" value={format} onChange={setFormat}
          options={[{ id: 'css', label: 'CSS' }, { id: 'json', label: 'Design tokens' }]} />
        <button type="button" className="button button-main" onClick={() => void copy(text)}>
          {{ idle: 'Copy', done: 'Copied', failed: 'Select it below' }[copied]}
        </button>
      </div>
      <p className="hint">
        {format === 'css'
          ? 'Load it after AI Connect\'s stylesheet, then set data-aic-theme to light, dark or auto on your page.'
          : 'Colours only, in the Design Tokens format that Figma plugins read.'}
      </p>
      <pre tabIndex={0} aria-label="Theme code"><code>{text}</code></pre>
    </>
  );
}

type Tab = 'checks' | 'tokens' | 'code';

const TABS: { id: Tab; label: string }[] = [
  { id: 'checks', label: 'Checks' }, { id: 'tokens', label: 'Tokens' }, { id: 'code', label: 'Code' },
];

export interface InspectorProps extends ChecksProps {
  settings: Settings;
  palettes: Palettes;
}

export function Inspector({ settings, palettes, ...checks }: InspectorProps) {
  const [tab, setTab] = useState<Tab>('checks');
  const failing = checks.checks.filter((check) => !check.passes).length;
  return (
    <section className="inspector" aria-label="Result">
      <p className="verdict" role="status" data-fails={failing > 0 || undefined}>
        {failing === 0 ? `All ${checks.checks.length} contrast checks pass`
          : `${failing} of ${checks.checks.length} contrast checks fail`}
      </p>
      <Choice legend="Panel" value={tab} onChange={setTab}
        options={TABS} />
      <div className="panel">
        {tab === 'checks' ? <Checks {...checks} /> : null}
        {tab === 'tokens' ? <Tokens settings={settings} palettes={palettes} change={checks.change} /> : null}
        {tab === 'code' ? <Code settings={settings} palettes={palettes} /> : null}
      </div>
    </section>
  );
}
