// routes/master/user.js
const express = require('express');
const router = express.Router();
const User = require('../../models/User');
const auth = require('../../middleware/authMiddleware');
const role = require('../../middleware/roleMiddleware');

// All routes protected: only SuperAdmin
router.use(auth, role('SuperAdmin'));

// Allowed roles (use all lowercase for consistency)
const allowedRoles = ['superadmin', 'admin', 'staff', 'user', 'employee'];

// ✅ Create user (alternate to /api/auth/register)
router.post('/', async (req, res) => {
  try {
    let { username, phone, email, password, role: roleName, department, programme } = req.body;

    // Basic validation
    if (!username || !phone || !email || !password || !roleName) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    // ✅ Support both string role name and role ObjectId
let roleValue = roleName;

// If roleValue is an ObjectId, skip text validation
if (typeof roleValue === "string" && roleValue.length < 20) {
  roleValue = roleValue.trim().toLowerCase();
  if (!allowedRoles.includes(roleValue)) {
    return res.status(400).json({ message: 'Invalid role' });
  }
}


    // Check if user already exists
    const exist = await User.findOne({ email });
    if (exist) {
      return res.status(400).json({ message: 'Email already used' });
    }

    // Create and save user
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
    console.error('Error creating user:', err.message);
    res.status(500).json({ message: err.message });
  }
});

// ✅ Get all users
router.get('/', async (req, res) => {
  try {
    const users = await User.find()
      .select('-password')
      .populate('department programme');
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ✅ Get single user
router.get('/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .select('-password')
      .populate('department programme');

    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ✅ Update user
router.put('/:id', async (req, res) => {
  try {
    const data = req.body;

    // Prevent direct password change here
    if (data.password) delete data.password;

    // Normalize and validate role if provided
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
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ✅ Delete user
router.delete('/:id', async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({ message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
