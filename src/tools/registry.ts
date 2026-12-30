import type { ComponentType } from 'react';
import { ColorPalette } from './color-palette/ColorPalette';
import { CsvToJson } from './csv-to-json/CsvToJson';
import { JsonFormatter } from './json-formatter/JsonFormatter';
import { MarkdownPreview } from './markdown-preview/MarkdownPreview';
import { PasswordGenerator } from './password-generator/PasswordGenerator';
import { QrGenerator } from './qr-generator/QrGenerator';
import { Sha256Hash } from './sha256-hash/Sha256Hash';
import { UnitConverter } from './unit-converter/UnitConverter';
import { WordCounter } from './word-counter/WordCounter';

export interface ToolDef {
  id: string;
  index: string;
  title: string;
  blurb: string;
  keywords: string;
  component: ComponentType;
}

export const TOOLS: ToolDef[] = [
  {
    id: 'json-formatter',
    index: '01',
    title: 'JSON Formatter',
    blurb: 'Format, minify and validate JSON, with the error line pointed out.',
    keywords: 'json format validate minify pretty print',
    component: JsonFormatter,
  },
  {
    id: 'password-generator',
    index: '02',
    title: 'Password Generator',
    blurb: 'Cryptographically secure passwords with a live strength estimate.',
    keywords: 'password secure random generate entropy',
    component: PasswordGenerator,
  },
  {
    id: 'qr-generator',
    index: '03',
    title: 'QR Code Generator',
    blurb: 'Turn text or a URL into a downloadable PNG QR code.',
    keywords: 'qr code url png download',
    component: QrGenerator,
  },
  {
    id: 'unit-converter',
    index: '04',
    title: 'Unit Converter',
    blurb: 'Length, weight, temperature, data and speed — every unit at a glance.',
    keywords: 'convert units length weight temperature data speed',
    component: UnitConverter,
  },
  {
    id: 'word-counter',
    index: '05',
    title: 'Word Counter',
    blurb: 'Words, characters, sentences and reading time as you type.',
    keywords: 'word character count reading time text',
    component: WordCounter,
  },
  {
    id: 'color-palette',
    index: '06',
    title: 'Colour Palette',
    blurb: 'Harmonious five-colour palettes. Click a swatch, copy the hex.',
    keywords: 'color colour palette hex hsl css',
    component: ColorPalette,
  },
  {
    id: 'markdown-preview',
    index: '07',
    title: 'Markdown Preview',
    blurb: 'Write Markdown, see it rendered — safely, with no raw HTML execution.',
    keywords: 'markdown preview render md',
    component: MarkdownPreview,
  },
  {
    id: 'sha256-hash',
    index: '08',
    title: 'SHA-256 Hash Generator',
    blurb: 'Hash text or a file and verify it against an expected SHA-256 checksum.',
    keywords: 'sha-256 sha256 hash checksum digest verify fingerprint crypto file integrity',
    component: Sha256Hash,
  },
  {
    id: 'csv-to-json',
    index: '09',
    title: 'CSV to JSON',
    blurb: 'Convert CSV rows to JSON objects, including quoted commas and escaped quotes.',
    keywords: 'csv json convert comma separated spreadsheet rows headers import',
    component: CsvToJson,
  },
];
