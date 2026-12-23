import { useMemo, useState } from 'react';
import { CopyButton } from '../../components/CopyButton';
import { ErrorNote } from '../../components/ToolShell';
import { downloadText } from '../../lib/clipboard';
import { SAMPLE_JSON, processJson } from './logic';

export function JsonFormatter() {
  const [input, setInput] = useState(SAMPLE_JSON);
  const [mode, setMode] = useState<'format' | 'minify'>('format');
  const [indent, setIndent] = useState(2);
  const result = useMemo(() => processJson(input, mode, indent), [input, mode, indent]);

  return (
    <div className="stack">
      <div className="controls" role="group" aria-label="JSON options">
        <div className="segmented" role="group" aria-label="Mode">
          <button type="button" aria-pressed={mode === 'format'} onClick={() => setMode('format')}>Format</button>
          <button type="button" aria-pressed={mode === 'minify'} onClick={() => setMode('minify')}>Minify</button>
        </div>
        <label className="field field--inline">
          Indent
          <select value={indent} disabled={mode === 'minify'} onChange={(e) => setIndent(Number(e.target.value))}>
            <option value={2}>2 spaces</option>
            <option value={4}>4 spaces</option>
            <option value={1}>1 space</option>
          </select>
        </label>
        <button type="button" className="btn btn--small" onClick={() => setInput(SAMPLE_JSON)}>Load sample</button>
        <button type="button" className="btn btn--small" onClick={() => setInput('')}>Clear</button>
      </div>

      <div className="split">
        <label className="field">
          <span className="field__label">Input JSON</span>
          <textarea
            className="code-area"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            rows={14}
            spellCheck={false}
            placeholder='{"paste": "your JSON here"}'
            aria-invalid={!result.ok && input.trim() !== ''}
          />
        </label>
        <div className="field">
          <span className="field__label" id="json-output-label">
            {result.ok ? `Valid ${result.stats?.type} · ${result.stats?.keys} keys · depth ${result.stats?.depth}` : 'Output'}
          </span>
          <textarea
            className="code-area code-area--output"
            value={result.ok ? result.output : ''}
            rows={14}
            readOnly
            spellCheck={false}
            aria-labelledby="json-output-label"
            placeholder="Formatted JSON appears here…"
          />
        </div>
      </div>

      <ErrorNote message={input.trim() && !result.ok ? `${result.error}${result.errorLine ? ` (near line ${result.errorLine})` : ''}` : null} />

      <div className="controls">
        <CopyButton text={result.output} label="Copy result" disabled={!result.ok} />
        <button
          type="button"
          className="btn btn--small"
          disabled={!result.ok}
          onClick={() => downloadText('formatted.json', result.output, 'application/json')}
        >
          Download .json
        </button>
      </div>
    </div>
  );
}
