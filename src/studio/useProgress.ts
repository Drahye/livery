import { useCallback, useEffect, useRef, useState } from 'react';
import type { Settings } from '../theme/settings.ts';
import type { Progress } from './progress.ts';
import { save } from './saved.ts';
import type { Start } from './saved.ts';

// The owner's progress, stored with the design after each change.
export function useProgress(start: Start, settings: Settings) {
  const [progress, setProgress] = useState(start.progress);
  // They came back to a design and have not touched it yet.
  const [back, setBack] = useState(start.back);
  const [kept, setKept] = useState(start.back);
  // Opening someone's link alone does not replace the design stored here. The first change does.
  const touched = useRef(false);

  useEffect(() => {
    if (touched.current) {
      setKept(save(settings, progress));
    }
  }, [settings, progress]);

  const advance = useCallback((step: Partial<Progress>) => {
    touched.current = true;
    setBack(false);
    setProgress((last) => ({ ...last, ...step }));
  }, []);

  return { progress, advance, back, kept };
}
