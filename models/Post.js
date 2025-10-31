const mongoose = require('mongoose');

const PostSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  anonymousUser: { type: String }, // for anonymous posts
  content: { type: String, required: true },
  imageURL: { type: String },
  topic: { 
    type: String, 
    enum: ['stress', 'loneliness', 'motivation', 'anxiety', 'relationships', 'general'], 
    default: 'general' 
  },
  reactions: {
    heart: { type: Number, default: 0 },
    support: { type: Number, default: 0 },
    hug: { type: Number, default: 0 },
  },
  // Track who reacted per reaction type. Use ObjectId refs when available
  // and parallel anonymous arrays for string ids (dev / anonymous users).
  reactedBy: {
    heart: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User', default: [] }],
    support: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User', default: [] }],
    hug: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User', default: [] }],
  },
  reactedByAnonymous: {
    heart: [{ type: String, default: [] }],
    support: [{ type: String, default: [] }],
    hug: [{ type: String, default: [] }],
  },
  isReported: { type: Boolean, default: false },
  isHidden: { type: Boolean, default: false },
}, { timestamps: true });

module.exports = mongoose.model('Post', PostSchema);
