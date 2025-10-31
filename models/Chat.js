const mongoose = require('mongoose');

const ChatSchema = new mongoose.Schema({
  // Either a user ObjectId or anonymous string identifier for sender/receiver
  sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  senderAnonymous: { type: String },
  receiver: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  receiverAnonymous: { type: String },
  message: { type: String, required: true },
  read: { type: Boolean, default: false },
  room: { type: String, required: true }, // chat room identifier
}, { timestamps: true });

// Index for efficient room queries
ChatSchema.index({ room: 1, createdAt: -1 });

module.exports = mongoose.model('Chat', ChatSchema);
