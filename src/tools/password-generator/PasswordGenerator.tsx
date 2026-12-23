import { useCallback, useEffect, useMemo, useState } from 'react';
import { CopyButton } from '../../components/CopyButton';
import { ErrorNote } from '../../components/ToolShell';
import { DEFAULT_OPTIONS, estimateStrength, generatePassword, type PasswordOptions } from './logic';

const TOGGLES: { key: keyof PasswordOptions; label: string }[] = [
  { key: 'lowercase', label: 'a–z' },
  { key: 'uppercase', label: 'A–Z' },
  { key: 'digits', label: '0–9' },
  { key: 'symbols', label: 'Symbols' },
  { key: 'excludeAmbiguous', label: 'Exclude look-alikes (Il1O0)' },
];

export function PasswordGenerator() {
  const [options, setOptions] = useState<PasswordOptions>(DEFAULT_OPTIONS);
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  const regenerate = useCallback(() => {
    try {
      setPassword(generatePassword(options));
      setError(null);
    } catch (err) {
      setPassword('');
      setError(err instanceof Error ? err.message : 'Could not generate a password.');
    }
  }, [options]);

  useEffect(regenerate, [regenerate]);

  const strength = useMemo(
    () => (password ? estimateStrength(password, options) : null),
    [password, options],
  );

  return (
    <div className="stack">
      <div className="password-out">
        <output className="password-out__value" aria-label="Generated password">
          {password || '—'}
        </output>
        <div className="controls">
          <CopyButton text={password} />
          <button type="button" className="btn btn--small btn--red" onClick={regenerate}>
            Regenerate
          </button>
        </div>
      </div>

      {strength && (
        <div className="strength">
          <div className="strength__bar" role="img" aria-label={`Strength: ${strength.label}, about ${strength.bits} bits of entropy`}>
            {[0, 1, 2, 3].map((i) => (
              <span key={i} className={i <= strength.score ? `is-on is-on--${strength.score}` : ''} />
            ))}
          </div>
          <p className="strength__label">
            {strength.label} · ≈{strength.bits} bits of entropy
          </p>
        </div>
      )}

      <label className="field">
        <span className="field__label">Length: {options.length}</span>
        <input
          type="range"
          min={6}
          max={64}
          value={options.length}
          onChange={(e) => setOptions({ ...options, length: Number(e.target.value) })}
        />
      </label>

      <fieldset className="toggles">
        <legend>Character types</legend>
        {TOGGLES.map(({ key, label }) => (
          <label key={key} className="check">
            <input
              type="checkbox"
              checked={Boolean(options[key])}
              onChange={(e) => setOptions({ ...options, [key]: e.target.checked })}
            />
            {label}
          </label>
        ))}
      </fieldset>

      <ErrorNote message={error} />
      <p className="note">
        Generated with the Web Crypto API (<code>crypto.getRandomValues</code>) in your browser.
        Nothing is sent anywhere — close the tab and it is gone.
      </p>
    </div>
  );
}
