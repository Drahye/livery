// Hex to OKLCH and back. OKLCH keeps lightness steady while hue changes, which is what lets one rule
// work for a yellow brand and a navy one. Matrices: https://bottosson.github.io/posts/oklab/

export interface Oklch {
  l: number;
  c: number;
  h: number;
}

type Triple = [number, number, number];

const toLinear = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const toGamma = (v: number) => (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055);
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

export function channels(hex: string): Triple {
  const n = Number.parseInt(hex.slice(1), 16);
  return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

export function toHex(rgb: Triple): string {
  return `#${rgb.map((v) => Math.round(clamp01(v) * 255).toString(16).padStart(2, '0')).join('')}`;
}

export function linearChannels(hex: string): Triple {
  return channels(hex).map(toLinear) as Triple;
}

export function hexToOklch(hex: string): Oklch {
  const [r, g, b] = linearChannels(hex);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const bb = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return {
    l: 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    c: Math.hypot(a, bb),
    h: (Math.atan2(bb, a) * 180 / Math.PI + 360) % 360,
  };
}

function oklchToLinear({ l, c, h }: Oklch): Triple {
  const a = c * Math.cos(h * Math.PI / 180);
  const b = c * Math.sin(h * Math.PI / 180);
  const lms = [
    l + 0.3963377774 * a + 0.2158037573 * b,
    l - 0.1055613458 * a - 0.0638541728 * b,
    l - 0.0894841775 * a - 1.291485548 * b,
  ].map((v) => v ** 3) as Triple;
  return [
    4.0767416621 * lms[0] - 3.3077115913 * lms[1] + 0.2309699292 * lms[2],
    -1.2684380046 * lms[0] + 2.6097574011 * lms[1] - 0.3413193965 * lms[2],
    -0.0041960863 * lms[0] - 0.7034186147 * lms[1] + 1.707614701 * lms[2],
  ];
}

const inGamut = (rgb: Triple) => rgb.every((v) => v >= -0.0005 && v <= 1.0005);

// Colours a screen cannot show lose chroma until they fit. Clipping the channels would shift the hue.
export function oklchToHex(color: Oklch): string {
  const l = clamp01(color.l);
  let low = 0;
  let high = color.c;
  if (!inGamut(oklchToLinear({ ...color, l }))) {
    for (let step = 0; step < 16; step += 1) {
      const middle = (low + high) / 2;
      if (inGamut(oklchToLinear({ l, c: middle, h: color.h }))) {
        low = middle;
      } else {
        high = middle;
      }
    }
    high = low;
  }
  return toHex(oklchToLinear({ l, c: high, h: color.h }).map((v) => toGamma(clamp01(v))) as Triple);
}

// Straight line distance in OKLab, for asking whether two colours could be mistaken for each other.
export function distance(a: string, b: string): number {
  const [x, y] = [hexToOklch(a), hexToOklch(b)];
  const turn = (x.h - y.h) * Math.PI / 180;
  return Math.sqrt((x.l - y.l) ** 2 + x.c ** 2 + y.c ** 2 - 2 * x.c * y.c * Math.cos(turn));
}
