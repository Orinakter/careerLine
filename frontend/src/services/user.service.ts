import { apiRequest } from '@/lib/api-client';
import type { UserProfile } from '@/types/api';

export interface UpdateProfileInput {
  name?: string;
  phone?: string | null;
  bio?: string | null;
  resumeUrl?: string | null;
}

export const userService = {
  async getMyProfile(): Promise<UserProfile> {
    const response = await apiRequest<UserProfile>('/api/v1/users/me', {
      method: 'GET',
      cache: 'no-store',
    });
    return response.data as UserProfile;
  },

  async updateMyProfile(payload: UpdateProfileInput): Promise<UserProfile> {
    const response = await apiRequest<UserProfile>('/api/v1/users/me', {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
    return response.data as UserProfile;
  },
};
