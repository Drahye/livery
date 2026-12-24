// AI Connect reads the visitor's browser to decide how they connect: "Add to Chrome" on a computer, the TensorPass
// app on a phone. This page stands in for a phone, so it answers as one. Import it before AI Connect.

import { deviceFrom } from './phoneMessages.ts';
import type { Device } from './phoneMessages.ts';

const AS: Record<Device, { userAgent: string; platform: string }> = {
  iphone: {
    userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) '
      + 'Version/26.0 Mobile/15E148 Safari/604.1',
    platform: 'iPhone',
  },
  android: {
    userAgent: 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 '
      + 'Mobile Safari/537.36',
    platform: 'Linux armv81',
  },
};

// A browser refuses some permissions to a page inside another page, and AI Connect would then explain how to undo a
// block. A visitor on their first visit has not been asked for anything yet.
const permissions = { query: async () => Object.assign(new EventTarget(), { state: 'prompt' }) };

const signals = {
  ...AS[deviceFrom(window.location.search)], maxTouchPoints: 5, userAgentData: undefined, brave: undefined, permissions,
};
for (const [name, value] of Object.entries(signals)) {
  Object.defineProperty(navigator, name, { value, configurable: true });
}
