const Giveaway = require('../models/Giveaway');
const User = require('../models/User');

// @desc    Create a new giveaway
// @route   POST /api/giveaways
// @access  Private/Organizer
exports.createGiveaway = async (req, res) => {
  try {
    console.log('Creating giveaway with data:', req.body); // Debug log
    console.log('User creating giveaway:', req.user.id, req.user.role); // Debug log
    
    const { title, description, prizeName, prizeValue, prizeType, maxEntries, startDate, endDate, winnerCount, imageUrl, termsAndConditions } = req.body;

    // Validate required fields
    if (!title || !description || !prizeName || !prizeValue || !prizeType || !startDate || !endDate) {
      console.log('Missing required fields'); // Debug log
      return res.status(400).json({ msg: 'Please include all required fields' });
    }

    // Check if user is organizer or admin
    if (req.user.role !== 'organizer' && req.user.role !== 'admin') {
      console.log('Unauthorized user role:', req.user.role); // Debug log
      return res.status(401).json({ msg: 'Access denied' });
    }

    const giveaway = new Giveaway({
      title,
      description,
      prizeName,
      prizeValue,
      prizeType,
      maxEntries: maxEntries || 1000,
      startDate,
      endDate,
      winnerCount: winnerCount || 1,
      imageUrl,
      termsAndConditions,
      createdBy: req.user.id
    });

    console.log('Saving giveaway...'); // Debug log
    await giveaway.save();
    console.log('Giveaway saved successfully:', giveaway._id); // Debug log

    res.json(giveaway);
  } catch (err) {
    console.error('Error creating giveaway:', err.message);
    console.error('Error stack:', err.stack);
    if (err.name === 'ValidationError') {
      console.error('Validation errors:', err.errors);
    }
    res.status(500).json({ msg: 'Server error', error: err.message });
  }
};

// @desc    Get all giveaways
// @route   GET /api/giveaways
// @access  Public
exports.getGiveaways = async (req, res) => {
  try {
    const giveaways = await Giveaway.find()
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 });
    
    res.json(giveaways);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
};

// @desc    Get active giveaways
// @route   GET /api/giveaways/active
// @access  Public
exports.getActiveGiveaways = async (req, res) => {
  try {
    const giveaways = await Giveaway.find({
      isActive: true,
      isCompleted: false,
      endDate: { $gte: new Date() }
    })
    .populate('createdBy', 'name email')
    .sort({ createdAt: -1 });
    
    res.json(giveaways);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
};

// @desc    Get giveaway by ID
// @route   GET /api/giveaways/:id
// @access  Public
exports.getGiveawayById = async (req, res) => {
  try {
    const giveaway = await Giveaway.findById(req.params.id)
      .populate('createdBy', 'name email')
      .populate('winners.userId', 'name email');
    
    if (!giveaway) {
      return res.status(404).json({ msg: 'Giveaway not found' });
    }

    res.json(giveaway);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
};

// @desc    Update giveaway
// @route   PUT /api/giveaways/:id
// @access  Private/Admin
exports.updateGiveaway = async (req, res) => {
  try {
    const giveaway = await Giveaway.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    );

    if (!giveaway) {
      return res.status(404).json({ msg: 'Giveaway not found' });
    }

    res.json(giveaway);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
};

// @desc    Delete giveaway
// @route   DELETE /api/giveaways/:id
// @access  Private/Admin
exports.deleteGiveaway = async (req, res) => {
  try {
    const giveaway = await Giveaway.findByIdAndDelete(req.params.id);

    if (!giveaway) {
      return res.status(404).json({ msg: 'Giveaway not found' });
    }

    res.json({ msg: 'Giveaway removed' });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
};

// @desc    End a giveaway manually
// @route   PUT /api/giveaways/:id/end
// @access  Private/Admin
exports.endGiveaway = async (req, res) => {
  try {
    const giveaway = await Giveaway.findByIdAndUpdate(
      req.params.id,
      { 
        isActive: false,
        isCompleted: true
      },
      { new: true }
    );

    if (!giveaway) {
      return res.status(404).json({ msg: 'Giveaway not found' });
    }

    res.json(giveaway);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
};