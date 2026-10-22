import { PurseImportResponse, PurseImportRowStatus, PurseImportStatus } from '../../core/models/purse.model';

export function purseImportProgressPercent(result: PurseImportResponse): number | null {
  const total = result.progress?.totalRows ?? 0;
  const processed = result.progress?.processedRows ?? 0;
  if (total <= 0) {
    return null;
  }
  return Math.min(100, Math.round((processed / total) * 100));
}

export function isTerminalPurseImportStatus(status: PurseImportStatus): boolean {
  return status === 'COMPLETED' || status === 'PARTIAL' || status === 'FAILED';
}

export function purseImportStatusClass(status: PurseImportStatus): string {
  if (status === 'COMPLETED') return 'pt-badge pt-badge-active';
  if (status === 'PROCESSING' || status === 'QUEUED') return 'pt-badge pt-badge-inactive';
  if (status === 'PARTIAL') return 'pt-badge';
  return 'pt-badge pt-badge-archived';
}

export function purseImportRowStatusClass(status: PurseImportRowStatus): string {
  if (status === 'SUCCESS') return 'pt-badge pt-badge-active';
  return 'pt-badge pt-badge-archived';
}
