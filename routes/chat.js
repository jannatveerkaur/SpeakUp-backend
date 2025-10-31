const express = require('express');
const router = express.Router();
const db = require('../db');
const Chat = require('../models/Chat');

// In-memory fallback for chats
const chats = [];

// Send a message
router.post('/send', async (req, res) => {
  try {
    const { senderId, receiverId, message, room } = req.body;
    const mongoose = require('mongoose');

    if (db.isConnected()) {
      // Determine whether sender/receiver are valid ObjectIds
      const isSenderObjectId = mongoose.isValidObjectId(senderId);
      const isReceiverObjectId = mongoose.isValidObjectId(receiverId);

      const chatData = { message, room };
      if (isSenderObjectId) chatData.sender = senderId;
      else chatData.senderAnonymous = String(senderId);
      if (isReceiverObjectId) chatData.receiver = receiverId;
      else chatData.receiverAnonymous = String(receiverId);

      const chat = new Chat(chatData);
      await chat.save();
      res.json(chat);
    } else {
      // In-memory fallback
      const chat = {
        id: chats.length + 1,
        sender: senderId,
        receiver: receiverId,
        message,
        room,
        read: false,
        createdAt: new Date().toISOString(),
      };
      chats.push(chat);
      res.json(chat);
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to send message' });
  }
});

// Get chat history for a room
router.get('/history/:room', async (req, res) => {
  try {
    const { room } = req.params;
    const { limit = 50 } = req.query;

    if (db.isConnected()) {
      const messages = await Chat.find({ room })
        .sort({ createdAt: -1 })
        .limit(parseInt(limit))
        .populate('sender', 'username role')
        .populate('receiver', 'username role');
      
      res.json(messages.reverse());
    } else {
      // In-memory fallback
      const messages = chats
        .filter(c => c.room === room)
        .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
        .slice(-parseInt(limit));
      
      res.json(messages);
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to fetch chat history' });
  }
});

// Get available counselors
router.get('/counselors', async (req, res) => {
  try {
    if (db.isConnected()) {
      const User = require('../models/User');
      const counselors = await User.find({ role: 'counselor', isBlocked: false })
        .select('username role avatarURL');
      res.json(counselors);
    } else {
      // In-memory fallback
      const fakeDb = require('../utils/fakeDb');
      const counselors = fakeDb.getCounselors ? fakeDb.getCounselors() : [];
      res.json(counselors);
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to fetch counselors' });
  }
});

module.exports = router;
