export interface CatalogSortPreset {
  id: string;
  label: string;
}

export function catalogSortLabel(
  presets: readonly CatalogSortPreset[],
  sortPresetId: string,
): string {
  return presets.find((p) => p.id === sortPresetId)?.label ?? presets[0]?.label ?? 'Default';
}

/** Server-defined order; list APIs do not accept a sort parameter. */
export const CATALOG_SORT_FIXED_NEWEST = 'Newest first';

export const CATALOG_SORT_FIXED_BALANCE_DESC = 'Balance high → low';
