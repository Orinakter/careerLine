import type { NextFunction, Request, Response } from 'express';
import type { ZodType } from 'zod';

interface RequestSchemaShape {
  body?: unknown;
  params?: unknown;
  query?: unknown;
}

export const validateRequest = (schema: ZodType<RequestSchemaShape>) => {
  return async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const parsed = await schema.parseAsync({
        body: req.body,
        params: req.params,
        query: req.query,
      });

      if (parsed.body !== undefined) {
        req.body = parsed.body;
      }

      if (parsed.params !== undefined) {
        req.params = parsed.params as Request['params'];
      }

      if (parsed.query !== undefined) {
        res.locals.validatedQuery = parsed.query;
      }

      next();
    } catch (error) {
      next(error);
    }
  };
};
