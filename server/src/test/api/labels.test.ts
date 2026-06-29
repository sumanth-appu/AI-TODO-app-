/**
 * Labels API integration tests — PATCH/DELETE /api/labels/:id ownership
 * Verifies SEC-01 and SEC-02: cross-user access returns 403.
 */
import request from 'supertest';
import app from '../../index.js';
import { cleanDb, createTestUser, createTestLabel, bearer } from '../helpers.js';

const api = request(app);

beforeEach(cleanDb);
afterAll(cleanDb);

describe('PATCH /api/labels/:id — ownership check (SEC-01)', () => {
  test('403 — User A cannot update a label owned by User B', async () => {
    const a = await createTestUser();
    const b = await createTestUser();
    const label = await createTestLabel(b.user.id);

    const res = await api
      .patch(`/api/labels/${label.id}`)
      .set(bearer(a.token))
      .send({ name: 'Hijacked' });

    expect(res.status).toBe(403);
    expect(res.body.error).toBe('Forbidden');
  });

  test('200 — User A can update their own label', async () => {
    const a = await createTestUser();
    const label = await createTestLabel(a.user.id, { name: 'Original' });

    const res = await api
      .patch(`/api/labels/${label.id}`)
      .set(bearer(a.token))
      .send({ name: 'Updated' });

    expect(res.status).toBe(200);
    expect(res.body.data.name).toBe('Updated');
  });
});

describe('DELETE /api/labels/:id — ownership check (SEC-02)', () => {
  test('403 — User A cannot delete a label owned by User B', async () => {
    const a = await createTestUser();
    const b = await createTestUser();
    const label = await createTestLabel(b.user.id);

    const res = await api
      .delete(`/api/labels/${label.id}`)
      .set(bearer(a.token));

    expect(res.status).toBe(403);
    expect(res.body.error).toBe('Forbidden');
  });

  test('204 — User A can delete their own label', async () => {
    const a = await createTestUser();
    const label = await createTestLabel(a.user.id);

    const res = await api
      .delete(`/api/labels/${label.id}`)
      .set(bearer(a.token));

    expect(res.status).toBe(204);
  });
});
