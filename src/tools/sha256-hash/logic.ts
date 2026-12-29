/**
 * SHA-256 hashing, client-side only.
 *
 * Primary path: WebCrypto (`crypto.subtle.digest`), available in secure
 * contexts (HTTPS / localhost). Fallback: a small pure-TypeScript SHA-256
 * implementation so the tool still works when the page is served over plain
 * HTTP or from a file, where `crypto.subtle` is undefined. The fallback is
 * verified against the same known-answer vectors as the WebCrypto path in
 * tests/sha256.test.ts. SHA-256 is a fingerprint, not encryption: it cannot
 * be reversed, and it must not be used to store passwords (use a slow,
 * salted password hash such as Argon2/bcrypt for that).
 */

export type HashEngine = 'webcrypto' | 'fallback';

export interface HashResult {
  /** Lowercase hex digest, 64 characters. */
  hex: string;
  /** Base64 digest of the same 32 bytes. */
  base64: string;
  /** Number of input bytes that were hashed (UTF-8 bytes for text). */
  byteLength: number;
  engine: HashEngine;
}

/** Files larger than this are refused: hashing loads the file into memory. */
export const MAX_FILE_BYTES = 25 * 1024 * 1024;

export function encodeUtf8(text: string): Uint8Array {
  return new TextEncoder().encode(text);
}

export function bytesToHex(bytes: Uint8Array): string {
  let hex = '';
  for (const byte of bytes) hex += byte.toString(16).padStart(2, '0');
  return hex;
}

export function bytesToBase64(bytes: Uint8Array): string {
  let binary = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

/* ------------------------------------------------------------------ */
/* Pure-TypeScript SHA-256 (FIPS 180-4), used only as a fallback.     */
/* ------------------------------------------------------------------ */

const K = new Uint32Array([
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
]);

const rotr = (x: number, n: number): number => (x >>> n) | (x << (32 - n));

export function sha256Fallback(input: Uint8Array): Uint8Array {
  const bitLength = input.length * 8;
  // Pad to a multiple of 64 bytes: 0x80, zeros, then 64-bit big-endian length.
  const paddedLength = Math.ceil((input.length + 9) / 64) * 64;
  const padded = new Uint8Array(paddedLength);
  padded.set(input);
  padded[input.length] = 0x80;
  const view = new DataView(padded.buffer);
  view.setUint32(paddedLength - 4, bitLength >>> 0);
  view.setUint32(paddedLength - 8, Math.floor(bitLength / 0x100000000));

  let h0 = 0x6a09e667, h1 = 0xbb67ae85, h2 = 0x3c6ef372, h3 = 0xa54ff53a;
  let h4 = 0x510e527f, h5 = 0x9b05688c, h6 = 0x1f83d9ab, h7 = 0x5be0cd19;
  const w = new Uint32Array(64);

  for (let block = 0; block < paddedLength; block += 64) {
    for (let t = 0; t < 16; t += 1) w[t] = view.getUint32(block + t * 4);
    for (let t = 16; t < 64; t += 1) {
      const s0 = rotr(w[t - 15], 7) ^ rotr(w[t - 15], 18) ^ (w[t - 15] >>> 3);
      const s1 = rotr(w[t - 2], 17) ^ rotr(w[t - 2], 19) ^ (w[t - 2] >>> 10);
      w[t] = (w[t - 16] + s0 + w[t - 7] + s1) >>> 0;
    }
    let a = h0, b = h1, c = h2, d = h3, e = h4, f = h5, g = h6, h = h7;
    for (let t = 0; t < 64; t += 1) {
      const s1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
      const ch = (e & f) ^ (~e & g);
      const temp1 = (h + s1 + ch + K[t] + w[t]) >>> 0;
      const s0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (s0 + maj) >>> 0;
      h = g; g = f; f = e; e = (d + temp1) >>> 0;
      d = c; c = b; b = a; a = (temp1 + temp2) >>> 0;
    }
    h0 = (h0 + a) >>> 0; h1 = (h1 + b) >>> 0; h2 = (h2 + c) >>> 0; h3 = (h3 + d) >>> 0;
    h4 = (h4 + e) >>> 0; h5 = (h5 + f) >>> 0; h6 = (h6 + g) >>> 0; h7 = (h7 + h) >>> 0;
  }

  const digest = new Uint8Array(32);
  const out = new DataView(digest.buffer);
  [h0, h1, h2, h3, h4, h5, h6, h7].forEach((word, i) => out.setUint32(i * 4, word));
  return digest;
}

/* ------------------------------------------------------------------ */
/* Engine selection + public API                                       */
/* ------------------------------------------------------------------ */

/** Minimal shape of `crypto.subtle` this tool needs; injectable for tests. */
export interface SubtleLike {
  digest(algorithm: string, data: BufferSource): Promise<ArrayBuffer>;
}

export function defaultSubtle(): SubtleLike | undefined {
  return typeof crypto !== 'undefined' && crypto.subtle ? crypto.subtle : undefined;
}

export async function hashBytes(
  bytes: Uint8Array,
  subtle: SubtleLike | null | undefined = undefined,
): Promise<HashResult> {
  const engine = subtle === undefined ? defaultSubtle() : (subtle ?? undefined);
  if (engine) {
    try {
      // Copy into a fresh ArrayBuffer-backed view for WebCrypto.
      const digest = new Uint8Array(await engine.digest('SHA-256', new Uint8Array(bytes)));
      return { hex: bytesToHex(digest), base64: bytesToBase64(digest), byteLength: bytes.length, engine: 'webcrypto' };
    } catch {
      // WebCrypto present but refused (rare): fall through to the fallback
      // rather than failing the tool.
    }
  }
  const digest = sha256Fallback(bytes);
  return { hex: bytesToHex(digest), base64: bytesToBase64(digest), byteLength: bytes.length, engine: 'fallback' };
}

export async function hashText(
  text: string,
  subtle?: SubtleLike | null,
): Promise<HashResult> {
  return hashBytes(encodeUtf8(text), subtle);
}

/** Returns an error message, or null when the file may be hashed. */
export function validateFileSize(byteLength: number): string | null {
  if (!Number.isFinite(byteLength) || byteLength < 0) return 'That file could not be read.';
  if (byteLength > MAX_FILE_BYTES) {
    return `File is ${(byteLength / (1024 * 1024)).toFixed(1)} MB — the limit here is ${MAX_FILE_BYTES / (1024 * 1024)} MB, because the file is loaded into memory to hash it.`;
  }
  return null;
}

/**
 * Normalise a user-pasted expected hash for comparison: trims whitespace,
 * removes internal spaces/colons some tools insert, and lowercases.
 * Returns null when the result is not a 64-character hex string.
 */
export function normalizeExpectedHash(value: string): string | null {
  const cleaned = value.trim().toLowerCase().replace(/[\s:]/g, '');
  return /^[0-9a-f]{64}$/.test(cleaned) ? cleaned : null;
}

export type MatchState = 'empty' | 'invalid' | 'match' | 'mismatch';

export function compareHash(actualHex: string, expectedRaw: string): MatchState {
  if (!expectedRaw.trim()) return 'empty';
  const expected = normalizeExpectedHash(expectedRaw);
  if (!expected) return 'invalid';
  return expected === actualHex.toLowerCase() ? 'match' : 'mismatch';
}
