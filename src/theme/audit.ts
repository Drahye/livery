// Checks the pairs that meet on screen. Each check names the place it was found in AI Connect's stylesheets, so a
// failure points at something you can see, not at two token names.

import { contrast } from '../color/contrast.ts';
import { distance } from '../color/oklch.ts';
import { errorFill, questionFill } from './derive.ts';
import type { ColorToken, Mode, Palette } from './tokens.ts';

export type Screen = 'welcome' | 'answering' | 'approval' | 'problem';

interface Pair {
  id: string;
  label: string;
  // The token to change when the pair fails.
  token: ColorToken;
  on: (palette: Palette) => string;
  minimum: 4.5 | 3;
  // Where to look: a screen of the preview and the element on it.
  screen: Screen;
  selector: string;
}

export interface Check extends Pair {
  mode: Mode;
  front: string;
  back: string;
  ratio: number;
  passes: boolean;
}

export interface Note {
  id: 'pale' | 'button-like-error' | 'activity-like-error' | 'lifted';
  mode: Mode;
  text: string;
}

// Below this, two colours are close enough to be mistaken for each other.
const LOOKALIKE = 0.12;

const PAIRS: Pair[] = [
  { id: 'text', label: 'Main text', token: 'ink', on: (p) => p.surface, minimum: 4.5,
    screen: 'answering', selector: '.aic-head-title' },
  { id: 'question', label: 'The visitor\'s question', token: 'ink', on: questionFill, minimum: 4.5,
    screen: 'answering', selector: '.aic-question' },
  { id: 'placeholder', label: 'Hint in the question box', token: 'muted', on: (p) => p.surface, minimum: 4.5,
    screen: 'answering', selector: '.aic-field' },
  { id: 'model', label: 'Name of the AI model', token: 'muted', on: questionFill, minimum: 4.5,
    screen: 'answering', selector: '.aic-account-model' },
  { id: 'connect', label: 'Small text in the sign in box', token: 'muted', on: (p) => p.ground, minimum: 4.5,
    screen: 'welcome', selector: '.aic-connect-card' },
  { id: 'button', label: 'Button text', token: 'accent-ink', on: (p) => p.accent, minimum: 4.5,
    screen: 'approval', selector: '.aic-approval-button[data-primary]' },
  { id: 'field', label: 'Outline of the question box', token: 'field-edge', on: (p) => p.surface, minimum: 3,
    screen: 'answering', selector: '.aic-field' },
  { id: 'tool', label: 'Dot that shows work in progress', token: 'cyan', on: (p) => p.halo, minimum: 3,
    screen: 'answering', selector: '.aic-tool-light' },
  { id: 'live', label: 'Typing cursor and approval edge', token: 'cyan', on: (p) => p.surface, minimum: 3,
    screen: 'approval', selector: '.aic-approval' },
  { id: 'focus', label: 'Outline for keyboard users', token: 'focus', on: (p) => p.surface, minimum: 3,
    screen: 'approval', selector: '.aic-approval-button' },
  { id: 'error', label: 'Error messages', token: 'danger', on: errorFill, minimum: 4.5,
    screen: 'problem', selector: '.aic-error' },
];

export function auditPalette(palette: Palette, mode: Mode): Check[] {
  return PAIRS.map((pair) => {
    const [front, back] = [palette[pair.token], pair.on(palette)];
    const ratio = contrast(front, back);
    return { ...pair, mode, front, back, ratio, passes: ratio >= pair.minimum };
  });
}

// Things a ratio cannot settle. They inform, and never count as failures.
export function notesFor(palette: Palette, mode: Mode, brand: string): Note[] {
  const notes: Note[] = [];
  if (contrast(palette.accent, palette.surface) < 3) {
    notes.push({ id: 'pale', mode,
      text: 'Your colour is close to the background, so visitors will find buttons by their text.' });
  }
  // The activity colour comes first, since it can be changed without touching the brand.
  if (distance(palette.cyan, palette.danger) < LOOKALIKE) {
    notes.push({ id: 'activity-like-error', mode,
      text: 'The chat shows errors in red. In your red, a chat that is working can look like one that failed.' });
  } else if (distance(palette.accent, palette.danger) < LOOKALIKE) {
    notes.push({ id: 'button-like-error', mode,
      text: 'Your buttons and the chat\'s errors are both red. Visitors will tell them apart by the words.' });
  }
  if (mode === 'dark' && distance(palette.accent, brand) > 0.02) {
    notes.push({ id: 'lifted', mode,
      text: 'On dark, your colour is a little lighter. Otherwise the buttons would sink into the background.' });
  }
  return notes;
}
