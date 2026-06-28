import type { Request, Response, NextFunction } from 'express';
import { prisma } from '../lib/prisma.js';
import { hashPassword, comparePassword } from '../lib/bcrypt.js';
import { signAccessToken, signRefreshToken, verifyRefreshToken } from '../lib/jwt.js';
import { refreshCookieOptions, clearCookieOptions } from '../lib/cookies.js';
import { registerSchema, loginSchema } from '../schemas/auth.schema.js';
import type { AuthRequest } from '../middleware/auth.middleware.js';

const USER_SELECT = {
  id: true, name: true, email: true, avatarUrl: true, createdAt: true,
} as const;

export async function register(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const body = registerSchema.safeParse(req.body);
    if (!body.success) {
      res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: body.error.flatten() } });
      return;
    }
    const { name, email, password } = body.data;

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      res.status(409).json({ error: { code: 'EMAIL_TAKEN', message: 'Email already registered' } });
      return;
    }

    const passwordHash = await hashPassword(password);
    const user = await prisma.user.create({ data: { name, email, passwordHash }, select: USER_SELECT });

    const accessToken = signAccessToken(user.id);
    res.cookie('refreshToken', signRefreshToken(user.id), refreshCookieOptions);
    res.status(201).json({ data: { user, accessToken } });
  } catch (err) { next(err); }
}

export async function login(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const body = loginSchema.safeParse(req.body);
    if (!body.success) {
      res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: body.error.flatten() } });
      return;
    }
    const { email, password } = body.data;

    const user = await prisma.user.findUnique({ where: { email } });
    const valid = user ? await comparePassword(password, user.passwordHash) : false;
    if (!user || !valid) {
      res.status(401).json({ error: { code: 'INVALID_CREDENTIALS', message: 'Invalid email or password' } });
      return;
    }

    const accessToken = signAccessToken(user.id);
    res.cookie('refreshToken', signRefreshToken(user.id), refreshCookieOptions);
    res.status(200).json({
      data: {
        user: { id: user.id, name: user.name, email: user.email, avatarUrl: user.avatarUrl, createdAt: user.createdAt },
        accessToken,
      },
    });
  } catch (err) { next(err); }
}

export async function refresh(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const token = (req.cookies as Record<string, string | undefined>)['refreshToken'];
    if (!token) {
      res.status(401).json({ error: { code: 'TOKEN_EXPIRED', message: 'No refresh token' } });
      return;
    }
    try {
      const payload = verifyRefreshToken(token);
      res.cookie('refreshToken', signRefreshToken(payload.userId), refreshCookieOptions);
      res.status(200).json({ data: { accessToken: signAccessToken(payload.userId) } });
    } catch {
      res.status(401).json({ error: { code: 'TOKEN_EXPIRED', message: 'Refresh token expired' } });
    }
  } catch (err) { next(err); }
}

export async function logout(_req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    res.cookie('refreshToken', '', clearCookieOptions);
    res.status(204).send();
  } catch (err) { next(err); }
}

export async function me(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = (req as AuthRequest).userId;
    const user = await prisma.user.findUnique({ where: { id: userId }, select: USER_SELECT });
    if (!user) {
      res.status(404).json({ error: { code: 'NOT_FOUND', message: 'User not found' } });
      return;
    }
    res.status(200).json({ data: { user } });
  } catch (err) { next(err); }
}
