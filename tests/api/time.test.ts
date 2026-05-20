import timeHandler from '../../pages/api/time';
import { createMockRequest, createMockResponse } from '../utils/apiMocks';

jest.mock('../../lib/auction-scheduler', () => ({
  __esModule: true,
  startAuctionScheduler: jest.fn(),
}));

describe('GET /api/time', () => {
  it('returns the current server time in ISO format', async () => {
    const req = createMockRequest({ method: 'GET' });
    const res = createMockResponse();

    await timeHandler(req as any, res);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalled();
    const body = (res.json as jest.Mock).mock.calls[0][0];
    expect(body).toHaveProperty('serverTime');
    expect(new Date(body.serverTime).toISOString()).toBe(body.serverTime);
  });
});
