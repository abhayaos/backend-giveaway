const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const admin = require('../middleware/admin'); // We'll create this next
const userController = require('../controllers/userController');

// @desc    Get all users
// @route   GET /api/users
// @access  Private/Admin
router.get('/', auth, admin, userController.getUsers);

// @desc    Get user by ID
// @route   GET /api/users/:id
// @access  Private/Admin
router.get('/:id', auth, admin, userController.getUserById);

// @desc    Update user
// @route   PUT /api/users/:id
// @access  Private/Admin
router.put('/:id', auth, admin, userController.updateUser);

// @desc    Delete user
// @route   DELETE /api/users/:id
// @access  Private/Admin
router.delete('/:id', auth, admin, userController.deleteUser);

// @desc    Get user's referral stats
// @route   GET /api/users/:id/referrals
// @access  Private
router.get('/:id/referrals', auth, userController.getUserReferrals);

module.exports = router;