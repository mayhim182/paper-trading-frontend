import { HoldingListSort, HoldingListSortField } from '../../core/models/asset.model';

export interface HoldingSortPreset {
  id: string;
  label: string;
  field: HoldingListSortField | '';
  direction: 'asc' | 'desc';
}

export const HOLDING_SORT_PRESETS: HoldingSortPreset[] = [
  { id: 'default', label: 'Asset ID (low → high)', field: 'assetId', direction: 'asc' },
  { id: 'name-asc', label: 'Asset name A → Z', field: 'assetName', direction: 'asc' },
  { id: 'name-desc', label: 'Asset name Z → A', field: 'assetName', direction: 'desc' },
  { id: 'qty-desc', label: 'Quantity high → low', field: 'quantity', direction: 'desc' },
  { id: 'cost-desc', label: 'Cost basis high → low', field: 'purchaseAmount', direction: 'desc' },
  { id: 'avg-desc', label: 'Avg price high → low', field: 'averageUnitPrice', direction: 'desc' },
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
