export type TradeSide = 'BUY' | 'SELL';

export interface TradeTransaction {
  transactionId: string;
  userId: number;
  username: string | null;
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
  unitPrice: string;
  timestamp?: string;
}

export type TradeImportStatus =
  | 'QUEUED'
  | 'PROCESSING'
  | 'COMPLETED'
  | 'PARTIAL'
  | 'FAILED';

export type TradeImportRowStatus = 'SUCCESS' | 'FAILED';

export interface TradeImportProgress {
  processedRows: number;
  totalRows: number;
}

export interface TradeImportResultSummary {
  totalRows: number;
  successRows: number;
  failedRows: number;
}

export interface TradeImportRowOutcome {
  lineNumber: number;
  username: string | null;
  userId: number | null;
  status: TradeImportRowStatus;
  error: string | null;
}

export interface TradeImportHistoryItem {
  importId: string;
  status: TradeImportStatus;
  fileName: string;
  uploadedBy: number;
  createdAt: string;
  startedAt?: string | null;
  finishedAt: string | null;
  fatalError?: string | null;
  progress: TradeImportProgress;
  summary: TradeImportResultSummary;
}

export interface TradeImportListResponse {
  content: TradeImportHistoryItem[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

export interface TradeImportResponse {
  importId: string;
  status: TradeImportStatus;
  fileName: string;
  uploadedBy: number;
  createdAt: string;
  startedAt: string | null;
  finishedAt: string | null;
  fatalError: string | null;
  progress: TradeImportProgress;
  summary: TradeImportResultSummary;
  rows: TradeImportRowOutcome[];
}
