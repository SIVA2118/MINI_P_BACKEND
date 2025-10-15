// routes/master/blockRoutes.js
const express = require('express');
const router = express.Router();
const Block = require('../../models/Block');
const auth = require('../../middleware/authMiddleware');
const role = require('../../middleware/roleMiddleware');

// 📌 List blocks
router.get('/', auth, async (req, res) => {
  try {
    const items = await Block.find()
      .populate('department', 'name')
      .populate('programme', 'name');
    res.json(items);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// 📌 Get by id
router.get('/:id', auth, async (req, res) => {
  try {
    const item = await Block.findById(req.params.id)
      .populate('department', 'name')
      .populate('programme', 'name');
    if (!item) return res.status(404).json({ message: 'Block not found' });
    res.json(item);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// 📌 Create (SuperAdmin only)
router.post('/', auth, role('SuperAdmin'), async (req, res) => {
  try {
    console.log("📥 Incoming Block Body:", req.body);

    const b = new Block({
      blockName: req.body.blockName,
      department: req.body.department,
      programme: req.body.programme,
    });

    await b.save();
    res.status(201).json(b);
  } catch (err) {
    console.error("❌ Block Save Error:", err);
    res.status(400).json({ message: err.message });
  }
});

// 📌 Update (SuperAdmin only)
router.put('/:id', auth, role('SuperAdmin'), async (req, res) => {
  try {
    console.log("📥 Updating Block:", req.params.id, req.body);

    const item = await Block.findByIdAndUpdate(
      req.params.id,
      {
        blockName: req.body.blockName,
        department: req.body.department,
        programme: req.body.programme,
      },
      { new: true, runValidators: true }
    );

    if (!item) return res.status(404).json({ message: 'Block not found' });
    res.json(item);
  } catch (err) {
    console.error("❌ Block Update Error:", err);
    res.status(400).json({ message: err.message });
  }
});

// 📌 Delete
router.delete('/:id', auth, role('SuperAdmin'), async (req, res) => {
  try {
    await Block.findByIdAndDelete(req.params.id);
    res.json({ message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
