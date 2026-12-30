export interface CsvJsonResult {
  ok: boolean;
  output: string;
  error: string | null;
  errorRow: number | null;
  rowCount: number;
}

export const SAMPLE_CSV = `name,role,department,note
Amina Rahman,Editor,News,"Covers markets, energy and policy"
Bilal Ahmed,Engineer,Product,"Uses escaped quotes: ""ship it"""
Sara Khan,Designer,Research,Remote team
`;

function fail(error: string, errorRow: number | null = null): CsvJsonResult {
  return { ok: false, output: '', error, errorRow, rowCount: 0 };
}

/** Parse a comma-separated file with quoted fields, escaped quotes and CRLF/LF line endings. */
export function convertCsvToJson(input: string): CsvJsonResult {
  if (!input.trim()) return fail('Paste CSV data first.');
  if (input.length > 2_000_000) return fail('CSV is too large. Keep the input under 2 MB.');

  const source = input.replace(/^\uFEFF/, '');
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let inQuotes = false;
  let quoteClosed = false;

  for (let i = 0; i < source.length; i += 1) {
    const char = source[i];
    const next = source[i + 1];

    if (inQuotes) {
      if (char === '"' && next === '"') {
        field += '"';
        i += 1;
      } else if (char === '"') {
        inQuotes = false;
        quoteClosed = true;
      } else {
        field += char;
      }
      continue;
    }

    if (quoteClosed && char !== ',' && char !== '\n' && char !== '\r' && char !== ' ' && char !== '\t') {
      return fail(`Unexpected character after a closing quote at line ${rows.length + 1}.`, rows.length + 1);
    }

    if (char === '"' && field.length === 0 && !quoteClosed) {
      inQuotes = true;
    } else if (char === ',' ) {
      row.push(field.trim());
      field = '';
      quoteClosed = false;
    } else if (char === '\n' || char === '\r') {
      row.push(field.trim());
      field = '';
      quoteClosed = false;
      if (row.some((cell) => cell.length > 0)) rows.push(row);
      row = [];
      if (char === '\r' && next === '\n') i += 1;
    } else if (quoteClosed && (char === ' ' || char === '\t')) {
      // Ignore harmless whitespace between a closing quote and the delimiter.
    } else {
      field += char;
    }
  }

  if (inQuotes) return fail(`Unclosed quoted field at line ${rows.length + 1}.`, rows.length + 1);
  row.push(field.trim());
  if (row.some((cell) => cell.length > 0)) rows.push(row);

  if (rows.length < 2) return fail('CSV needs a header row and at least one data row.');
  const headers = rows[0].map((header) => header.trim());
  if (headers.some((header) => !header)) return fail('Every column must have a non-empty header.', 1);
  if (new Set(headers).size !== headers.length) return fail('Column names must be unique.', 1);

  const records: Record<string, string>[] = [];
  for (let index = 1; index < rows.length; index += 1) {
    const cells = rows[index];
    if (cells.length !== headers.length) {
      return fail(`Line ${index + 1} has ${cells.length} columns; expected ${headers.length}.`, index + 1);
    }
    records.push(Object.fromEntries(headers.map((header, column) => [header, cells[column]])));
  }

  return {
    ok: true,
    output: JSON.stringify(records, null, 2),
    error: null,
    errorRow: null,
    rowCount: records.length,
  };
}
