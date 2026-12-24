// The way to the right box in each kind of website, and what to try when the chat does not change.

import type { ReactNode } from 'react';
import { appearancePage, siteFrom } from './sites.ts';
import type { PasteSite, Site } from './sites.ts';

function Outside({ href, children, button }: { href: string; children: ReactNode; button?: boolean }) {
  return <a className={button ? 'button' : undefined} href={href} target="_blank" rel="noreferrer">{children}</a>;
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

interface PasteStepsProps {
  site: PasteSite;
  copyButton: ReactNode;
  address: string;
  onAddress: (address: string) => void;
}

export function PasteSteps({ site, copyButton, address, onAddress }: PasteStepsProps) {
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

export function Trouble({ site, onSite }: { site: PasteSite; onSite: (site: Site) => void }) {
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
