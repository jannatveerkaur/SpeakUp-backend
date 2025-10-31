const express = require('express');
const router = express.Router();
const db = require('../db');
const Mood = require('../models/Mood');
const mongoose = require('mongoose');

// In-memory fallback for moods
const moods = [];

// Record a mood
router.post('/', async (req, res) => {
  try {
    const { userId, mood, note } = req.body;
    const date = new Date();
    date.setHours(0, 0, 0, 0); // Start of day

    if (db.isConnected()) {
      // Determine whether userId is a valid ObjectId (registered user)
      const isObjectId = mongoose.isValidObjectId(userId);

      // Build query depending on whether userId is an ObjectId or anonymous string
      const query = isObjectId ? { user: userId, date } : { anonymousUser: userId, date };

      // Check if mood already exists for today
      let moodEntry = await Mood.findOne(query);

      if (moodEntry) {
        moodEntry.mood = mood;
        moodEntry.note = note || '';
        await moodEntry.save();
      } else {
        const doc = isObjectId ? { user: userId, mood, note, date } : { anonymousUser: userId, mood, note, date };
        moodEntry = new Mood(doc);
        await moodEntry.save();
      }

      res.json(moodEntry);
    } else {
      // In-memory fallback
      const existing = moods.findIndex(m => m.userId === userId && m.date === date.toISOString());
      
      const moodEntry = {
        id: moods.length + 1,
        userId,
        mood,
        note: note || '',
        date: date.toISOString(),
        createdAt: new Date().toISOString(),
      };
      
      if (existing >= 0) {
        moods[existing] = moodEntry;
      } else {
        moods.push(moodEntry);
      }
      
      res.json(moodEntry);
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to record mood' });
  }
});

// Get mood history for a user
router.get('/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const { days = 30 } = req.query;
    
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(days));

    if (db.isConnected()) {
      const isObjectId = mongoose.isValidObjectId(userId);
      const query = isObjectId ? { user: userId, date: { $gte: startDate } } : { anonymousUser: userId, date: { $gte: startDate } };

      const moodHistory = await Mood.find(query).sort({ date: 1 });

      res.json(moodHistory);
    } else {
      // In-memory fallback
      const moodHistory = moods.filter(m => 
        m.userId === userId && new Date(m.date) >= startDate
      ).sort((a, b) => new Date(a.date) - new Date(b.date));
      
      res.json(moodHistory);
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to fetch mood history' });
  }
});

module.exports = router;
