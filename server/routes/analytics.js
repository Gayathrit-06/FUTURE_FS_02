// server/routes/analytics.js
const router  = require('express').Router();
const protect = require('../middleware/auth');
const Lead    = require('../models/Lead');

router.use(protect);

// ── GET /api/analytics/summary ────────────────────────────────
router.get('/summary', async (req, res) => {
  try {
    const [byStatus, bySource, pipelineAgg] = await Promise.all([
      Lead.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      Lead.aggregate([{ $group: { _id: '$source', count: { $sum: 1 } } }]),
      Lead.aggregate([
        { $group: { _id: '$status', totalValue: { $sum: '$value' } } }
      ]),
    ]);

    const total     = await Lead.countDocuments();
    const converted = byStatus.find(x => x._id === 'converted')?.count || 0;
    const totalVal  = pipelineAgg.reduce((s, x) => s + x.totalValue, 0);
    const convVal   = pipelineAgg.find(x => x._id === 'converted')?.totalValue || 0;

    res.json({
      total,
      converted,
      winRate:   total ? Math.round(converted / total * 100) : 0,
      totalValue: totalVal,
      convertedValue: convVal,
      avgDeal:   total ? Math.round(totalVal / total) : 0,
      byStatus:  byStatus.map(x => ({ status: x._id, count: x.count })),
      bySource:  bySource.map(x => ({ source: x._id, count: x.count })),
      pipeline:  pipelineAgg.map(x => ({ status: x._id, value: x.totalValue })),
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
