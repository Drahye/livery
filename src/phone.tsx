// The page inside each phone of the preview. The studio sends it a scene, and it reports clicks that would leave.

import './preview/actAsPhone.ts';
import { StrictMode, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { AiConnect } from '@tensorpass/aiconnect';
import { AiConnectProvider } from '@tensorpass/aiconnect-react';
import '@tensorpass/aiconnect-react/styles.css';
import './preview/phone.css';
import { Chat, LEAVES, markerFor } from './preview/Chat.tsx';
import { deviceFrom } from './preview/phoneMessages.ts';
import type { FromPhone, Scene } from './preview/phoneMessages.ts';

const client = new AiConnect();
const device = deviceFrom(window.location.search);
const tell = (message: FromPhone) => window.parent.postMessage(message, window.location.origin);

document.addEventListener('click', (event) => {
  const leaves = (event.target as Element).closest(LEAVES) !== null;
  if (leaves) {
    event.preventDefault();
    event.stopPropagation();
  }
  tell({ kind: 'click', leaves });
}, true);

function Phone() {
  const [scene, setScene] = useState<Scene | null>(null);

  useEffect(() => {
    const receive = (event: MessageEvent<Scene>) => {
      if (event.source === window.parent && event.origin === window.location.origin) {
        setScene(event.data);
      }
    };
    window.addEventListener('message', receive);
    tell({ kind: 'ready' });
    return () => window.removeEventListener('message', receive);
  }, []);

  useEffect(() => {
    if (scene?.shown) {
      document.querySelector(scene.shown.selector)?.scrollIntoView({ block: 'nearest' });
    }
  }, [scene?.shown]);

  if (!scene) {
    return null;
  }
  const { css, mode, screen, locale, shown } = scene;
  return (
    <AiConnectProvider client={client} locale={locale}>
      <style>{css}</style>
      <style>{markerFor(shown, screen)}</style>
      <main lang={locale} data-aic-theme={mode === 'dark' ? 'dark' : undefined}>
        <Chat name={`${device} ${mode}`} screen={screen} locale={locale} />
      </main>
    </AiConnectProvider>
  );
}

createRoot(document.getElementById('root')!).render(<StrictMode><Phone /></StrictMode>);
