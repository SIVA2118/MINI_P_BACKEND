// routes/master/department.js
const express = require('express');
const router = express.Router();
const Department = require('../../models/Department');
const auth = require('../../middleware/authMiddleware');
const role = require('../../middleware/roleMiddleware');

// 📌 List (ALL authenticated users can read)
router.get('/', auth, async (req, res) => {
  try {
    const items = await Department.find();
    res.json(items);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// 📌 Get by ID (ALL authenticated users can read)
router.get('/:id', auth, async (req, res) => {
  try {
    const item = await Department.findById(req.params.id);
    if (!item) return res.status(404).json({ message: 'Department not found' });
    res.json(item);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// 📌 Create (SuperAdmin only)
router.post('/', auth, role('SuperAdmin'), async (req, res) => {
  try {
    const { departmentName, shortName } = req.body;
    const d = new Department({ departmentName, shortName });
    await d.save();
    res.status(201).json(d);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// 📌 Update (SuperAdmin only)
router.put('/:id', auth, role('SuperAdmin'), async (req, res) => {
  try {
    const item = await Department.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!item) return res.status(404).json({ message: 'Department not found' });
    res.json(item);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// 📌 Delete (SuperAdmin only)
router.delete('/:id', auth, role('SuperAdmin'), async (req, res) => {
  try {
    await Department.findByIdAndDelete(req.params.id);
    res.json({ message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
