import status from 'http-status';
import { prisma } from '../../lib/prisma.ts';
import { ApiError } from '../../utils/ApiError.ts';
import {
  type UpdateProfilePayload,
  type UserProfile,
  userProfileSelect,
} from './user.interface.ts';

const getMyProfile = async (userId: string): Promise<UserProfile> => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: userProfileSelect,
  });

  if (!user) {
    throw new ApiError(status.NOT_FOUND, 'User profile not found');
  }

  return user;
};

const updateMyProfile = async (
  userId: string,
  payload: UpdateProfilePayload,
): Promise<UserProfile> => {
  const existingUser = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true },
  });

  if (!existingUser) {
    throw new ApiError(status.NOT_FOUND, 'User profile not found');
  }

  return prisma.user.update({
    where: { id: userId },
    data: payload,
    select: userProfileSelect,
  });
};

export const userService = {
  getMyProfile,
  updateMyProfile,
};
