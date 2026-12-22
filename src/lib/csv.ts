import { toCsvLine } from "@/lib/security";

export const MAX_CSV_BYTES = 512 * 1024; // 512 KB
export const MAX_CSV_ROWS = 200;

export interface ParsedCsv {
  headers: string[];
  rows: Record<string, string>[];
}

/**
 * RFC 4180 compliant lightweight CSV parser handling quoted commas, escaped quotes, and BOM.
 */
export function parseCsvText(rawText: string): ParsedCsv {
  const cleanText = rawText.replace(/^\uFEFF/, "").trim();
  if (!cleanText) {
    return { headers: [], rows: [] };
  }

  const lines: string[][] = [];
  let currentRow: string[] = [];
  let currentCell = "";
  let inQuotes = false;

  for (let i = 0; i < cleanText.length; i++) {
    const ch = cleanText[i];
    const next = cleanText[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        currentCell += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        currentCell += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      currentRow.push(currentCell.trim());
      currentCell = "";
    } else if (ch === "\r" && next === "\n") {
      currentRow.push(currentCell.trim());
      lines.push(currentRow);
      currentRow = [];
      currentCell = "";
      i++;
    } else if (ch === "\n" || ch === "\r") {
      currentRow.push(currentCell.trim());
      lines.push(currentRow);
      currentRow = [];
      currentCell = "";
    } else {
      currentCell += ch;
    }
  }

  if (currentCell.length > 0 || currentRow.length > 0) {
    currentRow.push(currentCell.trim());
    lines.push(currentRow);
  }

  const nonEmptyLines = lines.filter((r) => r.some((cell) => cell.length > 0));
  if (nonEmptyLines.length === 0) {
    return { headers: [], rows: [] };
  }

  const headers = nonEmptyLines[0].map((h) => h.trim().toLowerCase());
  const rows = nonEmptyLines.slice(1).map((cols) => {
    const record: Record<string, string> = {};
    headers.forEach((h, idx) => {
      record[h] = (cols[idx] || "").trim();
    });
    return record;
  });

  return { headers, rows };
}

/**
 * Formula-injection protected CSV serialization (`=`, `+`, `-`, `@` prefixed with `'`).
 */
export function buildSafeCsv(headers: string[], rows: unknown[][]): string {
  const lines = [toCsvLine(headers), ...rows.map((r) => toCsvLine(r))];
  return lines.join("\r\n");
}
