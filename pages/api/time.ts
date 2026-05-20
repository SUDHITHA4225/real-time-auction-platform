import { NextApiRequest, NextApiResponse } from 'next';
import { startAuctionScheduler } from '../../lib/auction-scheduler';

startAuctionScheduler();

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Method Not Allowed' });
  }

  return res.status(200).json({ serverTime: new Date().toISOString() });
}
