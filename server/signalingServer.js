/**
 * Socket.IO Signaling Server
 * Handles WebRTC signaling between peers
 */

const express = require('express');
const { createServer } = require('http');
const { Server } = require('socket.io');
const cors = require('cors');

const app = express();
app.use(cors());

const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: process.env.NEXT_PUBLIC_URL || 'http://localhost:3000',
    methods: ['GET', 'POST'],
  },
});

// Store room data: roomId -> Set of userIds
const rooms = new Map();
// Store socket to userId mapping: socketId -> userId
const socketToUser = new Map();
// Store userId to socket mapping: userId -> Set of socketIds (for reconnection handling)
const userToSockets = new Map();

io.on('connection', (socket) => {
  console.log('✅ Client connected:', socket.id);

  // Join room
  socket.on('join-room', ({ roomId, userId }) => {
    // Check if this socket is already in a room for this user
    const existingSockets = userToSockets.get(userId);
    if (existingSockets && existingSockets.has(socket.id)) {
      // This socket is already registered, might be a duplicate join event
      console.log(`⚠️ Socket ${socket.id} already registered for user ${userId}, ignoring duplicate join`);
      return;
    }
    
    // Clean up old connections for this user (but keep current socket)
    if (userToSockets.has(userId)) {
      const oldSockets = userToSockets.get(userId);
      oldSockets.forEach((oldSocketId) => {
        if (oldSocketId !== socket.id && io.sockets.sockets.has(oldSocketId)) {
          console.log(`🧹 Cleaning up old socket ${oldSocketId} for user ${userId}`);
          io.sockets.sockets.get(oldSocketId)?.disconnect();
        }
      });
      oldSockets.clear();
    }
    
    // Update mappings
    socketToUser.set(socket.id, userId);
    if (!userToSockets.has(userId)) {
      userToSockets.set(userId, new Set());
    }
    userToSockets.get(userId).add(socket.id);
    
    socket.join(roomId);
    
    if (!rooms.has(roomId)) {
      rooms.set(roomId, new Set());
    }
    
    const room = rooms.get(roomId);
    const wasInRoom = room.has(userId);
    
    // Only allow 2 users per room (for 2-person call)
    if (!wasInRoom && room.size >= 2) {
      console.log(`⚠️ Room ${roomId} is full (${room.size} users), rejecting ${userId}`);
      socket.emit('room-full', { roomId });
      return;
    }
    
    room.add(userId);
    
    // Notify others in room (only if not already in room)
    if (!wasInRoom) {
      socket.to(roomId).emit('user-joined', { userId });
      console.log(`✅ User ${userId} joined room ${roomId} (${room.size}/2 users)`);
    } else {
      console.log(`🔄 User ${userId} reconnected to room ${roomId}`);
      // Notify others that user reconnected (they might want to renegotiate)
      socket.to(roomId).emit('user-reconnected', { userId });
    }
  });

  // Leave room
  socket.on('leave-room', ({ roomId, userId }) => {
    socket.leave(roomId);
    
    // Clean up mappings
    socketToUser.delete(socket.id);
    if (userToSockets.has(userId)) {
      userToSockets.get(userId).delete(socket.id);
      if (userToSockets.get(userId).size === 0) {
        userToSockets.delete(userId);
      }
    }
    
    if (rooms.has(roomId)) {
      const room = rooms.get(roomId);
      room.delete(userId);
      
      if (room.size === 0) {
        rooms.delete(roomId);
      } else {
        socket.to(roomId).emit('user-left', { userId });
      }
    }
    
    console.log(`👋 User ${userId} left room ${roomId}`);
  });

  // Handle offer
  socket.on('offer', ({ offer, from, to, roomId }) => {
    if (to) {
      socket.to(to).emit('offer', { offer, from });
    } else {
      socket.to(roomId).emit('offer', { offer, from });
    }
  });

  // Handle answer
  socket.on('answer', ({ answer, from, to, roomId }) => {
    if (to) {
      socket.to(to).emit('answer', { answer, from });
    } else {
      socket.to(roomId).emit('answer', { answer, from });
    }
  });

  // Handle ICE candidate
  socket.on('ice-candidate', ({ candidate, from, to, roomId }) => {
    if (to) {
      socket.to(to).emit('ice-candidate', { candidate, from });
    } else {
      socket.to(roomId).emit('ice-candidate', { candidate, from });
    }
  });

  // Handle STT streaming (forward to STT service)
  socket.on('stt-audio', ({ audioData, roomId, userId }) => {
    // Forward to STT processing service
    socket.to(roomId).emit('stt-audio', { audioData, userId });
  });

  // Handle STT transcript (broadcast to room)
  socket.on('stt-transcript', ({ transcript, isFinal, roomId, userId }) => {
    socket.to(roomId).emit('stt-transcript', { transcript, isFinal, userId });
  });

  // Disconnect
  socket.on('disconnect', (reason) => {
    console.log('❌ Client disconnected:', socket.id, 'Reason:', reason);
    
    const userId = socketToUser.get(socket.id);
    
    // Clean up mappings
    socketToUser.delete(socket.id);
    if (userId && userToSockets.has(userId)) {
      userToSockets.get(userId).delete(socket.id);
      if (userToSockets.get(userId).size === 0) {
        userToSockets.delete(userId);
      }
    }
    
    // Clean up rooms
    if (userId) {
      for (const [roomId, room] of rooms.entries()) {
        if (room.has(userId)) {
          room.delete(userId);
          if (room.size === 0) {
            rooms.delete(roomId);
          } else {
            // Only notify if user has no other active connections
            if (!userToSockets.has(userId) || userToSockets.get(userId).size === 0) {
              socket.to(roomId).emit('user-left', { userId });
            }
          }
        }
      }
    }
  });
});

const PORT = process.env.SIGNALING_PORT || 3001;
httpServer.listen(PORT, () => {
  console.log(`Signaling server running on port ${PORT}`);
});

