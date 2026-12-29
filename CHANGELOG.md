# Changelog

## 2026-12-29 (Usability fixes)
- Usability pass: removed pointer tilt from the tool form card so inputs stay still while typing/clicking (tilt/parallax remain on the masthead dial, stat cards and QR preview); muted text darkened for contrast (4.3:1 → 5.7:1 on white); horizontal-overflow guards for 320px viewports.

## 2026-12-29 (Premium UI redesign — Precision Bench)
- Full visual redesign, all eight tools and behaviour preserved: cool instrument-grey bench with blueprint grid, navy/electric-blue/signal-lime palette and glass panels; masthead with CSS 3D orbit dial + pointer parallax; tool index keys lift in 3D with spring micro-interactions; tool card tilts subtly toward the pointer with a following light and ghost index numeral; pill controls, spectrum top edge, lifted stat/swatch/QR treatments, dark instrument output panels.
- Accessibility/responsive: `prefers-reduced-motion` disables tilt/parallax/spin, tilt is mouse-only, focus rings kept, layouts collapse cleanly to phone width. Theme-color updated to match.

## 2026-12-29 (SHA-256 tool)
- Added tool 08, SHA-256 Hash Generator (`#/sha256-hash`): live text hashing (UTF-8) and local file hashing (≤25 MB) via WebCrypto, hex + base64 output with copy buttons, uppercase toggle, byte count, and verify-against-expected-hash comparison. Pure-TypeScript fallback for non-secure contexts, verified against RFC 6234 vectors; UI discloses which engine ran and warns SHA-256 is not for password storage.
- SEO/OG: Open Graph, Twitter card, robots meta + `public/robots.txt`, JSON-LD WebApplication, `public/og-image.svg`, `<noscript>` note, and per-tool title/meta updates (`src/lib/seo.ts`).
- Accessibility: labelled inputs, `aria-live` hash output, text (not colour-only) match status, `aria-invalid` on the verify field.
- CI now runs an explicit typecheck step before tests/build. Tests: 53 passing (18 new). Not pushed/deployed in this change.

## 2026-12-29
- Universal Master Instructions audit completed; see portfolio audit roadmap for phased upgrades.

## 2026-12-29 (Infra)
- Added MIT `LICENSE` and GitHub Actions CI (`.github/workflows/ci.yml`: install, test, check/build as applicable). Not pushed/deployed in this change.
