# Architecture — Digital Toolkit

## Shape

A single-page React + TypeScript app built with Vite. There is no backend:
every tool is a pure function over user input, run in the browser. That is a
deliberate product decision, not a shortcut — a password generator or JSON
formatter that phones home would be a worse tool.

## Tool pattern

Each tool is a folder under `src/tools/` with exactly two parts:

- **`logic.ts`** — pure, framework-free functions (parse, convert, generate,
  analyse). No DOM, no React, no I/O. This is what the tests cover.
- **`<Tool>.tsx`** — the component: local state, controls, error/empty
  states, and rendering. It calls `logic.ts` and shared helpers, nothing else.

`src/tools/registry.ts` is the catalogue: id, index number, title, blurb,
search keywords and component. The navigation, the search filter and the hash
router are all driven from it, so adding a tool is one folder plus one
registry entry — no other file changes.

## Routing

`src/hooks/useHashRoute.ts` is a ~20-line hash router (`#/json-formatter`).
Hash routes keep the app deployable as static files with zero server rewrite
rules, and every tool stays deep-linkable. Unknown hashes fall back to the
first tool.

## Shared pieces

- `components/ToolShell.tsx` — the printed-card frame (index number, title,
  blurb) and the shared `ErrorNote` (role="alert").
- `components/CopyButton.tsx` + `hooks/useCopy.ts` — copy with transient
  "Copied ✓" / "Copy failed" feedback.
- `lib/clipboard.ts` — clipboard write with a `execCommand` fallback for
  non-secure contexts, plus text/PNG download helpers.

## Notable decisions

- **Password generation** uses `crypto.getRandomValues` with rejection
  sampling (no modulo bias), guarantees at least one character from each
  enabled class, then Fisher–Yates shuffles so guaranteed characters are not
  predictably placed. Strength is reported as estimated entropy bits from
  pool size × length.
- **Markdown safety**: instead of rendering HTML, `markdown-preview/logic.ts`
  parses Markdown into a typed AST and the component renders that AST as
  React elements. Raw HTML in the source is therefore inert text by
  construction — there is no `dangerouslySetInnerHTML` anywhere in the app —
  and links are only kept for `http(s):` / `mailto:` URLs, so
  `javascript:` links degrade to plain text. Supported syntax: headings
  (h1–h4), paragraphs, bold/italic, inline and fenced code, ordered and
  unordered lists, blockquotes, horizontal rules, links.
- **QR codes** use the `qrcode` package to render a PNG data URL (shown as
  an `<img>` and offered as a download). Input is byte-length validated
  before encoding so oversized text fails with a clear message.
- **Unit conversion** converts through a per-category base unit
  (metre/gram/byte/m·s⁻¹); temperature is special-cased through Celsius
  because it is an affine scale, not a ratio. Data units include both
  decimal (KB/MB/GB) and binary (KiB/MiB/GiB) so the distinction is visible.
- **Colour palettes** are deterministic: the same base hue + harmony always
  reproduces the same five swatches, which makes palettes shareable by hue.
- **SHA-256 hashing** uses WebCrypto (`crypto.subtle.digest`) in secure
  contexts, with a small pure-TypeScript FIPS 180-4 implementation as a
  fallback for plain-HTTP/file contexts where `crypto.subtle` is undefined
  (or rejects). Both engines are verified against the same RFC 6234
  known-answer vectors, including the 1,000,000-byte multi-block case, and
  the UI states which engine ran. Files are capped at 25 MB because they
  are loaded into memory; nothing is uploaded. The verify field normalises
  case/whitespace/separators before comparing, and match state is announced
  in text (✓/✗), never by colour alone.
- **SEO** is static-first: Open Graph, Twitter card, robots and JSON-LD
  `WebApplication` metadata in `index.html` (plus `public/og-image.svg` and
  `public/robots.txt`), and `src/lib/seo.ts` updates the document title and
  description/OG/Twitter meta per tool. Hash routes are not separately
  crawlable, so there is no per-tool canonical/sitemap yet — that needs the
  production URL and, ideally, prerendering.
- **Design system**: one hand-written stylesheet (`src/styles/index.css`)
  with CSS variables for the red/teal retro print palette — cream paper,
  2px ink borders, hard offset shadows, halftone dot background, serif
  display type with monospace labels. No webfonts, so first paint needs no
  network. Responsive breakpoint at 860px; `prefers-reduced-motion` honoured;
  focus-visible outlines throughout.

## Testing

Vitest suites in `tests/` cover each tool's `logic.ts`: JSON
format/minify/error handling, password charset guarantees and entropy,
unit conversions including temperature and round-trips, text statistics,
palette determinism and HSL↔hex, QR input validation, SHA-256 known-answer
vectors for both engines plus registry/SEO integration, and Markdown parsing
including the raw-HTML and unsafe-link cases. Components are thin enough
that logic coverage carries the risk; there are no component tests yet.
