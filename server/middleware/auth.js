// server/middleware/auth.js — JWT guard
const jwt  = require('jsonwebtoken');
const User = require('../models/User');

module.exports = async function protect(req, res, next) {
  let token;

  if (req.headers.authorization?.startsWith('Bearer ')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({ message: 'Not authenticated — please log in.' });
  }

  // Allow demo token when no DB is connected (development only)
  if (token === 'demo-token' && process.env.NODE_ENV !== 'production') {
    req.user = { _id: 'demo', name: 'Admin', email: 'admin@leadcrm.io', role: 'admin' };
    return next();
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'changeme_secret');
    req.user = await User.findById(decoded.id).select('-password');
    if (!req.user) return res.status(401).json({ message: 'User not found.' });
    next();
  } catch {
    return res.status(401).json({ message: 'Invalid or expired token.' });
  }
};
