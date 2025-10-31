const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const Comment = require('../models/Comment');
const db = require('../db');

// In-memory fallback store (used if DB is unavailable)
const memoryComments = [];

// Get comments for a post
router.get('/:postId', async (req, res) => {
  const { postId } = req.params;

  // If DB not connected or postId not a valid ObjectId, use memory fallback
  if (!db.isConnected() || !mongoose.isValidObjectId(postId)) {
    const comments = memoryComments
      .filter(c => c.post === postId)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    return res.json(comments);
  }

  try {
    const comments = await Comment.find({ post: postId })
      .sort({ createdAt: -1 })
      .lean();
    return res.json(comments);
  } catch (err) {
    // Fallback to memory store on any DB error
    const comments = memoryComments
      .filter(c => c.post === postId)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    return res.json(comments);
  }
});

router.post('/:postId', async (req, res) => {
  const { postId } = req.params;
  const { content, anonymousUser } = req.body;

  if (!content || !content.trim()) {
    return res.status(400).json({ message: 'Content is required' });
  }

  // If DB not connected or invalid ObjectId, use memory fallback
  if (!db.isConnected() || !mongoose.isValidObjectId(postId)) {
    const comment = {
      _id: Date.now().toString(36),
      post: postId,
      content,
      anonymousUser: anonymousUser || 'Anonymous',
      supportCount: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    memoryComments.push(comment);
    return res.json(comment);
  }

  try {
    const comment = new Comment({ post: postId, content, anonymousUser });
    await comment.save();
    return res.json(comment);
  } catch (err) {
    // As a last resort, fall back to memory
    const comment = {
      _id: Date.now().toString(36),
      post: postId,
      content,
      anonymousUser: anonymousUser || 'Anonymous',
      supportCount: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    memoryComments.push(comment);
    return res.json(comment);
  }
});

module.exports = router;
