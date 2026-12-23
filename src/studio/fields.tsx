import { useId, useState } from 'react';
import { parseHex } from '../theme/settings.ts';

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
          aria-invalid={invalid}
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
    </div>
  );
}

interface RangeFieldProps {
  label: string;
  value: number;
  max: number;
  unit: string;
  hint: string;
  onChange: (value: number) => void;
}

export function RangeField({ label, value, max, unit, hint, onChange }: RangeFieldProps) {
  const id = useId();
  return (
    <div className="field">
      <div className="field-head">
        <label htmlFor={id} className="label">{label}</label>
        <output htmlFor={id}>{value}{unit}</output>
      </div>
      <input id={id} type="range" min={0} max={max} value={value} aria-describedby={`${id}-hint`}
        onChange={(event) => onChange(event.target.valueAsNumber)} />
      <p id={`${id}-hint`} className="hint">{hint}</p>
    </div>
  );
}

interface ChoiceProps<T extends string> {
  legend: string;
  options: { id: T; label: string; name?: string }[];
  value: T;
  onChange: (value: T) => void;
}

// One choice out of a few. Radio buttons underneath, so arrow keys and screen readers work without extra code.
export function Choice<T extends string>({ legend, options, value, onChange }: ChoiceProps<T>) {
  const group = useId();
  return (
    <fieldset className="choice">
      <legend className="hidden">{legend}</legend>
      {options.map(({ id, label, name }) => (
        <label key={id} title={name}>
          <input type="radio" name={group} value={id} checked={id === value} aria-label={name}
            onChange={() => onChange(id)} />
          <span>{label}</span>
        </label>
      ))}
    </fieldset>
  );
}
