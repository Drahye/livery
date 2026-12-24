import { useId, useState } from 'react';
import type { ReactNode } from 'react';
import { parseHex } from '../theme/settings.ts';

export type StepState = 'done' | 'now' | 'later';

interface StepTitleProps {
  id?: string;
  number: number;
  state: StepState;
  children: ReactNode;
}

export function StepTitle({ id, number, state, children }: StepTitleProps) {
  return (
    <h2 id={id} className="step-title" data-state={state} aria-current={state === 'now' ? 'step' : undefined}>
      <span className="badge">
        {state === 'done' ? (
          <svg width="12" height="12" viewBox="0 0 12 12" role="img" aria-label="Done">
            <path d="m2.5 6.5 2.5 2.5 4.5-5.5" />
          </svg>
        ) : number}
      </span>
      {children}
    </h2>
  );
}

interface ColorFieldProps {
  label: string;
  value: string;
  onChange: (hex: string) => void;
  hideLabel?: boolean;
}

// A swatch that opens the system picker, and the hex beside it for pasting. Half typed text stays in the box and
// changes nothing until it is a colour.
export function ColorField({ label, value, onChange, hideLabel }: ColorFieldProps) {
  const id = useId();
  const [draft, setDraft] = useState<string | null>(null);
  const invalid = draft !== null && parseHex(draft) === null;
  return (
    <div className="color-field">
      <label htmlFor={id} className={hideLabel ? 'hidden' : 'label'}>{label}</label>
      <div className="color-inputs" data-invalid={invalid || undefined}>
        <input type="color" aria-label={`${label}, picker`} value={value}
          onChange={(event) => onChange(event.target.value)} />
        <input id={id} type="text" spellCheck={false} autoComplete="off" value={draft ?? value}
          aria-invalid={invalid} aria-describedby={invalid ? `${id}-error` : undefined}
          onChange={(event) => {
            setDraft(event.target.value);
            const hex = parseHex(event.target.value);
            // Three digits may be the start of six, so they wait for the field to be left.
            if (hex && event.target.value.replace('#', '').trim().length === 6) {
              onChange(hex);
            }
          }}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              event.currentTarget.blur();
            }
          }}
          onBlur={() => {
            const hex = draft === null ? null : parseHex(draft);
            if (hex) {
              onChange(hex);
            }
            setDraft(null);
          }} />
      </div>
      {invalid ? <p id={`${id}-error`} className="error">Colour codes look like #0F6B4F.</p> : null}
    </div>
  );
}

interface RangeFieldProps {
  label: string;
  value: number;
  max: number;
  unit: string;
  onChange: (value: number) => void;
}

export function RangeField({ label, value, max, unit, onChange }: RangeFieldProps) {
  const id = useId();
  return (
    <div className="field">
      <div className="field-head">
        <label htmlFor={id} className="label">{label}</label>
        <output htmlFor={id}>{value}{unit}</output>
      </div>
      <input id={id} type="range" min={0} max={max} value={value}
        onChange={(event) => onChange(event.target.valueAsNumber)} />
    </div>
  );
}

interface ChoiceProps<T extends string> {
  legend: string;
  options: { id: T; label: string }[];
  // May be none of the options, when a slider set something in between.
  value: T;
  onChange: (value: T) => void;
  showLegend?: boolean;
}

// One choice out of a few. Radio buttons underneath, so arrow keys and screen readers work without extra code.
export function Choice<T extends string>({ legend, options, value, onChange, showLegend }: ChoiceProps<T>) {
  const group = useId();
  return (
    <fieldset className="choice">
      <legend className={showLegend ? 'label' : 'hidden'}>{legend}</legend>
      <div>
        {options.map(({ id, label }) => (
          <label key={id}>
            <input type="radio" name={group} value={id} checked={id === value} onChange={() => onChange(id)} />
            <span>{label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
