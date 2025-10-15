// models/Department.js
const mongoose = require('mongoose');

const departmentSchema = new mongoose.Schema({
  departmentName: { type: String, required: true },
  shortName: { type: String, required: true }
}, { timestamps: true });

module.exports = mongoose.model('Department', departmentSchema);
