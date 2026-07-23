export interface LoginRequest {
  usernameOrEmail: string;
  password: string;
}

export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
  role?: string;
  Role?: string;
}

export interface AuthResponse {
  token: string;
  username: string;
  email: string;
  role: 'Admin' | 'Support' | 'User' | string;
}

export interface User {
  id: number;
  username: string;
  email: string;
  role: 'Admin' | 'Support' | 'User' | string;
}
