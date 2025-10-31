const express = require('express');
const router = express.Router();
const db = require('../db');

// Get all reported posts
router.get('/reports', async (req, res) => {
  try {
    if (db.isConnected()) {
      const Report = require('../models/Report');
      const reports = await Report.find()
        .populate('post')
        .populate('reportedBy', 'username')
        .sort({ createdAt: -1 });
      res.json(reports);
    } else {
      // In-memory fallback
      res.json([]);
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to fetch reports' });
  }
});

// Review a report
router.post('/reports/:id/review', async (req, res) => {
  try {
    const { id } = req.params;
    const { status, reviewNote, reviewerId } = req.body;
    
    if (db.isConnected()) {
      const Report = require('../models/Report');
      const report = await Report.findById(id);
      if (!report) return res.status(404).json({ message: 'Report not found' });
      
      report.status = status;
      report.reviewNote = reviewNote;
      report.reviewedBy = reviewerId;
      await report.save();
      
      res.json(report);
    } else {
      res.json({ message: 'Report reviewed' });
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to review report' });
  }
});

// Delete a post
router.delete('/posts/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    if (db.isConnected()) {
      const Post = require('../models/Post');
      const post = await Post.findById(id);
      if (!post) return res.status(404).json({ message: 'Post not found' });
      
      post.isHidden = true;
      await post.save();
      
      res.json({ message: 'Post hidden successfully' });
    } else {
      const fakePosts = require('../utils/fakePosts');
      const post = fakePosts.getPostById(id);
      if (post) post.isHidden = true;
      res.json({ message: 'Post hidden successfully' });
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to delete post' });
  }
});

// Get all users
router.get('/users', async (req, res) => {
  try {
    if (db.isConnected()) {
      const User = require('../models/User');
      const users = await User.find()
        .select('-password')
        .sort({ createdAt: -1 });
      res.json(users);
    } else {
      res.json([]);
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to fetch users' });
  }
});

// Block/unblock a user
router.post('/users/:id/block', async (req, res) => {
  try {
    const { id } = req.params;
    const { isBlocked } = req.body;
    
    if (db.isConnected()) {
      const User = require('../models/User');
      const user = await User.findById(id);
      if (!user) return res.status(404).json({ message: 'User not found' });
      
      user.isBlocked = isBlocked;
      await user.save();
      
      res.json({ message: `User ${isBlocked ? 'blocked' : 'unblocked'} successfully` });
    } else {
      res.json({ message: 'User blocked' });
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to block user' });
  }
});

// Get platform statistics
router.get('/stats', async (req, res) => {
  try {
    if (db.isConnected()) {
      const User = require('../models/User');
      const Post = require('../models/Post');
      const Chat = require('../models/Chat');
      
      const totalUsers = await User.countDocuments();
      const totalPosts = await Post.countDocuments();
      const totalChats = await Chat.countDocuments();
      const reportedPosts = await Post.countDocuments({ isReported: true });
      
      res.json({
        totalUsers,
        totalPosts,
        totalChats,
        reportedPosts,
      });
    } else {
      res.json({
        totalUsers: 0,
        totalPosts: 0,
        totalChats: 0,
        reportedPosts: 0,
      });
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to fetch stats' });
  }
});

module.exports = router;
