const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const User = require('../models/User');
const Giveaway = require('../models/Giveaway');
const Participant = require('../models/Participant');

// @desc    Get admin dashboard stats
// @route   GET /api/admin/stats
// @access  Private/Admin
router.get('/stats', auth, async (req, res) => {
  try {
    // Check if user is admin
    if (req.user.role !== 'admin') {
      return res.status(401).json({ msg: 'Access denied' });
    }

    const stats = {
      totalUsers: await User.countDocuments({}),
      totalOrganizers: await User.countDocuments({ role: 'organizer' }),
      pendingOrganizers: await User.countDocuments({ role: 'organizer', isApproved: false }),
      totalGiveaways: await Giveaway.countDocuments({}),
      totalParticipants: await Participant.countDocuments({}),
      totalWinners: await Participant.countDocuments({ isWinner: true })
    };

    res.json(stats);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// @desc    Get all users
// @route   GET /api/admin/users
// @access  Private/Admin
router.get('/users', auth, async (req, res) => {
  try {
    // Check if user is admin
    if (req.user.role !== 'admin') {
      return res.status(401).json({ msg: 'Access denied' });
    }

    const users = await User.find({})
      .select('-password')
      .sort({ createdAt: -1 });

    res.json(users);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// @desc    Get all giveaways
// @route   GET /api/admin/giveaways
// @access  Private/Admin
router.get('/giveaways', auth, async (req, res) => {
  try {
    // Check if user is admin
    if (req.user.role !== 'admin') {
      return res.status(401).json({ msg: 'Access denied' });
    }

    const giveaways = await Giveaway.find({})
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 });

    res.json(giveaways);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// @desc    Get all participants
// @route   GET /api/admin/participants
// @access  Private/Admin
router.get('/participants', auth, async (req, res) => {
  try {
    // Check if user is admin
    if (req.user.role !== 'admin') {
      return res.status(401).json({ msg: 'Access denied' });
    }

    const participants = await Participant.find({})
      .populate('userId', 'name email')
      .populate('giveawayId', 'title prizeName')
      .sort({ createdAt: -1 });

    res.json(participants);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// @desc    Get all winners
// @route   GET /api/admin/winners
// @access  Private/Admin
router.get('/winners', auth, async (req, res) => {
  try {
    // Check if user is admin
    if (req.user.role !== 'admin') {
      return res.status(401).json({ msg: 'Access denied' });
    }

    const winners = await Participant.find({ isWinner: true })
      .populate('userId', 'name email')
      .populate('giveawayId', 'title prizeName')
      .sort({ createdAt: -1 });

    res.json(winners);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// @desc    Make user an admin
// @route   PUT /api/admin/users/:id/make-admin
// @access  Private/Admin
router.put('/users/:id/make-admin', auth, async (req, res) => {
  try {
    // Check if user is admin
    if (req.user.role !== 'admin') {
      return res.status(401).json({ msg: 'Access denied' });
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { role: 'admin' },
      { new: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({ msg: 'User not found' });
    }

    res.json(user);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// @desc    Demote admin to user
// @route   PUT /api/admin/users/:id/remove-admin
// @access  Private/Admin
router.put('/users/:id/remove-admin', auth, async (req, res) => {
  try {
    // Check if user is admin
    if (req.user.role !== 'admin') {
      return res.status(401).json({ msg: 'Access denied' });
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { role: 'user' },
      { new: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({ msg: 'User not found' });
    }

    res.json(user);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

module.exports = router;