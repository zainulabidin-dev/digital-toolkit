import { describe, expect, it } from 'vitest';
import { processJson } from '../src/tools/json-formatter/logic';

describe('processJson', () => {
  it('formats valid JSON with the chosen indent', () => {
    const result = processJson('{"a":1,"b":[2,3]}', 'format', 2);
    expect(result.ok).toBe(true);
    expect(result.output).toBe('{\n  "a": 1,\n  "b": [\n    2,\n    3\n  ]\n}');
    expect(result.stats).toEqual({ keys: 2, depth: 2, type: 'object' });
  });

  it('minifies valid JSON', () => {
    expect(processJson('{ "a" : 1 }', 'minify').output).toBe('{"a":1}');
  });

  it('reports invalid JSON with an error, never throws', () => {
    const result = processJson('{"a": }', 'format');
    expect(result.ok).toBe(false);
    expect(result.error).toBeTruthy();
    expect(result.output).toBe('');
  });

  it('rejects empty input with a friendly message', () => {
    expect(processJson('   ', 'format').error).toMatch(/Paste some JSON/);
  });

  it('handles top-level primitives and arrays', () => {
    expect(processJson('[1,2]', 'format').stats?.type).toBe('array');
    expect(processJson('42', 'format').output).toBe('42');
    expect(processJson('null', 'format').stats?.type).toBe('null');
  });
});
