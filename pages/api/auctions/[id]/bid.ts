import { NextApiRequest, NextApiResponse } from 'next';
import { unstable_getServerSession } from 'next-auth/next';
import pool from '../../../../lib/db';
import { getSocketServer } from '../../../../lib/socket';
import { authOptions } from '../../../../lib/auth';
import { startAuctionScheduler } from '../../../../lib/auction-scheduler';
import { z } from 'zod';

startAuctionScheduler();

const bidSchema = z.object({
  amount: z.number().positive(),
});

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method Not Allowed' });
  }

  const session = await unstable_getServerSession(req, res, authOptions);
  if (!session?.user?.id) {
    return res.status(401).json({ message: 'Unauthorized' });
  }

  const { id } = req.query;
  const auctionId = Number(id);
  if (Number.isNaN(auctionId)) {
    return res.status(400).json({ message: 'Invalid auction ID' });
  }

  const parseResult = bidSchema.safeParse(req.body);
  if (!parseResult.success) {
    return res.status(400).json({ message: 'Invalid bid amount' });
  }

  const { amount } = parseResult.data;

  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const auctionResult = await client.query(
      'SELECT id, status, end_time, start_price FROM auctions WHERE id = $1 FOR UPDATE',
      [auctionId]
    );

    if (auctionResult.rowCount === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ message: 'Auction not found' });
    }

    const auction = auctionResult.rows[0];

    if (auction.status !== 'ACTIVE') {
      await client.query('ROLLBACK');
      return res.status(403).json({ message: 'Auction is not active' });
    }

    const nowResult = await client.query('SELECT NOW() AS now');
    const now = nowResult.rows[0].now;
    if (new Date(auction.end_time) <= new Date(now)) {
      await client.query("UPDATE auctions SET status = 'CLOSED' WHERE id = $1", [auctionId]);
      await client.query('COMMIT');
      return res.status(403).json({ message: 'Auction has ended' });
    }

    const bidResult = await client.query(
      'SELECT COALESCE(MAX(amount), $1) AS current_price FROM bids WHERE auction_id = $2',
      [auction.start_price, auctionId]
    );

    const currentPrice = Number(bidResult.rows[0].current_price);
    if (amount <= currentPrice) {
      await client.query('ROLLBACK');
      return res.status(400).json({ message: 'Bid must be higher than current price' });
    }

    const insertResult = await client.query(
      'INSERT INTO bids (auction_id, user_id, amount) VALUES ($1, $2, $3) RETURNING id, amount, created_at',
      [auctionId, session.user.id, amount]
    );

    const newBid = insertResult.rows[0];
    const timeRemainingResult = await client.query(
      "SELECT EXTRACT(EPOCH FROM (end_time - NOW())) AS seconds_remaining FROM auctions WHERE id = $1",
      [auctionId]
    );

    const secondsRemaining = Number(timeRemainingResult.rows[0].seconds_remaining);
    let updatedEndTime = auction.end_time;

    if (secondsRemaining < 30) {
      const updateTimeResult = await client.query(
        "UPDATE auctions SET end_time = NOW() + INTERVAL '30 seconds' WHERE id = $1 RETURNING end_time",
        [auctionId]
      );
      updatedEndTime = updateTimeResult.rows[0].end_time;
    }

    await client.query('COMMIT');

    const io = getSocketServer();
    const bidPayload = {
      id: newBid.id,
      auction_id: auctionId,
      user_id: session.user.id,
      amount: newBid.amount.toString(),
      created_at: newBid.created_at.toISOString(),
      end_time: new Date(updatedEndTime).toISOString(),
    };

    if (io) {
      io.to(`auction-room-${auctionId}`).emit('bid:new', bidPayload);
    }

    return res.status(200).json(bidPayload);
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Bid error:', error);
    return res.status(500).json({ message: 'Internal server error' });
  } finally {
    client.release();
  }
}
