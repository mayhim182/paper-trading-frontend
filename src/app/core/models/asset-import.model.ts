export type AssetImportStatus =
  | 'QUEUED'
  | 'PROCESSING'
  | 'COMPLETED'
  | 'PARTIAL'
  | 'FAILED';

export type AssetImportRowStatus = 'CREATED' | 'UPDATED' | 'FAILED';

export interface AssetImportProgress {
  processedRows: number;
  totalRows: number;
}

export interface AssetImportResultSummary {
  totalRows: number;
  successRows: number;
  failedRows: number;
}

export interface AssetImportRowOutcome {
  lineNumber: number;
  assetIdentifierSymbol: string;
  assetName: string;
  assetType: string;
  status: string;
  assetPrice: string | null;
  rowStatus: AssetImportRowStatus;
  assetId: number | null;
  error: string | null;
}

export interface AssetImportHistoryItem {
  importId: string;
  status: AssetImportStatus;
  fileName: string;
  uploadedBy: number;
  createdAt: string;
  startedAt: string | null;
  finishedAt: string | null;
  fatalError: string | null;
  progress: AssetImportProgress;
  summary: AssetImportResultSummary;
}

export interface AssetImportResponse extends AssetImportHistoryItem {
  rows: AssetImportRowOutcome[];
}

export interface AssetImportListResponse {
  content: AssetImportHistoryItem[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}
