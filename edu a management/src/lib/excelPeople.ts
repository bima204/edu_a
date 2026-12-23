import * as XLSX from 'xlsx';

export interface ValidatedImportRow<T> {
  rowNumber: number;
  data: T;
  errors: string[];
  isDuplicate: boolean;
  isValid: boolean;
}

export function downloadExcelFile(rows: Record<string, unknown>[], sheetName: string, fileName: string) {
  const ws = XLSX.utils.json_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, sheetName);
  XLSX.writeFile(wb, fileName);
}

export async function parseExcelFile(file: File): Promise<Record<string, unknown>[]> {
  const buffer = await file.arrayBuffer();
  const wb = XLSX.read(buffer, { type: 'array' });
  const firstSheet = wb.Sheets[wb.SheetNames[0]];
  if (!firstSheet) return [];
  return XLSX.utils.sheet_to_json<Record<string, unknown>>(firstSheet, { defval: '' });
}

export function normalizePhone(raw: unknown): string {
  return String(raw ?? '').replace(/\D/g, '');
}
