const Participant = require('../models/Participant');
const Giveaway = require('../models/Giveaway');
const User = require('../models/User');

// @desc    Get all winners
// @route   GET /api/winners
// @access  Public
exports.getAllWinners = async (req, res) => {
  try {
    const participants = await Participant.find({ isWinner: true })
      .populate('userId', 'name email')
      .populate('giveawayId', 'title prizeName prizeValue')
      .sort({ createdAt: -1 });

    res.json(participants);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
};

// @desc    Get winners for a specific giveaway
// @route   GET /api/winners/giveaway/:id
// @access  Public
exports.getWinnersByGiveaway = async (req, res) => {
  try {
    const giveaway = await Giveaway.findById(req.params.id)
      .populate('winners.userId', 'name email');

    if (!giveaway) {
      return res.status(404).json({ msg: 'Giveaway not found' });
    }

    res.json(giveaway.winners);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
};

// @desc    Get user's wins
// @route   GET /api/winners/user
// @access  Private
exports.getUserWins = async (req, res) => {
  try {
    const wins = await Participant.find({
      userId: req.user.id,
      isWinner: true
    })
      .populate('giveawayId', 'title prizeName prizeValue')
      .sort({ createdAt: -1 });

    res.json(wins);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
};

// @desc    Claim prize
// @route   PUT /api/winners/claim/:id
// @access  Private
exports.claimPrize = async (req, res) => {
  try {
    const participant = await Participant.findOne({
      _id: req.params.id,
      userId: req.user.id,
      isWinner: true
    });

    if (!participant) {
      return res.status(404).json({ msg: 'Winner record not found' });
    }

    if (participant.isClaimed) {
      return res.status(400).json({ msg: 'Prize already claimed' });
    }

    // Update participant as claimed
    participant.isClaimed = true;
    participant.claimedAt = new Date();
    await participant.save();

    // Update user's total earnings (assuming $10 per win as example)
    await User.findByIdAndUpdate(req.user.id, {
      $inc: { totalEarnings: 10 }
    });

    res.json({
      msg: 'Prize claimed successfully',
      participant
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
};

// @desc    Get recent winners
// @route   GET /api/winners/recent
// @access  Public
exports.getRecentWinners = async (req, res) => {
  try {
    const participants = await Participant.find({ 
      isWinner: true 
    })
      .populate('userId', 'name email')
      .populate('giveawayId', 'title prizeName')
      .sort({ createdAt: -1 })
      .limit(10);

    res.json(participants);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
};

// @desc    Select winner for a giveaway
// @route   POST /api/winners/select/:giveawayId
// @access  Private/Admin
exports.selectWinner = async (req, res) => {
  try {
    // Check if user is admin
    if (req.user.role !== 'admin') {
      return res.status(401).json({ msg: 'Access denied' });
    }
    
    const giveawayId = req.params.giveawayId;
    
    // Find the giveaway
    const giveaway = await Giveaway.findById(giveawayId);
    if (!giveaway) {
      return res.status(404).json({ msg: 'Giveaway not found' });
    }
    
    // Find all participants for this giveaway who are not already winners
    const participants = await Participant.find({
      giveawayId: giveawayId,
      isWinner: false
    }).populate('userId', 'name email');
    
    if (participants.length === 0) {
      return res.status(400).json({ msg: 'No participants for this giveaway' });
    }
    
    // Randomly select a winner
    const randomIndex = Math.floor(Math.random() * participants.length);
    const winner = participants[randomIndex];
    
    // Update the participant as winner
    winner.isWinner = true;
    winner.wonAt = new Date();
    await winner.save();
    
    // Update the giveaway to mark it as having a winner
    giveaway.hasWinner = true;
    giveaway.winnerId = winner.userId._id;
    await giveaway.save();
    
    // Update user's total earnings
    await User.findByIdAndUpdate(winner.userId._id, {
      $inc: { totalEarnings: giveaway.prizeValue || 10 }
    });
    
    res.json({
      msg: 'Winner selected successfully',
      winner: {
        participantId: winner._id,
        userId: winner.userId._id,
        name: winner.userId.name,
        email: winner.userId.email,
        giveawayId: giveaway._id,
        giveawayTitle: giveaway.title,
        prize: giveaway.prizeName,
        prizeValue: giveaway.prizeValue
      }
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
};

// @desc    Select multiple winners for a giveaway
// @route   POST /api/winners/select-multiple/:giveawayId
// @access  Private/Admin
exports.selectMultipleWinners = async (req, res) => {
  try {
    // Check if user is admin
    if (req.user.role !== 'admin') {
      return res.status(401).json({ msg: 'Access denied' });
    }
    
    const giveawayId = req.params.giveawayId;
    const { numberOfWinners = 1 } = req.body;
    
    // Find the giveaway
    const giveaway = await Giveaway.findById(giveawayId);
    if (!giveaway) {
      return res.status(404).json({ msg: 'Giveaway not found' });
    }
    
    // Find all participants for this giveaway who are not already winners
    const participants = await Participant.find({
      giveawayId: giveawayId,
      isWinner: false
    }).populate('userId', 'name email');
    
    if (participants.length === 0) {
      return res.status(400).json({ msg: 'No participants for this giveaway' });
    }
    
    // Check if we have enough participants
    if (numberOfWinners > participants.length) {
      return res.status(400).json({ msg: `Not enough participants. Requested: ${numberOfWinners}, Available: ${participants.length}` });
    }
    
    // Shuffle participants array to randomize selection
    const shuffled = [...participants].sort(() => 0.5 - Math.random());
    const selectedWinners = shuffled.slice(0, numberOfWinners);
    
    // Update selected participants as winners
    const winnerDetails = [];
    for (const participant of selectedWinners) {
      participant.isWinner = true;
      participant.wonAt = new Date();
      await participant.save();
      
      // Update user's total earnings
      await User.findByIdAndUpdate(participant.userId._id, {
        $inc: { totalEarnings: giveaway.prizeValue || 10 }
      });
      
      winnerDetails.push({
        participantId: participant._id,
        userId: participant.userId._id,
        name: participant.userId.name,
        email: participant.userId.email,
        prize: giveaway.prizeName,
        prizeValue: giveaway.prizeValue
      });
    }
    
    // Update the giveaway to mark it as having winners
    giveaway.hasWinner = true;
    await giveaway.save();
    
    res.json({
      msg: `${numberOfWinners} winner(s) selected successfully`,
      winners: winnerDetails
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
};

// @desc    Mark giveaway as completed
// @route   PUT /api/winners/complete/:giveawayId
// @access  Private/Admin
exports.completeGiveaway = async (req, res) => {
  try {
    // Check if user is admin
    if (req.user.role !== 'admin') {
      return res.status(401).json({ msg: 'Access denied' });
    }
    
    const giveawayId = req.params.giveawayId;
    
    // Find and update the giveaway
    const giveaway = await Giveaway.findByIdAndUpdate(
      giveawayId,
      { 
        isActive: false,
        endDate: new Date(),
        status: 'completed'
      },
      { new: true }
    );
    
    if (!giveaway) {
      return res.status(404).json({ msg: 'Giveaway not found' });
    }
    
    res.json({
      msg: 'Giveaway marked as completed',
      giveaway
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
};