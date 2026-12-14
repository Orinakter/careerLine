import { z } from 'zod';

export const updateProfileSchema = z.object({
  body: z
    .object({
      name: z.string().trim().min(2).max(100).optional(),
      phone: z.string().trim().min(5).max(30).nullable().optional(),
      bio: z.string().trim().max(1000).nullable().optional(),
      resumeUrl: z.string().trim().url('Invalid resume URL').nullable().optional(),
    })
    .refine(
      (data) => Object.values(data).some((value) => value !== undefined),
      { message: 'At least one profile field must be provided' },
    ),
});
