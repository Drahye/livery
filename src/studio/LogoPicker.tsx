import { useState } from 'react';
import type { RefObject } from 'react';
import { mainColors } from '../color/fromImage.ts';

const SIZE = 96;

// The file is read in the browser and never sent anywhere. SVG works too: an image element does not run its scripts.
async function colorsOf(file: File): Promise<string[]> {
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const canvas = document.createElement('canvas');
    canvas.width = SIZE;
    canvas.height = SIZE;
    const context = canvas.getContext('2d');
    if (!context) {
      return [];
    }
    context.drawImage(image, 0, 0, SIZE, SIZE);
    return mainColors(context.getImageData(0, 0, SIZE, SIZE).data);
  } finally {
    URL.revokeObjectURL(url);
  }
}

interface LogoPickerProps {
  brand: string;
  field: RefObject<HTMLInputElement | null>;
  onPick: (hex: string) => void;
}

export function LogoPicker({ brand, field, onPick }: LogoPickerProps) {
  const [found, setFound] = useState<string[]>([]);
  const [message, setMessage] = useState('');

  const read = async (file: File) => {
    const colors = await colorsOf(file).catch(() => null);
    setFound(colors ?? []);
    if (colors?.[0]) {
      onPick(colors[0]);
      setMessage(colors.length > 1 ? 'Found in your logo. Pick the one people know you by.' : 'Found in your logo.');
    } else {
      setMessage(colors ? 'No clear colour in that image. Try another one.'
        : 'That file did not open. Try a PNG, JPG or SVG.');
    }
  };

  return (
    <div className="logo">
      <label className="button">
        <input ref={field} type="file" accept="image/*" className="hidden" onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) {
            void read(file);
          }
          // Lets the same file be chosen again.
          event.target.value = '';
        }} />
        Take it from my logo
      </label>
      {found.length > 1 ? (
        <Swatches colors={found.map((hex) => ({ hex, name: hex, on: hex === brand }))} onPick={onPick} />
      ) : null}
      <p className="hint" role="status">{(found.length === 0 || found.includes(brand)) && message
        ? message : 'Your logo is not uploaded anywhere.'}</p>
    </div>
  );
}

interface SwatchesProps {
  colors: { hex: string; name: string; on: boolean }[];
  onPick: (hex: string, name: string) => void;
}

export function Swatches({ colors, onPick }: SwatchesProps) {
  return (
    <ul className="swatches">
      {colors.map(({ hex, name, on }) => (
        <li key={name}>
          <button type="button" style={{ background: hex }} aria-label={name} title={name} aria-pressed={on}
            onClick={() => onPick(hex, name)} />
        </li>
      ))}
    </ul>
  );
}
