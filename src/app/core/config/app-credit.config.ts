/** Update names and contact here — shown in the shell and login footer. */
export interface AppCreditConfig {
  enabled: boolean;
  productName: string;
  /** Shown above the developer list (e.g. "Developed by"). */
  developerLabel: string;
  developers: string[];
  contactEmail?: string;
  contactUrl?: string;
  contactUrlLabel?: string;
}

export const appCreditConfig: AppCreditConfig = {
  enabled: true,
  productName: 'Paper Trade Application',
  developerLabel: 'Developed by',
  developers: ['Mayank Patel', 'Raghav Biyani'],
  // contactEmail: 'dev@example.com',
  // contactUrl: 'https://example.com',
  // contactUrlLabel: 'Website',
};
