import {
  AssetListFilterField,
  AssetListFilterOperator,
} from '../../core/models/asset.model';

export type FilterValueKind = 'text' | 'number' | 'assetType' | 'assetStatus';

export interface FilterFieldConfig {
  field: AssetListFilterField;
  label: string;
  valueKind: FilterValueKind;
  operators: { value: AssetListFilterOperator; label: string }[];
}

const STRING_OPS: FilterFieldConfig['operators'] = [
  { value: 'contains', label: 'Contains' },
  { value: 'startsWith', label: 'Starts with' },
  { value: 'eq', label: 'Equals' },
  { value: 'ne', label: 'Not equals' },
];

const ENUM_OPS: FilterFieldConfig['operators'] = [
  { value: 'eq', label: 'Equals' },
  { value: 'ne', label: 'Not equals' },
  { value: 'in', label: 'In (comma-separated)' },
];

const PRICE_OPS: FilterFieldConfig['operators'] = [
  { value: 'gte', label: 'Greater or equal' },
  { value: 'gt', label: 'Greater than' },
  { value: 'lte', label: 'Less or equal' },
  { value: 'lt', label: 'Less than' },
  { value: 'eq', label: 'Equals' },
];

export const ASSET_FILTER_FIELDS: FilterFieldConfig[] = [
  {
    field: 'assetIdentifierSymbol',
    label: 'Symbol',
    valueKind: 'text',
    operators: STRING_OPS,
  },
  { field: 'assetName', label: 'Name', valueKind: 'text', operators: STRING_OPS },
  { field: 'assetType', label: 'Type', valueKind: 'assetType', operators: ENUM_OPS },
  { field: 'assetPrice', label: 'Price (₹)', valueKind: 'number', operators: PRICE_OPS },
  { field: 'status', label: 'Status', valueKind: 'assetStatus', operators: ENUM_OPS },
];

export function filterFieldConfig(field: AssetListFilterField): FilterFieldConfig {
  return ASSET_FILTER_FIELDS.find((f) => f.field === field) ?? ASSET_FILTER_FIELDS[0];
}

export function defaultOperatorForField(field: AssetListFilterField): AssetListFilterOperator {
  return filterFieldConfig(field).operators[0].value;
}
