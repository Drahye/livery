import type { ReactNode, RefObject } from 'react';
import { toTokensJson } from '../theme/exportTheme.ts';
import type { Palettes } from '../theme/exportTheme.ts';
import { StepTitle } from './fields.tsx';
import type { StepState } from './fields.tsx';
import type { Progress } from './progress.ts';
import { appearancePage, siteFrom, SITES } from './sites.ts';
import type { Site } from './sites.ts';
import { useCopied } from './useCopied.ts';
import type { Copied } from './useCopied.ts';

const DOCS = 'https://tensorpass.app/docs/quickstart';

function Outside({ href, children, button }: { href: string; children: ReactNode; button?: boolean }) {
  return <a className={button ? 'button' : undefined} href={href} target="_blank" rel="noreferrer">{children}</a>;
}

function CopyTokens({ palettes }: { palettes: Palettes }) {
  const [state, copy] = useCopied();
  return (
    <button type="button" className="button" onClick={() => void copy(toTokensJson(palettes))}>
      {{ idle: 'Copy design tokens', done: 'Copied', failed: 'Copying is blocked' }[state]}
    </button>
  );
}

function OpenWordPress({ address, onAddress }: { address: string; onAddress: (address: string) => void }) {
  const site = siteFrom(address);
  return (
    <li>
      <label htmlFor="address">Open WordPress. Type your website&rsquo;s address and Livery takes you there.</label>
      <div className="address">
        <input id="address" type="text" inputMode="url" autoComplete="url" spellCheck={false} className="text-input"
          placeholder="myshop.com" value={address} onChange={(event) => onAddress(event.target.value)} />
        {site ? <Outside button href={appearancePage(site)}>Open</Outside>
          : <button type="button" className="button" disabled>Open</button>}
      </div>
    </li>
  );
}

function Steps({ site, copyButton, address, onAddress }: {
  site: 'wordpress' | 'shopify' | 'builder';
  copyButton: ReactNode;
  address: string;
  onAddress: (address: string) => void;
}) {
  const own = siteFrom(address);
  return (
    <ol className="steps">
      <li>{copyButton}</li>
      {site === 'wordpress' ? (
        <>
          <OpenWordPress address={address} onAddress={onAddress} />
          <li>Look under <b>Appearance</b> in the menu on the left.
            <ul>
              <li>If it says <b>Editor</b>, open it. Then <b>Styles</b>, the three dots, <b>Additional CSS</b>.</li>
              <li>If it says <b>Customize</b>, open it. Then <b>Additional CSS</b>.</li>
            </ul>
          </li>
          <li>Paste below anything already there. Then press <b>Save</b> or <b>Publish</b>.</li>
        </>
      ) : null}
      {site === 'shopify' ? (
        <>
          <li><Outside href="https://admin.shopify.com">Open Shopify</Outside>. Choose <b>Online Store</b>, then{' '}
            <b>Edit theme</b>.</li>
          <li>Open <b>Theme settings</b>, then <b>Custom CSS</b>.</li>
          <li>Paste below anything already there, and save.</li>
        </>
      ) : null}
      {site === 'builder' ? (
        <>
          <li>Open the page where you added the chat, and find the box with the chat&rsquo;s code.</li>
          <li>Paste your design in that box, above the chat&rsquo;s code. Then publish.</li>
        </>
      ) : null}
      <li>{own && site === 'wordpress' ? <Outside href={own.origin}>Open your website</Outside> : 'Open your website'}
        {' '}and refresh the page.</li>
    </ol>
  );
}

function Trouble({ site, onSite }: { site: 'wordpress' | 'shopify' | 'builder'; onSite: (site: Site) => void }) {
  return (
    <details className="more" id="trouble">
      <summary>It still looks the same</summary>
      <p>Try these in order.</p>
      <ol className="steps">
        <li>Your browser may show an old copy. Open your website in a private window.</li>
        {site === 'wordpress' ? (
          <li>If you use a plugin that makes your website faster, choose <b>Clear cache</b> in it.</li>
        ) : null}
        <li>Check that all of it was pasted.{' '}
          It starts with <code>{site === 'builder' ? '<style>' : '/* AI chat'}</code> and ends
          with <code>{site === 'builder' ? '</style>' : '}'}</code>
        </li>
        <li>Check that you saved or published.</li>
      </ol>
      <p>Still the same? You do not have to solve it alone.</p>
      <button type="button" className="button" onClick={() => onSite('helper')}>Write a message to someone</button>
    </details>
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
        {copied === 'done' ? 'Copied' : COPY_LABEL[site]}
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
          <Steps site={site} copyButton={copyButton} address={address} onAddress={onAddress} />
          <Trouble key={site} site={site} onSite={onSite} />
          <p className="hint">Changed your mind? Delete what you pasted and the chat goes back to how it was.</p>
          <p className="hint">
            No chat on your website yet? Start with TensorPass&rsquo;s{' '}
            <Outside href={site === 'builder' ? 'https://github.com/tensorpass/aiconnect#readme' : `${DOCS}/${site}`}>
              guide
            </Outside>.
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
