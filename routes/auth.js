const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const db = require('../db');
const User = require('../models/User');
const fakeDb = require('../utils/fakeDb');

// Register
router.post('/register', async (req, res) => {
  try {
    const { username, password } = req.body;
    if (db.isConnected()) {
      const user = new User({ username, password });
      await user.save();
  const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET || 'secret', { expiresIn: '7d' });
      res.json({ token, user: { id: user._id, username: user.username, role: user.role } });
    } else {
      // fallback to in-memory store
      const user = await fakeDb.createUser({ username, password, role: 'user' });
      const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET || 'secret', { expiresIn: '7d' });
      res.json({ token, user: { id: user.id, username: user.username, role: user.role } });
    }
  } catch (err) {
    console.error(err);
    res.status(400).json({ message: 'Registration failed', error: err.message });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    if (db.isConnected()) {
      const user = await User.findOne({ username });
      if (!user) return res.status(400).json({ message: 'Invalid credentials' });
      const isMatch = await user.comparePassword(password);
      if (!isMatch) return res.status(400).json({ message: 'Invalid credentials' });
      const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET || 'secret', { expiresIn: '7d' });
      res.json({ token, user: { id: user._id, username: user.username, role: user.role } });
    } else {
      const user = await fakeDb.findUserByUsername(username);
      if (!user) return res.status(400).json({ message: 'Invalid credentials' });
      const isMatch = await require('bcryptjs').compare(password, user.password);
      if (!isMatch) return res.status(400).json({ message: 'Invalid credentials' });
      const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET || 'secret', { expiresIn: '7d' });
      res.json({ token, user: { id: user.id, username: user.username, role: user.role } });
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Login failed' });
  }
});

module.exports = router;
