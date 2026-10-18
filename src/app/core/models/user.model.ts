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

export interface UserDetail {
  userId: number;
  username: string;
  role: UserRole;
  onboardedBy: number | null;
  onboardingDate: string | null;
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  contactNumber: string | null;
  email: string | null;
  status: UserStatus;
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
