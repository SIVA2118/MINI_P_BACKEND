// routes/master/user.js
const express = require('express');
const router = express.Router();
const User = require('../../models/User');
const auth = require('../../middleware/authMiddleware');
const role = require('../../middleware/roleMiddleware');

// All routes protected: only SuperAdmin
router.use(auth, role('SuperAdmin'));

// Allowed roles
const allowedRoles = ['SuperAdmin', 'admin', 'staff', 'user','employee'];

// Create user (alternate to /api/auth/register)
router.post('/', async (req, res) => {
  try {
    let { username, phone, email, password, role: roleName, department, programme } = req.body;

    if (!username || !phone || !email || !password || !roleName) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    // Normalize role
    roleName = roleName.trim().toLowerCase();

    // Validate role
    if (!allowedRoles.includes(roleName)) {
      return res.status(400).json({ message: 'Invalid role' });
    }

    const exist = await User.findOne({ email });
    if (exist) return res.status(400).json({ message: 'Email already used' });

    const user = new User({
      username,
      phone,
      email,
      password,
      role: roleName,
      department,
      programme,
    });

    await user.save();

    res.status(201).json({
      id: user._id,
      username: user.username,
      email: user.email,
      role: user.role,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get all users
router.get('/', async (req, res) => {
  const users = await User.find()
    .select('-password')
    .populate('department programme');
  res.json(users);
});

// Get single user
router.get('/:id', async (req, res) => {
  const user = await User.findById(req.params.id)
    .select('-password')
    .populate('department programme');
  if (!user) return res.status(404).json({ message: 'User not found' });
  res.json(user);
});

// Update user
router.put('/:id', async (req, res) => {
  const data = req.body;

  // Prevent direct password changes here
  if (data.password) delete data.password;

  // Normalize role if provided
  if (data.role) {
    data.role = data.role.trim().toLowerCase();
    if (!allowedRoles.includes(data.role)) {
      return res.status(400).json({ message: 'Invalid role' });
    }
  }

  const user = await User.findByIdAndUpdate(req.params.id, data, {
    new: true,
  }).select('-password');

  if (!user) return res.status(404).json({ message: 'User not found' });

  res.json(user);
});

// Delete user
router.delete('/:id', async (req, res) => {
  const user = await User.findByIdAndDelete(req.params.id);
  if (!user) return res.status(404).json({ message: 'User not found' });
  res.json({ message: 'Deleted' });
});

module.exports = router;
