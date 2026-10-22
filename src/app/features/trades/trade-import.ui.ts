import {
  TradeImportResponse,
  TradeImportRowStatus,
  TradeImportStatus,
} from '../../core/models/trade.model';

export function tradeImportProgressPercent(result: TradeImportResponse): number | null {
  const total = result.progress?.totalRows ?? 0;
  const processed = result.progress?.processedRows ?? 0;
  if (total <= 0) {
    return null;
  }
  return Math.min(100, Math.round((processed / total) * 100));
}

export function isTerminalTradeImportStatus(status: TradeImportStatus): boolean {
  return status === 'COMPLETED' || status === 'PARTIAL' || status === 'FAILED';
}

export function tradeImportStatusClass(status: TradeImportStatus): string {
  if (status === 'COMPLETED') return 'pt-badge pt-badge-active';
  if (status === 'PROCESSING' || status === 'QUEUED') return 'pt-badge pt-badge-inactive';
  if (status === 'PARTIAL') return 'pt-badge';
  return 'pt-badge pt-badge-archived';
}

export function tradeImportRowStatusClass(status: TradeImportRowStatus): string {
  if (status === 'SUCCESS') return 'pt-badge pt-badge-active';
  return 'pt-badge pt-badge-archived';
}
