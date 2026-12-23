import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { ErrorNote } from '../../components/ToolShell';
import { downloadDataUrl } from '../../lib/clipboard';
import { DEFAULT_QR_OPTIONS, looksLikeUrl, validateQrText, type ErrorCorrection, type QrOptions } from './logic';

export function QrGenerator() {
  const [text, setText] = useState('https://zain-studio-omega.vercel.app');
  const [options, setOptions] = useState<QrOptions>(DEFAULT_QR_OPTIONS);
  const [dataUrl, setDataUrl] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const validation = validateQrText(text);
    if (validation) {
      setDataUrl('');
      setError(text.trim() ? validation : null);
      return;
    }
    let cancelled = false;
    QRCode.toDataURL(text, {
      width: options.size,
      margin: options.margin,
      errorCorrectionLevel: options.errorCorrection,
      color: { dark: options.dark, light: options.light },
    })
      .then((url) => {
        if (!cancelled) {
          setDataUrl(url);
          setError(null);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setDataUrl('');
          setError('Could not encode that text as a QR code. Try shortening it.');
        }
      });
    return () => {
      cancelled = true;
    };
  }, [text, options]);

  return (
    <div className="stack">
      <div className="split split--qr">
        <div className="stack">
          <label className="field">
            <span className="field__label">Text or URL {looksLikeUrl(text) ? '· detected as URL' : ''}</span>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={4}
              placeholder="https://example.com or any text…"
            />
          </label>
          <div className="controls">
            <label className="field field--inline">
              Size
              <select value={options.size} onChange={(e) => setOptions({ ...options, size: Number(e.target.value) })}>
                <option value={256}>256px</option>
                <option value={512}>512px</option>
                <option value={1024}>1024px</option>
              </select>
            </label>
            <label className="field field--inline">
              Error correction
              <select
                value={options.errorCorrection}
                onChange={(e) => setOptions({ ...options, errorCorrection: e.target.value as ErrorCorrection })}
              >
                <option value="L">L · ~7%</option>
                <option value="M">M · ~15%</option>
                <option value="Q">Q · ~25%</option>
                <option value="H">H · ~30%</option>
              </select>
            </label>
            <label className="field field--inline">
              Colour
              <input
                type="color"
                value={options.dark}
                onChange={(e) => setOptions({ ...options, dark: e.target.value })}
                aria-label="QR code colour"
              />
            </label>
          </div>
          <ErrorNote message={error} />
          <div className="controls">
            <button
              type="button"
              className="btn btn--small btn--red"
              disabled={!dataUrl}
              onClick={() => downloadDataUrl('qr-code.png', dataUrl)}
            >
              Download PNG
            </button>
          </div>
          <p className="note">Higher error correction survives damage and logos, but makes the code denser.</p>
        </div>

        <figure className="qr-preview">
          {dataUrl ? (
            <img src={dataUrl} alt={`QR code encoding: ${text.slice(0, 80)}`} width={256} height={256} />
          ) : (
            <div className="qr-preview__empty">Your QR code appears here</div>
          )}
          <figcaption>{options.size}×{options.size}px PNG</figcaption>
        </figure>
      </div>
    </div>
  );
}
