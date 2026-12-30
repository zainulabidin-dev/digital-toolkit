/** Per-tool page title / meta description, kept pure so it is unit-testable. */

export const SITE_NAME = 'Digital Toolkit';
export const SITE_TAGLINE = 'Small tools. Serious speed.';
export const SITE_DESCRIPTION =
  'Digital Toolkit — small tools, serious speed. JSON, passwords, QR codes, units, text, colour, Markdown, SHA-256 hashes and CSV-to-JSON conversion, all in your browser. No sign-up, no uploads.';

export interface ToolSeoInput {
  title: string;
  blurb: string;
}

export function toolPageTitle(tool: ToolSeoInput): string {
  return `${tool.title} — ${SITE_NAME}`;
}

export function toolMetaDescription(tool: ToolSeoInput): string {
  return `${tool.title}: ${tool.blurb} Free, private and instant — it runs entirely in your browser, with no sign-up and no uploads.`;
}

/** Minimal document shape this needs; injectable for tests. */
export interface SeoDocument {
  title: string;
  querySelector(selector: string): { setAttribute(name: string, value: string): void } | null;
}

export function applyToolSeo(tool: ToolSeoInput, doc: SeoDocument = document): void {
  doc.title = toolPageTitle(tool);
  const description = toolMetaDescription(tool);
  doc.querySelector('meta[name="description"]')?.setAttribute('content', description);
  doc.querySelector('meta[property="og:title"]')?.setAttribute('content', toolPageTitle(tool));
  doc.querySelector('meta[property="og:description"]')?.setAttribute('content', description);
  doc.querySelector('meta[name="twitter:title"]')?.setAttribute('content', toolPageTitle(tool));
  doc.querySelector('meta[name="twitter:description"]')?.setAttribute('content', description);
}
