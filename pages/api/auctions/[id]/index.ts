import { NextApiRequest, NextApiResponse } from 'next';
import pool from '../../../../lib/db';
import { startAuctionScheduler } from '../../../../lib/auction-scheduler';

startAuctionScheduler();

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Method Not Allowed' });
  }

  const { id } = req.query;
  const auctionId = Number(id);
  if (Number.isNaN(auctionId)) {
    return res.status(400).json({ message: 'Invalid auction ID' });
  }

  const auctionQuery = await pool.query(
    `SELECT a.id,
            a.title,
            a.description,
            a.end_time,
            a.status,
            a.start_price,
            COALESCE(MAX(b.amount), a.start_price) AS highest_bid
     FROM auctions a
     LEFT JOIN bids b ON b.auction_id = a.id
     WHERE a.id = $1
     GROUP BY a.id, a.title, a.description, a.end_time, a.status, a.start_price`,
    [auctionId]
  );

  if (auctionQuery.rowCount === 0) {
    return res.status(404).json({ message: 'Auction not found' });
  }

  const auction = auctionQuery.rows[0];

  const bidsResult = await pool.query(
    `SELECT b.id,
            u.email AS user_email,
            b.amount,
            b.created_at
     FROM bids b
     JOIN users u ON u.id = b.user_id
     WHERE b.auction_id = $1
     ORDER BY b.created_at DESC`,
    [auctionId]
  );

  return res.status(200).json({
    id: auction.id,
    title: auction.title,
    description: auction.description,
    end_time: auction.end_time.toISOString(),
    status: auction.status,
    highest_bid: auction.highest_bid ? auction.highest_bid.toString() : null,
    bids: bidsResult.rows.map((bid) => ({
      id: bid.id,
      user_email: bid.user_email,
      amount: bid.amount.toString(),
      created_at: bid.created_at.toISOString(),
    })),
  });
}
