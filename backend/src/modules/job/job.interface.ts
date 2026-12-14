import type {
  JobStatus,
  JobType,
  WorkplaceType,
} from '../../generated/prisma/enums.ts';

export interface CreateJobPayload {
  title: string;
  description: string;
  location: string;
  jobType: JobType;
  workplaceType: WorkplaceType;
  status?: JobStatus;
  salaryMin?: number;
  salaryMax?: number;
}

export interface UpdateJobPayload {
  title?: string;
  description?: string;
  location?: string;
  jobType?: JobType;
  workplaceType?: WorkplaceType;
  status?: JobStatus;
  salaryMin?: number | null;
  salaryMax?: number | null;
}
