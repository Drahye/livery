import { useId, useState } from 'react';
import type { RefObject } from 'react';
import { EXAMPLES, FONTS, modesOf, parseFont, RADIUS_MAX, toHash, withoutShipped } from '../theme/settings.ts';
import type { Scheme, Settings } from '../theme/settings.ts';
import type { Palettes } from '../theme/exportTheme.ts';
import { EveryColour } from './EveryColour.tsx';
import { Choice, ColorField, RangeField, StepTitle } from './fields.tsx';
import type { StepState } from './fields.tsx';
import { LogoPicker, Swatches } from './LogoPicker.tsx';
import { ScreenPicker } from './ScreenPicker.tsx';

export type Change = (control: string, update: (settings: Settings) => Settings) => void;

const BACKGROUNDS = [{ id: '0', label: 'Plain' }, { id: '40', label: 'Soft' }, { id: '100', label: 'Tinted' }];
const CORNERS = [{ id: '2', label: 'Square' }, { id: '16', label: 'Soft' }, { id: '28', label: 'Round' }];
const SCHEMES: { id: Scheme; label: string }[] = [
  { id: 'light', label: 'No, it is always light' },
  { id: 'auto', label: 'Yes, it follows the visitor\'s device' },
  { id: 'dark', label: 'It is always dark' },
];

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
        <input type="text" className="text-input" aria-label="Name of the font" spellCheck={false}
          aria-invalid={invalid} value={draft ?? font}
          onChange={(event) => {
            setDraft(event.target.value);
            const parsed = parseFont(event.target.value);
            if (parsed) {
              onChange(parsed);
            }
          }}
          onBlur={() => setDraft(null)} />
      ) : null}
      {custom || font === 'inherit' ? (
        <p className="hint">
          {custom ? 'Type its name. It has to be on your website already.'
            : 'The preview uses a standard font. Your website will use its own.'}
        </p>
      ) : null}
    </div>
  );
}

interface ControlsProps {
  settings: Settings;
  palettes: Palettes;
  // Like `change`, for the colour that finishes the first step.
  pickColour: Change;
  change: Change;
  chosen: boolean;
  states: [StepState, StepState];
  logoField: RefObject<HTMLInputElement | null>;
  styleStep: RefObject<HTMLDivElement | null>;
}

export function Controls({
  settings, palettes, pickColour, change, chosen, states, logoField, styleStep,
}: ControlsProps) {
  const setBrand = (brand: string) => pickColour('brand',
    (last) => ({ ...last, brand, overrides: withoutShipped(last.overrides) }));
  const setTint = (tint: number) => change('tint',
    (last) => ({ ...last, tint, overrides: withoutShipped(last.overrides) }));
  const setRadius = (radius: number) => change('radius', (last) => ({ ...last, radius }));
  // An example brings its colours. When the chat goes dark is about the visitor's own website, so that stays.
  const examples = EXAMPLES.map(({ name, settings: example }) => (
    { name, settings: { ...example, scheme: settings.scheme } }));

  return (
    <section className="controls" aria-label="Design">
      <div className="step">
        <StepTitle number={1} state={states[0]}>Your colour</StepTitle>
        <ColorField label="Main colour of your website" value={settings.brand} onChange={setBrand} />
        <LogoPicker brand={settings.brand} field={logoField} onPick={setBrand} />
        <ScreenPicker onPick={setBrand} />
        <div className="field">
          <h3 className="label">Or try one of these</h3>
          <Swatches onPick={(_, name) => pickColour(`example ${name}`, () => (
            examples.find((example) => example.name === name)!.settings))}
            colors={examples.map(({ name, settings: example }) => ({
              name, hex: example.signal ?? example.brand, on: chosen && toHash(example) === toHash(settings),
            }))} />
        </div>
      </div>

      <div className="step" ref={styleStep}>
        <StepTitle number={2} state={states[1]}>Your style</StepTitle>
        <Choice legend="Background" showLegend options={BACKGROUNDS} value={String(settings.tint)}
          onChange={(tint) => setTint(Number(tint))} />
        <Choice legend="Corners" showLegend options={CORNERS} value={String(settings.radius)}
          onChange={(radius) => setRadius(Number(radius))} />
        <FontField font={settings.font} onChange={(font) => change('font', (last) => ({ ...last, font }))} />
        <fieldset className="radios">
          <legend className="label">Does your website have a dark version?</legend>
          {SCHEMES.map(({ id, label }) => (
            <label key={id}>
              <input type="radio" name="scheme" checked={settings.scheme === id}
                onChange={() => change('scheme', (last) => ({ ...last, scheme: id }))} />
              {label}
            </label>
          ))}
          <p className="hint">Not sure? Turn on dark mode on your phone and open your website. If it goes dark, the
            answer is yes.</p>
        </fieldset>
      </div>

      <details className="more">
        <summary>More control</summary>
        <div className="step">
          <p className="hint">You can skip all of this. Undo takes back anything you try.</p>
          <div className="field">
            <label className="check">
              <input type="checkbox" checked={settings.signal !== null} onChange={(event) => change('signal on',
                (last) => ({
                  ...last,
                  signal: event.target.checked ? last.brand : null,
                  overrides: withoutShipped(last.overrides),
                }))} />
              Use a second colour while the chat works
            </label>
            {settings.signal === null ? null : (
              <ColorField label="Second colour" value={settings.signal} onChange={(signal) => change('signal',
                (last) => ({ ...last, signal, overrides: withoutShipped(last.overrides) }))} />
            )}
          </div>
          <RangeField label="Colour in the background" value={settings.tint} max={100} unit="%" onChange={setTint} />
          <RangeField label="Corner roundness" value={settings.radius} max={RADIUS_MAX} unit="px"
            onChange={setRadius} />
          <EveryColour modes={modesOf(settings.scheme)} settings={settings} palettes={palettes} change={change} />
        </div>
      </details>
    </section>
  );
}
