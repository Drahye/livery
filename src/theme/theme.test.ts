import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';
import { contrast, mix } from '../color/contrast.ts';
import { mainColors } from '../color/fromImage.ts';
import { channels, distance, hexToOklch, oklchToHex } from '../color/oklch.ts';
import { auditPalette, notesFor } from './audit.ts';
import { derivePalette } from './derive.ts';
import { toCss, toPasteCss, toTokensJson } from './exportTheme.ts';
import {
  ACTIVITY_GREY, AI_CONNECT, EXAMPLES, FONTS, fromHash, parseFont, parseHex, START, toHash, withoutShipped,
} from './settings.ts';
import type { Settings } from './settings.ts';
import { COLOR_TOKENS, MODES, SHIPPED } from './tokens.ts';

const themed = (change: Partial<Settings>): Settings => ({ ...START, ...change });
const failures = (settings: Settings) => MODES.flatMap((mode) => auditPalette(derivePalette(settings, mode), mode))
  .filter((check) => !check.passes).map((check) => `${check.mode} ${check.id}`);

// Every corner of the colour cube and the steps between, 0 to 255 by 51.
const CUBE = Array.from({ length: 216 }, (_, i) => `#${[i / 36, i / 6, i].map((v) => (
  (Math.floor(v) % 6) * 51).toString(16).padStart(2, '0')).join('')}`);

describe('colour maths', () => {
  it('gives the ratios WCAG tools give', () => {
    assert.equal(contrast('#000000', '#ffffff').toFixed(2), '21.00');
    assert.equal(contrast('#777777', '#ffffff').toFixed(2), '4.48');
  });

  it('returns every colour unchanged after a round trip', () => {
    for (const hex of CUBE) {
      assert.equal(oklchToHex(hexToOklch(hex)), hex);
    }
  });

  it('mixes as color-mix in srgb does', () => {
    assert.equal(mix('#000000', 0.07, '#ffffff'), '#ededed');
  });
});

describe('a theme worked out from a brand', () => {
  it('passes every check for any brand colour, at any tint', () => {
    for (const brand of CUBE) {
      for (const tint of [0, 100]) {
        assert.deepEqual(failures(themed({ brand, tint })), [], `${brand} at tint ${tint}`);
      }
    }
  });

  it('passes when the live colour differs from the brand', () => {
    for (const signal of CUBE) {
      assert.deepEqual(failures(themed({ signal })), [], signal);
    }
  });

  it('keeps the brand colour exact in light mode', () => {
    for (const brand of CUBE) {
      assert.equal(derivePalette(themed({ brand }), 'light').accent, brand);
    }
  });

  it('adapts the text to a background set by hand', () => {
    const settings = themed({
      overrides: { light: { surface: '#1b1b1b', ground: '#111111', halo: '#2a2a2a' }, dark: {} },
    });
    assert.deepEqual(failures(settings), []);
  });
});

describe('the audit', () => {
  it('finds the light cyan AI Connect ships, and only that', () => {
    assert.deepEqual(failures(AI_CONNECT), ['light tool', 'light live']);
  });

  it('is satisfied once the failing token is worked out again', () => {
    const { cyan: _cyan, ...light } = AI_CONNECT.overrides.light;
    assert.deepEqual(failures({ ...AI_CONNECT, overrides: { ...AI_CONNECT.overrides, light } }), []);
  });

  it('says when a red brand makes working look like failing, and grey settles it', () => {
    const ids = (settings: Settings) => notesFor(derivePalette(settings, 'light'), 'light', settings.brand)
      .map((note) => note.id);
    assert.deepEqual(ids(themed({ brand: '#d62828' })), ['activity-like-error']);
    assert.deepEqual(ids(themed({ brand: '#d62828', signal: ACTIVITY_GREY })), ['button-like-error']);
  });

  it('says when dark mode had to lift the brand', () => {
    const notes = notesFor(derivePalette(themed({ brand: '#14213d' }), 'dark'), 'dark', '#14213d');
    assert.deepEqual(notes.map((note) => note.id), ['lifted']);
  });
});

describe('the exported theme', () => {
  const palettes = { light: derivePalette(START, 'light'), dark: derivePalette(START, 'dark') };

  it('sets every colour in light, dark and auto', () => {
    const css = toCss(START, palettes);
    for (const token of COLOR_TOKENS) {
      assert.equal(css.split(`--aic-${token}: `).length - 1, 3, token);
    }
  });

  it('fits the paste version in 1500 characters', () => {
    const longest = { ...START, scheme: 'auto' as const, font: FONTS.map(({ stack }) => stack)
      .reduce((a, b) => (a.length > b.length ? a : b)) };
    assert.ok(toPasteCss(longest, palettes).length <= 1500, String(toPasteCss(longest, palettes).length));
  });

  it('pastes dark values only where the owner asked for them', () => {
    const [light, dark] = [`--aic-surface:${palettes.light.surface}`, `--aic-surface:${palettes.dark.surface}`];
    const has = (scheme: Settings['scheme']) => {
      const css = toPasteCss({ ...START, scheme }, palettes);
      return [css.includes(light), css.includes(dark), css.includes('@media')];
    };
    assert.deepEqual(has('light'), [true, false, false]);
    assert.deepEqual(has('dark'), [false, true, false]);
    assert.deepEqual(has('auto'), [true, true, true]);
  });

  it('writes valid design token JSON', () => {
    assert.equal(JSON.parse(toTokensJson(palettes)).aic.light.accent.$value, START.brand);
  });

  it('knows the values the installed package ships', () => {
    const file = new URL('../../node_modules/@tensorpass/aiconnect-design/tokens.css', import.meta.url);
    const [light = '', dark = ''] = readFileSync(file, 'utf8').split('[data-aic-theme=\'dark\'] {');
    const value = (block: string, token: string) => block.match(new RegExp(`--aic-${token}: (#[0-9a-f]{6});`))?.[1];
    for (const token of COLOR_TOKENS) {
      assert.equal(SHIPPED.light[token], value(light, token), `light ${token}`);
      assert.equal(SHIPPED.dark[token], value(dark, token) ?? value(light, token), `dark ${token}`);
    }
  });
});

describe('colours from a logo', () => {
  const pixels = (...runs: [string, number, number?][]) => new Uint8ClampedArray(runs.flatMap(
    ([hex, count, alpha = 255]) => Array.from({ length: count }, () => (
      [...channels(hex).map((v) => Math.round(v * 255)), alpha])).flat()));

  it('prefers the brand colour to the white around it and the black text', () => {
    assert.equal(mainColors(pixels(['#ffffff', 800], ['#111111', 150], ['#0f6b4f', 50]))[0], '#0f6b4f');
  });

  it('leaves out the blends along the edges', () => {
    assert.deepEqual(mainColors(pixels(['#ffffff', 500], ['#c2410c', 200], ['#e9b9a5', 9])), ['#c2410c']);
  });

  it('offers black for a black logo', () => {
    assert.deepEqual(mainColors(pixels(['#ffffff', 900], ['#111111', 100])), ['#111111']);
  });

  it('ignores see-through pixels and finds nothing in an empty image', () => {
    assert.deepEqual(mainColors(pixels(['#ff0000', 100, 0])), []);
  });

  it('returns colours that look different from each other', () => {
    const found = mainColors(pixels(['#d62828', 100], ['#d92b2b', 90], ['#14213d', 80]));
    assert.equal(found.length, 2);
    assert.ok(distance(found[0]!, found[1]!) > 0.1);
  });
});

describe('links and typed values', () => {
  it('brings back every example from its link', () => {
    for (const { settings } of EXAMPLES) {
      assert.deepEqual(fromHash(toHash(settings)), settings);
    }
  });

  it('opens a damaged link with what it can read', () => {
    assert.equal(fromHash('#radius=8'), null);
    assert.deepEqual(fromHash('#brand=ffcc00&radius=900&tint=x&light.ink=zzz&dark=maybe'),
      themed({ brand: '#ffcc00', radius: 32 }));
  });

  it('reads the ways people write a hex', () => {
    assert.equal(parseHex(' FC0 '), '#ffcc00');
    assert.equal(parseHex('#0F6B4F'), '#0f6b4f');
    assert.equal(parseHex('#12345'), null);
  });

  it('refuses a font that could leave its declaration', () => {
    assert.equal(parseFont('"Söhne", system-ui'), '"Söhne", system-ui');
    assert.equal(parseFont('var(--font-body), serif'), 'var(--font-body), serif');
    for (const text of ['x; } body { display: none', '</style>', 'url(//a.example)', '"open', '\'"\'"', 'a\nb', '']) {
      assert.equal(parseFont(text), null, text);
    }
  });

  it('drops shipped values and keeps the ones set by hand', () => {
    const overrides = { light: { ...SHIPPED.light, muted: '#333333' }, dark: { ...SHIPPED.dark } };
    assert.deepEqual(withoutShipped(overrides), { light: { muted: '#333333' }, dark: {} });
  });
});
