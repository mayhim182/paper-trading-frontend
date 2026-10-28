import { BrokerageType } from '../models/user.model';

export function brokerageTypeLabel(type: BrokerageType | null | undefined): string {
  if (type === 'FIXED') return 'Fixed amount';
  return 'Percentage';
}

export function formatBrokerageValue(
  type: BrokerageType | null | undefined,
  value: number | string | null | undefined,
): string {
  const num = Number(value);
  if (!Number.isFinite(num)) return '—';
  if (type === 'FIXED') {
    return `₹${num.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 4 })}`;
  }
  return `${num.toLocaleString('en-IN', { maximumFractionDigits: 4 })}%`;
}

export function validateBrokerageValue(
  type: BrokerageType,
  value: number,
): string | null {
  if (!Number.isFinite(value) || value < 0) {
    return 'Brokerage must be zero or greater.';
  }
  if (type === 'PERCENTAGE' && value > 100) {
    return 'Brokerage must not exceed 100 when type is percentage.';
  }
  return null;
}
