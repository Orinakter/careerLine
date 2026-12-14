import type { Response } from 'express';

export interface ApiResponsePayload<T> {
  success: boolean;
  statusCode: number;
  message: string;
  data?: T;
}

export const sendResponse = <T>(
  res: Response,
  payload: {
    statusCode: number;
    message: string;
    data?: T;
  },
): void => {
  const responseBody: ApiResponsePayload<T> = {
    success: payload.statusCode >= 200 && payload.statusCode < 400,
    statusCode: payload.statusCode,
    message: payload.message,
  };

  if (payload.data !== undefined) {
    responseBody.data = payload.data;
  }

  res.status(payload.statusCode).json(responseBody);
};
