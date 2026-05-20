import { NextApiRequest, NextApiResponse } from 'next';
import pool from '../../../lib/db';
import { startAuctionScheduler } from '../../../lib/auction-scheduler';

startAuctionScheduler();

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Method Not Allowed' });
  }

  const result = await pool.query(
    `SELECT a.id,
            a.title,
            a.end_time,
            COALESCE(MAX(b.amount), a.start_price) AS current_price
     FROM auctions a
     LEFT JOIN bids b ON b.auction_id = a.id
     WHERE a.status = 'ACTIVE'
     GROUP BY a.id, a.title, a.end_time, a.start_price
     ORDER BY a.end_time ASC`
  );

  const auctions = result.rows.map((row) => ({
    id: row.id,
    title: row.title,
    current_price: row.current_price.toString(),
    end_time: row.end_time.toISOString(),
  }));

  return res.status(200).json(auctions);
}
