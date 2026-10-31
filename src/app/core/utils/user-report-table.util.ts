import { Holding } from '../models/asset.model';
import { PurseTransactionResponse } from '../models/purse.model';
import { TradeTransaction } from '../models/trade.model';
import { realisedPnlLabel } from './realised-pnl.util';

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
        realisedPnlLabel(r.realisedPnl, r.transactionType),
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
        realisedPnlLabel(r.realisedPnl, r.transactionType),
        formatWhen(r.timestamp),
      ]),
    };
  }

  return {
    headers: ['Asset', 'Asset ID', 'Quantity', 'Avg price (INR)', 'Cost basis (INR)'],
    rows: holdingRows.map((h) => [
      h.assetName ?? '—',
      String(h.assetId),
      h.quantity,
      formatMoneyPlain(h.averageUnitPrice),
      formatMoneyPlain(h.purchaseAmount),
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
