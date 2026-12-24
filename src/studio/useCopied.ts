import { useEffect, useState } from 'react';

export type Copied = 'idle' | 'done' | 'failed';

// Copies text and says how it went. "Copied" goes after two seconds. A failure stays, because the owner then has to
// copy by hand. Browsers refuse the clipboard on plain http and in some frames.
export function useCopied(): [Copied, (text: string) => Promise<boolean>] {
  const [state, setState] = useState<Copied>('idle');
  useEffect(() => {
    if (state !== 'done') {
      return undefined;
    }
    const timer = setTimeout(() => setState('idle'), 2000);
    return () => clearTimeout(timer);
  }, [state]);
  const copy = async (text: string) => {
    const worked = await navigator.clipboard.writeText(text).then(() => true, () => false);
    setState(worked ? 'done' : 'failed');
    return worked;
  };
  return [state, copy];
}
