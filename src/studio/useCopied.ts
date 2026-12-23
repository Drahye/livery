import { useEffect, useState } from 'react';

type Copied = 'idle' | 'done' | 'failed';

// Copies text and says how it went for two seconds. Browsers refuse the clipboard on plain http and in some frames.
export function useCopied(): [Copied, (text: string) => Promise<void>] {
  const [state, setState] = useState<Copied>('idle');
  useEffect(() => {
    if (state === 'idle') {
      return undefined;
    }
    const timer = setTimeout(() => setState('idle'), 2000);
    return () => clearTimeout(timer);
  }, [state]);
  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setState('done');
    } catch {
      setState('failed');
    }
  };
  return [state, copy];
}
