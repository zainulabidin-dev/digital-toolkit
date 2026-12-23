import { describe, expect, it } from 'vitest';
import { analyzeText, formatMinutes } from '../src/tools/word-counter/logic';
import { generatePalette, hexToHsl, hslToHex, paletteToCss } from '../src/tools/color-palette/logic';
import { validateQrText } from '../src/tools/qr-generator/logic';

describe('analyzeText', () => {
  it('counts words, characters and sentences', () => {
    const stats = analyzeText('Small tools. Serious speed!');
    expect(stats.words).toBe(4);
    expect(stats.sentences).toBe(2);
    expect(stats.characters).toBe(27);
    expect(stats.charactersNoSpaces).toBe(24);
    expect(stats.longestWord).toBe('Serious');
  });

  it('counts paragraphs and unique words case-insensitively', () => {
    const stats = analyzeText('One two two.\n\nThree one.');
    expect(stats.paragraphs).toBe(2);
    expect(stats.uniqueWords).toBe(3);
  });

  it('estimates reading time at 200 wpm', () => {
    const stats = analyzeText(Array.from({ length: 400 }, () => 'word').join(' '));
    expect(stats.readingMinutes).toBe(2);
    expect(formatMinutes(2)).toBe('2 min');
    expect(formatMinutes(0.5)).toBe('30 sec');
    expect(formatMinutes(0)).toBe('0 sec');
  });

  it('handles empty text', () => {
    const stats = analyzeText('');
    expect(stats.words).toBe(0);
    expect(stats.lines).toBe(0);
    expect(stats.longestWord).toBe('');
  });
});

describe('colour palette', () => {
  it('converts HSL to hex for known colours', () => {
    expect(hslToHex(0, 100, 50)).toBe('#FF0000');
    expect(hslToHex(120, 100, 25)).toBe('#008000');
    expect(hslToHex(360, 100, 50)).toBe('#FF0000');
  });

  it('round-trips hex through HSL', () => {
    const hsl = hexToHsl('#C1272D');
    expect(hsl).not.toBeNull();
    expect(hexToHsl('not-a-colour')).toBeNull();
  });

  it('is deterministic for the same hue and harmony', () => {
    expect(generatePalette(200, 'triadic')).toEqual(generatePalette(200, 'triadic'));
    expect(generatePalette(200, 'retro')).toHaveLength(5);
    expect(generatePalette(-160, 'retro')).toEqual(generatePalette(200, 'retro'));
  });

  it('exports CSS variables', () => {
    const css = paletteToCss(generatePalette(356, 'retro'));
    expect(css).toContain('--color-1: #');
    expect(css).toContain('--color-5: #');
  });
});

describe('validateQrText', () => {
  it('accepts a URL and rejects empty or oversized input', () => {
    expect(validateQrText('https://example.com')).toBeNull();
    expect(validateQrText('   ')).toMatch(/Enter some text/);
    expect(validateQrText('x'.repeat(2001))).toMatch(/bytes/);
  });
});
