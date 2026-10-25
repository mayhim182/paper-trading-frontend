export type UserRole = 'USER' | 'ADMIN';
export type UserStatus = 'active' | 'inactive' | 'archived';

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
  | 'status';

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
  | 'status';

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
}

export interface PatchUserRequest {
  password?: string;
  firstName?: string;
  lastName?: string;
  dateOfBirth?: string;
  contactNumber?: string;
  email?: string;
  status?: UserStatus;
}
