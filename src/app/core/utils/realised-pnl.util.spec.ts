import { realisedPnlClass, realisedPnlLabel, signedPnlClass, signedPnlLabel } from './realised-pnl.util';

describe('realised-pnl.util', () => {
  describe('signedPnlLabel', () => {
    it('prefixes profits with + and losses with −', () => {
      expect(signedPnlLabel(60)).toBe('+₹60.00');
      expect(signedPnlLabel('-90')).toBe('−₹90.00');
      expect(signedPnlLabel(0)).toBe('₹0.00');
    });

    it('shows an em dash when there is no value (unpriced holding)', () => {
      expect(signedPnlLabel(null)).toBe('—');
      expect(signedPnlLabel(undefined)).toBe('—');
    });
  });

  describe('signedPnlClass', () => {
    it('maps sign to tone classes', () => {
      expect(signedPnlClass(1)).toBe('pt-pnl-positive');
      expect(signedPnlClass(-1)).toBe('pt-pnl-negative');
      expect(signedPnlClass(0)).toBe('pt-pnl-flat');
    });

    it('treats missing values as not applicable', () => {
      expect(signedPnlClass(null)).toBe('pt-pnl-na');
      expect(signedPnlClass('')).toBe('pt-pnl-na');
    });
  });

  describe('realised P&L', () => {
    it('is not applicable for buys', () => {
      expect(realisedPnlLabel(100, 'BUY')).toBe('—');
      expect(realisedPnlClass(100, 'BUY')).toBe('pt-pnl-na');
    });

    it('uses the signed label for sells', () => {
      expect(realisedPnlLabel(50, 'SELL')).toBe('+₹50.00');
      expect(realisedPnlClass(-5, 'SELL')).toBe('pt-pnl-negative');
    });
  });
});
