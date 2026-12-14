import { z } from 'zod';
import { ApplicationStatus } from '../../generated/prisma/enums.ts';

export const applyForJobSchema = z.object({
  body: z.object({
    jobId: z.string().uuid('Invalid job ID'),
    coverLetter: z.string().trim().max(5000).optional(),
    resumeUrl: z.string().trim().url('Invalid resume URL').optional(),
  }),
});

export const updateApplicationStatusSchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid application ID'),
  }),
  body: z.object({
    status: z.enum(ApplicationStatus),
  }),
});
