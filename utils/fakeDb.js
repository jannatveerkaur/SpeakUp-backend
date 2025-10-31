const bcrypt = require('bcryptjs');

// Simple in-memory store for users. Not persistent — for development only.
const users = [
  // Pre-populate with some counselors for testing
  {
    id: 'counselor1',
    username: 'Dr. Sarah',
    password: '$2a$10$dummyhash',
    role: 'counselor',
    isBlocked: false,
  },
  {
    id: 'counselor2',
    username: 'Dr. John',
    password: '$2a$10$dummyhash',
    role: 'counselor',
    isBlocked: false,
  },
  {
    id: 'counselor3',
    username: 'Dr. Emily',
    password: '$2a$10$dummyhash',
    role: 'counselor',
    isBlocked: false,
  },
];

async function createUser({ username, password, role = 'user' }) {
  const salt = await bcrypt.genSalt(10);
  const hash = await bcrypt.hash(password, salt);
  const user = { id: users.length + 1, username, password: hash, role, isBlocked: false };
  users.push(user);
  return { id: user.id, username: user.username, role: user.role, password: user.password };
}

async function findUserByUsername(username) {
  return users.find((u) => u.username === username) || null;
}

function getCounselors() {
  return users.filter((u) => u.role === 'counselor' && !u.isBlocked)
    .map(u => ({ _id: u.id, username: u.username, role: u.role }));
}

module.exports = { createUser, findUserByUsername, getCounselors };
