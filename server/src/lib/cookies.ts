import type { CookieOptions } from 'express';

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

export const refreshCookieOptions: CookieOptions = {
  httpOnly:  true,
  sameSite:  'strict',
  path:      '/api/auth',
  maxAge:    SEVEN_DAYS_MS,
  secure:    process.env.NODE_ENV === 'production',
};

export const clearCookieOptions: CookieOptions = {
  httpOnly:  true,
  sameSite:  'strict',
  path:      '/api/auth',
  maxAge:    0,
  secure:    process.env.NODE_ENV === 'production',
};
