const mongoose = require('mongoose');

const volunteerSchema = new mongoose.Schema({
  name:         { type: String, required: true },
  email:        { type: String, required: true, unique: true },
  phone:        { type: String, required: true },
  location:     { type: String, required: true },
  availability: { type: String, required: true },
  skills:       [String],
  status:       { type: String, default: 'Pending' },
  joinedAt:     { type: Date, default: Date.now }
});

module.exports = mongoose.model('Volunteer', volunteerSchema);