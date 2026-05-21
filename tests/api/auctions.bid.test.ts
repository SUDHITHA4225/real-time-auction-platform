import type { NextApiRequest } from 'next';
import bidHandler from '../../pages/api/auctions/[id]/bid';
import pool from '../../lib/db';
import { unstable_getServerSession } from 'next-auth/next';
import { createMockRequest, createMockResponse } from '../utils/apiMocks';

jest.mock('../../lib/db', () => ({
  __esModule: true,
  default: {
    connect: jest.fn(),
  },
}));

jest.mock('next-auth/next', () => ({
  unstable_getServerSession: jest.fn(),
}));

jest.mock('../../lib/socket', () => ({
  __esModule: true,
  getSocketServer: jest.fn(() => ({
    to: jest.fn(() => ({ emit: jest.fn() })),
  })),
}));

jest.mock('../../lib/auction-scheduler', () => ({
  __esModule: true,
  startAuctionScheduler: jest.fn(),
}));

const mockedPool = pool as unknown as { connect: jest.Mock };
const mockedSession = unstable_getServerSession as jest.Mock;

describe('POST /api/auctions/[id]/bid', () => {
  beforeEach(() => {
    mockedPool.connect.mockReset();
    mockedSession.mockReset();
  });

  it('returns 401 when user is not authenticated', async () => {
    mockedSession.mockResolvedValue(null);

    const req = createMockRequest({ method: 'POST', query: { id: '1' }, body: { amount: 100 } });
    const res = createMockResponse();

    await bidHandler(req as any, res);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({ message: 'Unauthorized' });
  });

  it('returns 400 when bid amount is too low', async () => {
    const client = { query: jest.fn(), release: jest.fn() };
    mockedPool.connect.mockResolvedValue(client);
    mockedSession.mockResolvedValue({ user: { id: 2 } });

    client.query
      .mockResolvedValueOnce({})
      .mockResolvedValueOnce({ rowCount: 1, rows: [{ id: 1, status: 'ACTIVE', end_time: new Date(Date.now() + 60000), start_price: 100 }] })
      .mockResolvedValueOnce({ rows: [{ now: new Date().toISOString() }] })
      .mockResolvedValueOnce({ rows: [{ current_price: '100' }] });

    const req = createMockRequest({ method: 'POST', query: { id: '1' }, body: { amount: 100 } });
    const res = createMockResponse();

    await bidHandler(req as any, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ message: 'Bid must be higher than current price' });
  });

  it('creates a bid and returns the bid payload when valid', async () => {
    const client = { query: jest.fn(), release: jest.fn() };
    mockedPool.connect.mockResolvedValue(client);
    mockedSession.mockResolvedValue({ user: { id: 2 } });

    client.query
      .mockResolvedValueOnce({})
      .mockResolvedValueOnce({ rowCount: 1, rows: [{ id: 1, status: 'ACTIVE', end_time: new Date(Date.now() + 60000), start_price: 100 }] })
      .mockResolvedValueOnce({ rows: [{ now: new Date().toISOString() }] })
      .mockResolvedValueOnce({ rows: [{ current_price: '100' }] })
      .mockResolvedValueOnce({ rows: [{ id: 11, amount: 150, created_at: new Date() }] })
      .mockResolvedValueOnce({ rows: [{ seconds_remaining: 40 }] })
      .mockResolvedValueOnce({ rows: [{ end_time: new Date(Date.now() + 30000) }] });

    const req = createMockRequest({ method: 'POST', query: { id: '1' }, body: { amount: 150 } });
    const res = createMockResponse();

    await bidHandler(req as any, res);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalled();
    const body = (res.json as jest.Mock).mock.calls[0][0];
    expect(body).toMatchObject({
      auction_id: 1,
      user_id: 2,
      amount: '150',
    });
  });
});
