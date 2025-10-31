const mongoose = require('mongoose');
let connected = false;

async function connect(uri) {
  try {
    await mongoose.connect(uri, { useNewUrlParser: true, useUnifiedTopology: true });
    connected = true;
    console.log('MongoDB connected');
  } catch (err) {
    connected = false;
    console.error('MongoDB connection error:', err.message);
  }
}

function isConnected() {
  return connected;
}

module.exports = { connect, isConnected, mongoose };
