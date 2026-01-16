const Participant = require('../models/Participant');
const Giveaway = require('../models/Giveaway');
const User = require('../models/User');

// @desc    Enter a giveaway
// @route   POST /api/participants
// @access  Private
exports.enterGiveaway = async (req, res) => {
  try {
    const { giveawayId, referralSource, phone, address, reason, name } = req.body;

    // Check if giveaway exists
    const giveaway = await Giveaway.findById(giveawayId);
    if (!giveaway) {
      return res.status(404).json({ msg: 'Giveaway not found' });
    }

    // Check if giveaway is still active
    if (!giveaway.isActive || giveaway.isCompleted || giveaway.endDate < new Date()) {
      return res.status(400).json({ msg: 'Giveaway is not active' });
    }

    // Check if user has already entered
    const existingEntry = await Participant.findOne({
      userId: req.user.id,
      giveawayId
    });

    if (existingEntry) {
      return res.status(400).json({ msg: 'You have already entered this giveaway' });
    }

    // Check if max entries reached
    if (giveaway.totalEntries >= giveaway.maxEntries) {
      return res.status(400).json({ msg: 'Maximum entries reached for this giveaway' });
    }

    // Validate required fields
    if (!phone || !address || !reason) {
      return res.status(400).json({ msg: 'Phone, address, and reason are required' });
    }
    
    // Validate phone number format (Nepali format)
    const phoneRegex = /^(98|97|96)\d{8}$/;
    if (!phoneRegex.test(phone.replace(/[-\s]/g, ''))) {
      return res.status(400).json({ msg: 'Invalid phone number format. Please use Nepali mobile number (98XXXXXXXX)' });
    }
    
    // Create participant
    const participant = new Participant({
      userId: req.user.id,
      giveawayId,
      referralSource,
      phone: phone.replace(/[-\s]/g, ''),
      address,
      reason
    });

    await participant.save();

    // Update giveaway total entries
    await Giveaway.findByIdAndUpdate(giveawayId, {
      $inc: { totalEntries: 1 }
    });

    // If user came from referral, update referrer's stats
    if (referralSource) {
      await User.findByIdAndUpdate(referralSource, {
        $inc: { referralCount: 1 }
      });
    }

    res.json(participant);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
};

// @desc    Get all participants for a giveaway
// @route   GET /api/participants/giveaway/:id
// @access  Private/Admin
exports.getParticipantsByGiveaway = async (req, res) => {
  try {
    const participants = await Participant.find({ giveawayId: req.params.id })
      .populate('userId', 'name email')
      .populate('referralSource', 'name email')
      .sort({ enteredAt: -1 });

    res.json(participants);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
};

// @desc    Get all participants for a user
// @route   GET /api/participants/user
// @access  Private
exports.getParticipantsByUser = async (req, res) => {
  try {
    console.log('Fetching participants for user:', req.user.id); // Debug log
    
    // First, let's try to find if there are any entries for this user at all
    const userEntriesCount = await Participant.countDocuments({ userId: req.user.id });
    console.log('Total entries count for user:', userEntriesCount); // Debug log
    
    // Now fetch the actual entries with populated data
    const participants = await Participant.find({ userId: req.user.id })
      .populate('giveawayId', 'title prizeName prizeValue description endDate isActive isCompleted')
      .sort({ enteredAt: -1 });

    console.log('Found participants:', participants.length); // Debug log
    console.log('Participants data:', participants); // Debug log
    
    res.json(participants);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
};

// @desc    Get all participants
// @route   GET /api/participants
// @access  Private/Admin
exports.getAllParticipants = async (req, res) => {
  try {
    // Check if user is admin or organizer first
    if (req.user.role !== 'admin' && req.user.role !== 'organizer') {
      // For non-admins, just return their own entries for testing purposes
      console.log('Non-admin user requesting all participants, returning only their entries');
      const participants = await Participant.find({ userId: req.user.id })
        .populate('userId', 'name email')
        .populate('giveawayId', 'title prizeName')
        .populate('referralSource', 'name email')
        .sort({ enteredAt: -1 });

      res.json(participants);
      return;
    }

    // Only for admins/organizers - return all entries
    const participants = await Participant.find()
      .populate('userId', 'name email')
      .populate('giveawayId', 'title prizeName')
      .populate('referralSource', 'name email')
      .sort({ enteredAt: -1 });

    res.json(participants);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
};

// @desc    Get all entries by all users (for admin overview)
// @route   GET /api/participants/all
// @access  Private/Admin
exports.getAllEntries = async (req, res) => {
  try {
    // Check if user is admin or organizer
    if (req.user.role !== 'admin' && req.user.role !== 'organizer') {
      return res.status(401).json({ msg: 'Access denied' });
    }

    const participants = await Participant.find()
      .populate('userId', 'name email')
      .populate('giveawayId', 'title prizeName prizeValue')
      .sort({ enteredAt: -1 });

    res.json(participants);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
};

// @desc    Select winners for a giveaway
// @route   POST /api/participants/select-winners/:id
// @access  Private/Admin
exports.selectWinners = async (req, res) => {
  try {
    const { giveawayId, winnerCount } = req.body;

    // Get giveaway
    const giveaway = await Giveaway.findById(giveawayId);
    if (!giveaway) {
      return res.status(404).json({ msg: 'Giveaway not found' });
    }

    // Get all participants for this giveaway
    const participants = await Participant.find({ giveawayId })
      .populate('userId', 'name email');

    if (participants.length === 0) {
      return res.status(400).json({ msg: 'No participants in this giveaway' });
    }

    // Shuffle participants and select winners
    const shuffled = [...participants].sort(() => 0.5 - Math.random());
    const winners = shuffled.slice(0, Math.min(winnerCount, participants.length));

    // Update participants as winners
    for (const winner of winners) {
      await Participant.findByIdAndUpdate(winner._id, {
        isWinner: true,
        prizeWon: giveaway.prizeName
      });
    }

    // Update giveaway with winners
    await Giveaway.findByIdAndUpdate(giveawayId, {
      isCompleted: true,
      isActive: false,
      winners: winners.map(w => ({
        userId: w.userId._id,
        prize: giveaway.prizeName
      }))
    });

    res.json({
      msg: `Selected ${winners.length} winners`,
      winners
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
};

// @desc    Get user's giveaway entries
// @route   GET /api/participants/user/:userId
// @access  Private
exports.getUserEntries = async (req, res) => {
  try {
    const participants = await Participant.find({ userId: req.params.userId })
      .populate('giveawayId', 'title prizeName prizeValue isActive isCompleted')
      .sort({ enteredAt: -1 });

    res.json(participants);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
};

// @desc    Get participant entry details by ID
// @route   GET /api/participants/entry/:id
// @access  Private
exports.getParticipantEntry = async (req, res) => {
  try {
    console.log('Fetching participant entry with ID:', req.params.id); // Debug log
    console.log('Requesting user ID:', req.user.id); // Debug log
    console.log('Requesting user role:', req.user.role); // Debug log

    const participant = await Participant.findById(req.params.id)
      .populate('userId', 'name email')
      .populate('giveawayId', 'title description prizeName prizeValue endDate isActive isCompleted');

    console.log('Found participant:', participant ? 'Yes' : 'No'); // Debug log

    if (!participant) {
      return res.status(404).json({ msg: 'Entry not found' });
    }

    // Check if user owns this entry or is admin
    const isOwner = participant.userId._id.toString() === req.user.id;
    const isAdmin = req.user.role === 'admin';
    
    console.log('Is owner?', isOwner); // Debug log
    console.log('Is admin?', isAdmin); // Debug log

    if (!isOwner && !isAdmin) {
      return res.status(401).json({ msg: 'Not authorized' });
    }

    res.json(participant);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
};