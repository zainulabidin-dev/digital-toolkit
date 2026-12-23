export interface JsonResult {
  ok: boolean;
  output: string;
  error: string | null;
  /** 1-based line of the parse error, when it can be located. */
  errorLine: number | null;
  stats: { keys: number; depth: number; type: string } | null;
}

function describe(value: unknown): { keys: number; depth: number; type: string } {
  let keys = 0;
  const walk = (v: unknown, d: number): number => {
    if (Array.isArray(v)) return v.reduce((m, item) => Math.max(m, walk(item, d + 1)), d);
    if (v !== null && typeof v === 'object') {
      const entries = Object.entries(v as Record<string, unknown>);
      keys += entries.length;
      return entries.reduce((m, [, item]) => Math.max(m, walk(item, d + 1)), d);
    }
    return d - 1; // scalars add no nesting level of their own
  };
  const type = Array.isArray(value) ? 'array' : value === null ? 'null' : typeof value;
  const depth = walk(value, 1); // walk first: it is what counts `keys`
  return { keys, depth, type };
}

function locateError(input: string, message: string): number | null {
  const pos = /position (\d+)/i.exec(message);
  if (!pos) return null;
  const index = Math.min(Number(pos[1]), input.length);
  return input.slice(0, index).split('\n').length;
}

export function processJson(input: string, mode: 'format' | 'minify', indent = 2): JsonResult {
  if (!input.trim()) {
    return { ok: false, output: '', error: 'Paste some JSON first.', errorLine: null, stats: null };
  }
  try {
    const parsed: unknown = JSON.parse(input);
    const output = mode === 'minify' ? JSON.stringify(parsed) : JSON.stringify(parsed, null, indent);
    return { ok: true, output, error: null, errorLine: null, stats: describe(parsed) };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Invalid JSON.';
    return { ok: false, output: '', error: message, errorLine: locateError(input, message), stats: null };
  }
}

export const SAMPLE_JSON = `{"toolkit":"Digital Toolkit","tagline":"Small tools. Serious speed.","tools":["json","password","qr"],"clientSide":true,"version":1}`;
