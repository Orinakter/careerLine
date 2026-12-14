import { z } from 'zod';

export const createCompanySchema = z.object({
  body: z.object({
    name: z.string().trim().min(2).max(120),
    description: z.string().trim().max(2000).optional(),
    website: z.string().trim().url('Invalid website URL').optional(),
    location: z.string().trim().min(2).max(150).optional(),
    industry: z.string().trim().min(2).max(100).optional(),
  }),
});

export const updateCompanySchema = z.object({
  body: z
    .object({
      name: z.string().trim().min(2).max(120).optional(),
      description: z.string().trim().max(2000).nullable().optional(),
      website: z.string().trim().url('Invalid website URL').nullable().optional(),
      location: z.string().trim().min(2).max(150).nullable().optional(),
      industry: z.string().trim().min(2).max(100).nullable().optional(),
    })
    .refine(
      (data) => Object.values(data).some((value) => value !== undefined),
      { message: 'At least one company field must be provided' },
    ),
});
