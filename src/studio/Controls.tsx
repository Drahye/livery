import { useId, useState } from 'react';
import { EXAMPLES, FONTS, parseFont, RADIUS_MAX, toHash, withoutShipped } from '../theme/settings.ts';
import type { Settings } from '../theme/settings.ts';
import { ColorField, RangeField } from './fields.tsx';

export type Change = (control: string, update: (settings: Settings) => Settings) => void;

function FontField({ font, onChange }: { font: string; onChange: (font: string) => void }) {
  const id = useId();
  const known = FONTS.some(({ stack }) => stack === font);
  const [typing, setTyping] = useState(false);
  const [draft, setDraft] = useState<string | null>(null);
  const custom = typing || !known;
  const invalid = draft !== null && parseFont(draft) === null;
  return (
    <div className="field">
      <label htmlFor={id} className="label">Font</label>
      <select id={id} value={custom ? 'custom' : font} onChange={(event) => {
        setTyping(event.target.value === 'custom');
        setDraft(null);
        if (event.target.value !== 'custom') {
          onChange(event.target.value);
        }
      }}>
        {FONTS.map(({ name, stack }) => <option key={stack} value={stack}>{name}</option>)}
        <option value="custom">Another font</option>
      </select>
      {custom ? (
        <>
          <input type="text" className="text-input" aria-label="Font list, as in CSS" spellCheck={false}
            aria-invalid={invalid} value={draft ?? font}
            onChange={(event) => {
              setDraft(event.target.value);
              const parsed = parseFont(event.target.value);
              if (parsed) {
                onChange(parsed);
              }
            }}
            onBlur={() => setDraft(null)} />
          <p className="hint">Write it as in CSS. It shows here if it is installed on this computer.</p>
        </>
      ) : null}
    </div>
  );
}

export function Controls({ settings, change }: { settings: Settings; change: Change }) {
  const current = toHash(settings);
  return (
    <section className="controls" aria-label="Brand">
      <ColorField label="Brand colour" value={settings.brand} onChange={(brand) => change('brand',
        (last) => ({ ...last, brand, overrides: withoutShipped(last.overrides) }))} />

      <div className="field">
        <label className="check">
          <input type="checkbox" checked={settings.signal === null} onChange={(event) => change('signal follows',
            (last) => ({
              ...last,
              signal: event.target.checked ? null : last.brand,
              overrides: withoutShipped(last.overrides),
            }))} />
          Use it for activity too
        </label>
        <p className="hint">Activity is the caret, the running tool and the focus ring.</p>
        {settings.signal === null ? null : (
          <ColorField label="Activity colour" value={settings.signal} onChange={(signal) => change('signal',
            (last) => ({ ...last, signal, overrides: withoutShipped(last.overrides) }))} />
        )}
      </div>

      <RangeField label="Brand in the greys" value={settings.tint} max={100} unit="%"
        hint="How much of your colour the backgrounds and text carry."
        onChange={(tint) => change('tint',
          (last) => ({ ...last, tint, overrides: withoutShipped(last.overrides) }))} />

      <RangeField label="Corner radius" value={settings.radius} max={RADIUS_MAX} unit="px"
        hint="Shapes the chat's frame. AI Connect fixes the corners of buttons and bubbles."
        onChange={(radius) => change('radius', (last) => ({ ...last, radius }))} />

      <FontField font={settings.font} onChange={(font) => change('font', (last) => ({ ...last, font }))} />

      <div>
        <h2 id="examples" className="label">Try a difficult one</h2>
        <ul className="examples">
          {EXAMPLES.map(({ name, reason, settings: example }) => (
            <li key={name}>
              <button type="button" aria-pressed={toHash(example) === current}
                onClick={() => change(`example ${name}`, () => example)}>
                <i style={{ background: example.signal ?? example.brand }} aria-hidden="true" />
                <span>{name}<small>{reason}</small></span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
