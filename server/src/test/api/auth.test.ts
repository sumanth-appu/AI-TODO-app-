/**
 * Auth API integration tests — POST /api/auth/*  GET /api/auth/me
 * Uses Supertest against the live Express app with a real database.
 */
import request from 'supertest';
import app from '../../index.js';
import { cleanDb, createTestUser, bearer } from '../helpers.js';

const api = request(app);

beforeEach(cleanDb);
afterAll(cleanDb);

// ── POST /api/auth/register ───────────────────────────────────────────────────

describe('POST /api/auth/register', () => {
  const valid = { name: 'Alice', email: 'alice@test.com', password: 'password123' };

  test('201 — creates user, returns token + user (no passwordHash)', async () => {
    const res = await api.post('/api/auth/register').send(valid);
    expect(res.status).toBe(201);
    expect(res.body.data.user.email).toBe(valid.email);
    expect(res.body.data.accessToken).toBeTruthy();
    expect(res.body.data.user.passwordHash).toBeUndefined();
  });

  test('201 — sets httpOnly refresh cookie', async () => {
    const res = await api.post('/api/auth/register').send(valid);
    expect(res.status).toBe(201);
    const cookieStr = String(res.headers['set-cookie'] ?? '');
    expect(cookieStr).toBeTruthy();
    expect(cookieStr).toContain('refreshToken');
    expect(cookieStr).toContain('HttpOnly');
  });

  test('409 — duplicate email', async () => {
    await api.post('/api/auth/register').send(valid);
    const res = await api.post('/api/auth/register').send(valid);
    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('EMAIL_TAKEN');
  });

  test('400 — name too short (< 2 chars)', async () => {
    const res = await api.post('/api/auth/register').send({ ...valid, name: 'A' });
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });

  test('400 — invalid email format', async () => {
    const res = await api.post('/api/auth/register').send({ ...valid, email: 'not-an-email' });
    expect(res.status).toBe(400);
  });

  test('400 — password shorter than 8 chars', async () => {
    const res = await api.post('/api/auth/register').send({ ...valid, password: 'short' });
    expect(res.status).toBe(400);
  });

  test('400 — missing required fields', async () => {
    const res = await api.post('/api/auth/register').send({ email: 'a@b.com' });
    expect(res.status).toBe(400);
  });
});

// ── POST /api/auth/login ──────────────────────────────────────────────────────

describe('POST /api/auth/login', () => {
  beforeEach(async () => {
    await api.post('/api/auth/register').send({
      name: 'Bob', email: 'bob@test.com', password: 'password123',
    });
  });

  test('200 — correct credentials return token + user', async () => {
    const res = await api.post('/api/auth/login').send({
      email: 'bob@test.com', password: 'password123',
    });
    expect(res.status).toBe(200);
    expect(res.body.data.accessToken).toBeTruthy();
    expect(res.body.data.user.email).toBe('bob@test.com');
  });

  test('401 — wrong password', async () => {
    const res = await api.post('/api/auth/login').send({
      email: 'bob@test.com', password: 'wrongpassword',
    });
    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('INVALID_CREDENTIALS');
  });

  test('401 — unknown email', async () => {
    const res = await api.post('/api/auth/login').send({
      email: 'nobody@test.com', password: 'password123',
    });
    expect(res.status).toBe(401);
    // Same error code as wrong password — constant-time, no user enumeration
    expect(res.body.error.code).toBe('INVALID_CREDENTIALS');
  });

  test('400 — missing password field', async () => {
    const res = await api.post('/api/auth/login').send({ email: 'bob@test.com' });
    expect(res.status).toBe(400);
  });

  test('same error message for wrong email vs wrong password (no user enumeration)', async () => {
    const wrongEmail = await api.post('/api/auth/login')
      .send({ email: 'nobody@test.com', password: 'password123' });
    const wrongPass  = await api.post('/api/auth/login')
      .send({ email: 'bob@test.com',    password: 'wrongpassword' });

    expect(wrongEmail.body.error.message).toBe(wrongPass.body.error.message);
  });
});

// ── POST /api/auth/refresh ────────────────────────────────────────────────────

describe('POST /api/auth/refresh', () => {
  test('200 — valid cookie returns new access token', async () => {
    const agent = request.agent(app);
    await agent.post('/api/auth/register').send({
      name: 'Carol', email: 'carol@test.com', password: 'password123',
    });
    const res = await agent.post('/api/auth/refresh');
    expect(res.status).toBe(200);
    expect(res.body.data.accessToken).toBeTruthy();
  });

  test('401 — no cookie', async () => {
    const res = await api.post('/api/auth/refresh');
    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('TOKEN_EXPIRED');
  });

  test('401 — tampered cookie value', async () => {
    const res = await api.post('/api/auth/refresh')
      .set('Cookie', 'refreshToken=invalid.tampered.token');
    expect(res.status).toBe(401);
  });
});

// ── GET /api/auth/me ──────────────────────────────────────────────────────────

describe('GET /api/auth/me', () => {
  test('200 — returns authenticated user profile', async () => {
    const { token } = await createTestUser({ name: 'Dave', email: 'dave@test.com' });
    const res = await api.get('/api/auth/me').set(bearer(token));
    expect(res.status).toBe(200);
    expect(res.body.data.user.email).toBe('dave@test.com');
    expect(res.body.data.user.passwordHash).toBeUndefined();
  });

  test('401 — no Authorization header', async () => {
    const res = await api.get('/api/auth/me');
    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('UNAUTHORIZED');
  });

  test('401 — malformed bearer token', async () => {
    const res = await api.get('/api/auth/me').set('Authorization', 'Bearer garbage');
    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('TOKEN_EXPIRED');
  });

  test('401 — missing Bearer prefix', async () => {
    const { token } = await createTestUser();
    const res = await api.get('/api/auth/me').set('Authorization', token);
    expect(res.status).toBe(401);
  });
});

// ── POST /api/auth/logout ─────────────────────────────────────────────────────

describe('POST /api/auth/logout', () => {
  test('204 — clears refresh cookie', async () => {
    const agent = request.agent(app);
    await agent.post('/api/auth/register').send({
      name: 'Eve', email: 'eve@test.com', password: 'password123',
    });
    const { token } = await createTestUser({ email: 'eve2@test.com' });
    const res = await agent.post('/api/auth/logout').set(bearer(token));
    expect(res.status).toBe(204);

    // Refresh should now fail
    const refreshRes = await agent.post('/api/auth/refresh');
    expect(refreshRes.status).toBe(401);
  });

  test('401 — logout requires authentication', async () => {
    const res = await api.post('/api/auth/logout');
    expect(res.status).toBe(401);
  });
});

// ── GET /api/health ───────────────────────────────────────────────────────────

describe('GET /api/health', () => {
  test('200 — returns status ok', async () => {
    const res = await api.get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.timestamp).toBeTruthy();
  });
});
