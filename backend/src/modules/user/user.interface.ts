import type { Prisma } from '../../generated/prisma/client.ts';
import type { Role } from '../../generated/prisma/enums.ts';

export const userProfileSelect = {
  id: true,
  name: true,
  email: true,
  role: true,
  phone: true,
  bio: true,
  resumeUrl: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.UserSelect;

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: Role;
  phone: string | null;
  bio: string | null;
  resumeUrl: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface UpdateProfilePayload {
  name?: string;
  phone?: string | null;
  bio?: string | null;
  resumeUrl?: string | null;
}
