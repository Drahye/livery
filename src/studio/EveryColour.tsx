import { useState } from 'react';
import type { Palettes } from '../theme/exportTheme.ts';
import { release } from '../theme/settings.ts';
import type { Settings } from '../theme/settings.ts';
import { COLOR_TOKENS, TOKEN_USE } from '../theme/tokens.ts';
import type { Mode } from '../theme/tokens.ts';
import type { Change } from './Controls.tsx';
import { Choice, ColorField } from './fields.tsx';

const MODE_OPTIONS: { id: Mode; label: string }[] = [{ id: 'light', label: 'Light' }, { id: 'dark', label: 'Dark' }];

interface EveryColourProps {
  modes: Mode[];
  settings: Settings;
  palettes: Palettes;
  change: Change;
}

export function EveryColour({ modes, settings, palettes, change }: EveryColourProps) {
  const [chosen, setChosen] = useState<Mode>('light');
  const mode = modes.includes(chosen) ? chosen : modes[0]!;
  const byHand = settings.overrides[mode];
  return (
    <div className="field">
      <div className="field-head">
        <h3 className="label">Every colour</h3>
        {Object.keys(byHand).length > 0 ? (
          <button type="button" className="button" onClick={() => change('reset', (last) => (
            { ...last, overrides: { ...last.overrides, [mode]: {} } }))}>Reset all</button>
        ) : null}
      </div>
      {modes.length > 1 ? <Choice legend="Version" options={MODE_OPTIONS} value={mode} onChange={setChosen} /> : null}
      <ul className="tokens">
        {COLOR_TOKENS.map((token) => (
          <li key={token}>
            <span>{TOKEN_USE[token]}<small>--aic-{token}</small></span>
            <ColorField hideLabel label={`${TOKEN_USE[token]}, ${mode}`} value={palettes[mode][token]}
              onChange={(hex) => change(`${mode} ${token}`, (last) => (
                { ...last, overrides: { ...last.overrides, [mode]: { ...last.overrides[mode], [token]: hex } } }))} />
            {byHand[token] ? (
              <button type="button" className="button" aria-label={`Reset ${TOKEN_USE[token]}, ${mode}`}
                onClick={() => change('reset one', release([{ token, mode }]))}>Reset</button>
            ) : null}
          </li>
        ))}
      </ul>
    </div>
  );
}
