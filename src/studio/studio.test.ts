import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { derivePalette } from '../theme/derive.ts';
import { START, toHash } from '../theme/settings.ts';
import { FROM_LINK, guideFor, NEW } from './progress.ts';
import type { Progress } from './progress.ts';
import { startFrom } from './saved.ts';
import { appearancePage, siteFrom, SITES, textFor } from './sites.ts';

const design = toHash(START);
const other = toHash({ ...START, brand: '#14213d' });
const suggests = (progress: Partial<Progress>, hard = 0) => guideFor({ ...NEW, ...progress }, design, hard).acts[0]?.id;

describe('the guide', () => {
  it('leads from the first colour to a changed website', () => {
    assert.equal(suggests({}), 'logo');
    assert.equal(suggests({ colour: true }), 'keep');
    assert.equal(suggests({ colour: true, style: true }), 'add');
    assert.equal(suggests({ colour: true, style: true, site: 'shopify' }), 'copy');
    assert.equal(suggests({ ...FROM_LINK, site: 'shopify', copied: design }), 'done');
    assert.equal(suggests({ ...FROM_LINK, site: 'shopify', copied: design, done: true }), undefined);
  });

  it('puts what is hard to see before anything else', () => {
    assert.equal(suggests({ colour: true }, 2), 'fix');
    assert.equal(suggests({ ...FROM_LINK, site: 'shopify', copied: design, done: true }, 1), 'fix');
  });

  it('stays quiet about our own example', () => {
    assert.equal(suggests({}, 2), 'logo');
  });

  it('notices a design that changed after it was copied', () => {
    assert.equal(suggests({ ...FROM_LINK, site: 'wordpress', copied: other }), 'copy');
    assert.equal(suggests({ ...FROM_LINK, site: 'wordpress', copied: other, done: true }), 'copy');
  });
});

describe('coming back', () => {
  const stored = (progress: unknown, saved = design) => JSON.stringify({ design: saved, progress });

  it('starts new for a first visit', () => {
    assert.deepEqual(startFrom('', null), { settings: START, progress: NEW, back: false });
  });

  it('returns the design and the progress', () => {
    const progress = { ...FROM_LINK, site: 'wordpress' as const, address: 'myshop.com', copied: design };
    assert.deepEqual(startFrom('', stored(progress)), { settings: START, progress, back: true });
    assert.deepEqual(startFrom(design, stored(progress)), { settings: START, progress, back: true });
  });

  it('opens a link to another design instead', () => {
    const start = startFrom(other, stored({ ...NEW, colour: true }));
    assert.equal(start.settings.brand, '#14213d');
    assert.deepEqual(start.progress, FROM_LINK);
  });

  it('survives storage it cannot read', () => {
    const odd = [stored(null), stored({ site: 'myspace', colour: 1 })];
    for (const broken of ['', '{', 'null', '7', '[]', '{"design":5}', ...odd]) {
      assert.deepEqual(startFrom('', broken).progress, NEW, broken);
    }
  });
});

describe('adding it to a website', () => {
  it('finds WordPress from what people type', () => {
    for (const address of ['myshop.com', ' www.myshop.com/ ', 'http://myshop.com/contact?x=1', 'HTTPS://myshop.co.uk']) {
      const site = siteFrom(address);
      assert.ok(site, address);
      assert.match(appearancePage(site), /^https?:\/\/[a-z.]+\/wp-admin\/themes\.php$/);
    }
  });

  it('waits until it could be a website', () => {
    for (const address of ['', 'myshop', 'my shop.com', 'javascript:alert(1)', 'a@myshop.com', 'myshop.', '.com']) {
      assert.equal(siteFrom(address), null, address);
    }
  });

  it('gives every kind of website something to copy', () => {
    const palettes = { light: derivePalette(START, 'light'), dark: derivePalette(START, 'dark') };
    for (const { id } of SITES) {
      assert.ok(textFor(id, START, palettes, 'https://livery.test/').includes(START.brand), id);
    }
    assert.match(textFor('builder', START, palettes, ''), /^<style>\n[^<]+<\/style>\n$/);
  });
});
