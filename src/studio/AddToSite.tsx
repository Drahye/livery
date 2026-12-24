import { useState } from 'react';
import type { ReactNode } from 'react';
import { toCss, toMessage, toPasteCss, toTokensJson } from '../theme/exportTheme.ts';
import type { Palettes } from '../theme/exportTheme.ts';
import type { Settings } from '../theme/settings.ts';
import { useCopied } from './useCopied.ts';

type Site = 'wordpress' | 'shopify' | 'helper' | 'code';

const SITES: { id: Site; label: string }[] = [
  { id: 'wordpress', label: 'WordPress' },
  { id: 'shopify', label: 'Shopify' },
  { id: 'helper', label: 'Someone looks after it for me' },
  { id: 'code', label: 'I write the code' },
];

const DOCS = 'https://tensorpass.app/docs/quickstart';

function CopyButton({ text, children, quiet }: { text: string; children: string; quiet?: boolean }) {
  const [state, copy] = useCopied();
  return (
    <>
      <button type="button" className={quiet ? 'button' : 'button button-main'} onClick={() => void copy(text)}>
        {state === 'done' ? 'Copied' : children}
      </button>
      {state === 'failed' ? (
        <label className="by-hand">Your browser blocked copying. Select this and copy it yourself:
          <textarea readOnly rows={4} value={text} onFocus={(event) => event.target.select()} />
        </label>
      ) : null}
    </>
  );
}

function Outside({ href, children }: { href: string; children: ReactNode }) {
  return <a href={href} target="_blank" rel="noreferrer">{children}</a>;
}

function Steps({ site, theme }: { site: 'wordpress' | 'shopify'; theme: string }) {
  return (
    <>
      <ol className="steps">
        <li><CopyButton text={theme}>Copy my design</CopyButton></li>
        {site === 'wordpress' ? (
          <>
            <li>In WordPress, open <b>Appearance</b>. Then open the one you have:
              <ul>
                <li><b>Editor</b>, <b>Styles</b>, the three dots, <b>Additional CSS</b></li>
                <li><b>Customize</b>, <b>Additional CSS</b></li>
              </ul>
            </li>
            <li>Paste below anything already there. Save or publish.</li>
          </>
        ) : (
          <>
            <li>In Shopify, open <b>Online Store</b>, <b>Themes</b>, then the button to edit your theme.</li>
            <li>Open <b>Theme settings</b>, then <b>Custom CSS</b>. Paste below anything already there and save.</li>
          </>
        )}
        <li>Open your website and refresh the page.</li>
      </ol>
      <p className="hint">Changed your mind? Delete what you pasted and the chat goes back to how it was.</p>
      <p className="hint">
        No chat on your website yet? Start with TensorPass&rsquo;s{' '}
        <Outside href={`${DOCS}/${site}`}>{site === 'wordpress' ? 'WordPress' : 'Shopify'} guide</Outside>.
      </p>
    </>
  );
}

export function AddToSite({ settings, palettes }: { settings: Settings; palettes: Palettes }) {
  const [site, setSite] = useState<Site>('wordpress');
  const paste = toPasteCss(settings, palettes);
  const css = toCss(settings, palettes);
  return (
    <section className="add" id="add" tabIndex={-1} aria-labelledby="add-title">
      <h2 id="add-title">3. Add it to your website</h2>
      <div className="field">
        <label htmlFor="site" className="label">My website is on</label>
        <select id="site" value={site} onChange={(event) => setSite(event.target.value as Site)}>
          {SITES.map(({ id, label }) => <option key={id} value={id}>{label}</option>)}
        </select>
      </div>

      {site === 'wordpress' || site === 'shopify' ? <Steps key={site} site={site} theme={paste} /> : null}

      {site === 'helper' ? (
        <>
          <p>Copy this message and send it to them. It has everything they need, with a link to this design.</p>
          <CopyButton text={toMessage(paste, window.location.href)}>Copy the message</CopyButton>
          <pre tabIndex={0} aria-label="Message">{toMessage(paste, window.location.href)}</pre>
        </>
      ) : null}

      {site === 'code' ? (
        <>
          <p>Load it after AI Connect&rsquo;s stylesheet. Set <code>data-aic-theme</code> to <code>light</code>,{' '}
            <code>dark</code> or <code>auto</code>.</p>
          <div className="row">
            <CopyButton text={css}>Copy CSS</CopyButton>
            <CopyButton quiet text={toTokensJson(palettes)}>Copy design tokens</CopyButton>
          </div>
          <pre tabIndex={0} aria-label="CSS">{css}</pre>
        </>
      ) : null}
    </section>
  );
}
