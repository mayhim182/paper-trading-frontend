import {
  AssetImportResponse,
  AssetImportRowStatus,
  AssetImportStatus,
} from '../../core/models/asset-import.model';

export function assetImportProgressPercent(result: AssetImportResponse): number | null {
  const total = result.progress?.totalRows ?? 0;
  const processed = result.progress?.processedRows ?? 0;
  if (total <= 0) {
    return null;
  }
  return Math.min(100, Math.round((processed / total) * 100));
}

export function isTerminalAssetImportStatus(status: AssetImportStatus): boolean {
  return status === 'COMPLETED' || status === 'PARTIAL' || status === 'FAILED';
}

export function assetImportStatusClass(status: AssetImportStatus): string {
  if (status === 'COMPLETED') return 'pt-badge pt-badge-active';
  if (status === 'PROCESSING' || status === 'QUEUED') return 'pt-badge pt-badge-inactive';
  if (status === 'PARTIAL') return 'pt-badge';
  return 'pt-badge pt-badge-archived';
}

export function assetImportRowStatusClass(status: AssetImportRowStatus): string {
  if (status === 'CREATED') return 'pt-badge pt-badge-active';
  if (status === 'UPDATED') return 'pt-badge pt-badge-inactive';
  return 'pt-badge pt-badge-archived';
}
