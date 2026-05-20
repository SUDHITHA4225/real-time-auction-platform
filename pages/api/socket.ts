import { NextApiRequest, NextApiResponse } from 'next';
import { Server as HTTPServer } from 'http';
import { Server as IOServer } from 'socket.io';
import { setSocketServer } from '../../lib/socket';
import { startAuctionScheduler } from '../../lib/auction-scheduler';

export const config = {
  api: {
    bodyParser: false,
  },
};

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  if (!(((res as any).socket.server) as any).io) {
    const httpServer = ((res as any).socket.server) as unknown as HTTPServer;
    const io = new IOServer(httpServer, {
      path: '/api/socket',
      cors: {
        origin: '*',
      },
    });

    io.on('connection', (socket) => {
      socket.on('join-auction', (auctionId: string | number) => {
        const room = `auction-room-${auctionId}`;
        socket.join(room);
      });
    });

    setSocketServer(io);
    startAuctionScheduler();
    ((res as any).socket.server as any).io = io;
  }

  res.status(200).json({ message: 'Socket ready' });
}
