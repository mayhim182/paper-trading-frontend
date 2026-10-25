import { TradeImportResponse } from '../models/trade.model';

export function normalizeImportId(importId: unknown): string {
  if (importId == null) {
    return '';
  }
  return String(importId).trim();
}

export function normalizeTradeImportResponse(
  raw: TradeImportResponse | null | undefined,
): TradeImportResponse | null {
  if (!raw) {
    return null;
  }
  return {
    ...raw,
    importId: normalizeImportId(raw.importId),
    rows: raw.rows ?? [],
    progress: raw.progress ?? { processedRows: 0, totalRows: 0 },
    summary: raw.summary ?? { totalRows: 0, successRows: 0, failedRows: 0 },
  };
}
