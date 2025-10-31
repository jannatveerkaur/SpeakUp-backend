const express = require('express');
const router = express.Router();
const db = require('../db');
const mongoose = require('mongoose');
const Post = require('../models/Post');
const fakePosts = require('../utils/fakePosts');

// Create post
router.post('/', async (req, res) => {
  try {
    const { content, imageURL, userId, anonymousUser, topic } = req.body;
    if (db.isConnected()) {
      // When connected to MongoDB, `user` must be a valid ObjectId. If the frontend
      // sends a plain username (from localStorage in in-memory mode), avoid casting
      // it to ObjectId and use `anonymousUser` instead.
      const postData = {
        content,
        imageURL,
        anonymousUser,
        topic: topic || 'general'
      };

      if (userId && mongoose.isValidObjectId(userId)) {
        postData.user = userId;
      } else if (!anonymousUser && userId) {
        // If no explicit anonymousUser provided, but userId exists (e.g., username),
        // store it in anonymousUser so it shows on the post.
        postData.anonymousUser = userId;
      }

      const post = new Post(postData);
      await post.save();
      res.json(post);
    } else {
      const post = fakePosts.createPost({ content, imageURL, user: userId, anonymousUser, topic });
      res.json(post);
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to create post' });
  }
});

// Get all posts with optional filtering
router.get('/', async (req, res) => {
  try {
    const { topic, search } = req.query;
    
    if (db.isConnected()) {
      let query = { isHidden: false };
      
      if (topic && topic !== 'all') {
        query.topic = topic;
      }
      
      if (search) {
        query.content = { $regex: search, $options: 'i' };
      }
      
      const posts = await Post.find(query).sort({ createdAt: -1 }).limit(100);
      res.json(posts);
    } else {
      const posts = fakePosts.getPosts({ topic });
      res.json(posts);
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to fetch posts' });
  }
});

// Get single post by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    if (db.isConnected()) {
      const post = await Post.findById(id);
      if (!post) return res.status(404).json({ message: 'Post not found' });
      res.json(post);
    } else {
      const post = fakePosts.getPostById(id);
      if (!post) return res.status(404).json({ message: 'Post not found' });
      res.json(post);
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to fetch post' });
  }
});

// Add reaction to post
router.post('/:id/react', async (req, res) => {
  try {
    const { id } = req.params;
    const { reactionType, userId } = req.body; // reactionType: 'heart', 'support', 'hug'
    
    if (db.isConnected()) {
      const post = await Post.findById(id);
      if (!post) return res.status(404).json({ message: 'Post not found' });
      // Validate reaction type
      const validReactions = ['heart', 'support', 'hug'];
      if (!validReactions.includes(reactionType)) {
        return res.status(400).json({ message: 'Invalid reaction type' });
      }

      // Ensure structures exist
      post.reactions = post.reactions || { heart: 0, support: 0, hug: 0 };
      post.reactedBy = post.reactedBy || { heart: [], support: [], hug: [] };
      post.reactedByAnonymous = post.reactedByAnonymous || { heart: [], support: [], hug: [] };

      const isObjectId = mongoose.isValidObjectId(userId);

      if (isObjectId) {
        // Compare as strings to handle ObjectId instances
        const already = (post.reactedBy[reactionType] || []).some(r => String(r) === String(userId));
        if (!already) {
          post.reactions[reactionType] = (post.reactions[reactionType] || 0) + 1;
          post.reactedBy[reactionType].push(mongoose.Types.ObjectId(userId));
          await post.save();
        }
      } else {
        // Anonymous/string user id
        const already = (post.reactedByAnonymous[reactionType] || []).includes(userId);
        if (!already) {
          post.reactions[reactionType] = (post.reactions[reactionType] || 0) + 1;
          post.reactedByAnonymous[reactionType].push(userId);
          await post.save();
        }
      }
      
      res.json(post);
    } else {
      const post = fakePosts.addReaction(id, reactionType, userId);
      if (!post) return res.status(404).json({ message: 'Post not found' });
      res.json(post);
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to add reaction' });
  }
});

// Report a post
router.post('/:id/report', async (req, res) => {
  try {
    const { id } = req.params;
    const { reason, userId } = req.body;
    
    if (db.isConnected()) {
      const post = await Post.findById(id);
      if (!post) return res.status(404).json({ message: 'Post not found' });
      
      post.isReported = true;
      await post.save();
      
      // Create report entry
      const Report = require('../models/Report');
      const report = new Report({ post: id, reportedBy: userId, reason });
      await report.save();
      
      res.json({ message: 'Post reported successfully' });
    } else {
      const post = fakePosts.reportPost(id);
      if (!post) return res.status(404).json({ message: 'Post not found' });
      res.json({ message: 'Post reported successfully' });
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to report post' });
  }
});

// Delete a post (soft delete when DB is connected)
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { userId } = req.body || {};

    if (!userId) return res.status(403).json({ message: 'Not authorized' });

    if (db.isConnected()) {
      const post = await Post.findById(id);
      if (!post) return res.status(404).json({ message: 'Post not found' });
      if (post.user && String(post.user) !== String(userId)) {
        return res.status(403).json({ message: 'You can delete only your own posts' });
      }
      post.isHidden = true;
      await post.save();
      return res.json({ message: 'Post deleted' });
    } else {
      const result = fakePosts.deletePost(id, userId);
      if (!result.ok && result.reason === 'not-found') {
        return res.status(404).json({ message: 'Post not found' });
      }
      if (!result.ok && result.reason === 'forbidden') {
        return res.status(403).json({ message: 'You can delete only your own posts' });
      }
      return res.json({ message: 'Post deleted' });
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to delete post' });
  }
});

module.exports = router;
