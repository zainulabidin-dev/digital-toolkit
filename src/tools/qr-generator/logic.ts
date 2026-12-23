export type ErrorCorrection = 'L' | 'M' | 'Q' | 'H';

export interface QrOptions {
  size: number;
  margin: number;
  dark: string;
  light: string;
  errorCorrection: ErrorCorrection;
}

export const DEFAULT_QR_OPTIONS: QrOptions = {
  size: 512,
  margin: 2,
  dark: '#1c1917',
  light: '#ffffff',
  errorCorrection: 'M',
};

/** QR codes top out around 2,953 bytes at the lowest error correction. */
export const MAX_QR_BYTES = 2000;

export function validateQrText(text: string): string | null {
  if (!text.trim()) return 'Enter some text or a URL first.';
  const bytes = new TextEncoder().encode(text).length;
  if (bytes > MAX_QR_BYTES) {
    return `That is ${bytes.toLocaleString()} bytes — QR codes hold about ${MAX_QR_BYTES.toLocaleString()} bytes here. Shorten it.`;
  }
  return null;
}

export function looksLikeUrl(text: string): boolean {
  return /^https?:\/\/\S+$/i.test(text.trim());
}
