export type UserRole = 'buyer' | 'seller';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole | null;
  isVerified?: boolean;
  createdAt: string;
}

export interface SignUpPayload {
  name: string;
  email: string;
  password: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface AuthServiceInterface {
  getCurrentUser(): Promise<User | null>;
  signUp(payload: SignUpPayload): Promise<User>;
  login(payload: LoginPayload): Promise<User>;
  logout(): Promise<void>;
  selectRole(userId: string, role: UserRole): Promise<User>;
  verifyIdentity(userId: string): Promise<User>;
  requestPasswordReset(email: string): Promise<void>;
}
