/** Matches backend `ImportFileExtensions` (CSV, XLS, XLSX). */
export const IMPORT_FILE_ACCEPT =
  '.csv,.xls,.xlsx,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';

export const IMPORT_FILE_UNSUPPORTED_MESSAGE =
  'Please use an Excel or CSV file (.xlsx, .xls, or .csv).';

const SUPPORTED_SUFFIXES = ['.csv', '.xls', '.xlsx'] as const;

export function isSupportedImportFile(file: File): boolean {
  const name = file.name.trim().toLowerCase();
  if (!name) {
    return false;
  }
  return SUPPORTED_SUFFIXES.some((suffix) => name.endsWith(suffix));
}

export function importFileValidationError(file: File | null | undefined): string | null {
  if (!file) {
    return 'Please choose a spreadsheet to upload.';
  }
  if (!isSupportedImportFile(file)) {
    return IMPORT_FILE_UNSUPPORTED_MESSAGE;
  }
  return null;
}
