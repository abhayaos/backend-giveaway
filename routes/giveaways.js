const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const admin = require('../middleware/admin');
const organizer = require('../middleware/organizer');
const { body, validationResult } = require('express-validator');
const giveawayController = require('../controllers/giveawayController');

// @desc    Create a new giveaway
// @route   POST /api/giveaways
// @access  Private/Organizer
router.post('/', auth, organizer, [
  body('title', 'Title is required').not().isEmpty(),
  body('description', 'Description is required').not().isEmpty(),
  body('prizeName', 'Prize name is required').not().isEmpty(),
  body('prizeValue', 'Prize value is required').isNumeric(),
  body('prizeType', 'Prize type is required').not().isEmpty(),
  body('startDate', 'Start date is required').not().isEmpty(),
  body('endDate', 'End date is required').not().isEmpty(),
  body('maxEntries', 'Max entries is required').isNumeric(),
  body('winnerCount', 'Winner count is required').isNumeric()
], giveawayController.createGiveaway);

// @desc    Get all giveaways
// @route   GET /api/giveaways
// @access  Public
router.get('/', giveawayController.getGiveaways);

// @desc    Get active giveaways
// @route   GET /api/giveaways/active
// @access  Public
router.get('/active', giveawayController.getActiveGiveaways);

// @desc    Get giveaway by ID
// @route   GET /api/giveaways/:id
// @access  Public
router.get('/:id', giveawayController.getGiveawayById);

// @desc    Update giveaway
// @route   PUT /api/giveaways/:id
// @access  Private/Admin
router.put('/:id', auth, admin, giveawayController.updateGiveaway);

// @desc    Delete giveaway
// @route   DELETE /api/giveaways/:id
// @access  Private/Admin
router.delete('/:id', auth, admin, giveawayController.deleteGiveaway);

// @desc    End a giveaway manually
// @route   PUT /api/giveaways/:id/end
// @access  Private/Admin
router.put('/:id/end', auth, admin, giveawayController.endGiveaway);

module.exports = router;