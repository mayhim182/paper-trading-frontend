export type TradeSide = 'BUY' | 'SELL';

export interface TradeTransaction {
  transactionId: string;
  userId: number;
  assetId: number;
  assetName: string | null;
  transactionType: TradeSide;
  quantity: string;
  transactionAmount: string;
  timestamp: string;
}

export interface TradeListResponse {
  content: TradeTransaction[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

export interface SubmitTradeRequest {
  assetId: number;
  side: TradeSide;
  quantity: string;
  transactionAmount: string;
  timestamp?: string;
}

export interface TradeImportResponse {
  importId: string;
  status: string;
  totalRows: number;
  successRows: number;
  failedRows: number;
  rows: {
    lineNumber: number;
    username: string | null;
    userId: number | null;
    status: string;
    error: string | null;
  }[];
}
