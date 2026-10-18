export type UserRole = 'USER' | 'ADMIN';

export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  userId: number;
  username: string;
  role: UserRole;
  accessToken: string;
  tokenType: string;
  expiresIn: number;
}
