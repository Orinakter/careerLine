import type { NextFunction, Request, Response } from 'express';
import status from 'http-status';
import jwt from 'jsonwebtoken';
import { config } from '../config/index.ts';
import type { Role } from '../generated/prisma/enums.ts';
import { prisma } from '../lib/prisma.ts';
import { ApiError } from '../utils/ApiError.ts';
import { catchAsync } from '../utils/catchAsync.ts';

interface JwtPayload {
  id: string;
  email: string;
  role: Role;
}

const extractToken = (req: Request): string | undefined => {
  const cookieToken = req.cookies?.[config.cookieName];
  if (typeof cookieToken === 'string' && cookieToken.length > 0) {
    return cookieToken;
  }

  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const bearerToken = authHeader.slice(7).trim();
    if (bearerToken.length > 0) {
      return bearerToken;
    }
  }

  return undefined;
};

const resolveAuthenticatedUser = async (
  token: string,
): Promise<{ id: string; email: string; role: Role }> => {
  const decoded = jwt.verify(token, config.jwtSecret) as JwtPayload;

  if (!decoded.id) {
    throw new ApiError(status.UNAUTHORIZED, 'Invalid authentication token');
  }

  const user = await prisma.user.findUnique({
    where: { id: decoded.id },
    select: {
      id: true,
      email: true,
      role: true,
    },
  });

  if (!user) {
    throw new ApiError(status.UNAUTHORIZED, 'User no longer exists');
  }

  return user;
};

export const authenticate = catchAsync(
  async (req: Request, _res: Response, next: NextFunction): Promise<void> => {
    const token = extractToken(req);

    if (!token) {
      throw new ApiError(status.UNAUTHORIZED, 'Authentication required');
    }

    req.user = await resolveAuthenticatedUser(token);
    next();
  },
);

export const optionalAuthenticate = catchAsync(
  async (req: Request, _res: Response, next: NextFunction): Promise<void> => {
    const token = extractToken(req);

    if (!token) {
      next();
      return;
    }

    try {
      req.user = await resolveAuthenticatedUser(token);
    } catch {
      req.user = undefined;
    }

    next();
  },
);

export const authorize = (...allowedRoles: Role[]) => {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      throw new ApiError(status.UNAUTHORIZED, 'Authentication required');
    }

    if (!allowedRoles.includes(req.user.role)) {
      throw new ApiError(
        status.FORBIDDEN,
        'You do not have permission to perform this action',
      );
    }

    next();
  };
};
