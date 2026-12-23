export type Harmony = 'analogous' | 'complementary' | 'triadic' | 'monochrome' | 'retro';

export interface Swatch {
  hex: string;
  hsl: string;
  rgb: string;
  /** True when dark text reads better on this swatch. */
  light: boolean;
}

export function hslToHex(h: number, s: number, l: number): string {
  const hue = ((h % 360) + 360) % 360;
  const sat = Math.min(100, Math.max(0, s)) / 100;
  const lig = Math.min(100, Math.max(0, l)) / 100;
  const c = (1 - Math.abs(2 * lig - 1)) * sat;
  const x = c * (1 - Math.abs(((hue / 60) % 2) - 1));
  const m = lig - c / 2;
  const [r, g, b] =
    hue < 60 ? [c, x, 0] : hue < 120 ? [x, c, 0] : hue < 180 ? [0, c, x]
    : hue < 240 ? [0, x, c] : hue < 300 ? [x, 0, c] : [c, 0, x];
  const to255 = (v: number) => Math.round((v + m) * 255).toString(16).padStart(2, '0');
  return `#${to255(r)}${to255(g)}${to255(b)}`.toUpperCase();
}

export function hexToHsl(hex: string): { h: number; s: number; l: number } | null {
  const match = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!match) return null;
  const n = parseInt(match[1], 16);
  const r = ((n >> 16) & 255) / 255;
  const g = ((n >> 8) & 255) / 255;
  const b = (n & 255) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) return { h: 0, s: 0, l: Math.round(l * 100) };
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = 0;
  if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) * 60;
  else if (max === g) h = ((b - r) / d + 2) * 60;
  else h = ((r - g) / d + 4) * 60;
  return { h: Math.round(h), s: Math.round(s * 100), l: Math.round(l * 100) };
}

function swatch(h: number, s: number, l: number): Swatch {
  const hex = hslToHex(h, s, l);
  const n = parseInt(hex.slice(1), 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return {
    hex,
    hsl: `hsl(${Math.round(((h % 360) + 360) % 360)}, ${Math.round(s)}%, ${Math.round(l)}%)`,
    rgb: `rgb(${r}, ${g}, ${b})`,
    light: luminance > 0.6,
  };
}

/** Deterministic palette from a base hue, so a shared hue reproduces the same palette. */
export function generatePalette(baseHue: number, harmony: Harmony): Swatch[] {
  const h = ((baseHue % 360) + 360) % 360;
  switch (harmony) {
    case 'analogous':
      return [-40, -20, 0, 20, 40].map((d, i) => swatch(h + d, 62, 32 + i * 9));
    case 'complementary':
      return [swatch(h, 70, 38), swatch(h, 55, 58), swatch(h, 30, 82), swatch(h + 180, 65, 36), swatch(h + 180, 45, 62)];
    case 'triadic':
      return [swatch(h, 68, 40), swatch(h, 35, 78), swatch(h + 120, 60, 38), swatch(h + 120, 30, 74), swatch(h + 240, 62, 42)];
    case 'monochrome':
      return [18, 32, 46, 62, 80].map((l) => swatch(h, 55, l));
    case 'retro':
      // The house style: print red, teal, cream, ink — rotated by the chosen hue.
      return [swatch(h, 72, 42), swatch(h + 165, 78, 26), swatch(h + 40, 55, 88), swatch(h + 20, 30, 16), swatch(h + 165, 45, 58)];
  }
}

export function paletteToCss(swatches: Swatch[]): string {
  return `:root {\n${swatches.map((s, i) => `  --color-${i + 1}: ${s.hex};`).join('\n')}\n}`;
}
