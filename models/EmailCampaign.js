const mongoose = require('mongoose');

const emailCampaignSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  subject: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  link: {
    type: String,
    default: ''
  },
  linkText: {
    type: String,
    default: 'Read More'
  },
  sentAt: {
    type: Date,
    default: Date.now
  },
  recipientCount: {
    type: Number,
    default: 0
  },
  successCount: {
    type: Number,
    default: 0
  },
  failCount: {
    type: Number,
    default: 0
  },
  status: {
    type: String,
    enum: ['sending', 'completed', 'failed'],
    default: 'sending'
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('EmailCampaign', emailCampaignSchema);
