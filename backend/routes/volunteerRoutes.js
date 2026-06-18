const express = require('express');
const router = express.Router();
const Volunteer = require('../models/Volunteer');

// POST — register a new volunteer
router.post('/register', async (req, res) => {
  try {
    const volunteer = new Volunteer(req.body);
    await volunteer.save();
    res.status(201).json({ message: 'Registered successfully!' });
  } catch (err) {
    if (err.code === 11000)
      return res.status(400).json({ message: 'Email already registered.' });
    res.status(500).json({ message: 'Server error.' });
  }
});

module.exports = router;