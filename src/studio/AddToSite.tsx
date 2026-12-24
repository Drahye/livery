import type { RefObject } from 'react';
import { toTokensJson } from '../theme/exportTheme.ts';
import type { Palettes } from '../theme/exportTheme.ts';
import { StepTitle } from './fields.tsx';
import type { StepState } from './fields.tsx';
import type { Progress } from './progress.ts';
import { PasteSteps, Trouble } from './PasteSteps.tsx';
import { GUIDES, SITES } from './sites.ts';
import type { Site } from './sites.ts';
import { useCopied } from './useCopied.ts';
import type { Copied } from './useCopied.ts';

function CopyTokens({ palettes }: { palettes: Palettes }) {
  const [state, copy] = useCopied();
  return (
    <button type="button" className="button" onClick={() => void copy(toTokensJson(palettes))}>
      {{ idle: 'Copy design tokens', done: 'Copied', failed: 'Copying is blocked' }[state]}
    </button>
  );
}

interface AddToSiteProps {
  // What to copy for the chosen website. Empty until one is chosen.
  text: string;
  palettes: Palettes;
  progress: Progress;
  state: StepState;
  copied: Copied;
  siteField: RefObject<HTMLSelectElement | null>;
  onSite: (site: Site) => void;
  onAddress: (address: string) => void;
  onCopy: () => void;
  // They copied the text themselves, because the browser would not.
  onCopyByHand: () => void;
}

const COPY_LABEL: Record<Site, string> = {
  wordpress: 'Copy my design',
  shopify: 'Copy my design',
  builder: 'Copy my design',
  helper: 'Copy the message',
  code: 'Copy CSS',
};

export function AddToSite({
  text, palettes, progress, state, copied, siteField, onSite, onAddress, onCopy, onCopyByHand,
}: AddToSiteProps) {
  const { site, address, colour } = progress;
  const copyButton = site ? (
    <>
      <button type="button" className="button button-main" onClick={onCopy}>
        {copied === 'done' && progress.copied !== null ? 'Copied' : COPY_LABEL[site]}
      </button>
      {copied === 'failed' ? (
        <label className="by-hand">Your browser blocked copying. Click in the box, then copy it with your keyboard or
          the menu.
          <textarea readOnly rows={4} value={text} onFocus={(event) => event.target.select()} onCopy={onCopyByHand} />
        </label>
      ) : null}
    </>
  ) : null;

  return (
    <section className="add" aria-labelledby="add-title">
      <StepTitle id="add-title" number={3} state={state}>Add it to your website</StepTitle>
      <div className="field">
        <label htmlFor="site" className="label">What is your website made with?</label>
        <select id="site" ref={siteField} value={site ?? ''} onChange={(event) => onSite(event.target.value as Site)}>
          <option value="" disabled>Choose one</option>
          {SITES.map(({ id, label }) => <option key={id} value={id}>{label}</option>)}
        </select>
        {site === null ? (
          <p className="hint">You get steps for your own website. Not sure? Choose &ldquo;Someone looks after it for
            me&rdquo; and Livery writes the message.</p>
        ) : null}
      </div>
      {site && !colour ? (
        <p className="note">You have not picked your colour yet, so this still has our example green.</p>
      ) : null}

      {site === 'wordpress' || site === 'shopify' || site === 'builder' ? (
        <>
          <PasteSteps site={site} copyButton={copyButton} address={address} onAddress={onAddress} />
          <Trouble key={site} site={site} onSite={onSite} />
          <p className="hint">Changed your mind? Delete what you pasted and the chat goes back to how it was.</p>
          <p className="hint">
            No chat on your website yet? Start with TensorPass&rsquo;s{' '}
            <a href={GUIDES[site]} target="_blank" rel="noreferrer">guide</a>.
          </p>
        </>
      ) : null}

      {site === 'helper' ? (
        <>
          <p>Send this to them. It has everything they need, with a link to your design.</p>
          <div>{copyButton}</div>
          <pre tabIndex={0} aria-label="Message">{text}</pre>
        </>
      ) : null}

      {site === 'code' ? (
        <>
          <p>Load it after AI Connect&rsquo;s stylesheet. Set <code>data-aic-theme</code> to <code>light</code>,{' '}
            <code>dark</code> or <code>auto</code>.</p>
          <div className="row">{copyButton}<CopyTokens palettes={palettes} /></div>
          <pre tabIndex={0} aria-label="CSS">{text}</pre>
        </>
      ) : null}
    </section>
  );
}
