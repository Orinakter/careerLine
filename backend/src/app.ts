import cookieParser from 'cookie-parser';
import cors from 'cors';
import express, { type Application, type Request, type Response } from 'express';
import status from 'http-status';
import { config } from './config/index.ts';
import { globalErrorHandler } from './middlewares/globalErrorHandler.ts';
import { notFound } from './middlewares/notFound.ts';
import { apiRoutes } from './routes/index.ts';
import { sendResponse } from './utils/sendResponse.ts';

export const app: Application = express();

app.disable('x-powered-by');

app.use(
  cors({
    origin: config.clientUrl,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  }),
);
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.get('/health', (_req: Request, res: Response) => {
  sendResponse(res, {
    statusCode: status.OK,
    message: 'Server is healthy',
    data: {
      environment: config.env,
      timestamp: new Date().toISOString(),
    },
  });
});

app.use('/api/v1', apiRoutes);

app.use(notFound);
app.use(globalErrorHandler);
