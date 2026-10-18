export interface Asset {
  assetId: number;
  assetName: string;
}

export interface AssetSyncRequest {
  assetNames: string[];
}

export interface Holding {
  userId: number;
  assetId: number;
  assetName: string | null;
  quantity: string;
  purchaseAmount: string;
  updatedAt: string;
}
