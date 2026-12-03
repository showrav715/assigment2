import { NextFunction, Request, Response } from 'express';
import AppError from '../utils/appError';
import { verifyToken } from '../utils/jwt';

export const auth = (req: Request, _res: Response, next: NextFunction) => {
  try {
    const header = req.headers.authorization;

    if (!header || !header.trim()) {
      throw new AppError('Authentication token is missing or invalid', 401);
    }

    let token = header.trim();

    // accept both "Bearer token" and just the token
    if (token.toLowerCase().startsWith('bearer ')) {
      token = token.slice(7).trim();
    }

    if (!token) {
      throw new AppError('Authentication token is missing or invalid', 401);
    }

    const decoded = verifyToken(token);

    if (!decoded.id || (decoded.role !== 'attendee' && decoded.role !== 'organizer')) {
      throw new AppError('Authentication token is missing or invalid', 401);
    }

    req.user = {
      id: decoded.id,
      role: decoded.role,
    };

    next();
  } catch (err) {
    if (err instanceof AppError) {
      next(err);
      return;
    }

    next(new AppError('Authentication token is missing or invalid', 401));
  }
};

export const authorize = (...roles: Array<'attendee' | 'organizer'>) => {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) {
      next(new AppError('Authentication token is missing or invalid', 401));
      return;
    }

    if (!roles.includes(req.user.role)) {
      next(new AppError('You do not have permission to perform this action', 403));
      return;
    }

    next();
  };
};
