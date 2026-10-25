export interface PagedListResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

export interface LeaderboardEntry {
  userId: number;
  username: string;
  currentPurseBalance: string;
  totalInvested: string;
}

export interface LeaderboardResponse {
  content: LeaderboardEntry[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}
