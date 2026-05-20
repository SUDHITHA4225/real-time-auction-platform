import { Server as IOServer } from 'socket.io';

let ioServer: IOServer | null = null;

export function setSocketServer(server: IOServer) {
  ioServer = server;
}

export function getSocketServer() {
  return ioServer;
}
