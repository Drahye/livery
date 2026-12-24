// Keeps the design and the owner's progress in this browser, so closing the page loses nothing. Nothing is sent.

import { fromHash, START, toHash } from '../theme/settings.ts';
import type { Settings } from '../theme/settings.ts';
import { FROM_LINK, NEW, progressFrom } from './progress.ts';
import type { Progress } from './progress.ts';

const KEY = 'livery';

export interface Start {
  settings: Settings;
  progress: Progress;
  // They were here before and had begun.
  back: boolean;
}

// `linked` is the hash of the address. A link to another design wins over the stored one.
export function startFrom(linked: string, stored: string | null): Start {
  let saved: { design?: unknown; progress?: unknown } = {};
  try {
    saved = Object(JSON.parse(stored ?? '{}'));
  } catch {
    // Not something Livery wrote.
  }
  const own = typeof saved.design === 'string' ? fromHash(saved.design) : null;
  const link = fromHash(linked);
  if (link && (!own || toHash(link) !== toHash(own))) {
    return { settings: link, progress: FROM_LINK, back: false };
  }
  const progress = own ? progressFrom(saved.progress) : NEW;
  return { settings: own ?? START, progress, back: progress.colour };
}

// Browsers refuse storage in some private windows. Livery works without it.
export function read(): string | null {
  try {
    return window.localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

export function save(settings: Settings, progress: Progress): boolean {
  try {
    window.localStorage.setItem(KEY, JSON.stringify({ design: toHash(settings), progress }));
    return true;
  } catch {
    return false;
  }
}
