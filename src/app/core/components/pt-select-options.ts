import { AssetStatus, AssetType } from '../models/asset.model';
import { TradeSide } from '../models/trade.model';
import { PtSelectOption } from './pt-select.component';

export const ACCOUNT_STATUS_FILTER_OPTIONS: PtSelectOption[] = [
  { value: '', label: 'All' },
  { value: 'active', label: 'Active' },
  { value: 'inactive', label: 'Inactive' },
  { value: 'archived', label: 'Archived' },
];

/** List/catalog filters — percentage only until fixed brokerage is exposed in the UI. */
export const BROKERAGE_TYPE_FILTER_OPTIONS: PtSelectOption[] = [
  { value: '', label: 'All' },
  { value: 'PERCENTAGE', label: 'Percentage' },
];

export const USER_STATUS_FORM_OPTIONS: PtSelectOption[] = [
  { value: 'active', label: 'Active' },
  { value: 'inactive', label: 'Inactive' },
  { value: 'archived', label: 'Archived' },
];

export const TRADE_SIDE_FILTER_OPTIONS: PtSelectOption[] = [
  { value: '', label: 'All' },
  { value: 'BUY', label: 'Buy', tone: 'buy' },
  { value: 'SELL', label: 'Sell', tone: 'sell' },
];

export function assetTypeSelectOptions(types: readonly AssetType[]): PtSelectOption[] {
  return types.map((t) => ({ value: t, label: t }));
}

export function assetStatusSelectOptions(statuses: readonly AssetStatus[]): PtSelectOption[] {
  return statuses.map((s) => ({ value: s, label: s }));
}

export function tradeSideSelectOptions(sides: readonly TradeSide[]): PtSelectOption[] {
  return sides.map((s) => ({
    value: s,
    label: s,
    tone: s === 'BUY' ? 'buy' : 'sell',
  }));
}

export function sortPresetSelectOptions(
  presets: readonly { id: string; label: string }[],
): PtSelectOption[] {
  return presets.map((p) => ({ value: p.id, label: p.label }));
}

export function toPtSelectOptions(
  items: readonly { value: string; label: string }[],
): PtSelectOption[] {
  return items.map((item) => ({ value: item.value, label: item.label }));
}
