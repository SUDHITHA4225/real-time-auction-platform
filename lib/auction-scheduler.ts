import pool from './db';
import { getSocketServer } from './socket';

let schedulerStarted = false;

export function startAuctionScheduler() {
  if (schedulerStarted) return;
  schedulerStarted = true;

  setInterval(async () => {
    try {
      const result = await pool.query(
        "UPDATE auctions SET status='CLOSED' WHERE status='ACTIVE' AND end_time <= NOW() RETURNING id"
      );

      const io = getSocketServer();
      if (io && result.rowCount > 0) {
        result.rows.forEach((row: { id: number }) => {
          io.to(`auction-room-${row.id}`).emit('auction:ended', { auctionId: row.id });
        });
      }
    } catch (error) {
      console.error('Auction scheduler error:', error);
    }
  }, 5000);
}
