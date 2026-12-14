import bcrypt from 'bcrypt';
import status from 'http-status';
import jwt, { type SignOptions } from 'jsonwebtoken';
import { config } from '../../config/index.ts';
import type { Role } from '../../generated/prisma/enums.ts';
import { prisma } from '../../lib/prisma.ts';
import { ApiError } from '../../utils/ApiError.ts';
import { type UserProfile, userProfileSelect } from '../user/user.interface.ts';
import type {
  AuthResult,
  LoginPayload,
  RegisterPayload,
} from './auth.interface.ts';

const signAccessToken = (payload: {
  id: string;
  email: string;
  role: Role;
}): string => {
  return jwt.sign(payload, config.jwtSecret, {
    expiresIn: config.jwtExpiresIn as SignOptions['expiresIn'],
  });
};

const register = async (payload: RegisterPayload): Promise<AuthResult> => {
  const existingUser = await prisma.user.findUnique({
    where: { email: payload.email },
    select: { id: true },
  });

  if (existingUser) {
    throw new ApiError(status.CONFLICT, 'Email is already registered');
  }

  const hashedPassword = await bcrypt.hash(
    payload.password,
    config.bcryptSaltRounds,
  );

  const user = await prisma.user.create({
    data: {
      name: payload.name,
      email: payload.email,
      password: hashedPassword,
      role: payload.role,
    },
    select: userProfileSelect,
  });

  const accessToken = signAccessToken({
    id: user.id,
    email: user.email,
    role: user.role,
  });

  return { user, accessToken };
};

const login = async (payload: LoginPayload): Promise<AuthResult> => {
  const userWithPassword = await prisma.user.findUnique({
    where: { email: payload.email },
    select: {
      ...userProfileSelect,
      password: true,
    },
  });

  if (!userWithPassword) {
    throw new ApiError(status.UNAUTHORIZED, 'Invalid email or password');
  }

  const isPasswordValid = await bcrypt.compare(
    payload.password,
    userWithPassword.password,
  );

  if (!isPasswordValid) {
    throw new ApiError(status.UNAUTHORIZED, 'Invalid email or password');
  }

  const { password: _password, ...user } = userWithPassword;

  const accessToken = signAccessToken({
    id: user.id,
    email: user.email,
    role: user.role,
  });

  return { user, accessToken };
};

const getCurrentUser = async (userId: string): Promise<UserProfile> => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: userProfileSelect,
  });

  if (!user) {
    throw new ApiError(status.NOT_FOUND, 'User not found');
  }

  return user;
};

export const authService = {
  register,
  login,
  getCurrentUser,
};
