const express = require('express');
const router = express.Router();
const Complaint = require('../models/Complaint');
const auth = require('../middleware/authMiddleware');
const User = require('../models/User');

// 📌 Create complaint - User & SuperAdmin can create
router.post('/', auth, async (req, res) => {
  try {
    // Dynamic allowed roles for creation
    const allowedCreateRoles = [req.user.role, 'SuperAdmin'];

    if (!allowedCreateRoles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Only certain roles can create complaints' });
    }

    const { title, description, blockName, roomNumber, complaintType, remarks, attachment } = req.body;

    if (!title || !description || !blockName || !roomNumber || !complaintType) {
      return res.status(400).json({
        message: 'Missing required fields: title, description, blockName, roomNumber, complaintType'
      });
    }

    const complaint = new Complaint({
      title,
      description,
      blockName,
      roomNumber,
      complaintType,
      remarks,
      attachment,
      user: req.user._id
    });

    await complaint.save();
    res.status(201).json(complaint);
  } catch (err) {
    console.error('Error creating complaint:', err);
    res.status(500).json({ message: err.message });
  }
});

// 📌 List complaints - filtered by role
router.get('/', auth, async (req, res) => {
  try {
    const { page = 1, limit = 50 } = req.query;
    let query = {};

    if (req.user.role === 'SuperAdmin') {
      query = {}; // all complaints
    } else if (req.user.role === req.user.role) {
      query = { user: req.user._id }; // only own complaints
    } else {
      // staff/technician: only complaints assigned to them
      query = { assignedTo: req.user._id };
    }

    const items = await Complaint.find(query)
      .populate('user', 'username email role')
      .populate('assignedTo', 'username email role')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    res.json(items);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// 📌 Get complaint by ID - access depends on role
router.get('/:id', auth, async (req, res) => {
  try {
    const complaint = await Complaint.findById(req.params.id)
      .populate('user', 'username email role')
      .populate('assignedTo', 'username email role');

    if (!complaint) return res.status(404).json({ message: 'Complaint not found' });

    if (req.user.role === 'SuperAdmin') return res.json(complaint);
    if (req.user.role === 'user' && complaint.user._id.toString() === req.user._id.toString()) return res.json(complaint);
    if (complaint.assignedTo && complaint.assignedTo._id.toString() === req.user._id.toString()) return res.json(complaint);

    return res.status(403).json({ message: 'Access denied' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// 📌 Assign complaint - SuperAdmin only
router.patch('/:id/assign', auth, async (req, res) => {
  try {
    if (req.user.role !== 'SuperAdmin') {
      return res.status(403).json({ message: 'Only SuperAdmin can assign complaints' });
    }

    const { assigneeId } = req.body;
    const user = await User.findById(assigneeId);
    if (!user) return res.status(404).json({ message: 'Assignee not found' });

    const complaint = await Complaint.findByIdAndUpdate(
      req.params.id,
      { assignedTo: assigneeId, status: 'Assigned' },
      { new: true }
    ).populate('assignedTo', 'username role email');

    res.json(complaint);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// 📌 Change complaint status - Staff (assigned) & SuperAdmin
router.patch('/:id/status', auth, async (req, res) => {
  try {
    const { status } = req.body;
    if (!status) return res.status(400).json({ message: 'Provide status' });

    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) return res.status(404).json({ message: 'Complaint not found' });

    if (req.user.role === 'SuperAdmin') {
      complaint.status = status;
    } else {
      if (!complaint.assignedTo || complaint.assignedTo.toString() !== req.user._id.toString()) {
        return res.status(403).json({ message: 'Only assigned staff can change status' });
      }
      complaint.status = status;
    }

    await complaint.save();
    const updated = await Complaint.findById(complaint._id)
      .populate('assignedTo user', 'username email role');
    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// 📌 Dashboard counts (total, pending, assigned, completed)
router.get('/dashboard/stats', auth, async (req, res) => {
  try {
    let match = {};
    if (req.user.role === 'user') {
      match = { user: req.user._id };
    } else if (req.user.role !== 'SuperAdmin') {
      match = { assignedTo: req.user._id };
    }

    const total = await Complaint.countDocuments(match);
    const pending = await Complaint.countDocuments({ ...match, status: 'Pending' });
    const assigned = await Complaint.countDocuments({ ...match, status: 'Assigned' });
    const closed = await Complaint.countDocuments({ ...match, status: 'Completed' });

    res.json({ total, pending, assigned, closed });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
