// routes/reports.js
const express = require('express');
const router = express.Router();
const Complaint = require('../models/Complaint');
const auth = require('../middleware/authMiddleware');
const role = require('../middleware/roleMiddleware');
const mongoose = require('mongoose');

// Only SuperAdmin can access reports
router.get('/', auth, role('SuperAdmin'), async (req, res) => {
  try {
    // Filters: department, programme, complaintType, status, assignee
    const { complaintType, status, assignee, fromDate, toDate } = req.query;

    const filter = {};
    if (complaintType) filter.complaintType = complaintType;
    if (status) filter.status = status;
    if (assignee && mongoose.Types.ObjectId.isValid(assignee)) filter.assignedTo = assignee;
    if (fromDate || toDate) {
      filter.createdAt = {};
      if (fromDate) filter.createdAt.$gte = new Date(fromDate);
      if (toDate) filter.createdAt.$lte = new Date(toDate);
    }

    const results = await Complaint.find(filter)
      .populate('user assignedTo', 'username email role')
      .sort({ createdAt: -1 });

    res.json({ count: results.length, results });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;
