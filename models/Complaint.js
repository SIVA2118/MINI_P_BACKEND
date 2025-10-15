// models/Complaint.js
const mongoose = require('mongoose');

const complaintSchema = new mongoose.Schema({
  title: { type: String, required: true }, // short heading for the complaint
  description: { type: String, required: true }, // detailed explanation

  blockName: { type: String, required: true },
  roomNumber: { type: String, required: true },
  complaintType: { type: String, required: true }, // PC Hardware, PC Software, Network...
  remarks: { type: String },
  attachment: { type: String }, // store URL or filename
  status: { 
    type: String, 
    enum: ['Pending', 'Assigned', 'In-Progress', 'On-Hold', 'Completed'], 
    default: 'Pending' 
  },
  assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }, // creator
}, { timestamps: true });

module.exports = mongoose.model('Complaint', complaintSchema);
