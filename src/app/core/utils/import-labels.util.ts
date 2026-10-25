/** User-facing labels for import job and row statuses (API values stay technical). */
const JOB_STATUS_LABELS: Record<string, string> = {
  QUEUED: 'Waiting to start',
  PROCESSING: 'In progress',
  COMPLETED: 'Completed',
  PARTIAL: 'Completed with some errors',
  FAILED: 'Could not complete',
};

const ROW_STATUS_LABELS: Record<string, string> = {
  SUCCESS: 'Posted',
  FAILED: 'Not posted',
};

export function formatImportJobStatus(status: string): string {
  return JOB_STATUS_LABELS[status] ?? status.replaceAll('_', ' ').toLowerCase();
}

export function formatImportRowStatus(status: string): string {
  return ROW_STATUS_LABELS[status] ?? status;
}

export function formatCashTransactionType(transactionType: string): string {
  if (transactionType === 'CASH_IN') {
    return 'Deposit';
  }
  if (transactionType === 'CASH_OUT') {
    return 'Withdrawal';
  }
  return transactionType;
}
