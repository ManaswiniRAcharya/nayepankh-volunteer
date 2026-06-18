const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { Parser } = require('json2csv');
const Admin = require('../models/Admin');
const Volunteer = require('../models/Volunteer');
const auth = require('../middleware/authMiddleware');

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const admin = await Admin.findOne({ email });
    if (!admin) return res.status(400).json({ message: 'Invalid credentials' });
    const match = await bcrypt.compare(password, admin.password);
    if (!match) return res.status(400).json({ message: 'Invalid credentials' });
    const token = jwt.sign({ id: admin._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
    res.json({ token });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get all volunteers (protected)
router.get('/volunteers', auth, async (req, res) => {
  try {
    const volunteers = await Volunteer.find().sort({ joinedAt: -1 });
    res.json(volunteers);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Update status (protected)
router.patch('/volunteers/:id/status', auth, async (req, res) => {
  try {
    const { status } = req.body;
    const volunteer = await Volunteer.findByIdAndUpdate(
      req.params.id, { status }, { new: true }
    );
    if (!volunteer) return res.status(404).json({ message: 'Volunteer not found' });
    res.json(volunteer);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Export CSV (protected)
router.get('/export', auth, async (req, res) => {
  try {
    const volunteers = await Volunteer.find().lean();
    
    // Format skills array as comma-separated string for cleaner CSV
    const formatted = volunteers.map(v => ({
      ...v,
      skills: Array.isArray(v.skills) ? v.skills.join(', ') : v.skills
    }));

    const fields = ['name', 'email', 'phone', 'location', 'availability', 'skills', 'status', 'joinedAt'];
    const parser = new Parser({ fields });
    const csv = parser.parse(formatted);

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="volunteers.csv"');
    res.status(200).send(csv);
  } catch (err) {
    console.error('Export error:', err);
    res.status(500).json({ message: 'Export failed' });
  }
});

module.exports = router;