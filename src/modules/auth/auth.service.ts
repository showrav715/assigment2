import bcrypt from 'bcrypt';
import { pool } from '../../config/db';
import AppError from '../../utils/appError';
import { formatUser } from '../../utils/format';
import { createToken } from '../../utils/jwt';
import { ILoginPayload, ISignupPayload } from './auth.interface';

const signup = async (payload: ISignupPayload) => {
  const name = payload.name.trim();
  const email = payload.email.trim();

  const existing = await pool.query('SELECT id FROM users WHERE email = $1', [email]);

  if (existing.rows.length > 0) {
    throw new AppError('Email already registered', 409);
  }

  // salt rounds 10 is inside the allowed 8-12 range
  const hashedPassword = await bcrypt.hash(payload.password, 10);

  // if role is missing, do not send it so postgres default 'attendee' is used
  let result;

  if (payload.role) {
    result = await pool.query(
      `INSERT INTO users (name, email, password, role)
       VALUES ($1, $2, $3, $4)
       RETURNING id, name, email, role, created_at, updated_at`,
      [name, email, hashedPassword, payload.role]
    );
  } else {
    result = await pool.query(
      `INSERT INTO users (name, email, password)
       VALUES ($1, $2, $3)
       RETURNING id, name, email, role, created_at, updated_at`,
      [name, email, hashedPassword]
    );
  }

  return formatUser(result.rows[0]);
};

const login = async (payload: ILoginPayload) => {
  const email = payload.email.trim();

  const result = await pool.query(
    'SELECT id, name, email, password, role FROM users WHERE email = $1',
    [email]
  );

  const user = result.rows[0];

  // same message for wrong email and wrong password
  if (!user) {
    throw new AppError('Invalid email or password', 401);
  }

  const isPasswordMatched = await bcrypt.compare(payload.password, user.password);

  if (!isPasswordMatched) {
    throw new AppError('Invalid email or password', 401);
  }

  const token = createToken(user.id, user.role);

  return {
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  };
};

export const AuthService = {
  signup,
  login,
};
