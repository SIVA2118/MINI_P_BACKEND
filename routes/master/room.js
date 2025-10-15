// routes/master/roomRoutes.js
const express = require('express');
const router = express.Router();
const Room = require('../../models/Room');
const auth = require('../../middleware/authMiddleware');
const role = require('../../middleware/roleMiddleware');

// 📌 List rooms (all users)
router.get('/', auth, async (req, res) => {
  try {
    const items = await Room.find()
      .populate('department', 'name')
      .populate('programme', 'name')
      .populate('block', 'blockName');
    res.json(items);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// 📌 Get room by id (all users)
router.get('/:id', auth, async (req, res) => {
  try {
    const item = await Room.findById(req.params.id)
      .populate('department', 'name')
      .populate('programme', 'name')
      .populate('block', 'blockName');
    if (!item) return res.status(404).json({ message: 'Room not found' });
    res.json(item);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// 📌 Create (SuperAdmin only)
router.post('/', auth, role('SuperAdmin'), async (req, res) => {
  try {
    console.log("📥 Incoming Room Body:", req.body);

    const room = new Room({
      roomNumber: req.body.roomNumber,
      department: req.body.department,
      programme: req.body.programme,
      block: req.body.block,
    });

    await room.save();
    res.status(201).json(room);
  } catch (err) {
    console.error("❌ Room Save Error:", err);
    res.status(400).json({ message: err.message });
  }
});

// 📌 Update (SuperAdmin only)
router.put('/:id', auth, role('SuperAdmin'), async (req, res) => {
  try {
    console.log("📥 Updating Room:", req.params.id, req.body);

    const item = await Room.findByIdAndUpdate(
      req.params.id,
      {
        roomNumber: req.body.roomNumber,
        department: req.body.department,
        programme: req.body.programme,
        block: req.body.block,
      },
      { new: true, runValidators: true }
    );

    if (!item) return res.status(404).json({ message: 'Room not found' });
    res.json(item);
  } catch (err) {
    console.error("❌ Room Update Error:", err);
    res.status(400).json({ message: err.message });
  }
});

// 📌 Delete (SuperAdmin only)
router.delete('/:id', auth, role('SuperAdmin'), async (req, res) => {
  try {
    await Room.findByIdAndDelete(req.params.id);
    res.json({ message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
