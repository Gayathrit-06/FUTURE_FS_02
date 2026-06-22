// server/routes/leads.js — Full CRUD for leads
const router  = require('express').Router();
const protect = require('../middleware/auth');
const Lead    = require('../models/Lead');

// All routes require auth
router.use(protect);

// ── GET /api/leads ─── list with search + filter ─────────────
router.get('/', async (req, res) => {
  try {
    const { search, status, source, page = 1, limit = 50 } = req.query;
    const query = {};

    if (status && status !== 'all') query.status = status;
    if (source && source !== 'all') query.source = source;
    if (search) query.$text = { $search: search };

    const leads = await Lead.find(query)
      .sort({ createdAt: -1 })
      .limit(Number(limit))
      .skip((Number(page) - 1) * Number(limit));

    const total = await Lead.countDocuments(query);
    res.json(leads);          // ← swap to { leads, total } if you want pagination metadata
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── GET /api/leads/:id ────────────────────────────────────────
router.get('/:id', async (req, res) => {
  try {
    const lead = await Lead.findById(req.params.id);
    if (!lead) return res.status(404).json({ message: 'Lead not found.' });
    res.json(lead);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── POST /api/leads ───────────────────────────────────────────
router.post('/', async (req, res) => {
  try {
    const lead = await Lead.create(req.body);
    res.status(201).json(lead);
  } catch (err) {
    if (err.name === 'ValidationError') {
      const msgs = Object.values(err.errors).map(e => e.message);
      return res.status(400).json({ message: msgs.join(', ') });
    }
    res.status(500).json({ message: err.message });
  }
});

// ── PUT /api/leads/:id  — full update ────────────────────────
router.put('/:id', async (req, res) => {
  try {
    const lead = await Lead.findByIdAndUpdate(req.params.id, req.body, {
      new:           true,
      runValidators: true,
    });
    if (!lead) return res.status(404).json({ message: 'Lead not found.' });
    res.json(lead);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── PATCH /api/leads/:id/status ── quick status change ───────
router.patch('/:id/status', async (req, res) => {
  const { status } = req.body;
  const valid = ['new', 'contacted', 'converted', 'lost'];
  if (!valid.includes(status))
    return res.status(400).json({ message: 'Invalid status value.' });

  try {
    const lead = await Lead.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );
    if (!lead) return res.status(404).json({ message: 'Lead not found.' });
    res.json(lead);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── DELETE /api/leads/:id ─────────────────────────────────────
router.delete('/:id', async (req, res) => {
  try {
    const lead = await Lead.findByIdAndDelete(req.params.id);
    if (!lead) return res.status(404).json({ message: 'Lead not found.' });
    // Also delete associated notes
    const Note = require('../models/Note');
    await Note.deleteMany({ lead: req.params.id });
    res.json({ message: 'Lead deleted.' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
