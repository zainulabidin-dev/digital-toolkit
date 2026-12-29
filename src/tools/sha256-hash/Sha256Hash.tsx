import { useEffect, useRef, useState } from 'react';
import { CopyButton } from '../../components/CopyButton';
import { ErrorNote } from '../../components/ToolShell';
import {
  compareHash,
  hashBytes,
  hashText,
  validateFileSize,
  type HashResult,
} from './logic';

type Source = { kind: 'text' } | { kind: 'file'; name: string };

const MATCH_TEXT = {
  match: '✓ Match — the hashes are identical.',
  mismatch: '✗ No match — the hashes differ. The input is not identical to the expected one.',
  invalid: 'That does not look like a SHA-256 hash yet (64 hex characters expected).',
} as const;

export function Sha256Hash() {
  const [text, setText] = useState('');
  const [result, setResult] = useState<HashResult | null>(null);
  const [source, setSource] = useState<Source>({ kind: 'text' });
  const [expected, setExpected] = useState('');
  const [uppercase, setUppercase] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  // Guards against a slow earlier hash overwriting a newer one.
  const requestId = useRef(0);

  useEffect(() => {
    if (source.kind !== 'text') return;
    const id = ++requestId.current;
    setBusy(true);
    hashText(text)
      .then((next) => {
        if (requestId.current !== id) return;
        setResult(next);
        setError(null);
      })
      .catch(() => {
        if (requestId.current === id) setError('Hashing failed in this browser.');
      })
      .finally(() => {
        if (requestId.current === id) setBusy(false);
      });
  }, [text, source]);

  const onFile = async (file: File | undefined) => {
    if (!file) return;
    const sizeError = validateFileSize(file.size);
    if (sizeError) {
      setError(sizeError);
      return;
    }
    const id = ++requestId.current;
    setBusy(true);
    try {
      const bytes = new Uint8Array(await file.arrayBuffer());
      const next = await hashBytes(bytes);
      if (requestId.current !== id) return;
      setResult(next);
      setSource({ kind: 'file', name: file.name });
      setError(null);
    } catch {
      if (requestId.current === id) setError('That file could not be read or hashed.');
    } finally {
      if (requestId.current === id) setBusy(false);
    }
  };

  const clear = () => {
    requestId.current += 1;
    setText('');
    setExpected('');
    setSource({ kind: 'text' });
    setError(null);
  };

  const hex = result ? (uppercase ? result.hex.toUpperCase() : result.hex) : '';
  const match = result ? compareHash(result.hex, expected) : 'empty';

  return (
    <div className="stack">
      <label className="field">
        <span className="field__label">Text to hash (UTF-8)</span>
        <textarea
          className="code-area"
          value={text}
          rows={5}
          placeholder="Type or paste text — the SHA-256 hash updates as you type."
          aria-describedby="sha256-privacy"
          onChange={(e) => {
            setText(e.target.value);
            setSource({ kind: 'text' });
          }}
        />
      </label>

      <div className="controls">
        <label className="field field--inline">
          <span className="field__label">Or hash a file (max 25 MB)</span>
          <input
            type="file"
            onChange={(e) => {
              void onFile(e.target.files?.[0]);
              e.target.value = '';
            }}
          />
        </label>
        <label className="check">
          <input
            type="checkbox"
            checked={uppercase}
            onChange={(e) => setUppercase(e.target.checked)}
          />
          Uppercase hex
        </label>
        <button type="button" className="btn btn--small" onClick={clear}>
          Clear
        </button>
      </div>

      <div className="hash-out" aria-live="polite" aria-busy={busy}>
        <span className="field__label">
          SHA-256 {source.kind === 'file' ? `of file “${source.name}”` : 'of the text above'}
          {result ? ` · ${result.byteLength.toLocaleString()} byte${result.byteLength === 1 ? '' : 's'}` : ''}
          {busy ? ' · hashing…' : ''}
        </span>
        <output className="hash-out__value" aria-label="SHA-256 hash in hexadecimal">
          {hex || '—'}
        </output>
        {result && (
          <p className="hash-out__base64">
            Base64: <code>{result.base64}</code>
          </p>
        )}
        <div className="controls">
          <CopyButton text={hex} label="Copy hex" />
          <CopyButton text={result?.base64 ?? ''} label="Copy base64" />
        </div>
      </div>

      <label className="field">
        <span className="field__label">Verify against an expected hash (optional)</span>
        <input
          type="text"
          className="code-area"
          value={expected}
          placeholder="Paste a SHA-256 hash to compare, e.g. from a download page"
          autoComplete="off"
          spellCheck={false}
          aria-invalid={match === 'invalid' || match === 'mismatch'}
          aria-describedby={match === 'empty' ? undefined : 'sha256-match'}
          onChange={(e) => setExpected(e.target.value)}
        />
      </label>
      {match !== 'empty' && (
        <p
          id="sha256-match"
          className={`note match-note match-note--${match}`}
          role="status"
        >
          {MATCH_TEXT[match]}
        </p>
      )}

      <ErrorNote message={error} />
      <p className="note" id="sha256-privacy">
        Hashed in your browser with the Web Crypto API
        {result?.engine === 'fallback'
          ? ' — unavailable here (not a secure context), so the built-in fallback ran instead'
          : ' (`crypto.subtle.digest`)'}
        . Text and files never leave this tab. A hash is a fingerprint, not encryption, and
        SHA-256 must not be used to store passwords.
      </p>
    </div>
  );
}
