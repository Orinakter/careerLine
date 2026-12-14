import type { NextFunction, Request, Response } from 'express';
import status from 'http-status';
import { ApiError } from '../utils/ApiError.ts';

export const notFound = (
  req: Request,
  _res: Response,
  next: NextFunction,
): void => {
  next(
    new ApiError(
      status.NOT_FOUND,
      `Route not found: ${req.method} ${req.originalUrl}`,
    ),
  );
};
