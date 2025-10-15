// routes/master/complaintTypes.js
const express = require('express');
const router = express.Router();
const ComplaintType = require('../../models/ComplaintType');
const auth = require('../../middleware/authMiddleware');
const role = require('../../middleware/roleMiddleware');

// 📌 List all complaint types (authenticated users)
router.get('/', auth, async (req, res) => {
  try {
    const items = await ComplaintType.find();
    res.json(items);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// 📌 Get complaint type by ID (authenticated users)
router.get('/:id', auth, async (req, res) => {
  try {
    const item = await ComplaintType.findById(req.params.id);
    if (!item) return res.status(404).json({ message: 'Complaint type not found' });
    res.json(item);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// 📌 Create complaint type (SuperAdmin only)
router.post('/', auth, role('SuperAdmin'), async (req, res) => {
  try {
    const { name } = req.body;
    const type = new ComplaintType({ name });
    await type.save();
    res.status(201).json(type);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// 📌 Update complaint type (SuperAdmin only)
router.put('/:id', auth, role('SuperAdmin'), async (req, res) => {
  try {
    const item = await ComplaintType.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!item) return res.status(404).json({ message: 'Complaint type not found' });
    res.json(item);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// 📌 Delete complaint type (SuperAdmin only)
router.delete('/:id', auth, role('SuperAdmin'), async (req, res) => {
  try {
    await ComplaintType.findByIdAndDelete(req.params.id);
    res.json({ message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
