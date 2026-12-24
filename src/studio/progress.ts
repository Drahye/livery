// What the owner has done so far, and the one thing to do next.

import { SITES } from './sites.ts';
import type { Site } from './sites.ts';

export interface Progress {
  // They picked a colour. Until then the chat wears an example.
  colour: boolean;
  // They changed the style, or said that it is fine.
  style: boolean;
  site: Site | null;
  // Their website, as typed.
  address: string;
  // The design they last copied, to notice when it has changed since.
  copied: string | null;
  // They said the chat on their website has changed, or that the message is sent.
  done: boolean;
}

export const NEW: Progress = { colour: false, style: false, site: null, address: '', copied: null, done: false };

// Someone who opens a link gets a finished design and only has to add it.
export const FROM_LINK: Progress = { ...NEW, colour: true, style: true };

export type Act = 'logo' | 'fix' | 'style' | 'keep' | 'add' | 'copy' | 'done' | 'help';

export interface Guide {
  // Null once everything is done.
  step: 1 | 2 | 3 | null;
  text: string;
  // The first one is the suggestion.
  acts: { id: Act; label: string }[];
}

const AFTER_COPY: Record<Site, { text: string; done: string }> = {
  wordpress: { text: 'Copied. Now paste it in WordPress, then look at your website.', done: 'It worked' },
  shopify: { text: 'Copied. Now paste it in Shopify, then look at your website.', done: 'It worked' },
  builder: { text: 'Copied. Now paste it above the chat, then look at your website.', done: 'It worked' },
  helper: { text: 'Copied. Now send it to the person who looks after your website.', done: 'I sent it' },
  code: { text: 'Copied. Now load it after AI Connect\'s stylesheet.', done: 'It worked' },
};

// `design` is the design on screen and `hard` counts what is hard to see in it.
export function guideFor({ colour, style, site, copied, done }: Progress, design: string, hard: number): Guide {
  if (!colour) {
    return {
      step: 1,
      text: 'Start with your colour. Your logo is the quickest way.',
      acts: [{ id: 'logo', label: 'Choose my logo' }],
    };
  }
  if (hard > 0) {
    return {
      step: copied !== null ? 3 : style ? 2 : 1,
      text: hard === 1 ? 'One thing will be hard for visitors to see. Livery can fix it.'
        : `${hard} things will be hard for visitors to see. Livery can fix them.`,
      acts: [{ id: 'fix', label: hard === 1 ? 'Fix it' : `Fix all ${hard}` }],
    };
  }
  if (!style && copied === null) {
    return {
      step: 2,
      text: 'That is your colour in the chat. Now the style: change it, or keep the one you see.',
      acts: [{ id: 'keep', label: 'Keep this style' }, { id: 'style', label: 'Change it' }],
    };
  }
  if (site === null) {
    return {
      step: 3,
      text: 'Looking good? Last step: put it on your website.',
      acts: [{ id: 'add', label: 'Add it to my website' }],
    };
  }
  if (copied === null) {
    return {
      step: 3,
      text: site === 'helper' ? 'Your message is written. Copy it and send it to them.'
        : 'Your steps are ready. The first is to copy your design.',
      acts: [{ id: 'copy', label: 'Copy it' }],
    };
  }
  if (copied !== design) {
    return {
      step: 3,
      text: site === 'helper' ? 'You changed the design after copying the message. Send them the new one.'
        : 'You changed the design after copying it. Copy it again and replace what you pasted.',
      acts: [{ id: 'copy', label: 'Copy it again' }],
    };
  }
  if (!done) {
    const { text, done: label } = AFTER_COPY[site];
    const help = site === 'helper' || site === 'code' ? [] : [{ id: 'help' as const, label: 'It looks the same' }];
    return { step: 3, text, acts: [{ id: 'done', label }, ...help] };
  }
  return {
    step: null,
    text: site === 'helper' ? 'All done here. Once they have added it, refresh your website to see it.'
      : 'All done. Your visitors now see your colours. Come back here if you want to change them.',
    acts: [],
  };
}

// Reads what was stored. Anything missing or unknown counts as not done yet.
export function progressFrom(value: unknown): Progress {
  const stored = (typeof value === 'object' && value !== null ? value : {}) as Record<string, unknown>;
  const text = (key: string) => (typeof stored[key] === 'string' ? stored[key] : null);
  return {
    colour: stored['colour'] === true,
    style: stored['style'] === true,
    site: SITES.find(({ id }) => id === stored['site'])?.id ?? null,
    address: text('address') ?? '',
    copied: text('copied'),
    done: stored['done'] === true,
  };
}
