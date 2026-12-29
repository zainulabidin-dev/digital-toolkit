import { describe, expect, it } from 'vitest';
import {
  MAX_FILE_BYTES,
  bytesToBase64,
  bytesToHex,
  compareHash,
  encodeUtf8,
  hashBytes,
  hashText,
  normalizeExpectedHash,
  sha256Fallback,
  validateFileSize,
  type SubtleLike,
} from '../src/tools/sha256-hash/logic';
import { TOOLS } from '../src/tools/registry';
import { applyToolSeo, toolMetaDescription, toolPageTitle } from '../src/lib/seo';

// FIPS 180-4 / RFC 6234 known-answer vectors.
const VECTORS: [string, string][] = [
  ['', 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855'],
  ['abc', 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad'],
  [
    'abcdbcdecdefdefgefghfghighijhijkijkljklmklmnlmnomnopnopq',
    '248d6a61d20638b8e5c026930c3e6039a33ce45964ff2167f6ecedd419db06c1',
  ],
  [
    'The quick brown fox jumps over the lazy dog',
    'd7a8fbb307d7809469ca9abcb0082e4f8d5651e46d3cdb762d02d0bf37c9e592',
  ],
];

describe('sha256Fallback (pure TypeScript)', () => {
  it.each(VECTORS)('matches the known vector for %j', (input, expected) => {
    expect(bytesToHex(sha256Fallback(encodeUtf8(input)))).toBe(expected);
  });

  it('handles multi-block input (1,000,000 × "a", RFC 6234)', () => {
    const digest = sha256Fallback(encodeUtf8('a'.repeat(1_000_000)));
    expect(bytesToHex(digest)).toBe(
      'cdc76e5c9914fb9281a1c7e284d73e67f1809a48a497200e046d39ccc7112cd0',
    );
  });

  it('hashes UTF-8 bytes, not UTF-16 code units', async () => {
    // '✓' is 3 bytes in UTF-8.
    const result = await hashText('✓', null);
    expect(result.byteLength).toBe(3);
    expect(result.hex).toBe(bytesToHex(sha256Fallback(new Uint8Array([0xe2, 0x9c, 0x93]))));
  });
});

describe('hashText / hashBytes engine selection', () => {
  it('uses WebCrypto when subtle is available', async () => {
    const result = await hashText('abc');
    expect(result.engine).toBe('webcrypto');
    expect(result.hex).toBe(VECTORS[1][1]);
    expect(result.base64).toBe('ungWv48Bz+pBQUDeXa4iI7ADYaOWF3qctBD/YfIAFa0=');
    expect(result.byteLength).toBe(3);
  });

  it('falls back when subtle is missing (non-secure context)', async () => {
    const result = await hashText('abc', null);
    expect(result.engine).toBe('fallback');
    expect(result.hex).toBe(VECTORS[1][1]);
  });

  it('falls back when WebCrypto rejects instead of failing', async () => {
    const broken: SubtleLike = { digest: () => Promise.reject(new Error('nope')) };
    const result = await hashText('abc', broken);
    expect(result.engine).toBe('fallback');
    expect(result.hex).toBe(VECTORS[1][1]);
  });

  it('both engines agree on binary data', async () => {
    const bytes = new Uint8Array(256).map((_, i) => i);
    const [web, fallback] = await Promise.all([hashBytes(bytes), hashBytes(bytes, null)]);
    expect(fallback.hex).toBe(web.hex);
    expect(fallback.base64).toBe(web.base64);
  });

  it('encodes hex/base64 correctly', () => {
    expect(bytesToHex(new Uint8Array([0, 15, 255]))).toBe('000fff');
    expect(bytesToBase64(new Uint8Array([104, 105]))).toBe('aGk=');
  });
});

describe('verify-against comparison', () => {
  const abc = VECTORS[1][1];

  it('normalises case, whitespace and separators', () => {
    expect(normalizeExpectedHash(`  ${abc.toUpperCase()} `)).toBe(abc);
    expect(normalizeExpectedHash(abc.replace(/(.{8})/g, '$1 '))).toBe(abc);
    expect(normalizeExpectedHash('xyz')).toBeNull();
    expect(normalizeExpectedHash(abc.slice(0, 63))).toBeNull();
  });

  it('reports empty / invalid / match / mismatch', () => {
    expect(compareHash(abc, '   ')).toBe('empty');
    expect(compareHash(abc, 'not-a-hash')).toBe('invalid');
    expect(compareHash(abc, abc.toUpperCase())).toBe('match');
    expect(compareHash(abc, VECTORS[0][1])).toBe('mismatch');
  });

  it('validates file size', () => {
    expect(validateFileSize(0)).toBeNull();
    expect(validateFileSize(MAX_FILE_BYTES)).toBeNull();
    expect(validateFileSize(MAX_FILE_BYTES + 1)).toMatch(/limit/);
    expect(validateFileSize(Number.NaN)).toMatch(/could not be read/);
  });
});

describe('registry + SEO integration', () => {
  it('registers the SHA-256 tool for nav, search and hash routing', () => {
    const tool = TOOLS.find((t) => t.id === 'sha256-hash');
    expect(tool).toBeDefined();
    expect(tool?.title).toMatch(/SHA-256/);
    // Search in App.tsx matches against title + blurb + keywords.
    const haystack = `${tool?.title} ${tool?.blurb} ${tool?.keywords}`.toLowerCase();
    for (const term of ['sha-256', 'hash', 'checksum', 'verify']) {
      expect(haystack).toContain(term);
    }
  });

  it('keeps every tool id and index unique', () => {
    expect(new Set(TOOLS.map((t) => t.id)).size).toBe(TOOLS.length);
    expect(new Set(TOOLS.map((t) => t.index)).size).toBe(TOOLS.length);
    for (const tool of TOOLS) {
      expect(tool.title.length).toBeGreaterThan(0);
      expect(tool.blurb.length).toBeGreaterThan(0);
      expect(tool.keywords.length).toBeGreaterThan(0);
    }
  });

  it('builds per-tool title and meta description', () => {
    const tool = { title: 'SHA-256 Hash Generator', blurb: 'Hash text or a file.' };
    expect(toolPageTitle(tool)).toBe('SHA-256 Hash Generator — Digital Toolkit');
    expect(toolMetaDescription(tool)).toContain('Hash text or a file.');
    expect(toolMetaDescription(tool)).toMatch(/no sign-up/);
  });

  it('applies SEO to the document head', () => {
    const attrs = new Map<string, string>();
    const doc = {
      title: '',
      querySelector: (selector: string) => ({
        setAttribute: (_name: string, value: string) => attrs.set(selector, value),
      }),
    };
    applyToolSeo({ title: 'SHA-256 Hash Generator', blurb: 'Hash text.' }, doc);
    expect(doc.title).toBe('SHA-256 Hash Generator — Digital Toolkit');
    expect(attrs.get('meta[name="description"]')).toContain('SHA-256 Hash Generator');
    expect(attrs.get('meta[property="og:title"]')).toBe(doc.title);
    expect(attrs.get('meta[name="twitter:description"]')).toContain('Hash text.');
  });
});
