import { useEffect, useRef, useState } from 'react';
import type { Device, FromPhone, Scene } from './phoneMessages.ts';

// What a page gets on a common phone, with the browser's bars taken off.
const WIDTH = 390;
const HEIGHT = 700;
const BEZEL = 8;
// Under this height a scaled phone is too small to read, so the page fills the room it has.
const LOWEST = 480;

interface PhoneFrameProps {
  device: Device;
  name: string;
  scene: Scene;
  onClick: (leaves: boolean) => void;
}

export function PhoneFrame({ device, name, scene, onClick }: PhoneFrameProps) {
  const room = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const [scale, setScale] = useState<number | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const watcher = new ResizeObserver(([entry]) => {
      const { width, height } = entry!.contentRect;
      setScale(height < LOWEST ? null
        : Math.min(1, width / (WIDTH + 2 * BEZEL), height / (HEIGHT + 2 * BEZEL)));
    });
    watcher.observe(room.current!);
    return () => watcher.disconnect();
  }, []);

  useEffect(() => {
    const receive = (event: MessageEvent<FromPhone>) => {
      if (event.source !== frame.current?.contentWindow || event.origin !== window.location.origin) {
        return;
      }
      if (event.data.kind === 'ready') {
        setReady(true);
      } else {
        onClick(event.data.leaves);
      }
    };
    window.addEventListener('message', receive);
    return () => window.removeEventListener('message', receive);
  }, [onClick]);

  const { css, mode, screen, locale, shown } = scene;
  useEffect(() => {
    if (ready) {
      const spot = shown && { screen: shown.screen, selector: shown.selector };
      const message: Scene = { css, mode, screen, locale, shown: spot };
      frame.current?.contentWindow?.postMessage(message, window.location.origin);
    }
  }, [ready, css, mode, screen, locale, shown]);

  return (
    <div ref={room} className="phone-room">
      <div className="phone" style={scale === null ? { width: '100%', height: '100%' } : {
        width: WIDTH + 2 * BEZEL, height: HEIGHT + 2 * BEZEL, transform: `translate(-50%, -50%) scale(${scale})`,
      }} data-scaled={scale !== null || undefined}>
        <iframe ref={frame} src={`./phone.html?device=${device}`} title={`Chat on ${name}`} />
      </div>
    </div>
  );
}
