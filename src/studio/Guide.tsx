import type { Act, Guide as Next } from './progress.ts';

interface GuideProps {
  next: Next;
  back: boolean;
  onAct: (act: Act) => void;
}

export function Guide({ next: { step, text, acts }, back, onAct }: GuideProps) {
  return (
    <section className="guide" aria-label="What to do next">
      <p role="status">
        <b>{step ? `Step ${step} of 3` : 'Finished'}</b>
        {back ? 'Welcome back, your design is still here. ' : ''}{text}
      </p>
      <div className="row">
        {/* Keyed by place, so the keyboard stays on the button while its job changes. */}
        {acts.map(({ id, label }, place) => (
          <button key={place} type="button" className={place === 0 ? 'button button-main' : 'button'}
            onClick={() => onAct(id)}>{label}</button>
        ))}
      </div>
    </section>
  );
}
