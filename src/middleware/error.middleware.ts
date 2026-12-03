import { NextFunction, Request, Response } from 'express';
import AppError from '../utils/appError';

export const notFound = (_req: Request, _res: Response, next: NextFunction) => {
  next(new AppError('Route not found', 404));
};

// 4 parameters so express treats this as error middleware
export const globalErrorHandler = (
  err: unknown,
  _req: Request,
  res: Response,
  next: NextFunction
) => {
  if (res.headersSent) {
    next(err);
    return;
  }

  if (err instanceof AppError) {
    const payload: {
      success: false;
      message: string;
      errors?: { field: string; message: string }[];
    } = {
      success: false,
      message: err.message,
    };

    if (err.errors) {
      payload.errors = err.errors;
    }

    res.status(err.statusCode).json(payload);
    return;
  }

  const pgError = err as { code?: string };

  if (pgError.code === '23505') {
    res.status(409).json({
      success: false,
      message: 'Email already registered',
    });
    return;
  }

  console.error(err);

  res.status(500).json({
    success: false,
    message: 'Internal server error',
  });
};
