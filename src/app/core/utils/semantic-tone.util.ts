import { AssetStatus } from '../models/asset.model';
import { PurseTransactionType } from '../models/purse.model';
import { TradeSide } from '../models/trade.model';

/** BUY / SELL / CASH_IN / CASH_OUT table pills */
export function transactionTypePillClass(type: string): string {
  switch (type) {
    case 'BUY':
      return 'pt-pill pt-pill--buy';
    case 'SELL':
      return 'pt-pill pt-pill--sell';
    case 'CASH_IN':
      return 'pt-pill pt-pill--cash-in';
    case 'CASH_OUT':
      return 'pt-pill pt-pill--cash-out';
    default:
      return 'pt-pill';
  }
}

export function tradeSidePillClass(side: TradeSide | string): string {
  return transactionTypePillClass(side);
}

export function purseTypePillClass(type: PurseTransactionType | string): string {
  return transactionTypePillClass(type);
}

/** User / purse catalog listing status (active, inactive, archived) */
export function userStatusBadgeClass(status: string | null | undefined): string {
  if (status === 'active') return 'pt-badge pt-badge-active';
  if (status === 'archived') return 'pt-badge pt-badge-archived';
  return 'pt-badge pt-badge-inactive';
}

/** Asset catalog listing status */
export function assetStatusBadgeClass(status: AssetStatus): string {
  if (status === 'ACTIVE') return 'pt-badge pt-badge-active';
  if (status === 'DELISTED') return 'pt-badge pt-badge-delisted';
  return 'pt-badge pt-badge-inactive';
}
