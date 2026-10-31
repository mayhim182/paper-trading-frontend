import { TradeSide } from '../models/trade.model';

export type RealisedPnlValue = string | number | null | undefined;

/** Formatted absolute amount (no sign), or null if not applicable. */
export function formatRealisedPnlAmount(value: RealisedPnlValue): string | null {
  if (value == null || String(value).trim() === '') {
    return null;
  }
  const n = Number(value);
  if (!Number.isFinite(n)) {
    return null;
  }
  return new Intl.NumberFormat('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Math.abs(n));
}

/** Cell text: em dash for buys / missing; signed ₹ for sells. */
export function realisedPnlLabel(value: RealisedPnlValue, side: TradeSide): string {
  if (side === 'BUY') {
    return '—';
  }
  return signedPnlLabel(value);
}

export function realisedPnlClass(value: RealisedPnlValue, side: TradeSide): string {
  if (side === 'BUY') {
    return 'pt-pnl-na';
  }
  return signedPnlClass(value);
}

/** Signed ₹ amount for any P&L (realised or unrealised); em dash when missing (e.g. unpriced holding). */
export function signedPnlLabel(value: RealisedPnlValue): string {
  const formatted = formatRealisedPnlAmount(value);
  if (formatted == null) {
    return '—';
  }
  const n = Number(value);
  if (n > 0) {
    return `+₹${formatted}`;
  }
  if (n < 0) {
    return `−₹${formatted}`;
  }
  return `₹${formatted}`;
}

export function signedPnlClass(value: RealisedPnlValue): string {
  if (value == null || String(value).trim() === '') {
    return 'pt-pnl-na';
  }
  const n = Number(value);
  if (!Number.isFinite(n)) {
    return 'pt-pnl-na';
  }
  if (n > 0) {
    return 'pt-pnl-positive';
  }
  if (n < 0) {
    return 'pt-pnl-negative';
  }
  return 'pt-pnl-flat';
}
