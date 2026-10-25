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
  /** Set on SELL (proceeds minus cost basis); null on BUY. JSON may be string or number. */
  realisedPnl: string | number | null;
  timestamp: string;
}

export interface TradeListResponse {
  content: TradeTransaction[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

export type TradeListFilterField =
  | 'userId'
  | 'username'
  | 'assetId'
  | 'assetName'
  | 'transactionType'
  | 'quantity'
  | 'transactionAmount'
  | 'timestamp';

export type TradeListStringFilterOperator = 'eq' | 'ne' | 'contains' | 'startsWith' | 'in';

export type TradeListFilterOperator =
  | TradeListStringFilterOperator
  | 'gt'
  | 'gte'
  | 'lt'
  | 'lte';

export interface TradeListFilter {
  field: TradeListFilterField;
  operator: TradeListFilterOperator;
  value: string;
}

export type TradeListSortField =
  | 'userId'
  | 'assetId'
  | 'transactionType'
  | 'quantity'
  | 'transactionAmount'
  | 'timestamp';

export interface TradeListSort {
  field: TradeListSortField;
  direction: 'asc' | 'desc';
}

export interface TradeListOptions {
  page?: number;
  size?: number;
  filters?: TradeListFilter[];
  sorts?: TradeListSort[];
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
