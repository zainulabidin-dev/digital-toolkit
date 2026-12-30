import { describe, expect, it } from 'vitest';
import { convertCsvToJson } from '../src/tools/csv-to-json/logic';

describe('convertCsvToJson', () => {
  it('converts headers and rows into objects', () => {
    const result = convertCsvToJson('name,age\nAmina,28\nBilal,31');
    expect(result.ok).toBe(true);
    expect(result.rowCount).toBe(2);
    expect(JSON.parse(result.output)).toEqual([
      { name: 'Amina', age: '28' },
      { name: 'Bilal', age: '31' },
    ]);
  });

  it('supports quoted commas, escaped quotes and CRLF line endings', () => {
    const result = convertCsvToJson('name,note\r\nAmina,"Markets, energy"\r\nBilal,"Said ""hello"""');
    expect(result.ok).toBe(true);
    expect(JSON.parse(result.output)).toEqual([
      { name: 'Amina', note: 'Markets, energy' },
      { name: 'Bilal', note: 'Said "hello"' },
    ]);
  });

  it('strips a UTF-8 BOM and skips empty lines', () => {
    const result = convertCsvToJson('\uFEFFname,email\n\nAmina,amina@example.com\n\n');
    expect(result.ok).toBe(true);
    expect(result.rowCount).toBe(1);
  });

  it('rejects missing or duplicate headers', () => {
    expect(convertCsvToJson(',email\nAmina,a@example.com').error).toMatch(/non-empty header/);
    expect(convertCsvToJson('name,name\nAmina,Ali').error).toMatch(/unique/);
  });

  it('rejects rows with the wrong number of columns and reports the line', () => {
    const result = convertCsvToJson('name,email\nAmina,a@example.com\nBilal');
    expect(result.ok).toBe(false);
    expect(result.error).toMatch(/expected 2/);
    expect(result.errorRow).toBe(3);
  });

  it('rejects an unclosed quoted field', () => {
    const result = convertCsvToJson('name,note\nAmina,"unfinished');
    expect(result.ok).toBe(false);
    expect(result.error).toMatch(/Unclosed quoted field/);
  });

  it('handles empty input and input above the 2 MB limit', () => {
    expect(convertCsvToJson(' ').error).toMatch(/Paste CSV/);
    expect(convertCsvToJson('x'.repeat(2_000_001)).error).toMatch(/2 MB/);
  });
});
