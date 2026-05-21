import { NextApiRequest, NextApiResponse } from 'next';
import { Server as HTTPServer } from 'http';
import { Server as IOServer } from 'socket.io';
import { setSocketServer } from '../../lib/socket';
import { startAuctionScheduler } from '../../lib/auction-scheduler';

type SocketServerWithIo = HTTPServer & {
  io?: unknown;
};

type NextApiResponseWithServer = NextApiResponse & {
  socket: {
    server: SocketServerWithIo;
  };
};

export const config = {
  api: {
    bodyParser: false,
  },
};

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  const resWithServer = res as NextApiResponseWithServer;
  if (!resWithServer.socket.server.io) {
    const httpServer = resWithServer.socket.server;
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
    resWithServer.socket.server.io = io;
  }

  res.status(200).json({ message: 'Socket ready' });
}
