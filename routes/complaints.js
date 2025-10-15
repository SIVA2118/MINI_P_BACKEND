// routes/complaints.js
const express = require('express');
const router = express.Router();
const Complaint = require('../models/Complaint');
const auth = require('../middleware/authMiddleware');
const role = require('../middleware/roleMiddleware');
const User = require('../models/User');

// ✅ Create complaint - User & SuperAdmin can create
router.post('/', auth, async (req, res) => {
  try {
    const allowed = ['68a22353a77d5c33835893a2', 'SuperAdmin'];
    if (!allowed.includes(req.user.role)) {
      return res.status(403).json({ message: 'Only Users or SuperAdmin can create complaints' });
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

// List complaints - depends on role
router.get('/', auth, async (req, res) => {
  try {
    const { page = 1, limit = 50 } = req.query;
    let query = {};

    if (req.user.role === 'SuperAdmin') {
      query = {}; // all
    } else if (req.user.role === '68a22353a77d5c33835893a2') {
      query = { user: req.user._id }; // only own
    } else {
      // technicians/staff: only assigned to them
      query = { assignedTo: req.user._id };
    }

    const items = await Complaint.find(query)
      .populate('user', 'username email role')
      .populate('assignedTo', 'username email role')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    res.json(items);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Get complaint details
router.get('/:id', auth, async (req, res) => {
  try {
    const c = await Complaint.findById(req.params.id).populate('user assignedTo');
    if (!c) return res.status(404).json({ message: 'Complaint not found' });

    // access check
    if (req.user.role === 'SuperAdmin') return res.json(c);
    if (req.user.role === '68a22353a77d5c33835893a2' && c.user._id.toString() === req.user._id.toString()) return res.json(c);
    if (c.assignedTo && c.assignedTo._id.toString() === req.user._id.toString()) return res.json(c);

    return res.status(403).json({ message: 'Access denied' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Assign complaint - SuperAdmin only
router.patch('/:id/assign', auth, role('SuperAdmin'), async (req, res) => {
  try {
    const { assigneeId } = req.body;
    const user = await User.findById(assigneeId);
    if (!user) return res.status(404).json({ message: 'Assignee not found' });

    const complaint = await Complaint.findByIdAndUpdate(req.params.id, { assignedTo: assigneeId, status: 'Assigned' }, { new: true })
      .populate('assignedTo', 'username role email');
    res.json(complaint);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Change status - Staff (assigned) can update status; SuperAdmin also allowed
router.patch('/:id/status', auth, async (req, res) => {
  try {
    const { status } = req.body;
    if (!status) return res.status(400).json({ message: 'Provide status' });

    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) return res.status(404).json({ message: 'Not found' });

    if (req.user.role === 'SuperAdmin') {
      complaint.status = status;
    } else {
      // technician/staff must be assigned to this complaint to change status
      if (!complaint.assignedTo || complaint.assignedTo.toString() !== req.user._id.toString()) {
        return res.status(403).json({ message: 'Only assigned staff can change status' });
      }
      complaint.status = status;
    }
    await complaint.save();
    const popped = await Complaint.findById(complaint._id).populate('assignedTo user', 'username email role');
    res.json(popped);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Dashboard totals (counts) - accessible to all roles but results filtered
router.get('/dashboard/stats', auth, async (req, res) => {
  try {
    let match = {};
    if (req.user.role === '68a22353a77d5c33835893a2') {
      match = { user: req.user._id };
    } else if (req.user.role !== 'SuperAdmin') {
      // non-superadmin staff see only assigned
      match = { assignedTo: req.user._id };
    }

    const total = await Complaint.countDocuments(match);
    const pending = await Complaint.countDocuments({ ...match, status: 'Pending' });
    const assigned = await Complaint.countDocuments({ ...match, status: 'Assigned' });
    const closed = await Complaint.countDocuments({ ...match, status: 'Completed' });

    res.json({ total, pending, assigned, closed });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;
