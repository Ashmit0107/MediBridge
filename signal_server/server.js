
const express = require('express');
const http = require('http');
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*", 
    methods: ["GET", "POST"]
  }
});

io.on('connection', (socket) => {
  console.log('A user connected:', socket.id);

  socket.on('join-room', (roomCode) => {
    socket.join(roomCode);
    console.log(`User ${socket.id} joined room ${roomCode}`);
   
    socket.to(roomCode).emit('peer-joined', { peerId: socket.id });
  });

  
  socket.on('offer', (payload) => {
    io.to(payload.target).emit('offer', {
      callerId: payload.callerId,
      sdp: payload.sdp
    });
  });

  
  socket.on('answer', (payload) => {
    io.to(payload.target).emit('answer', {
      calleeId: payload.calleeId,
      sdp: payload.sdp
    });
  });

  
  socket.on('ice-candidate', (payload) => {
    io.to(payload.target).emit('ice-candidate', {
      sender: payload.sender,
      candidate: payload.candidate
    });
  });

  
  socket.on('disconnecting', () => {
    socket.rooms.forEach(room => {
      if (room !== socket.id) {
        socket.to(room).emit('peer-left', { peerId: socket.id });
      }
    });
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

const PORT = process.env.PORT
server.listen(PORT, () => console.log(`✅ Signaling server is running on http://localhost:${PORT}`));