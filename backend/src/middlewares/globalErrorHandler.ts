import type { ErrorRequestHandler, NextFunction, Request, Response } from 'express';
import status from 'http-status';
import jwt from 'jsonwebtoken';
import { ZodError } from 'zod';
import { config } from '../config/index.ts';
import { Prisma } from '../generated/prisma/client.ts';
import { ApiError, type ErrorSource } from '../utils/ApiError.ts';

interface NormalizedError {
  statusCode: number;
  message: string;
  errors?: ErrorSource[];
}

const handleZodError = (err: ZodError): NormalizedError => {
  const errors: ErrorSource[] = err.issues.map((issue) => ({
    path: issue.path.map(String).join('.') || 'request',
    message: issue.message,
  }));

  return {
    statusCode: status.BAD_REQUEST,
    message: 'Validation failed',
    errors,
  };
};

const handlePrismaKnownError = (
  err: Prisma.PrismaClientKnownRequestError,
): NormalizedError => {
  switch (err.code) {
    case 'P2002': {
      const target = Array.isArray(err.meta?.target)
        ? err.meta.target.map(String).join(', ')
        : 'field';
      return {
        statusCode: status.CONFLICT,
        message: `Duplicate value for unique ${target}`,
        errors: [
          {
            path: target,
            message: `${target} already exists`,
          },
        ],
      };
    }
    case 'P2025':
      return {
        statusCode: status.NOT_FOUND,
        message: 'Requested resource was not found',
      };
    case 'P2003':
      return {
        statusCode: status.BAD_REQUEST,
        message: 'Invalid reference to a related resource',
      };
    default:
      return {
        statusCode: status.BAD_REQUEST,
        message: 'Database request failed',
      };
  }
};

export const globalErrorHandler: ErrorRequestHandler = (
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void => {
  let statusCode: number = status.INTERNAL_SERVER_ERROR;
  let message = 'Internal server error';
  let errors: ErrorSource[] | undefined;

  if (err instanceof ApiError) {
    statusCode = err.statusCode;
    message = err.message;
    errors = err.errors;
  } else if (err instanceof ZodError) {
    const normalized = handleZodError(err);
    statusCode = normalized.statusCode;
    message = normalized.message;
    errors = normalized.errors;
  } else if (err instanceof Prisma.PrismaClientKnownRequestError) {
    const normalized = handlePrismaKnownError(err);
    statusCode = normalized.statusCode;
    message = normalized.message;
    errors = normalized.errors;
  } else if (err instanceof Prisma.PrismaClientValidationError) {
    statusCode = status.BAD_REQUEST;
    message = 'Invalid database query payload';
  } else if (err instanceof jwt.TokenExpiredError) {
    statusCode = status.UNAUTHORIZED;
    message = 'Authentication token has expired';
  } else if (err instanceof jwt.JsonWebTokenError) {
    statusCode = status.UNAUTHORIZED;
    message = 'Invalid authentication token';
  } else if (err instanceof SyntaxError && 'body' in err) {
    statusCode = status.BAD_REQUEST;
    message = 'Malformed JSON request body';
  } else if (err instanceof Error && config.env !== 'production') {
    message = err.message || message;
  }

  const responsePayload: {
    success: false;
    statusCode: number;
    message: string;
    errors?: ErrorSource[];
    stack?: string;
  } = {
    success: false,
    statusCode,
    message,
  };

  if (errors && errors.length > 0) {
    responsePayload.errors = errors;
  }

  if (config.env === 'development' && err instanceof Error && err.stack) {
    responsePayload.stack = err.stack;
  }

  res.status(statusCode).json(responsePayload);
};
