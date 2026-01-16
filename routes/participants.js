const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const admin = require('../middleware/admin');
const { body, validationResult } = require('express-validator');
const participantController = require('../controllers/participantController');

// @desc    Enter a giveaway
// @route   POST /api/participants
// @access  Private
router.post('/', auth, [
  body('giveawayId', 'Giveaway ID is required').not().isEmpty(),
  body('phone', 'Phone number is required').not().isEmpty(),
  body('address', 'Address is required').not().isEmpty(),
  body('reason', 'Reason is required').not().isEmpty(),
  body('phone').custom(value => {
    const phoneRegex = /^(98|97|96)\d{8}$/;
    if (!phoneRegex.test(value.replace(/[-\s]/g, ''))) {
      throw new Error('Invalid phone number format. Please use Nepali mobile number (98XXXXXXXX)');
    }
    return true;
  })
], participantController.enterGiveaway);

// @desc    Get all participants for a giveaway
// @route   GET /api/participants/giveaway/:id
// @access  Private/Admin
router.get('/giveaway/:id', auth, admin, participantController.getParticipantsByGiveaway);

// @desc    Get all participants for a user
// @route   GET /api/participants/user
// @access  Private
router.get('/user', auth, participantController.getParticipantsByUser);

// @desc    Get all participants
// @route   GET /api/participants
// @access  Private/Admin
router.get('/', auth, admin, participantController.getAllParticipants);

// @desc    Select winners for a giveaway
// @route   POST /api/participants/select-winners
// @access  Private/Admin
router.post('/select-winners', auth, admin, participantController.selectWinners);

// @desc    Get user's giveaway entries
// @route   GET /api/participants/user/:userId
// @access  Private
router.get('/user/:userId', auth, participantController.getUserEntries);

// @desc    Get participant entry details by ID
// @route   GET /api/participants/entry/:id
// @access  Private
router.get('/entry/:id', auth, participantController.getParticipantEntry);

// @desc    Get all entries by all users (for admin overview)
// @route   GET /api/participants/all
// @access  Private/Admin
router.get('/all', auth, admin, participantController.getAllEntries);

module.exports = router;