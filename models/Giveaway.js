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
    required: true
  },
  winnerCount: {
    type: Number,
    required: true
  },
  organizer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  startDate: {
    type: Date,
    required: true
  },
  endDate: {
    type: Date,
    required: true
  },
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
  entriesCount: {
    type: Number,
    default: 0
  },
  thumbnail: {
    type: String,
    default: null
  },
  images: [{
    type: String
  }]
}, {
  timestamps: true
});

// Indexes for efficient querying
giveawaySchema.index({ isActive: 1, endDate: 1 });
giveawaySchema.index({ organizer: 1 });
giveawaySchema.index({ endDate: 1 });
giveawaySchema.index({ createdAt: 1 });
giveawaySchema.index({ isCompleted: 1 });
giveawaySchema.index({ status: 1 });

module.exports = mongoose.model('Giveaway', giveawaySchema);