import { NextFunction, Request, Response } from 'express';
import { ZodSchema } from 'zod';
import AppError from '../utils/appError';

export const validateRequest = (
  schema: ZodSchema,
  source: 'body' | 'query' | 'params' = 'body'
) => {
  return (req: Request, _res: Response, next: NextFunction) => {
    const result = schema.safeParse(req[source]);

    if (!result.success) {
      const errors = result.error.issues.map((issue) => ({
        field: issue.path.join('.') || source,
        message: issue.message,
      }));

      if (source === 'params') {
        next(new AppError('Invalid id', 400, errors));
        return;
      }

      next(new AppError('Validation Error', 400, errors));
      return;
    }

    if (source === 'body') {
      req.body = result.data;
    }

    next();
  };
};
