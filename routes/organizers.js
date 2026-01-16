const express = require('express');
const router = express.Router();
const { check, validationResult } = require('express-validator');
const auth = require('../middleware/auth');
const User = require('../models/User');

// @desc    Register as organizer
// @route   POST /api/organizers/register
// @access  Public
router.post('/register', [
  check('name', 'Name is required').not().isEmpty(),
  check('email', 'Please include a valid email').isEmail(),
  check('password', 'Please enter a password with 6 or more characters').isLength({ min: 6 }),
  check('phone', 'Phone number is required').not().isEmpty()
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { name, email, password, phone } = req.body;

  try {
    let user = await User.findOne({ email });
    if (user) {
      return res.status(400).json({ msg: 'User already exists' });
    }

    // Create user with organizer role
    user = new User({
      name,
      email,
      password,
      phone,
      role: 'organizer',
      isApproved: false, // Needs admin approval
      referralCode: generateReferralCode(name)
    });

    const bcrypt = require('bcryptjs');
    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(password, salt);

    await user.save();

    const jwt = require('jsonwebtoken');
    const payload = {
      user: {
        id: user.id,
        role: user.role
      }
    };

    jwt.sign(
      payload,
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRE },
      (err, token) => {
        if (err) throw err;
        res.json({
          token,
          user: {
            id: user.id,
            name: user.name,
            email: user.email,
            phone: user.phone,
            role: user.role,
            isApproved: user.isApproved,
            referralCode: user.referralCode,
            referralEarnings: user.referralEarnings,
            totalReferrals: user.totalReferrals
          }
        });
      }
    );
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// @desc    Get all organizers (admin only)
// @route   GET /api/organizers
// @access  Private/Admin
router.get('/', auth, async (req, res) => {
  try {
    // Check if user is admin
    if (req.user.role !== 'admin') {
      return res.status(401).json({ msg: 'Access denied' });
    }

    const organizers = await User.find({ role: 'organizer' })
      .select('-password')
      .sort({ createdAt: -1 });

    res.json(organizers);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// @desc    Approve organizer (admin only)
// @route   PUT /api/organizers/:id/approve
// @access  Private/Admin
router.put('/:id/approve', auth, async (req, res) => {
  try {
    // Check if user is admin
    if (req.user.role !== 'admin') {
      return res.status(401).json({ msg: 'Access denied' });
    }

    const organizer = await User.findByIdAndUpdate(
      req.params.id,
      { isApproved: true },
      { new: true }
    ).select('-password');

    if (!organizer) {
      return res.status(404).json({ msg: 'Organizer not found' });
    }

    res.json(organizer);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// @desc    Reject organizer (admin only)
// @route   PUT /api/organizers/:id/reject
// @access  Private/Admin
router.put('/:id/reject', auth, async (req, res) => {
  try {
    // Check if user is admin
    if (req.user.role !== 'admin') {
      return res.status(401).json({ msg: 'Access denied' });
    }

    const organizer = await User.findByIdAndUpdate(
      req.params.id,
      { isApproved: false },
      { new: true }
    ).select('-password');

    if (!organizer) {
      return res.status(404).json({ msg: 'Organizer not found' });
    }

    res.json(organizer);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// Helper function to generate referral code
function generateReferralCode(name) {
  const baseCode = name.replace(/\s+/g, '').substring(0, 6).toUpperCase();
  const randomNum = Math.floor(1000 + Math.random() * 9000);
  return `${baseCode}${randomNum}`;
}

module.exports = router;