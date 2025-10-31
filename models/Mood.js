const mongoose = require('mongoose');

const MoodSchema = new mongoose.Schema({
  // Either a registered user reference or an anonymousUser string
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  anonymousUser: { type: String },
  date: { type: Date, required: true, default: Date.now },
  mood: { 
    type: String, 
    enum: ['happy', 'sad', 'angry', 'calm', 'anxious'], 
    required: true 
  },
  note: { type: String, maxlength: 500 },
}, { timestamps: true });

// Indexes to ensure one mood entry per (user or anonymousUser) per day
MoodSchema.index({ user: 1, date: 1 });
MoodSchema.index({ anonymousUser: 1, date: 1 });

module.exports = mongoose.model('Mood', MoodSchema);
