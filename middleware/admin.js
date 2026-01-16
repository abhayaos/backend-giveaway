const admin = (req, res, next) => {
  // Check if user is admin
  if (req.user && req.user.role !== 'admin') {
    return res.status(401).json({ msg: 'Admin access required' });
  }

  next();
};

module.exports = admin;