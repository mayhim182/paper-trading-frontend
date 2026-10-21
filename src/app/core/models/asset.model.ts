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
  updatedAt: string;
}
