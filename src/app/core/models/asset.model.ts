export type AssetType = 'EQUITY' | 'FUTURE' | 'OPTION';
export type AssetStatus = 'ACTIVE' | 'INACTIVE' | 'DELISTED';

export interface Asset {
  assetId: number;
  assetIdentifierSymbol: string;
  assetName: string;
  assetType: AssetType;
  assetPrice: number;
  status: AssetStatus;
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
  assetPrice: number;
  status?: AssetStatus | null;
}

export interface PatchAssetRequest {
  assetPrice?: number;
  status?: AssetStatus;
}

export interface Holding {
  userId: number;
  assetId: number;
  assetName: string | null;
  quantity: string;
  purchaseAmount: string;
  averageUnitPrice: string;
  updatedAt: string;
}

export type HoldingListFilterField =
  | 'assetId'
  | 'assetName'
  | 'quantity'
  | 'purchaseAmount'
  | 'averageUnitPrice'
  | 'updatedAt';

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
  | 'updatedAt';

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
