import { describe, expect, it } from 'vitest';
import {
  DEFAULT_OPTIONS,
  estimateStrength,
  generatePassword,
  secureIndex,
} from '../src/tools/password-generator/logic';

describe('generatePassword', () => {
  it('honours the requested length', () => {
    expect(generatePassword({ ...DEFAULT_OPTIONS, length: 24 })).toHaveLength(24);
    expect(generatePassword({ ...DEFAULT_OPTIONS, length: 6 })).toHaveLength(6);
  });

  it('includes at least one character from every enabled set', () => {
    for (let i = 0; i < 50; i += 1) {
      const pw = generatePassword(DEFAULT_OPTIONS);
      expect(pw).toMatch(/[a-z]/);
      expect(pw).toMatch(/[A-Z]/);
      expect(pw).toMatch(/[0-9]/);
      expect(pw).toMatch(/[^a-zA-Z0-9]/);
    }
  });

  it('only uses enabled sets', () => {
    const pw = generatePassword({ ...DEFAULT_OPTIONS, uppercase: false, digits: false, symbols: false });
    expect(pw).toMatch(/^[a-z]+$/);
  });

  it('excludes ambiguous characters when asked', () => {
    for (let i = 0; i < 50; i += 1) {
      const pw = generatePassword({ ...DEFAULT_OPTIONS, excludeAmbiguous: true, length: 40 });
      expect(pw).not.toMatch(/[Il1O0]/);
    }
  });

  it('throws when no character type is selected', () => {
    expect(() =>
      generatePassword({ length: 16, lowercase: false, uppercase: false, digits: false, symbols: false, excludeAmbiguous: false }),
    ).toThrow(/at least one/);
  });

  it('does not repeat itself', () => {
    const seen = new Set(Array.from({ length: 100 }, () => generatePassword(DEFAULT_OPTIONS)));
    expect(seen.size).toBe(100);
  });
});

describe('secureIndex / estimateStrength', () => {
  it('stays inside [0, max)', () => {
    for (let i = 0; i < 500; i += 1) {
      const v = secureIndex(7);
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThan(7);
    }
  });

  it('rates a long mixed password above a short one', () => {
    const weak = estimateStrength('abc', { ...DEFAULT_OPTIONS, uppercase: false, digits: false, symbols: false });
    const strong = estimateStrength('x'.repeat(24), DEFAULT_OPTIONS);
    expect(weak.label).toBe('Weak');
    expect(strong.bits).toBeGreaterThan(weak.bits);
    expect(strong.score).toBeGreaterThan(weak.score);
  });
});
