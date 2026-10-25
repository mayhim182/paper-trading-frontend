import { PtSelectOption } from '../../core/components/pt-select.component';
import { LeaderboardMetric } from '../../core/models/report.model';

export interface LeaderboardMetricMeta {
  id: LeaderboardMetric;
  title: string;
  description: string;
  valueColumnLabel: string;
  sortLabel: string;
  topStatLabel: string;
  emptyHint: string;
}

export const LEADERBOARD_METRICS: readonly LeaderboardMetricMeta[] = [
  {
    id: 'realisedProfit',
    title: 'Realised profit',
    description:
      'Traders ranked by total realised P&L from sell executions in the selected period.',
    valueColumnLabel: 'Realised P&L (₹)',
    sortLabel: 'Realised P&L high → low',
    topStatLabel: 'Top realised P&L',
    emptyHint: 'No sell executions with realised P&L in this period.',
  },
  {
    id: 'investedAmount',
    title: 'Invested amount',
    description: 'Traders ranked by total buy volume (cash deployed) in the selected period.',
    valueColumnLabel: 'Invested (₹)',
    sortLabel: 'Invested amount high → low',
    topStatLabel: 'Top invested',
    emptyHint: 'No buy executions in this period.',
  },
];

export function leaderboardMetricMeta(metric: LeaderboardMetric): LeaderboardMetricMeta {
  return LEADERBOARD_METRICS.find((m) => m.id === metric) ?? LEADERBOARD_METRICS[0];
}

export function leaderboardMetricSelectOptions(): PtSelectOption[] {
  return LEADERBOARD_METRICS.map((m) => ({
    value: m.id,
    label: m.title,
    hint: m.description,
  }));
}

/** Matches backend `LeaderboardQueryExecutor` ORDER BY tie-breakers. */
export function leaderboardTieBreakerLead(metric: LeaderboardMetric): string {
  if (metric === 'realisedProfit') {
    return 'When realised P&L is tied, traders are ordered by:';
  }
  return 'When invested amount is tied, traders are ordered by:';
}

export function leaderboardTieBreakerSteps(metric: LeaderboardMetric): readonly string[] {
  if (metric === 'realisedProfit') {
    return [
      'Invested amount in the same period (higher first)',
      'Current purse balance (higher first)',
      'Username (A → Z)',
    ];
  }
  return [
    'Realised P&L in the same period (higher first)',
    'Current purse balance (higher first)',
    'Username (A → Z)',
  ];
}
