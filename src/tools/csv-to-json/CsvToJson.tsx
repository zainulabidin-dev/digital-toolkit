import { useMemo, useState } from 'react';
import { CopyButton } from '../../components/CopyButton';
import { ErrorNote } from '../../components/ToolShell';
import { downloadText } from '../../lib/clipboard';
import { convertCsvToJson, SAMPLE_CSV } from './logic';

export function CsvToJson() {
  const [input, setInput] = useState(SAMPLE_CSV);
  const result = useMemo(() => convertCsvToJson(input), [input]);

  return (
    <div className="stack">
      <div className="controls">
        <button type="button" className="btn btn--small" onClick={() => setInput(SAMPLE_CSV)}>Load sample</button>
        <button type="button" className="btn btn--small" onClick={() => setInput('')}>Clear</button>
        {result.ok && <span className="note">{result.rowCount} rows converted</span>}
      </div>

      <div className="split">
        <label className="field">
          <span className="field__label">Input CSV</span>
          <textarea
            className="code-area"
            value={input}
            onChange={(event) => setInput(event.target.value)}
            rows={14}
            spellCheck={false}
            placeholder={'name,email\nAmina,amina@example.com'}
            aria-invalid={!result.ok && input.trim() !== ''}
          />
        </label>
        <div className="field">
          <span className="field__label" id="csv-output-label">
            {result.ok ? `JSON output · ${result.rowCount} rows` : 'JSON output'}
          </span>
          <textarea
            className="code-area code-area--output"
            value={result.ok ? result.output : ''}
            rows={14}
            readOnly
            spellCheck={false}
            aria-labelledby="csv-output-label"
            placeholder="Converted JSON appears here…"
          />
        </div>
      </div>

      <ErrorNote message={result.error ? `${result.error}${result.errorRow ? ` (line ${result.errorRow})` : ''}` : null} />
      <div className="controls">
        <CopyButton text={result.output} label="Copy JSON" disabled={!result.ok} />
        <button
          type="button"
          className="btn btn--small"
          disabled={!result.ok}
          onClick={() => downloadText('converted.json', result.output, 'application/json')}
        >
          Download .json
        </button>
      </div>
      <p className="note">Runs entirely in this browser. Quoted commas, escaped quotes and Windows line endings are supported. No file is uploaded.</p>
    </div>
  );
}
