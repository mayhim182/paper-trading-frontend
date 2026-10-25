export type PurseImportStatus =
  | 'QUEUED'
  | 'PROCESSING'
  | 'COMPLETED'
  | 'PARTIAL'
  | 'FAILED';

export type PurseTransactionType = 'CASH_IN' | 'CASH_OUT';
export type PurseEntryStatus = 'POSTED' | 'PENDING' | 'REVERSED';
export type PurseImportRowStatus = 'SUCCESS' | 'FAILED';

export interface PurseImportProgress {
  processedRows: number;
  totalRows: number;
}

export interface PurseImportResultSummary {
  totalRows: number;
  successRows: number;
  failedRows: number;
}

export interface PurseImportRowOutcome {
  lineNumber: number;
  username: string | null;
  userId: number | null;
  status: PurseImportRowStatus;
  purseEntryId: number | null;
  newBalance: string | null;
  error: string | null;
}

export interface PurseImportHistoryItem {
  importId: string;
  status: PurseImportStatus;
  fileName: string;
  uploadedBy: number;
  createdAt: string;
  startedAt?: string | null;
  finishedAt: string | null;
  fatalError?: string | null;
  progress: PurseImportProgress;
  summary: PurseImportResultSummary;
}

export interface PurseImportListResponse {
  content: PurseImportHistoryItem[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

export interface PurseImportResponse {
  importId: string;
  status: PurseImportStatus;
  fileName: string;
  uploadedBy: number;
  createdAt: string;
  startedAt: string | null;
  finishedAt: string | null;
  fatalError: string | null;
  progress: PurseImportProgress;
  summary: PurseImportResultSummary;
  rows: PurseImportRowOutcome[];
}

export interface PurseBalanceListItem {
  userId: number;
  username: string;
  firstName: string | null;
  lastName: string | null;
  status: string | null;
  currentBalance: string;
  balanceAsOf: string | null;
}

export interface PurseBalanceListResponse {
  content: PurseBalanceListItem[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

export type PurseBalanceListFilterField =
  | 'userId'
  | 'username'
  | 'firstName'
  | 'lastName'
  | 'status'
  | 'currentBalance'
  | 'balanceAsOf';

export type PurseBalanceListFilterOperator =
  | 'eq'
  | 'ne'
  | 'contains'
  | 'startsWith'
  | 'gt'
  | 'gte'
  | 'lt'
  | 'lte'
  | 'in';

export interface PurseBalanceListFilter {
  field: PurseBalanceListFilterField;
  operator: PurseBalanceListFilterOperator;
  value: string;
}

export type PurseBalanceListSortField =
  | 'userId'
  | 'username'
  | 'firstName'
  | 'lastName'
  | 'status'
  | 'currentBalance'
  | 'balanceAsOf';

export interface PurseBalanceListSort {
  field: PurseBalanceListSortField;
  direction: 'asc' | 'desc';
}

export interface PurseBalanceListOptions {
  page?: number;
  size?: number;
  filters?: PurseBalanceListFilter[];
  sorts?: PurseBalanceListSort[];
}

export interface PurseTransactionRequest {
  userId: number;
  transactionType: PurseTransactionType;
  amount: string;
  comment?: string | null;
}

export interface PurseSummaryResponse {
  userId: number;
  username: string;
  currentBalance: string;
  asOf: string;
  transactionCount: number;
}

export interface PurseTransactionResponse {
  purseEntryId: number;
  userId: number;
  initiatorId: number;
  transactionId: string;
  transactionType: PurseTransactionType;
  amount: string;
  balance: string;
  comment: string | null;
  status: PurseEntryStatus;
  updatedAt: string;
}
