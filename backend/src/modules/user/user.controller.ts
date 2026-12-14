import type { Request, Response } from 'express';
import status from 'http-status';
import { catchAsync } from '../../utils/catchAsync.ts';
import { sendResponse } from '../../utils/sendResponse.ts';
import type { UpdateProfilePayload } from './user.interface.ts';
import { userService } from './user.service.ts';

const getMyProfile = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const profile = await userService.getMyProfile(req.user!.id);

    sendResponse(res, {
      statusCode: status.OK,
      message: 'Profile retrieved successfully',
      data: profile,
    });
  },
);

const updateMyProfile = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const payload = req.body as UpdateProfilePayload;
    const updatedProfile = await userService.updateMyProfile(
      req.user!.id,
      payload,
    );

    sendResponse(res, {
      statusCode: status.OK,
      message: 'Profile updated successfully',
      data: updatedProfile,
    });
  },
);

export const userController = {
  getMyProfile,
  updateMyProfile,
};
