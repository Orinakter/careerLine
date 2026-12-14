import type { Role } from '../../generated/prisma/enums.ts';
import type { UserProfile } from '../user/user.interface.ts';

export type PublicRegistrableRole = typeof Role.CANDIDATE | typeof Role.RECRUITER;

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  role: PublicRegistrableRole;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface AuthResult {
  user: UserProfile;
  accessToken: string;
}
