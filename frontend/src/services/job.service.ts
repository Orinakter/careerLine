import { API_BASE_URL, apiRequest } from '@/lib/api-client';
import type {
  ApiResponse,
  Job,
  JobStatus,
  JobType,
  WorkplaceType,
} from '@/types/api';

export interface CreateJobInput {
  title: string;
  description: string;
  location: string;
  jobType: JobType;
  workplaceType: WorkplaceType;
  status?: JobStatus;
  salaryMin?: number;
  salaryMax?: number;
}

export interface UpdateJobInput {
  title?: string;
  description?: string;
  location?: string;
  jobType?: JobType;
  workplaceType?: WorkplaceType;
  status?: JobStatus;
  salaryMin?: number | null;
  salaryMax?: number | null;
}

export const jobService = {
  async getPublishedJobs(): Promise<Job[]> {
    const response = await apiRequest<Job[]>('/api/v1/jobs', {
      method: 'GET',
      cache: 'no-store',
    });
    return response.data ?? [];
  },

  async getMyJobs(): Promise<Job[]> {
    const response = await apiRequest<Job[]>('/api/v1/jobs/me', {
      method: 'GET',
      cache: 'no-store',
    });
    return response.data ?? [];
  },

  async getSingleJob(id: string): Promise<Job> {
    const response = await apiRequest<Job>(`/api/v1/jobs/${id}`, {
      method: 'GET',
      cache: 'no-store',
    });
    return response.data as Job;
  },

  async createJob(payload: CreateJobInput): Promise<Job> {
    const response = await apiRequest<Job>('/api/v1/jobs', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return response.data as Job;
  },

  async updateJob(id: string, payload: UpdateJobInput): Promise<Job> {
    const response = await apiRequest<Job>(`/api/v1/jobs/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
    return response.data as Job;
  },

  async deleteJob(id: string): Promise<void> {
    await apiRequest<void>(`/api/v1/jobs/${id}`, {
      method: 'DELETE',
    });
  },
};

export async function fetchPublishedJobsServer(): Promise<{
  jobs: Job[];
  error: string | null;
}> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/v1/jobs`, {
      cache: 'no-store',
    });

    if (!response.ok) {
      return {
        jobs: [],
        error: `Failed to load jobs (status ${response.status})`,
      };
    }

    const body = (await response.json()) as ApiResponse<Job[]>;
    return {
      jobs: body.data ?? [],
      error: null,
    };
  } catch {
    return {
      jobs: [],
      error: 'Unable to connect to the backend API at http://localhost:5000.',
    };
  }
}

export async function fetchSingleJobServer(id: string): Promise<{
  job: Job | null;
  status: number;
}> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/v1/jobs/${id}`, {
      cache: 'no-store',
    });

    if (!response.ok) {
      return { job: null, status: response.status };
    }

    const body = (await response.json()) as ApiResponse<Job>;
    return { job: body.data ?? null, status: response.status };
  } catch {
    return { job: null, status: 0 };
  }
}
