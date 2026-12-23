// Finds the colours of a logo. Pixels are grouped into coarse boxes, then the groups are ranked by how much of the
// image they cover and how colourful they are, so a small green mark beats the white around it.

import { distance, hexToOklch, toHex } from './oklch.ts';

const FOUND = 4;
// Colours closer than this look the same as a brand colour.
const SAME = 0.1;
// Anything weaker than this reads as black, white or grey.
const COLOURFUL = 0.04;
// A smaller share than this, next to the most common one, is the blend along an edge and not a colour someone chose.
const EDGE = 0.08;

export function mainColors(rgba: Uint8ClampedArray): string[] {
  const groups = new Map<number, { count: number; sum: [number, number, number] }>();
  for (let i = 0; i < rgba.length; i += 4) {
    const [r, g, b, alpha] = [rgba[i]!, rgba[i + 1]!, rgba[i + 2]!, rgba[i + 3]!];
    if (alpha < 128) {
      continue;
    }
    const key = ((r >> 4) << 8) | ((g >> 4) << 4) | (b >> 4);
    const group = groups.get(key) ?? { count: 0, sum: [0, 0, 0] };
    group.count += 1;
    group.sum = [group.sum[0] + r, group.sum[1] + g, group.sum[2] + b];
    groups.set(key, group);
  }

  const colors = [...groups.values()].map(({ count, sum: [r, g, b] }) => {
    const hex = toHex([r / count / 255, g / count / 255, b / count / 255]);
    return { hex, count, ...hexToOklch(hex) };
  });
  const strong = colors.filter(({ c }) => c >= COLOURFUL);
  const most = Math.max(...strong.map(({ count }) => count));
  const colourful = strong.filter(({ count }) => count >= most * EDGE).sort((a, b) => b.count * b.c - a.count * a.c);
  // A logo without colour is usually black on white, and black is then the brand.
  const ranked = colourful.length > 0 ? colourful
    : colors.filter(({ l }) => l < 0.9).sort((a, b) => b.count - a.count);

  const picked: string[] = [];
  for (const { hex } of ranked) {
    if (picked.length < FOUND && picked.every((other) => distance(hex, other) > SAME)) {
      picked.push(hex);
    }
  }
  return picked;
}
