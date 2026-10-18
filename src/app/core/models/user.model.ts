export type UserRole = 'USER' | 'ADMIN';
export type UserStatus = 'active' | 'inactive' | 'archived';

export interface UserListItem {
  userId: number;
  username: string;
  role: UserRole;
  status: UserStatus;
}
