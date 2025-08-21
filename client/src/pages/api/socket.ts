// src/pages/api/socket.ts
import { Server } from 'socket.io';
import type { NextApiRequest, NextApiResponse } from 'next';

// Extend Next's response to include the server socket
type NextApiResponseWithSocket = NextApiResponse & {
  socket: {
    server: any;
  };
};

const SocketHandler = (req: NextApiRequest, res: NextApiResponseWithSocket) => {
  // If a socket server is already running, we're done.
  if (res.socket.server.io) {
    console.log('Socket is already running');
    res.end();
    return;
  }

  console.log('Setting up new Socket.IO server...');
  const io = new Server(res.socket.server, {
    path: '/api/socketio',
    addTrailingSlash: false,
    cors: {
      origin: process.env.NODE_ENV === 'production' ? process.env.NEXTAUTH_URL : 'http://localhost:3000',
      methods: ['GET', 'POST'],
    },
  });

  res.socket.server.io = io;

  // Keep track of rooms and their users
  const rooms = new Map<string, Set<string>>();

  io.on('connection', (socket) => {
    console.log(`User connected: ${socket.id}`);

    socket.on('join-room', (roomCode: string) => {
      console.log(`User ${socket.id} joining room ${roomCode}`);

      // Leave any previous rooms
      socket.rooms.forEach((room) => {
        if (room !== socket.id) {
          socket.leave(room);
          if (rooms.has(room)) {
            rooms.get(room)?.delete(socket.id);
            if (rooms.get(room)?.size === 0) {
              rooms.delete(room);
            }
          }
        }
      });

      socket.join(roomCode);

      if (!rooms.has(roomCode)) {
        rooms.set(roomCode, new Set());
      }
      rooms.get(roomCode)?.add(socket.id);

      socket.to(roomCode).emit('user-joined', socket.id);

      console.log(`Room ${roomCode} now has ${rooms.get(roomCode)?.size} users`);
    });

    socket.on('offer', (payload: { target: string; sdp: RTCSessionDescriptionInit; caller: string }) => {
      console.log(`Relaying offer from ${payload.caller} to ${payload.target}`);
      io.to(payload.target).emit('offer', {
        sdp: payload.sdp,
        caller: payload.caller,
      });
    });

    socket.on('answer', (payload: { target: string; sdp: RTCSessionDescriptionInit }) => {
      console.log(`Relaying answer to ${payload.target}`);
      io.to(payload.target).emit('answer', {
        sdp: payload.sdp,
      });
    });

    socket.on('ice-candidate', (payload: { target: string; candidate: RTCIceCandidateInit }) => {
      console.log(`Relaying ICE candidate to ${payload.target}`);
      io.to(payload.target).emit('ice-candidate', payload.candidate);
    });

    socket.on('disconnect', (reason) => {
      console.log(`User disconnected: ${socket.id}, reason: ${reason}`);
      socket.rooms.forEach((room) => {
        if (room !== socket.id && rooms.has(room)) {
          rooms.get(room)?.delete(socket.id);
          socket.to(room).emit('user-left', socket.id);
          if (rooms.get(room)?.size === 0) {
            rooms.delete(room);
            console.log(`Room ${room} deleted (empty)`);
          } else {
            console.log(`Room ${room} now has ${rooms.get(room)?.size} users`);
          }
        }
      });
    });

    socket.on('leave-room', (roomCode: string) => {
      console.log(`User ${socket.id} leaving room ${roomCode}`);
      socket.leave(roomCode);
      if (rooms.has(roomCode)) {
        rooms.get(roomCode)?.delete(socket.id);
        socket.to(roomCode).emit('user-left', socket.id);
        if (rooms.get(roomCode)?.size === 0) {
          rooms.delete(roomCode);
          console.log(`Room ${roomCode} deleted (empty)`);
        }
      }
    });

    socket.on('error', (error) => {
      console.error(`Socket error for ${socket.id}:`, error);
    });
  });

  io.engine.on('connection_error', (err) => {
    console.error('Socket.IO connection error:', {
      message: err.message,
      description: err.description,
      context: err.context,
      type: err.type,
    });
  });

  res.end();
};

export default SocketHandler;
