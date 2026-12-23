import { describe, expect, it } from 'vitest';
import { convert, formatResult } from '../src/tools/unit-converter/logic';

describe('convert', () => {
  it('converts length both ways', () => {
    expect(convert(1, 'length', 'km', 'm')).toBe(1000);
    expect(convert(1, 'length', 'mi', 'km')).toBeCloseTo(1.609344, 6);
    expect(convert(12, 'length', 'in', 'ft')).toBeCloseTo(1, 10);
  });

  it('converts weight', () => {
    expect(convert(1, 'weight', 'kg', 'g')).toBe(1000);
    expect(convert(1, 'weight', 'lb', 'oz')).toBeCloseTo(16, 6);
  });

  it('converts temperature through Celsius', () => {
    expect(convert(100, 'temperature', 'c', 'f')).toBe(212);
    expect(convert(32, 'temperature', 'f', 'c')).toBe(0);
    expect(convert(0, 'temperature', 'c', 'k')).toBe(273.15);
    expect(convert(-40, 'temperature', 'c', 'f')).toBe(-40);
  });

  it('distinguishes decimal and binary data units', () => {
    expect(convert(1, 'data', 'mb', 'kb')).toBe(1000);
    expect(convert(1, 'data', 'mib', 'kib')).toBe(1024);
  });

  it('converts speed', () => {
    expect(convert(100, 'speed', 'kmh', 'mph')).toBeCloseTo(62.137, 3);
  });

  it('round-trips', () => {
    const there = convert(37.5, 'length', 'yd', 'cm');
    expect(convert(there, 'length', 'cm', 'yd')).toBeCloseTo(37.5, 9);
  });

  it('rejects non-numbers and unknown units', () => {
    expect(() => convert(Number.NaN, 'length', 'm', 'km')).toThrow();
    expect(() => convert(1, 'length', 'm', 'parsec')).toThrow(/Unknown unit/);
  });
});

describe('formatResult', () => {
  it('trims noise and uses exponents for extremes', () => {
    expect(formatResult(0)).toBe('0');
    expect(formatResult(1.6093440000001)).toBe('1.609344');
    expect(formatResult(1e15)).toContain('e');
    expect(formatResult(0.0000001)).toContain('e');
  });
});
