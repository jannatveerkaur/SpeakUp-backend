require('dotenv').config();
const express = require('express');
const http = require('http');
const cors = require('cors');
const { Server } = require('socket.io');
const db = require('./db');

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });

const authRoutes = require('./routes/auth');
const postRoutes = require('./routes/posts');
const commentRoutes = require('./routes/comments');
const moodRoutes = require('./routes/mood');
const chatRoutes = require('./routes/chat');
const adminRoutes = require('./routes/admin');

app.use(express.json());
app.use(cors());

app.use('/api/auth', authRoutes);
app.use('/api/posts', postRoutes);
app.use('/api/comments', commentRoutes);
app.use('/api/mood', moodRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/admin', adminRoutes);

// Enhanced Socket.io setup for chat
const activeUsers = new Map(); // userId -> socketId

io.on('connection', (socket) => {
  console.log('socket connected:', socket.id);

  // User joins with their ID
  socket.on('user_join', (userId) => {
    activeUsers.set(userId, socket.id);
    console.log(`User ${userId} joined with socket ${socket.id}`);
  });

  // Join a chat room
  socket.on('join_room', (room) => {
    socket.join(room);
    console.log(`Socket ${socket.id} joined room ${room}`);
  });

  // Send chat message
  socket.on('chat_message', async (data) => {
    // data: { room, message, senderId, receiverId }
    try {
      // Save message to database
      if (db.isConnected()) {
        const mongoose = require('mongoose');
        const Chat = require('./models/Chat');
        const chatData = { message: data.message, room: data.room };
        if (mongoose.isValidObjectId(data.senderId)) chatData.sender = data.senderId;
        else chatData.senderAnonymous = String(data.senderId);
        if (mongoose.isValidObjectId(data.receiverId)) chatData.receiver = data.receiverId;
        else chatData.receiverAnonymous = String(data.receiverId);
        const chat = new Chat(chatData);
        await chat.save();
      }
      
      // Emit to room
      io.to(data.room).emit('chat_message', {
        message: data.message,
        senderId: data.senderId,
        timestamp: new Date().toISOString(),
      });

      // Auto-reply from counselor (simulate counselor response)
      const { generateSupportiveResponse } = require('./utils/aiResponses');
      setTimeout(() => {
        const counselorResponse = generateSupportiveResponse(data.message);
        
        // Save counselor response
        if (db.isConnected()) {
          const mongoose = require('mongoose');
          const Chat = require('./models/Chat');
          const chatData = { message: counselorResponse, room: data.room };
          if (mongoose.isValidObjectId(data.receiverId)) chatData.sender = data.receiverId;
          else chatData.senderAnonymous = String(data.receiverId);
          if (mongoose.isValidObjectId(data.senderId)) chatData.receiver = data.senderId;
          else chatData.receiverAnonymous = String(data.senderId);
          const counselorChat = new Chat(chatData);
          counselorChat.save().catch(err => console.error('Failed to save counselor message:', err));
        }
        
        // Emit counselor response
        io.to(data.room).emit('chat_message', {
          message: counselorResponse,
          senderId: data.receiverId,
          timestamp: new Date().toISOString(),
        });
      }, 1500 + Math.random() * 2000); // Random delay between 1.5-3.5 seconds
      
    } catch (err) {
      console.error('Chat message error:', err);
    }
  });

  // Typing indicator
  socket.on('typing', (data) => {
    socket.to(data.room).emit('user_typing', { userId: data.userId });
  });

  socket.on('stop_typing', (data) => {
    socket.to(data.room).emit('user_stop_typing', { userId: data.userId });
  });

  socket.on('disconnect', () => {
    // Remove user from active users
    for (const [userId, socketId] of activeUsers.entries()) {
      if (socketId === socket.id) {
        activeUsers.delete(userId);
        console.log(`User ${userId} disconnected`);
        break;
      }
    }
    console.log('socket disconnected:', socket.id);
  });
});

const PORT = parseInt(process.env.PORT, 10) || 5000;

function attemptListen(port, retries = 3) {
  return new Promise((resolve, reject) => {
    const onError = (err) => {
      if (err && err.code === 'EADDRINUSE' && retries > 0) {
        console.warn(`Port ${port} in use, trying ${port + 1}...`);
        setTimeout(() => attemptListen(port + 1, retries - 1).then(resolve).catch(reject), 200);
      } else {
        reject(err);
      }
    };

    server.once('error', onError);
    server.listen(port, () => {
      server.removeListener('error', onError);
      console.log(`Server running on port ${port}`);
      resolve(port);
    });
  });
}

// Try to connect to MongoDB but do not crash the server if it fails.
const mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017/speakup';
db.connect(mongoUri).then(() => {
  if (db.isConnected()) {
    console.log('DB connected');
  } else {
    console.warn('DB not connected — running with in-memory fallback');
  }
  attemptListen(PORT).catch((err) => {
    console.error('Failed to start server:', err.message || err);
  });
}).catch(err => {
  console.error('DB connect attempt failed:', err?.message || err);
  attemptListen(PORT).catch((err2) => {
    console.error('Failed to start server:', err2.message || err2);
  });
});

module.exports = { app, io };
