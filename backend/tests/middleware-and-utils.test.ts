import assert from 'node:assert/strict';
import type { AddressInfo } from 'node:net';
import { after, before, describe, it } from 'node:test';
import status from 'http-status';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { app } from '../src/app.ts';
import { Prisma } from '../src/generated/prisma/client.ts';
import { globalErrorHandler } from '../src/middlewares/globalErrorHandler.ts';
import { ApiError } from '../src/utils/ApiError.ts';

interface MockResponse {
  statusCode: number;
  body: Record<string, unknown>;
  status: (code: number) => MockResponse;
  json: (payload: Record<string, unknown>) => MockResponse;
}

const createMockResponse = (): MockResponse => {
  const res: MockResponse = {
    statusCode: 200,
    body: {},
    status(code: number) {
      this.statusCode = code;
      return this;
    },
    json(payload: Record<string, unknown>) {
      this.body = payload;
      return this;
    },
  };
  return res;
};

describe('Global Error Handler', () => {
  it('formats ApiError with statusCode, message, and errors', () => {
    const res = createMockResponse();
    const err = new ApiError(status.CONFLICT, 'Duplicate entry', [
      { path: 'email', message: 'Already exists' },
    ]);

    globalErrorHandler(err, {} as never, res as never, (() => {}) as never);

    assert.equal(res.statusCode, 409);
    assert.equal(res.body.success, false);
    assert.equal(res.body.message, 'Duplicate entry');
    assert.deepEqual(res.body.errors, [
      { path: 'email', message: 'Already exists' },
    ]);
  });

  it('formats ZodError as 400 validation error', () => {
    const res = createMockResponse();
    const parsed = z.object({ email: z.string().email() }).safeParse({
      email: 'not-an-email',
    });
    assert.equal(parsed.success, false);

    globalErrorHandler(
      parsed.error,
      {} as never,
      res as never,
      (() => {}) as never,
    );

    assert.equal(res.statusCode, 400);
    assert.equal(res.body.message, 'Validation failed');
    assert.ok(Array.isArray(res.body.errors));
  });

  it('formats Prisma unique constraint P2002 as 409 Conflict', () => {
    const res = createMockResponse();
    const err = new Prisma.PrismaClientKnownRequestError(
      'Unique constraint failed',
      {
        code: 'P2002',
        clientVersion: '7.10.1',
        meta: { target: ['email'] },
      },
    );

    globalErrorHandler(err, {} as never, res as never, (() => {}) as never);

    assert.equal(res.statusCode, 409);
    assert.equal(res.body.success, false);
  });

  it('formats JWT errors as 401 Unauthorized', () => {
    const res = createMockResponse();
    const err = new jwt.JsonWebTokenError('jwt malformed');

    globalErrorHandler(err, {} as never, res as never, (() => {}) as never);

    assert.equal(res.statusCode, 401);
    assert.equal(res.body.message, 'Invalid authentication token');
  });
});

describe('HTTP App Integration (No-DB routes & validation)', () => {
  let baseUrl = '';
  let server: ReturnType<typeof app.listen>;

  before(async () => {
    await new Promise<void>((resolve) => {
      server = app.listen(0, '127.0.0.1', () => {
        const address = server.address() as AddressInfo;
        baseUrl = `http://127.0.0.1:${address.port}`;
        resolve();
      });
    });
  });

  after(async () => {
    await new Promise<void>((resolve, reject) => {
      server.close((err) => {
        if (err) reject(err);
        else resolve();
      });
    });
  });

  it('GET /health returns 200 and omits x-powered-by', async () => {
    const response = await fetch(`${baseUrl}/health`, {
      headers: { Origin: 'http://localhost:3000' },
    });
    const payload = (await response.json()) as Record<string, unknown>;

    assert.equal(response.status, 200);
    assert.equal(payload.success, true);
    assert.equal(payload.message, 'Server is healthy');
    assert.equal(response.headers.get('x-powered-by'), null);
    assert.equal(
      response.headers.get('access-control-allow-origin'),
      'http://localhost:3000',
    );
    assert.equal(
      response.headers.get('access-control-allow-credentials'),
      'true',
    );
  });

  it('returns 404 for unknown routes', async () => {
    const response = await fetch(`${baseUrl}/api/v1/does-not-exist`);
    const payload = (await response.json()) as Record<string, unknown>;

    assert.equal(response.status, 404);
    assert.equal(payload.success, false);
  });

  it('returns 400 when register payload fails Zod validation', async () => {
    const response = await fetch(`${baseUrl}/api/v1/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'A', email: 'bad', password: '123' }),
    });
    const payload = (await response.json()) as Record<string, unknown>;

    assert.equal(response.status, 400);
    assert.equal(payload.success, false);
    assert.equal(payload.message, 'Validation failed');
    assert.ok(Array.isArray(payload.errors));
  });

  it('returns 401 on protected endpoint without token', async () => {
    const response = await fetch(`${baseUrl}/api/v1/users/me`);
    const payload = (await response.json()) as Record<string, unknown>;

    assert.equal(response.status, 401);
    assert.equal(payload.success, false);
    assert.equal(payload.message, 'Authentication required');
  });

  it('POST /api/v1/auth/logout clears cookie and returns 200', async () => {
    const response = await fetch(`${baseUrl}/api/v1/auth/logout`, {
      method: 'POST',
    });
    const payload = (await response.json()) as Record<string, unknown>;

    assert.equal(response.status, 200);
    assert.equal(payload.success, true);
    assert.equal(payload.message, 'Logged out successfully');
  });
});
