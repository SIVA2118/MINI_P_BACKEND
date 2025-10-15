// routes/master/programme.js
const express = require('express');
const router = express.Router();
const Programme = require('../../models/Programme');
const auth = require('../../middleware/authMiddleware');
const role = require('../../middleware/roleMiddleware');

// 📌 List all programmes (authenticated users)
router.get('/', auth, async (req, res) => {
  try {
    // populate department so frontend can show deptName
    const items = await Programme.find().populate('department');
    res.json(items);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// 📌 Get programme by ID (authenticated users)
router.get('/:id', auth, async (req, res) => {
  try {
    const item = await Programme.findById(req.params.id).populate('department');
    if (!item) return res.status(404).json({ message: 'Programme not found' });
    res.json(item);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// 📌 Create new programme (SuperAdmin only)
router.post('/', auth, role('SuperAdmin'), async (req, res) => {
  try {
    const { programmeName, shortName, department } = req.body;

    if (!department) {
      return res.status(400).json({ message: "Department is required" });
    }

    const p = new Programme({
      programmeName,
      shortName,
      department   // ✅ save department
    });

    await p.save();
    res.status(201).json(p);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// 📌 Update programme (SuperAdmin only)
router.put('/:id', auth, role('SuperAdmin'), async (req, res) => {
  try {
    const item = await Programme.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    ).populate('department');
    if (!item) return res.status(404).json({ message: 'Programme not found' });
    res.json(item);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// 📌 Delete programme (SuperAdmin only)
router.delete('/:id', auth, role('SuperAdmin'), async (req, res) => {
  try {
    await Programme.findByIdAndDelete(req.params.id);
    res.json({ message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
