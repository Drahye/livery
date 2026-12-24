// The theme being edited, with undo. The address always holds the current theme, so a reload or a copied link
// opens the same one.

import { useCallback, useEffect, useState } from 'react';
import { fromHash, toHash } from '../theme/settings.ts';
import type { Settings } from '../theme/settings.ts';

const HISTORY = 100;
// Changes to one control closer than this count as one step, so undo takes back a drag and not a pixel.
const SAME_GESTURE = 700;

interface History {
  past: Settings[];
  now: Settings;
  control: string;
  at: number;
}

// `onLink` runs when a link to another design is opened in this tab.
export function useSettings(start: Settings, onLink: () => void) {
  const [history, setHistory] = useState<History>(() => (
    { past: [], now: start, control: '', at: 0 }));

  const change = useCallback((control: string, update: (settings: Settings) => Settings) => {
    const at = Date.now();
    setHistory((last) => {
      const now = update(last.now);
      if (toHash(now) === toHash(last.now)) {
        return last;
      }
      const joins = control === last.control && at - last.at < SAME_GESTURE;
      return { past: joins ? last.past : [...last.past, last.now].slice(-HISTORY), now, control, at };
    });
  }, []);

  const undo = useCallback(() => setHistory((last) => {
    const before = last.past.at(-1);
    return before ? { past: last.past.slice(0, -1), now: before, control: '', at: 0 } : last;
  }), []);

  // Text fields keep the browser's own undo.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const typing = (event.target as Element).matches('textarea, input[type="text"]');
      if ((event.metaKey || event.ctrlKey) && !event.shiftKey && event.key === 'z' && !typing) {
        event.preventDefault();
        undo();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [undo]);

  useEffect(() => {
    window.history.replaceState(null, '', toHash(history.now));
  }, [history.now]);

  // A theme link opened in this same tab only changes the hash, which loads nothing by itself.
  useEffect(() => {
    const open = () => {
      const linked = fromHash(window.location.hash);
      if (linked) {
        change('link', () => linked);
        onLink();
      }
    };
    window.addEventListener('hashchange', open);
    return () => window.removeEventListener('hashchange', open);
  }, [change, onLink]);

  return { settings: history.now, change, undo, canUndo: history.past.length > 0 };
}
