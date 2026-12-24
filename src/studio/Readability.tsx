import { useRef } from 'react';
import type { Check, Note } from '../theme/audit.ts';
import { derivePalette } from '../theme/derive.ts';
import { ACTIVITY_GREY, release, withoutShipped } from '../theme/settings.ts';
import type { Settings } from '../theme/settings.ts';
import type { Change } from './Controls.tsx';

const isSame = (a: Check | null, b: Check) => a?.id === b.id && a.mode === b.mode;

// Two decimals, except that a ratio just short of its minimum is cut and not rounded: 4.496 reads 4.49.
function shownRatio({ ratio, minimum, passes }: Check): string {
  const cut = !passes && Number(ratio.toFixed(2)) >= minimum;
  return (cut ? Math.floor(ratio * 100) / 100 : ratio).toFixed(2);
}

interface ReadabilityProps {
  settings: Settings;
  checks: Check[];
  notes: Note[];
  // Whether the colours are the owner's. There is nothing to say about our example.
  chosen: boolean;
  shown: Check | null;
  onShow: (check: Check | null) => void;
  change: Change;
}

export function Readability({ settings, checks, notes, chosen, shown, onShow, change }: ReadabilityProps) {
  const verdict = useRef<HTMLHeadingElement>(null);
  const failing = checks.filter((check) => !check.passes);
  const bothModes = new Set(checks.map((check) => check.mode)).size > 1;
  const place = (check: Check) => (bothModes ? `${check.label} (${check.mode})` : check.label);

  // The button that was pressed is gone afterwards, so focus moves to the new verdict and not to the top of the page.
  const act = (control: string, update: (last: Settings) => Settings) => {
    change(control, update);
    onShow(null);
    verdict.current?.focus();
  };
  const showButton = (check: Check) => {
    const on = isSame(shown, check);
    const label = on ? 'Hide' : 'Show me';
    return (
      <button type="button" className="button" data-on={on || undefined} aria-label={`${label}: ${place(check)}`}
        onClick={() => onShow(on ? null : check)}>{label}</button>
    );
  };

  if (!chosen) {
    return (
      <section className="readability" aria-labelledby="verdict">
        <h2 id="verdict">Easy to read?</h2>
        <p className="hint">Pick your colour and Livery tells you here if visitors will struggle to see anything.</p>
      </section>
    );
  }

  return (
    <section className="readability" aria-labelledby="verdict">
      <h2 id="verdict" ref={verdict} tabIndex={-1} data-fails={failing.length > 0 || undefined}>
        {failing.length === 0 ? 'Your colours are easy to read'
          : `${failing.length} ${failing.length === 1 ? 'thing is' : 'things are'} hard to see`}
      </h2>
      <p className="hidden" role="status">
        {failing.length === 0 ? 'Colours are easy to read' : `${failing.length} hard to see`}
      </p>

      {failing.length > 0 ? (
        <ul className="failures">
          {failing.map((check) => {
            const after = derivePalette(release([check])(settings), check.mode)[check.token];
            return (
              <li key={`${check.mode} ${check.id}`}>
                <p>{place(check)}</p>
                <span className="swap" aria-hidden="true">
                  <i style={{ background: check.front }} /> to <i style={{ background: after }} />
                </span>
                {showButton(check)}
                <button type="button" className="button" aria-label={`Fix it: ${place(check)}`}
                  onClick={() => act('fix', release([check]))}>Fix it</button>
              </li>
            );
          })}
        </ul>
      ) : null}
      {failing.length > 1 ? (
        <button type="button" className="button button-main" onClick={() => act('fix all', release(failing))}>
          Fix all {failing.length} for me
        </button>
      ) : null}

      {notes.map((note) => (
        <div key={note.id} className="note">
          <p>{note.text}</p>
          {note.id === 'activity-like-error' ? (
            <button type="button" className="button" onClick={() => act('activity', (last) => (
              { ...last, signal: ACTIVITY_GREY, overrides: withoutShipped(last.overrides) }))}>
              Use grey while it works
            </button>
          ) : null}
        </div>
      ))}

      <details className="more">
        <summary>What was checked</summary>
        <p className="hint">
          The {checks.length / (bothModes ? 2 : 1)} main places where one colour sits on another, against the
          accessibility standard WCAG AA. The number is the contrast, and higher is clearer.
        </p>
        <ul className="checks">
          {checks.map((check) => (
            <li key={`${check.mode} ${check.id}`}>
              <span>{place(check)}<small>{shownRatio(check)}, needs {check.minimum}</small></span>
              {showButton(check)}
            </li>
          ))}
        </ul>
      </details>
    </section>
  );
}
