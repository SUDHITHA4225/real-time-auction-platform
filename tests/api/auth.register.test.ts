import type { NextApiRequest } from 'next';
import type { NextApiRequest } from 'next';
import registerHandler from '../../pages/api/auth/register';
import pool from '../../lib/db';
import { createMockRequest, createMockResponse } from '../utils/apiMocks';

jest.mock('../../lib/db', () => ({
  __esModule: true,
  default: {
    query: jest.fn(),
  },
}));

const mockedPool = pool as unknown as { query: jest.Mock };

describe('POST /api/auth/register', () => {
  beforeEach(() => {
    mockedPool.query.mockReset();
  });

  it('returns 400 for invalid payload', async () => {
    const req = createMockRequest({
      method: 'POST',
      body: { email: 'not-an-email' },
    });
    const res = createMockResponse();

    await registerHandler(req as unknown as NextApiRequest, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ message: 'Invalid request payload' });
  });

  it('returns 409 when email already exists', async () => {
    mockedPool.query.mockResolvedValueOnce({ rowCount: 1, rows: [{ id: 1 }] });

    const req = createMockRequest({
      method: 'POST',
      body: { email: 'admin@example.com', password: 'adminpass123' },
    });
    const res = createMockResponse();

    await registerHandler(req as unknown as NextApiRequest, res);

    expect(res.status).toHaveBeenCalledWith(409);
    expect(res.json).toHaveBeenCalledWith({ message: 'Email already exists' });
  });

  it('creates a new user when payload is valid', async () => {
    mockedPool.query
      .mockResolvedValueOnce({ rowCount: 0, rows: [] })
      .mockResolvedValueOnce({ rowCount: 1, rows: [{ id: 5, email: 'new@example.com' }] });

    const req = createMockRequest({
      method: 'POST',
      body: { email: 'new@example.com', password: 'newpassword' },
    });
    const res = createMockResponse();

    await registerHandler(req as unknown as NextApiRequest, res);

    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith({ id: 5, email: 'new@example.com' });
  });
});
