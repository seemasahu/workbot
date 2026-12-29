const lineEnd = "\r\n";

/** Quotes a field when it holds a comma, a double quote or a line break. */
function escapeField(value: string): string {
  return /[",\r\n]/.test(value) ? `"${value.replaceAll('"', '""')}"` : value;
}

/** Rows to CSV text (RFC 4180): fields joined by commas, rows by CRLF, no trailing line end. */
export function toCsv(rows: readonly (readonly string[])[]): string {
  return rows.map((row) => row.map(escapeField).join(",")).join(lineEnd);
}

/**
 * CSV text that `toCsv` wrote, back to rows. It expects CRLF row ends and no
 * trailing line end, and it cannot tell `[]` from `[[""]]`. Not a general parser.
 */
export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let quoted = false;

  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (quoted) {
      if (char !== '"') {
        field += char;
      } else if (text[i + 1] === '"') {
        field += '"';
        i++;
      } else {
        quoted = false;
      }
    } else if (char === '"') {
      quoted = true;
    } else if (char === ",") {
      row.push(field);
      field = "";
    } else if (char === "\r" && text[i + 1] === "\n") {
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
      i++;
    } else {
      field += char;
    }
  }

  // The last row has no line end after it.
  if (text.length > 0) {
    row.push(field);
    rows.push(row);
  }
  return rows;
}
