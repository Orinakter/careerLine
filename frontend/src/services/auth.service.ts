import { apiRequest } from '@/lib/api-client';
import type { AuthResult, UserProfile } from '@/types/api';

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
  role: 'CANDIDATE' | 'RECRUITER';
}

export interface LoginInput {
  email: string;
  password: string;
}

export const authService = {
  async register(payload: RegisterInput): Promise<AuthResult> {
    const response = await apiRequest<AuthResult>('/api/v1/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return response.data as AuthResult;
  },

  async login(payload: LoginInput): Promise<AuthResult> {
    const response = await apiRequest<AuthResult>('/api/v1/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return response.data as AuthResult;
  },

  async logout(): Promise<void> {
    await apiRequest<void>('/api/v1/auth/logout', {
      method: 'POST',
    });
  },

  async getMe(): Promise<UserProfile> {
    const response = await apiRequest<UserProfile>('/api/v1/auth/me', {
      method: 'GET',
      cache: 'no-store',
    });
    return response.data as UserProfile;
  },
};
