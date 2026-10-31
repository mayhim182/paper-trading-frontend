export type PriceValue = string | number | null | undefined;

/** Asset price with 2–4 decimals (prices are stored with up to 4); em dash when unpriced. */
export function formatAssetPrice(value: PriceValue): string {
  if (value == null || String(value).trim() === '') {
    return '—';
  }
  const n = Number(value);
  if (!Number.isFinite(n)) {
    return String(value);
  }
  return new Intl.NumberFormat('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 4 }).format(n);
}

/** Money with exactly 2 decimals; em dash when missing (e.g. current value of an unpriced holding). */
export function formatOptionalMoney(value: PriceValue): string {
  if (value == null || String(value).trim() === '') {
    return '—';
  }
  const n = Number(value);
  if (!Number.isFinite(n)) {
    return String(value);
  }
  return n.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

/** Timestamp for "as per …" notes on prices; prices are set manually, so this is never real-time. */
export function formatPriceAsOf(iso: string | null | undefined): string | null {
  if (!iso) {
    return null;
  }
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) {
    return iso;
  }
  return d.toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
}

/**
 * Validates an optional price typed into a form. Blank means "no price". Mirrors the API: positive, at most
 * 4 decimal places. Returns an error message, or null when valid.
 */
export function validateOptionalAssetPrice(raw: string | number | null | undefined): string | null {
  const text = raw == null ? '' : String(raw).trim();
  if (!text) {
    return null;
  }
  const n = Number(text);
  if (!Number.isFinite(n) || n <= 0) {
    return 'Price must be a positive number.';
  }
  const decimals = text.includes('.') ? text.split('.')[1].replace(/0+$/, '').length : 0;
  if (decimals > 4) {
    return 'Price allows at most 4 decimal places.';
  }
  return null;
}
