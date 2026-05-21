import type { NextApiRequest } from 'next';
import type { NextApiRequest } from 'next';
import auctionHandler from '../../pages/api/auctions/[id]';
import pool from '../../lib/db';
import { createMockRequest, createMockResponse } from '../utils/apiMocks';

jest.mock('../../lib/db', () => ({
  __esModule: true,
  default: {
    query: jest.fn(),
  },
}));

jest.mock('../../lib/auction-scheduler', () => ({
  __esModule: true,
  startAuctionScheduler: jest.fn(),
}));

const mockedPool = pool as unknown as { query: jest.Mock };

describe('GET /api/auctions/[id]', () => {
  beforeEach(() => mockedPool.query.mockReset());

  it('returns 400 for invalid auction id', async () => {
    const req = createMockRequest({ method: 'GET', query: { id: 'not-a-number' } });
    const res = createMockResponse();

    await auctionHandler(req as any, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ message: 'Invalid auction ID' });
  });

  it('returns auction details when the auction exists', async () => {
    mockedPool.query
      .mockResolvedValueOnce({
        rowCount: 1,
        rows: [
          {
            id: 1,
            title: 'Test Auction',
            description: 'A test auction item',
            end_time: new Date('2026-05-20T12:00:00.000Z'),
            status: 'ACTIVE',
            start_price: '100.00',
            highest_bid: '120.00',
          },
        ],
      })
      .mockResolvedValueOnce({
        rows: [
          {
            id: 10,
            user_email: 'user@example.com',
            amount: '120.00',
            created_at: new Date('2026-05-20T11:30:00.000Z'),
          },
        ],
      });

    const req = createMockRequest({ method: 'GET', query: { id: '1' } });
    const res = createMockResponse();

    await auctionHandler(req as any, res);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalled();
    const body = (res.json as jest.Mock).mock.calls[0][0];
    expect(body).toMatchObject({
      id: 1,
      title: 'Test Auction',
      status: 'ACTIVE',
      highest_bid: '120.00',
    });
    expect(Array.isArray(body.bids)).toBe(true);
    expect(body.bids[0]).toMatchObject({
      id: 10,
      user_email: 'user@example.com',
      amount: '120.00',
    });
  });
});
