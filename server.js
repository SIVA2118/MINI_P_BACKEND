// server.js
const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const connectDB = require('./config/db');

dotenv.config();
connectDB();

const app = express();
app.use(cors());
app.use(express.json());

// Routes
const authRoutes = require('./routes/auth');
const complaintRoutes = require('./routes/complaints');
const reportsRoutes = require('./routes/reports');
const masterDepartment = require('./routes/master/department');
const masterProgramme = require('./routes/master/programme');
const masterBlock = require('./routes/master/block');
const masterRoom = require('./routes/master/room');
const masterRole = require('./routes/master/role');
const masterUser = require('./routes/master/user');
const complaintTypesRoutes = require('./routes/master/complaintTypes');  // ✅ NEW

// Auth
app.use('/api/auth', authRoutes);

// Complaints & Reports
app.use('/api/complaints', complaintRoutes);
app.use('/api/reports', reportsRoutes);

// Master screens (SuperAdmin protected inside routes)
app.use('/api/master/departments', masterDepartment);
app.use('/api/master/programmes', masterProgramme);
app.use('/api/master/blocks', masterBlock);
app.use('/api/master/rooms', masterRoom);
app.use('/api/master/roles', masterRole);
app.use('/api/master/users', masterUser);
app.use('/api/master/complaint-types', complaintTypesRoutes); // ✅ NEW

const PORT = process.env.PORT || 5000;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`✅ Server started on http://0.0.0.0:${PORT}`);
});

