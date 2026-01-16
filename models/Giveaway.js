const mongoose = require('mongoose');

const giveawaySchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  prizeName: {
    type: String,
    required: true,
    trim: true
  },
  prizeValue: {
    type: Number,
    required: true
  },
  prizeType: {
    type: String,
    required: true,
    enum: ['digital', 'physical', 'subscription']
  },
  totalEntries: {
    type: Number,
    default: 0
  },
  maxEntries: {
    type: Number,
    default: 1000
  },
  startDate: {
    type: Date,
    required: true
  },
  endDate: {
    type: Date,
    required: true
  },
  winnerCount: {
    type: Number,
    default: 1
  },
  winners: [{
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    prize: String,
    claimed: {
      type: Boolean,
      default: false
    },
    claimedAt: Date
  }],
  isActive: {
    type: Boolean,
    default: true
  },
  isCompleted: {
    type: Boolean,
    default: false
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  imageUrl: {
    type: String,
    default: null
  },
  termsAndConditions: {
    type: String,
    default: ''
  },
  status: {
    type: String,
    enum: ['draft', 'active', 'completed', 'cancelled'],
    default: 'active'
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Giveaway', giveawaySchema);