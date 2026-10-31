export type UserRole = 'USER' | 'ADMIN';
export type UserStatus = 'active' | 'inactive' | 'archived';
export type BrokerageType = 'PERCENTAGE' | 'FIXED';

export interface UserSummary {
  userId: number;
  username: string;
  role: UserRole;
  firstName: string | null;
  lastName: string | null;
  email: string | null;
  phoneNumber: string | null;
  dob: string | null;
  createdAt: string | null;
  status: UserStatus | null;
  brokerageType: BrokerageType | null;
  brokerageValue: number | null;
}

export interface UserListResponse {
  content: UserSummary[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

export type UserListFilterField =
  | 'firstName'
  | 'lastName'
  | 'email'
  | 'username'
  | 'phoneNumber'
  | 'dob'
  | 'createdAt'
  | 'status'
  | 'brokerageType'
  | 'brokerageValue';

export type UserListStringFilterOperator = 'eq' | 'ne' | 'contains' | 'startsWith';

export type UserListFilterOperator =
  | UserListStringFilterOperator
  | 'gt'
  | 'gte'
  | 'lt'
  | 'lte'
  | 'in';

export interface UserListFilter {
  field: UserListFilterField;
  operator: UserListFilterOperator;
  value: string;
}

export type UserListSortField =
  | 'firstName'
  | 'lastName'
  | 'email'
  | 'username'
  | 'dob'
  | 'createdAt'
  | 'status'
  | 'brokerageType'
  | 'brokerageValue';

export interface UserListSort {
  field: UserListSortField;
  direction: 'asc' | 'desc';
}

export interface UserListOptions {
  page?: number;
  size?: number;
  filters?: UserListFilter[];
  sorts?: UserListSort[];
}

export interface UserDetail {
  userId: number;
  username: string;
  role: UserRole;
  createdBy: number | null;
  createdAt: string | null;
  firstName: string;
  lastName: string;
  dob: string;
  phoneNumber: string | null;
  email: string | null;
  status: UserStatus;
  brokerageType: BrokerageType;
  brokerageValue: number;
  /** Only returned by GET /users/{id}; create/patch responses omit it. */
  unrealisedPnlSummary?: UnrealisedPnlSummary | null;
}

/**
 * Consolidated unrealised P&L over priced holdings. Amounts are null when every holding is unpriced.
 * priceAsOf is the oldest price timestamp among priced holdings (figures are at least that stale).
 */
export interface UnrealisedPnlSummary {
  investedAmount: string | number | null;
  currentValue: string | number | null;
  unrealisedPnl: string | number | null;
  priceAsOf: string | null;
  pricedHoldingCount: number;
  unpricedHoldingCount: number;
}

export interface RealisedPnlSummaryResponse {
  userId: number;
  todayRealisedPnl: string | number;
  last7DaysRealisedPnl: string | number;
  last30DaysRealisedPnl: string | number;
  last1YearRealisedPnl: string | number;
}

export interface RegisterUserRequest {
  username: string;
  password: string;
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  contactNumber?: string;
  email?: string;
  status?: UserStatus;
  brokerageType?: BrokerageType;
  brokerageValue?: number;
}

export interface PatchUserRequest {
  password?: string;
  firstName?: string;
  lastName?: string;
  dateOfBirth?: string;
  contactNumber?: string;
  email?: string;
  status?: UserStatus;
  brokerageType?: BrokerageType;
  brokerageValue?: number;
}
