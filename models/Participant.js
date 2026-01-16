const mongoose = require('mongoose');

const participantSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  giveawayId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Giveaway',
    required: true
  },
  enteredAt: {
    type: Date,
    default: Date.now
  },
  referralSource: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  phone: {
    type: String,
    required: true
  },
  address: {
    type: String,
    required: true
  },
  reason: {
    type: String,
    required: true
  },
  isWinner: {
    type: Boolean,
    default: false
  },
  prizeWon: {
    type: String,
    default: null
  },
  isClaimed: {
    type: Boolean,
    default: false
  },
  claimedAt: Date
}, {
  timestamps: true
});

// Index for efficient querying
participantSchema.index({ userId: 1, giveawayId: 1 }, { unique: true });
participantSchema.index({ userId: 1 });
participantSchema.index({ giveawayId: 1 });
participantSchema.index({ enteredAt: 1 });
participantSchema.index({ isWinner: 1 });
participantSchema.index({ createdAt: 1 });

module.exports = mongoose.model('Participant', participantSchema);