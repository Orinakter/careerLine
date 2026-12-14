import { apiRequest } from '@/lib/api-client';
import type {
  Application,
  ApplicationStatus,
  RecruiterApplication,
} from '@/types/api';

export interface ApplyForJobInput {
  jobId: string;
  coverLetter?: string;
  resumeUrl?: string;
}

export const applicationService = {
  async applyForJob(payload: ApplyForJobInput): Promise<Application> {
    const response = await apiRequest<Application>('/api/v1/applications', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return response.data as Application;
  },

  async getMyApplications(): Promise<Application[]> {
    const response = await apiRequest<Application[]>('/api/v1/applications/me', {
      method: 'GET',
      cache: 'no-store',
    });
    return response.data ?? [];
  },

  async getRecruiterApplications(): Promise<RecruiterApplication[]> {
    const response = await apiRequest<RecruiterApplication[]>(
      '/api/v1/applications/recruiter',
      {
        method: 'GET',
        cache: 'no-store',
      },
    );
    return response.data ?? [];
  },

  async updateApplicationStatus(
    id: string,
    status: ApplicationStatus,
  ): Promise<RecruiterApplication> {
    const response = await apiRequest<RecruiterApplication>(
      `/api/v1/applications/${id}/status`,
      {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      },
    );
    return response.data as RecruiterApplication;
  },
};
