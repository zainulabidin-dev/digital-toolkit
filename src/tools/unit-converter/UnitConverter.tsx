import { useMemo, useState } from 'react';
import { CopyButton } from '../../components/CopyButton';
import { ErrorNote } from '../../components/ToolShell';
import { CATEGORIES, convert, formatResult, type Category } from './logic';

export function UnitConverter() {
  const [category, setCategory] = useState<Category>('length');
  const [from, setFrom] = useState('km');
  const [to, setTo] = useState('mi');
  const [raw, setRaw] = useState('10');

  const units = CATEGORIES[category].units;

  const changeCategory = (next: Category) => {
    setCategory(next);
    setFrom(CATEGORIES[next].units[0].id);
    setTo(CATEGORIES[next].units[1].id);
  };

  const { result, error } = useMemo(() => {
    if (raw.trim() === '') return { result: '', error: null as string | null };
    const value = Number(raw);
    if (!Number.isFinite(value)) return { result: '', error: `"${raw}" is not a number.` };
    try {
      return { result: formatResult(convert(value, category, from, to)), error: null as string | null };
    } catch (err) {
      return { result: '', error: err instanceof Error ? err.message : 'Conversion failed.' };
    }
  }, [raw, category, from, to]);

  const swap = () => {
    setFrom(to);
    setTo(from);
    if (result) setRaw(result);
  };

  return (
    <div className="stack">
      <div className="segmented segmented--wrap" role="group" aria-label="Category">
        {(Object.keys(CATEGORIES) as Category[]).map((key) => (
          <button key={key} type="button" aria-pressed={category === key} onClick={() => changeCategory(key)}>
            {CATEGORIES[key].label}
          </button>
        ))}
      </div>

      <div className="converter">
        <label className="field">
          <span className="field__label">Value</span>
          <input
            inputMode="decimal"
            value={raw}
            onChange={(e) => setRaw(e.target.value)}
            aria-invalid={Boolean(error)}
            placeholder="10"
          />
        </label>
        <label className="field">
          <span className="field__label">From</span>
          <select value={from} onChange={(e) => setFrom(e.target.value)}>
            {units.map((u) => (
              <option key={u.id} value={u.id}>{u.label}</option>
            ))}
          </select>
        </label>
        <button type="button" className="btn converter__swap" onClick={swap} aria-label="Swap units">
          ⇄
        </button>
        <label className="field">
          <span className="field__label">To</span>
          <select value={to} onChange={(e) => setTo(e.target.value)}>
            {units.map((u) => (
              <option key={u.id} value={u.id}>{u.label}</option>
            ))}
          </select>
        </label>
      </div>

      <ErrorNote message={error} />

      <div className="result-band" aria-live="polite">
        <span className="result-band__value">{result || '—'}</span>
        <span className="result-band__unit">{units.find((u) => u.id === to)?.label}</span>
        <CopyButton text={result} disabled={!result} />
      </div>

      <ul className="quick-table" aria-label="This value in every unit">
        {units.map((u) => {
          const value = Number(raw);
          const converted = Number.isFinite(value) && raw.trim() !== ''
            ? formatResult(convert(value, category, from, u.id))
            : '—';
          return (
            <li key={u.id} className={u.id === to ? 'is-target' : ''}>
              <span>{u.label}</span>
              <strong>{converted}</strong>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
