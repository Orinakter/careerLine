import type { Server } from 'node:http';
import { app } from './app.ts';
import { config } from './config/index.ts';
import { prisma } from './lib/prisma.ts';

let server: Server | undefined;

const shutdown = async (signal: string): Promise<void> => {
  console.log(`${signal} received. Shutting down gracefully...`);

  if (server) {
    await new Promise<void>((resolve) => {
      server!.close(() => resolve());
    });
  }

  await prisma.$disconnect();
  process.exit(0);
};

const bootstrap = async (): Promise<void> => {
  await prisma.$queryRaw`SELECT 1`;

  server = app.listen(config.port, () => {
    console.log(
      `Job Platform backend listening on port ${config.port} (${config.env})`,
    );
  });
};

process.on('SIGINT', () => {
  void shutdown('SIGINT');
});

process.on('SIGTERM', () => {
  void shutdown('SIGTERM');
});

process.on('unhandledRejection', (reason) => {
  console.error('Unhandled Promise Rejection:', reason);
  void shutdown('unhandledRejection');
});

process.on('uncaughtException', (error) => {
  console.error('Uncaught Exception:', error);
  void shutdown('uncaughtException');
});

void bootstrap();
