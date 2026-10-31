import {
  formatAssetPrice,
  formatOptionalMoney,
  formatPriceAsOf,
  validateOptionalAssetPrice,
} from './price.util';

describe('price.util', () => {
  describe('formatAssetPrice', () => {
    it('shows an em dash when the asset has no price', () => {
      expect(formatAssetPrice(null)).toBe('—');
      expect(formatAssetPrice(undefined)).toBe('—');
      expect(formatAssetPrice('')).toBe('—');
    });

    it('formats with at least 2 and at most 4 decimals', () => {
      expect(formatAssetPrice(2460.5)).toBe('2,460.50');
      expect(formatAssetPrice('33.3333')).toBe('33.3333');
    });
  });

  describe('formatOptionalMoney', () => {
    it('formats with exactly 2 decimals', () => {
      expect(formatOptionalMoney(500)).toBe('500.00');
      expect(formatOptionalMoney('-90.5')).toBe('-90.50');
    });

    it('shows an em dash for missing values', () => {
      expect(formatOptionalMoney(null)).toBe('—');
    });
  });

  describe('formatPriceAsOf', () => {
    it('returns null when there is no timestamp', () => {
      expect(formatPriceAsOf(null)).toBeNull();
      expect(formatPriceAsOf(undefined)).toBeNull();
    });

    it('formats an ISO instant into a readable date and time', () => {
      const label = formatPriceAsOf('2026-10-31T04:30:00Z');
      expect(label).toBeTruthy();
      expect(label).toContain('2026');
    });

    it('falls back to the raw value when it is not a date', () => {
      expect(formatPriceAsOf('not-a-date')).toBe('not-a-date');
    });
  });

  describe('validateOptionalAssetPrice', () => {
    it('accepts blank as "no price"', () => {
      expect(validateOptionalAssetPrice(null)).toBeNull();
      expect(validateOptionalAssetPrice('  ')).toBeNull();
    });

    it('accepts positive prices with up to 4 decimals', () => {
      expect(validateOptionalAssetPrice(2460.5)).toBeNull();
      expect(validateOptionalAssetPrice('12.3450')).toBeNull();
      expect(validateOptionalAssetPrice('0.0001')).toBeNull();
    });

    it('rejects zero, negative and non-numeric prices', () => {
      expect(validateOptionalAssetPrice(0)).toBe('Price must be a positive number.');
      expect(validateOptionalAssetPrice('-5')).toBe('Price must be a positive number.');
      expect(validateOptionalAssetPrice('abc')).toBe('Price must be a positive number.');
    });

    it('rejects more than 4 decimal places', () => {
      expect(validateOptionalAssetPrice('1.23456')).toBe('Price allows at most 4 decimal places.');
    });
  });
});
