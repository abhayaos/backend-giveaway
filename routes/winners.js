const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const admin = require('../middleware/admin');
const winnerController = require('../controllers/winnerController');

// @desc    Get all winners
// @route   GET /api/winners
// @access  Public
router.get('/', winnerController.getAllWinners);

// @desc    Get winners for a specific giveaway
// @route   GET /api/winners/giveaway/:id
// @access  Public
router.get('/giveaway/:id', winnerController.getWinnersByGiveaway);

// @desc    Get user's wins
// @route   GET /api/winners/user
// @access  Private
router.get('/user', auth, winnerController.getUserWins);

// @desc    Claim prize
// @route   PUT /api/winners/claim/:id
// @access  Private
router.put('/claim/:id', auth, winnerController.claimPrize);

// @desc    Get recent winners
// @route   GET /api/winners/recent
// @access  Public
router.get('/recent', winnerController.getRecentWinners);

module.exports = router;