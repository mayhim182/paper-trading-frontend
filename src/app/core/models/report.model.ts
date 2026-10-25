export interface PagedListResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

export type LeaderboardMetric = 'realisedProfit' | 'investedAmount';

export interface LeaderboardEntry {
  rank: number;
  userId: number;
  username: string;
  value: string | number;
}

export interface LeaderboardResponse {
  metric: LeaderboardMetric;
  from: string;
  to: string;
  content: LeaderboardEntry[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}
