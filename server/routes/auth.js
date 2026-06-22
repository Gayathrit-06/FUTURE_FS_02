// server/routes/auth.js
const router = require('express').Router();
const jwt    = require('jsonwebtoken');
const User   = require('../models/User');

const SECRET  = process.env.JWT_SECRET  || 'changeme_secret';
const EXPIRES = process.env.JWT_EXPIRES || '7d';

function signToken(id) {
  return jwt.sign({ id }, SECRET, { expiresIn: EXPIRES });
}

// ── POST /api/auth/login ─────────────────────────────────────
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password)
    return res.status(400).json({ message: 'Email and password are required.' });

  try {
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user || !(await user.comparePassword(password)))
      return res.status(401).json({ message: 'Invalid email or password.' });

    res.json({
      token: signToken(user._id),
      user:  { _id: user._id, name: user.name, email: user.email, role: user.role },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── POST /api/auth/seed ─────────────────────────────────────
// Run once to create the default admin user
router.post('/seed', async (req, res) => {
  if (process.env.NODE_ENV === 'production')
    return res.status(403).json({ message: 'Seed disabled in production.' });

  try {
    const exists = await User.findOne({ email: 'admin@leadcrm.io' });
    if (exists) return res.json({ message: 'Admin already exists.' });

    const admin = await User.create({
      name:     'Admin User',
      email:    'admin@leadcrm.io',
      password: 'admin123',
      role:     'admin',
    });
    res.json({ message: 'Admin created!', email: admin.email });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
