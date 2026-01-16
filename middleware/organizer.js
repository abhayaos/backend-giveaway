const organizer = (req, res, next) => {
  // Check if user is organizer or admin
  if (req.user && (req.user.role === 'organizer' || req.user.role === 'admin')) {
    next();
  } else {
    return res.status(401).json({ msg: 'Organizer access required' });
  }
};

module.exports = organizer;