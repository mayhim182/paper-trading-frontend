export type AssetType = 'EQUITY' | 'FUTURE' | 'OPTION';
export type AssetStatus = 'ACTIVE' | 'INACTIVE';

export interface Asset {
  assetId: number;
  assetIdentifierSymbol: string;
  assetName: string;
  assetType: AssetType;
  status: AssetStatus;
  /** Null until a price has been set. */
  assetPrice: number | null;
  /** When the price was last set; unrealised P&L is "as of" this time. */
  priceUpdatedAt: string | null;
}

export interface AssetListResponse {
  content: Asset[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

export type AssetListFilterField =
  | 'assetIdentifierSymbol'
  | 'assetName'
  | 'assetType'
  | 'assetPrice'
  | 'status';

export type AssetListStringFilterOperator = 'eq' | 'ne' | 'contains' | 'startsWith';

export type AssetListFilterOperator =
  | AssetListStringFilterOperator
  | 'gt'
  | 'gte'
  | 'lt'
  | 'lte'
  | 'in';

export interface AssetListFilter {
  field: AssetListFilterField;
  operator: AssetListFilterOperator;
  value: string;
}

export type AssetListSortField =
  | 'assetIdentifierSymbol'
  | 'assetName'
  | 'assetType'
  | 'assetPrice'
  | 'status';

export interface AssetListSort {
  field: AssetListSortField;
  direction: 'asc' | 'desc';
}

export interface AssetListOptions {
  page?: number;
  size?: number;
  filters?: AssetListFilter[];
  sorts?: AssetListSort[];
}

export interface CreateAssetRequest {
  assetIdentifierSymbol: string;
  assetName: string;
  assetType: AssetType;
  status?: AssetStatus | null;
  assetPrice?: number;
}

export interface PatchAssetRequest {
  status?: AssetStatus;
  /** Setting a price (even the same value) also moves priceUpdatedAt to now. */
  assetPrice?: number;
}

export interface Holding {
  userId: number;
  assetId: number;
  assetName: string | null;
  quantity: string;
  purchaseAmount: string;
  averageUnitPrice: string;
  updatedAt: string;
  /** The four fields below are null when the asset has no price yet. */
  currentPrice: string | number | null;
  currentValue: string | number | null;
  /** currentValue − purchaseAmount (buy brokerage included, exit brokerage not deducted). */
  unrealisedPnl: string | number | null;
  /** When the asset price was last updated — values are not real-time. */
  priceAsOf: string | null;
}

export type HoldingListFilterField =
  | 'assetId'
  | 'assetName'
  | 'quantity'
  | 'purchaseAmount'
  | 'averageUnitPrice'
  | 'updatedAt'
  | 'currentPrice'
  | 'currentValue'
  | 'unrealisedPnl'
  | 'priceAsOf';

export type HoldingListStringFilterOperator = 'eq' | 'ne' | 'contains' | 'startsWith' | 'in';

export type HoldingListFilterOperator =
  | HoldingListStringFilterOperator
  | 'gt'
  | 'gte'
  | 'lt'
  | 'lte';

export interface HoldingListFilter {
  field: HoldingListFilterField;
  operator: HoldingListFilterOperator;
  value: string;
}

export type HoldingListSortField =
  | 'assetId'
  | 'assetName'
  | 'quantity'
  | 'purchaseAmount'
  | 'averageUnitPrice'
  | 'updatedAt'
  | 'currentPrice'
  | 'currentValue'
  | 'unrealisedPnl'
  | 'priceAsOf';

export interface HoldingListSort {
  field: HoldingListSortField;
  direction: 'asc' | 'desc';
}

export interface HoldingListOptions {
  page?: number;
  size?: number;
  filters?: HoldingListFilter[];
  sorts?: HoldingListSort[];
}

export interface HoldingListResponse {
  content: Holding[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}
