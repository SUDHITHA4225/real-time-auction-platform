import type { NextApiRequest } from 'next';
import type { NextApiRequest } from 'next';
import auctionsHandler from '../../pages/api/auctions/index';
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

describe('GET /api/auctions', () => {
  beforeEach(() => mockedPool.query.mockReset());

  it('returns a list of active auctions with current prices', async () => {
    mockedPool.query.mockResolvedValueOnce({
      rows: [
        {
          id: 1,
          title: 'Test Auction',
          current_price: '150.00',
          end_time: new Date('2026-05-20T12:00:00.000Z'),
        },
      ],
    });

    const req = createMockRequest({ method: 'GET' });
    const res = createMockResponse();

    await auctionsHandler(req as unknown as NextApiRequest, res);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalled();
    const body = (res.json as jest.Mock).mock.calls[0][0];
    expect(Array.isArray(body)).toBe(true);
    expect(body[0]).toMatchObject({
      id: 1,
      title: 'Test Auction',
      current_price: '150.00',
      end_time: '2026-05-20T12:00:00.000Z',
    });
  });
});
