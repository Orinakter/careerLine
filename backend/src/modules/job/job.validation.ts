import { z } from 'zod';
import {
  JobStatus,
  JobType,
  WorkplaceType,
} from '../../generated/prisma/enums.ts';

const validateSalaryRange = (data: {
  salaryMin?: number | null;
  salaryMax?: number | null;
}): boolean => {
  if (
    data.salaryMin !== undefined &&
    data.salaryMin !== null &&
    data.salaryMax !== undefined &&
    data.salaryMax !== null
  ) {
    return data.salaryMax >= data.salaryMin;
  }
  return true;
};

export const jobIdParamSchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid job ID'),
  }),
});

export const createJobSchema = z.object({
  body: z
    .object({
      title: z.string().trim().min(3).max(150),
      description: z.string().trim().min(10).max(10000),
      location: z.string().trim().min(2).max(150),
      jobType: z.enum(JobType),
      workplaceType: z.enum(WorkplaceType),
      status: z.enum(JobStatus).optional(),
      salaryMin: z.number().int().nonnegative().optional(),
      salaryMax: z.number().int().nonnegative().optional(),
    })
    .refine(validateSalaryRange, {
      message: 'salaryMax must be greater than or equal to salaryMin',
      path: ['salaryMax'],
    }),
});

export const updateJobSchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid job ID'),
  }),
  body: z
    .object({
      title: z.string().trim().min(3).max(150).optional(),
      description: z.string().trim().min(10).max(10000).optional(),
      location: z.string().trim().min(2).max(150).optional(),
      jobType: z.enum(JobType).optional(),
      workplaceType: z.enum(WorkplaceType).optional(),
      status: z.enum(JobStatus).optional(),
      salaryMin: z.number().int().nonnegative().nullable().optional(),
      salaryMax: z.number().int().nonnegative().nullable().optional(),
    })
    .refine(
      (data) => Object.values(data).some((value) => value !== undefined),
      { message: 'At least one job field must be provided' },
    )
    .refine(validateSalaryRange, {
      message: 'salaryMax must be greater than or equal to salaryMin',
      path: ['salaryMax'],
    }),
});
