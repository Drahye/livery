// Takes a colour from anywhere on the screen, such as the owner's website in another window. Chrome and Edge on
// computers can do this. Other browsers do not show the button.

import { parseHex } from '../theme/settings.ts';

interface EyeDropper {
  open: () => Promise<{ sRGBHex: string }>;
}

declare global {
  interface Window {
    EyeDropper?: new () => EyeDropper;
  }
}

export function ScreenPicker({ onPick }: { onPick: (hex: string) => void }) {
  const Dropper = window.EyeDropper;
  if (!Dropper) {
    return null;
  }
  const pick = async () => {
    // Pressing Escape rejects, and then nothing changes.
    const picked = await new Dropper().open().catch(() => null);
    const hex = parseHex(picked?.sRGBHex ?? '');
    if (hex) {
      onPick(hex);
    }
  };
  return (
    <div className="field">
      <button type="button" className="button" onClick={() => void pick()}>Pick it from my screen</button>
      <p className="hint">Open your website next to this window first, then click its colour.</p>
    </div>
  );
}
