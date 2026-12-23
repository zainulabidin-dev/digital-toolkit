import { useMemo, useState } from 'react';
import { CopyButton } from '../../components/CopyButton';
import { useCopy } from '../../hooks/useCopy';
import { downloadText } from '../../lib/clipboard';
import { generatePalette, hexToHsl, paletteToCss, type Harmony } from './logic';

const HARMONIES: { id: Harmony; label: string }[] = [
  { id: 'retro', label: 'Retro print' },
  { id: 'analogous', label: 'Analogous' },
  { id: 'complementary', label: 'Complementary' },
  { id: 'triadic', label: 'Triadic' },
  { id: 'monochrome', label: 'Monochrome' },
];

function SwatchButton({ hex, hsl, rgb, light }: { hex: string; hsl: string; rgb: string; light: boolean }) {
  const { state, copy } = useCopy();
  return (
    <button
      type="button"
      className={`swatch ${light ? 'swatch--light' : ''}`}
      style={{ backgroundColor: hex }}
      onClick={() => void copy(hex)}
      aria-label={`Copy ${hex}`}
      title={`${hsl} · ${rgb}`}
    >
      <span className="swatch__hex">{state === 'copied' ? 'Copied ✓' : hex}</span>
      <span className="swatch__meta">{hsl}</span>
    </button>
  );
}

export function ColorPalette() {
  const [hue, setHue] = useState(356); // print red
  const [harmony, setHarmony] = useState<Harmony>('retro');
  const [baseHex, setBaseHex] = useState('#C1272D');
  const swatches = useMemo(() => generatePalette(hue, harmony), [hue, harmony]);

  const applyBaseHex = (value: string) => {
    setBaseHex(value);
    const parsed = hexToHsl(value);
    if (parsed) setHue(parsed.h);
  };

  const randomise = () => {
    const next = Math.floor(Math.random() * 360);
    setHue(next);
    setBaseHex(generatePalette(next, harmony)[0].hex);
  };

  return (
    <div className="stack">
      <div className="segmented segmented--wrap" role="group" aria-label="Harmony">
        {HARMONIES.map((h) => (
          <button key={h.id} type="button" aria-pressed={harmony === h.id} onClick={() => setHarmony(h.id)}>
            {h.label}
          </button>
        ))}
      </div>

      <div className="controls">
        <label className="field field--inline">
          Base colour
          <input type="color" value={baseHex} onChange={(e) => applyBaseHex(e.target.value)} aria-label="Base colour" />
        </label>
        <label className="field field--grow">
          <span className="field__label">Hue: {hue}°</span>
          <input
            type="range"
            min={0}
            max={359}
            value={hue}
            onChange={(e) => setHue(Number(e.target.value))}
            className="hue-slider"
          />
        </label>
        <button type="button" className="btn btn--small btn--red" onClick={randomise}>
          Surprise me
        </button>
      </div>

      <div className="palette" role="group" aria-label="Generated palette — activate a swatch to copy its hex value">
        {swatches.map((s) => (
          <SwatchButton key={s.hex + s.hsl} {...s} />
        ))}
      </div>

      <div className="controls">
        <CopyButton text={paletteToCss(swatches)} label="Copy as CSS variables" />
        <CopyButton text={swatches.map((s) => s.hex).join(', ')} label="Copy hex list" />
        <button
          type="button"
          className="btn btn--small"
          onClick={() => downloadText('palette.css', paletteToCss(swatches), 'text/css')}
        >
          Download .css
        </button>
      </div>
      <p className="note">Click any swatch to copy its hex value. The same hue and harmony always reproduce the same palette.</p>
    </div>
  );
}
