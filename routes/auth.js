// routes/auth.js
const express = require('express');
const router = express.Router();
const User = require('../models/User');
const generateToken = require('../utils/generateToken');
const authMiddleware = require('../middleware/authMiddleware');

// Register
// Special behavior:
// - If there are NO users in DB, this route allows creating the first user (SuperAdmin).
// - If users exist, only an authenticated SuperAdmin can create new users via this route.
router.post('/register', authMiddlewareOptional, async (req, res) => {
  try {
    // helper to optionally authenticate - defined below
    const { username, phone, email, password, role, department, programme } = req.body;
    if (!username || !phone || !email || !password || !role) {
      return res.status(400).json({ message: 'Missing required fields' } );
    }

    const exist = await User.findOne({ email });
    if (exist) return res.status(400).json({ message: 'User with this email already exists' });

    const usersCount = await User.countDocuments();
    // if users exist, ensure requester is SuperAdmin
    if (usersCount > 0) {
  if (!req.user || req.user.role !== 'SuperAdmin') {
    return res.status(403).json({ message: 'Only SuperAdmin can create users' });
  }
}
 else {
      // creating first user - require role be SuperAdmin to avoid accidental normal user as first user
      if (role !== 'SuperAdmin') {
        return res.status(400).json({ message: 'The first user must be SuperAdmin' });
      }
    }

    const user = new User({ username, phone, email, password, role, department, programme });
    await user.save();
    const token = generateToken(user._id);
    res.status(201).json({ user: { id: user._id, username: user.username, email: user.email, role: user.role }, token });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: 'Provide email and password' });

    const user = await User.findOne({ email });
    if (!user) return res.status(401).json({ message: 'Invalid credentials' });

    const matched = await user.matchPassword(password);
    if (!matched) return res.status(401).json({ message: 'Invalid credentials' });

    const token = generateToken(user._id);
    res.json({ user: { id: user._id, username: user.username, email: user.email, role: user.role }, token });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;

/**
 * Helper middleware to optionally authenticate.
 * If Authorization header present, validate token and attach req.user.
 * Otherwise continue without req.user.
 */
async function authMiddlewareOptional(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader) return next();
  const token = authHeader.startsWith('Bearer') ? authHeader.split(' ')[1] : null;
  if (!token) return next();
  try {
    const jwt = require('jsonwebtoken');
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await require('../models/User').findById(decoded.id).select('-password');
    if (user) req.user = user;
    next();
  } catch (err) {
    // ignore invalid token for optional flow
    next();
  }
}
