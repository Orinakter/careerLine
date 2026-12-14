import type { ApplicationStatus } from '../../generated/prisma/enums.ts';

export interface ApplyForJobPayload {
  jobId: string;
  coverLetter?: string;
  resumeUrl?: string;
}

export interface UpdateApplicationStatusPayload {
  status: ApplicationStatus;
}
