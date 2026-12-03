import jwt, { SignOptions } from 'jsonwebtoken';
import { env } from '../config/env';
import AppError from './appError';

export const createToken = (id: number, role: string) => {
  if (!env.JWT_SECRET) {
    throw new AppError('JWT_SECRET is not set', 500);
  }

  const options: SignOptions = {
    expiresIn: env.JWT_EXPIRES_IN as SignOptions['expiresIn'],
  };

  // payload only has id and role, as the assignment asks
  return jwt.sign({ id, role }, env.JWT_SECRET, options);
};

export const verifyToken = (token: string) => {
  const decoded = jwt.verify(token, env.JWT_SECRET) as {
    id: number;
    role: 'attendee' | 'organizer';
  };

  return {
    id: Number(decoded.id),
    role: decoded.role,
  };
};
