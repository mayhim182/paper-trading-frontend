import {
  TradeListFilterField,
  TradeListFilterOperator,
  TradeSide,
} from '../../core/models/trade.model';

export type TradeFilterValueKind = 'long' | 'number' | 'tradeSide' | 'instant' | 'text';

export interface TradeFilterFieldConfig {
  field: TradeListFilterField;
  label: string;
  valueKind: TradeFilterValueKind;
  operators: { value: TradeListFilterOperator; label: string }[];
}

const LONG_OPS: TradeFilterFieldConfig['operators'] = [
  { value: 'eq', label: 'Equals' },
  { value: 'ne', label: 'Not equals' },
  { value: 'in', label: 'In (comma-separated)' },
];

const STRING_OPS: TradeFilterFieldConfig['operators'] = [
  { value: 'eq', label: 'Equals' },
  { value: 'ne', label: 'Not equals' },
  { value: 'contains', label: 'Contains' },
  { value: 'startsWith', label: 'Starts with' },
];

const SIDE_OPS: TradeFilterFieldConfig['operators'] = [
  { value: 'eq', label: 'Equals' },
  { value: 'ne', label: 'Not equals' },
  { value: 'in', label: 'In (comma-separated)' },
];

const DECIMAL_OPS: TradeFilterFieldConfig['operators'] = [
  { value: 'eq', label: 'Equals' },
  { value: 'gt', label: 'Greater than' },
  { value: 'gte', label: 'Greater or equal' },
  { value: 'lt', label: 'Less than' },
  { value: 'lte', label: 'Less or equal' },
];

const INSTANT_OPS: TradeFilterFieldConfig['operators'] = [
  { value: 'eq', label: 'Equals' },
  { value: 'gt', label: 'After' },
  { value: 'gte', label: 'On or after' },
  { value: 'lt', label: 'Before' },
  { value: 'lte', label: 'On or before' },
];

export const TRADE_FILTER_FIELDS: TradeFilterFieldConfig[] = [
  { field: 'username', label: 'Username', valueKind: 'text', operators: STRING_OPS },
  { field: 'userId', label: 'User ID', valueKind: 'long', operators: LONG_OPS },
  { field: 'assetName', label: 'Asset name', valueKind: 'text', operators: STRING_OPS },
  { field: 'assetId', label: 'Asset ID', valueKind: 'long', operators: LONG_OPS },
  {
    field: 'transactionType',
    label: 'Side',
    valueKind: 'tradeSide',
    operators: SIDE_OPS,
  },
  { field: 'quantity', label: 'Quantity', valueKind: 'number', operators: DECIMAL_OPS },
  {
    field: 'transactionAmount',
    label: 'Amount (₹)',
    valueKind: 'number',
    operators: DECIMAL_OPS,
  },
  { field: 'timestamp', label: 'Time (UTC)', valueKind: 'instant', operators: INSTANT_OPS },
];

export const TRADE_SIDES: TradeSide[] = ['BUY', 'SELL'];

export function tradeFilterFieldConfig(field: TradeListFilterField): TradeFilterFieldConfig {
  return TRADE_FILTER_FIELDS.find((f) => f.field === field) ?? TRADE_FILTER_FIELDS[0];
}

export function defaultTradeOperatorForField(field: TradeListFilterField): TradeListFilterOperator {
  return tradeFilterFieldConfig(field).operators[0].value;
}
