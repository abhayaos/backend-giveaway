const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');

// @desc    Register user
// @route   POST /api/auth/register
// @access  Public
exports.registerUser = async (req, res) => {
  try {
    const { name, email, password, phone, referredBy, role = 'user' } = req.body;

    // Check if user already exists
    let user = await User.findOne({ email });
    if (user) {
      return res.status(400).json({ msg: 'User already exists' });
    }

    // Create user
    user = new User({
      name,
      email,
      password,
      phone,
      role: role === 'organizer' ? 'organizer' : 'user', // Only allow organizer or user during registration
      isApproved: role === 'organizer' ? false : true, // Organizers need approval
      referralCode: generateReferralCode(name)
    });

    // Hash password
    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(password, salt);

    // Handle referral
    if (referredBy) {
      const referrer = await User.findOne({ referralCode: referredBy });
      if (referrer) {
        user.referredBy = referrer._id;
        await User.findByIdAndUpdate(referrer._id, {
          $inc: { referralCount: 1, totalEarnings: 5 } // $5 referral bonus
        });
      }
    }

    await user.save();

    // Generate JWT
    const payload = {
      user: {
        id: user.id
      }
    };

    // Use jwt.sign with Promise instead of callback to avoid potential crashes
    const token = jwt.sign(
      payload,
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRE }
    );

    res.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        referralCode: user.referralCode,
        referralEarnings: user.referralEarnings,
        totalReferrals: user.totalReferrals
      }
    });

  } catch (err) {
    console.error('Registration error:', err.message);
    res.status(500).json({ msg: 'Server error during registration' });
  }
};

// @desc    Authenticate user & get token
// @route   POST /api/auth/login
// @access  Public
exports.loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Check for user
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ msg: 'Invalid credentials' });
    }

    // Compare password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ msg: 'Invalid credentials' });
    }

    // Check if organizer and approved
    if (user.role === 'organizer' && !user.isApproved) {
      return res.status(401).json({ msg: 'Account pending admin approval' });
    }

    // Generate JWT
    const payload = {
      user: {
        id: user.id
      }
    };

    // Use jwt.sign with Promise instead of callback to avoid potential crashes
    const token = jwt.sign(
      payload,
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRE }
    );

    res.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        referralCode: user.referralCode,
        referralEarnings: user.referralEarnings,
        totalReferrals: user.totalReferrals
      }
    });

  } catch (err) {
    console.error('Login error:', err.message);
    res.status(500).json({ msg: 'Server error during login' });
  }
};

// @desc    Get user profile
// @route   GET /api/auth/profile
// @access  Private
exports.getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    res.json(user);
  } catch (err) {
    console.error('Profile error:', err.message);
    res.status(500).json({ msg: 'Server error fetching profile' });
  }
};

// Helper function to generate referral code
function generateReferralCode(name) {
  const baseCode = name.replace(/\s+/g, '').substring(0, 6).toUpperCase();
  const randomNum = Math.floor(1000 + Math.random() * 9000);
  return `${baseCode}${randomNum}`;
}