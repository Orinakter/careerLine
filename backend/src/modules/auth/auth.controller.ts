import type { CookieOptions, Request, Response } from 'express';
import status from 'http-status';
import { config } from '../../config/index.ts';
import { catchAsync } from '../../utils/catchAsync.ts';
import { sendResponse } from '../../utils/sendResponse.ts';
import type { LoginPayload, RegisterPayload } from './auth.interface.ts';
import { authService } from './auth.service.ts';

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

const getCookieOptions = (): CookieOptions => ({
  httpOnly: true,
  secure: config.env === 'production',
  sameSite: config.env === 'production' ? 'none' : 'lax',
  path: '/',
});

const setAuthCookie = (res: Response, token: string): void => {
  res.cookie(config.cookieName, token, {
    ...getCookieOptions(),
    maxAge: SEVEN_DAYS_MS,
  });
};

const register = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const payload = req.body as RegisterPayload;
    const result = await authService.register(payload);

    setAuthCookie(res, result.accessToken);

    sendResponse(res, {
      statusCode: status.CREATED,
      message: 'User registered successfully',
      data: result,
    });
  },
);

const login = catchAsync(async (req: Request, res: Response): Promise<void> => {
  const payload = req.body as LoginPayload;
  const result = await authService.login(payload);

  setAuthCookie(res, result.accessToken);

  sendResponse(res, {
    statusCode: status.OK,
    message: 'Logged in successfully',
    data: result,
  });
});

const logout = catchAsync(
  async (_req: Request, res: Response): Promise<void> => {
    res.clearCookie(config.cookieName, getCookieOptions());

    sendResponse(res, {
      statusCode: status.OK,
      message: 'Logged out successfully',
    });
  },
);

const getMe = catchAsync(async (req: Request, res: Response): Promise<void> => {
  const user = await authService.getCurrentUser(req.user!.id);

  sendResponse(res, {
    statusCode: status.OK,
    message: 'Current user retrieved successfully',
    data: user,
  });
});

export const authController = {
  register,
  login,
  logout,
  getMe,
};
