// server/routes/notes.js — Notes nested under /api/leads/:id/notes
const router  = require('express').Router();
const protect = require('../middleware/auth');
const Note    = require('../models/Note');
const Lead    = require('../models/Lead');

router.use(protect);

// ── GET /api/leads/:id/notes ──────────────────────────────────
router.get('/:leadId/notes', async (req, res) => {
  try {
    const notes = await Note.find({ lead: req.params.leadId }).sort({ createdAt: -1 });
    res.json(notes);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── POST /api/leads/:id/notes ─────────────────────────────────
router.post('/:leadId/notes', async (req, res) => {
  const { text } = req.body;
  if (!text?.trim()) return res.status(400).json({ message: 'Note text is required.' });

  try {
    const lead = await Lead.findById(req.params.leadId);
    if (!lead) return res.status(404).json({ message: 'Lead not found.' });

    const note = await Note.create({
      lead:   req.params.leadId,
      text:   text.trim(),
      author: req.user?.name || 'Admin',
    });
    res.status(201).json(note);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── DELETE /api/leads/:leadId/notes/:noteId ───────────────────
router.delete('/:leadId/notes/:noteId', async (req, res) => {
  try {
    const note = await Note.findOneAndDelete({
      _id:  req.params.noteId,
      lead: req.params.leadId,
    });
    if (!note) return res.status(404).json({ message: 'Note not found.' });
    res.json({ message: 'Note deleted.' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
