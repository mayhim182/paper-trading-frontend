import { PtSelectOption } from '../../core/components/pt-select.component';
import { HoldingListSort, HoldingListSortField } from '../../core/models/asset.model';
import { HoldingPnlFilter } from '../../core/utils/holding-list-query.util';

export interface HoldingSortPreset {
  id: string;
  label: string;
  field: HoldingListSortField | '';
  direction: 'asc' | 'desc';
}

/** Price-based sorts keep unpriced holdings last in either direction (API behaviour). */
export const HOLDING_SORT_PRESETS: HoldingSortPreset[] = [
  { id: 'default', label: 'Asset ID (low → high)', field: 'assetId', direction: 'asc' },
  { id: 'name-asc', label: 'Asset name A → Z', field: 'assetName', direction: 'asc' },
  { id: 'name-desc', label: 'Asset name Z → A', field: 'assetName', direction: 'desc' },
  { id: 'qty-desc', label: 'Quantity high → low', field: 'quantity', direction: 'desc' },
  { id: 'cost-desc', label: 'Cost basis high → low', field: 'purchaseAmount', direction: 'desc' },
  { id: 'avg-desc', label: 'Avg price high → low', field: 'averageUnitPrice', direction: 'desc' },
  { id: 'value-desc', label: 'Current value high → low', field: 'currentValue', direction: 'desc' },
  { id: 'upnl-desc', label: 'Unrealised P&L high → low', field: 'unrealisedPnl', direction: 'desc' },
  { id: 'upnl-asc', label: 'Unrealised P&L low → high', field: 'unrealisedPnl', direction: 'asc' },
  { id: 'price-stale', label: 'Oldest price first', field: 'priceAsOf', direction: 'asc' },
  { id: 'updated-desc', label: 'Recently updated', field: 'updatedAt', direction: 'desc' },
];

export function holdingSortsFromPreset(presetId: string): HoldingListSort[] {
  const preset = HOLDING_SORT_PRESETS.find((p) => p.id === presetId) ?? HOLDING_SORT_PRESETS[0];
  if (!preset.field) {
    return [];
  }
  return [{ field: preset.field, direction: preset.direction }];
}

export function holdingSortSelectOptions() {
  return HOLDING_SORT_PRESETS.map((p) => ({ value: p.id, label: p.label }));
}

export function holdingPnlFilterSelectOptions(): (PtSelectOption & { value: HoldingPnlFilter })[] {
  return [
    { value: 'all', label: 'All holdings' },
    { value: 'profit', label: 'In profit', hint: 'Priced holdings with unrealised P&L above 0' },
    { value: 'loss', label: 'In loss', hint: 'Priced holdings with unrealised P&L below 0' },
  ];
}
