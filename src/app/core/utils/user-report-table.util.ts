import { Holding } from '../models/asset.model';
import { PurseTransactionResponse } from '../models/purse.model';
import { TradeTransaction } from '../models/trade.model';
import { formatAssetPrice, formatOptionalMoney, formatPriceAsOf } from './price.util';

export type UserReportExportKind = 'purse' | 'trades' | 'realisedPnl' | 'holdings';

export interface UserReportTableData {
  headers: string[];
  rows: string[][];
}

function formatMoneyPlain(value: string | number): string {
  const num = Number(value);
  if (!Number.isFinite(num)) return String(value);
  return num.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

/** jsPDF's Helvetica can't draw ₹ or U+2212 (−), so PDF P&L cells use ASCII signs; headers already say INR. */
function pdfSignedAmount(value: string | number | null | undefined): string {
  if (value == null || String(value).trim() === '') return '—';
  const num = Number(value);
  if (!Number.isFinite(num)) return String(value);
  if (num > 0) return `+${formatMoneyPlain(num)}`;
  if (num < 0) return `-${formatMoneyPlain(Math.abs(num))}`;
  return formatMoneyPlain(num);
}

function formatWhen(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
}

export function buildUserReportTable(
  kind: UserReportExportKind,
  purseRows: PurseTransactionResponse[],
  tradeRows: TradeTransaction[],
  realisedRows: TradeTransaction[],
  holdingRows: Holding[],
): UserReportTableData {
  if (kind === 'purse') {
    return {
      headers: ['Type', 'Amount (INR)', 'When'],
      rows: purseRows.map((r) => [
        r.transactionType,
        formatMoneyPlain(r.amount),
        formatWhen(r.updatedAt),
      ]),
    };
  }

  if (kind === 'trades') {
    return {
      headers: ['Side', 'Asset', 'Total (INR)', 'Realised P&L (INR)', 'When'],
      rows: tradeRows.map((r) => [
        r.transactionType,
        r.assetName ?? `#${r.assetId}`,
        formatMoneyPlain(r.transactionAmount),
        r.transactionType === 'BUY' ? '—' : pdfSignedAmount(r.realisedPnl),
        formatWhen(r.timestamp),
      ]),
    };
  }

  if (kind === 'realisedPnl') {
    return {
      headers: ['Asset', 'Qty', 'Proceeds (INR)', 'Realised P&L (INR)', 'When'],
      rows: realisedRows.map((r) => [
        r.assetName ?? `#${r.assetId}`,
        r.quantity,
        formatMoneyPlain(r.transactionAmount),
        pdfSignedAmount(r.realisedPnl),
        formatWhen(r.timestamp),
      ]),
    };
  }

  return {
    headers: [
      'Asset',
      'Asset ID',
      'Quantity',
      'Avg price (INR)',
      'Cost basis (INR)',
      'Current price (INR)',
      'Current value (INR)',
      'Unrealised P&L (INR)',
      'Price as of',
    ],
    rows: holdingRows.map((h) => [
      h.assetName ?? '—',
      String(h.assetId),
      h.quantity,
      formatMoneyPlain(h.averageUnitPrice),
      formatMoneyPlain(h.purchaseAmount),
      formatAssetPrice(h.currentPrice),
      formatOptionalMoney(h.currentValue),
      pdfSignedAmount(h.unrealisedPnl),
      formatPriceAsOf(h.priceAsOf) ?? 'No price set',
    ]),
  };
}

export function reportKindTitle(kind: UserReportExportKind): string {
  switch (kind) {
    case 'purse':
      return 'Purse ledger';
    case 'trades':
      return 'Trade transactions';
    case 'realisedPnl':
      return 'Realised P&L';
    case 'holdings':
      return 'Holdings snapshot';
  }
}
