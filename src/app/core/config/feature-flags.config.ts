/**
 * Toggle product areas without removing implementation (e.g. premium features).
 * Flip to `true` when the client enables purse/trades bulk import.
 */
export interface FeatureFlagsConfig {
  purseBulkImport: boolean;
  tradesBulkImport: boolean;
}

export const featureFlags: FeatureFlagsConfig = {
  purseBulkImport: false,
  tradesBulkImport: false,
};
