const mongoose = require('mongoose');

const businessSchema = new mongoose.Schema({
  business_name: {
    type: String,
    default: null
  },
  location: {
    type: String,
    default: null
  },
  contact_info_name: {
    type: String,
    default: null
  },
  contact_info_number: {
    type: String,
    default: null
  },
  contact_info_mail: {
    type: String,
    default: null
  },
  contact_info_web: {
    type: String,
    default: null
  },
  owner_contact_name: {
    type: String,
    default: null
  },
  status: {
    type: String,
    default: 'Not Started',
    enum: ['Complete', 'In Progress', 'Not Started', 'active', 'inactive', 'pending']
  },
  notes: {
    type: String,
    default: null
  },
  contact_date: {
    type: String,
    default: null
  },
  future_contact_date: {
    type: String,
    default: null
  },
  reminder_date: {
    type: String,
    default: null
  },
  reminder_notes: {
    type: String,
    default: null
  }
}, {
  timestamps: true // This creates createdAt and updatedAt automatically
});

module.exports = mongoose.model('Business', businessSchema);

